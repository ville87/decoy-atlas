# Contributing

## General rules

- Keep entries concise and technically useful.
- Use original wording rather than copied marketing or vendor text.
- Add a `lastVerified` date (`YYYY-MM-DD`) to every entry.
- Verify IDs, names, URLs, licenses, and capabilities in their authoritative source.
- Never include real credentials or sensitive examples.
- Clearly distinguish open-source projects, commercial services, and orchestration platforms.

## Stable IDs

Use lowercase, hyphen-separated IDs for mechanisms, scenarios, and projects, for example `decoy-network-share`. Technique IDs remain official ATT&CK IDs such as `T1039`.

Do not rename an existing ID. Add aliases or keywords instead if terminology changes.

## Adding a technique

Add an entry to `data/techniques.json` with ID, name, tactics, platforms, summary, keywords, official ATT&CK URL, mechanism IDs, scenario IDs, and verification date. Add only techniques whose deception mapping is useful and defensible.

## Adding a scenario

Add an entry to `data/scenarios.json`. Include a starting position, environment, ATT&CK IDs, mechanisms, assumptions, phases if useful, and relevant projects. Keep the scenario operationally realistic and avoid claiming that every mechanism detects every phase.

## Adding a mechanism

Add an entry to `data/mechanisms.json`. Include purpose, how it works, a synthetic example, implementation options, detection and alerting telemetry, limitations, relationship IDs, source links, and a verification date. Give example artifacts plausible names without obvious deception markers. Where verified, include specific configuration settings, event IDs, and prerequisites, linking to authoritative documentation. State the actual trigger: discovery, access, file opening, credential use, or callback.

## Adding a project

Add an entry to `data/projects.json`. Verify the repository URL, license, capabilities, supported platforms/protocols, and maintenance state against the project's own repository or official documentation. Use empty `repositoryUrl` only for a clearly identified commercial service. Do not call a project maintained or open source without evidence.

## Validation

```powershell
python scripts\validate_catalog.py
powershell -ExecutionPolicy Bypass -File scripts\validate_catalog.ps1
```

Also serve the site locally and manually open at least one technique, scenario, mechanism, and project detail view.
