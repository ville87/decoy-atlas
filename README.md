# Decoy Atlas

A static, client-side reference catalog for mapping MITRE ATT&CK behaviors to defensive deception mechanisms and open-source tools. It is not a honeypot deployment platform.

## Preview locally

The application loads local JSON with `fetch()`, so serve it through an HTTP server:

```powershell
cd D:\DEV\DeceptionProject
python -m http.server 8000
```

Open `http://localhost:8000/`. Navigate to Techniques, Scenarios, Mechanisms, or Projects and open a detail view to test routing.

## Publish with GitHub Pages

1. Commit the repository to GitHub.
2. Open repository Settings, then Pages.
3. Choose **Deploy from a branch**, select the default branch and `/ (root)`, then save.
4. Wait for the Pages deployment to complete.

The site uses relative data paths and query-string detail URLs (`techniques.html?id=T1039`), so it works at a domain root and in a GitHub Pages project subpath. No build step is required.

## Content structure

- `data/techniques.json` - curated ATT&CK technique entries.
- `data/scenarios.json` - recognizable attacker scenarios.
- `data/mechanisms.json` - reusable deception mechanisms.
- `data/projects.json` - open-source tools and clearly labeled commercial/platform entries.

Stable string IDs connect the four catalogs. Ordinary entries can be added without changing presentation logic.

## Validation

```powershell
python scripts\validate_catalog.py
# Native Windows alternative:
powershell -ExecutionPolicy Bypass -File scripts\validate_catalog.ps1
```

The dependency-free validator checks JSON syntax, duplicate IDs, required fields, relationships, and external URL syntax.

## Architecture

- Vanilla HTML, CSS, and JavaScript.
- Local JSON files; no backend or database.
- Query parameters provide refreshable, bookmarkable detail URLs.
- Catalog text is escaped before rendering.
- MITRE ATT&CK is the authority for technique names and IDs.
- Project capabilities are based on repositories or official documentation; uncertain status is stated rather than inferred.

See [CONTRIBUTING.md](CONTRIBUTING.md) for maintenance rules.