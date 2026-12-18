from pathlib import Path
import json
import re
import sys
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
FILES = {
    "techniques": ("techniques.json", ["id", "name", "tactics", "platforms", "summary", "url", "mechanismIds", "scenarioIds", "lastVerified"]),
    "scenarios": ("scenarios.json", ["id", "title", "summary", "startingPosition", "environment", "techniqueIds", "mechanismIds", "assumptions", "lastVerified"]),
    "mechanisms": ("mechanisms.json", ["id", "name", "summary", "goal", "howItWorks", "example", "implementation", "detection", "limitations", "projectIds", "techniqueIds", "scenarioIds", "sources", "lastVerified"]),
    "projects": ("projects.json", ["id", "name", "description", "useCases", "categories", "platforms", "protocols", "documentationUrl", "license", "maintenance", "mechanismIds", "scenarioIds", "sources", "lastVerified"]),
}

errors = []
catalog = {}

for key, (filename, required) in FILES.items():
    path = ROOT / "data" / filename
    try:
        with path.open("r", encoding="utf-8") as handle:
            entries = json.load(handle)
    except json.JSONDecodeError as exc:
        errors.append(f"{filename}: invalid JSON at line {exc.lineno}: {exc.msg}")
        continue
    except FileNotFoundError:
        errors.append(f"{filename}: missing file")
        continue
    if not isinstance(entries, list):
        errors.append(f"{filename}: top-level JSON value must be an array")
        continue

    catalog[key] = entries
    seen = set()
    for index, entry in enumerate(entries):
        prefix = f"{filename}[{index}]"
        if not isinstance(entry, dict):
            errors.append(f"{prefix}: entry must be an object")
            continue
        missing = [field for field in required if field not in entry]
        if missing:
            errors.append(f"{prefix}: missing required fields: {', '.join(missing)}")
        entry_id = entry.get("id")
        if not entry_id:
            errors.append(f"{prefix}: missing id")
        elif entry_id in seen:
            errors.append(f"{filename}: duplicate id '{entry_id}'")
        else:
            seen.add(entry_id)
        if "lastVerified" in entry and not re.fullmatch(r"\d{4}-\d{2}-\d{2}", str(entry["lastVerified"])):
            errors.append(f"{prefix}: lastVerified must be YYYY-MM-DD")
        for field in ("url", "repositoryUrl", "documentationUrl"):
            value = entry.get(field)
            if value:
                parsed = urlparse(value)
                if parsed.scheme not in ("http", "https") or not parsed.netloc:
                    errors.append(f"{prefix}: malformed URL in {field}: {value}")
        for source_index, source in enumerate(entry.get("sources", [])):
            if not isinstance(source, dict) or "label" not in source or "url" not in source:
                errors.append(f"{prefix}.sources[{source_index}]: source requires label and url")
            elif not re.match(r"^https?://[^\s]+$", str(source["url"])):
                errors.append(f"{prefix}.sources[{source_index}]: malformed source URL")

def id_set(key):
    return {entry["id"] for entry in catalog.get(key, [])}

relationships = [
    ("techniques", "mechanismIds", "mechanisms"),
    ("techniques", "scenarioIds", "scenarios"),
    ("scenarios", "techniqueIds", "techniques"),
    ("scenarios", "mechanismIds", "mechanisms"),
    ("scenarios", "projectIds", "projects"),
    ("mechanisms", "projectIds", "projects"),
    ("mechanisms", "techniqueIds", "techniques"),
    ("mechanisms", "scenarioIds", "scenarios"),
    ("projects", "mechanismIds", "mechanisms"),
    ("projects", "scenarioIds", "scenarios"),
]
for source_key, field, target_key in relationships:
    valid_ids = id_set(target_key)
    for entry in catalog.get(source_key, []):
        for ref in entry.get(field, []):
            if ref not in valid_ids:
                errors.append(f"{source_key}/{entry.get('id')}: broken {field} reference '{ref}'")

minimums = {"techniques": 15, "scenarios": 6, "mechanisms": 12, "projects": 8}
for key, minimum in minimums.items():
    if len(catalog.get(key, [])) < minimum:
        errors.append(f"{key}: initial catalog must contain at least {minimum} entries")

if errors:
    print("Catalog validation failed:")
    for error in errors:
        print(f"- {error}")
    sys.exit(1)

print(f"Catalog validation passed: {len(catalog['techniques'])} techniques, {len(catalog['scenarios'])} scenarios, {len(catalog['mechanisms'])} mechanisms, {len(catalog['projects'])} projects.")
