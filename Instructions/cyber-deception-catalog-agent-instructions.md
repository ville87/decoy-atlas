# Agent Instructions: Build an Open-Source Cyber Deception Catalog

## 1. Project objective

Build a small, maintainable, open-source web application that helps
defenders identify practical deception opportunities for known attacker
behaviors and MITRE ATT&CK techniques.

The application is a **reference catalog and decision-support tool**,
not a honeypot deployment platform. It explains what deception
mechanisms can be used, what they are intended to detect or achieve, how
they can be implemented at a high level, and which open-source projects
may help.

The finished application must be a static website that can be hosted on
**GitHub Pages**. It must not require a backend, database,
authentication service, server-side runtime, or external API at runtime.

Use concise, technically useful explanations. Avoid marketing language,
generic cybersecurity filler, and long essays.

## 2. Primary user journeys

Support these user journeys:

1.  A user searches for a MITRE ATT&CK technique by ID, name, or keyword
    and sees the deception mechanisms associated with it.
2.  A user browses a curated list of attacker scenarios, selects one,
    and sees its constituent ATT&CK techniques and relevant deception
    mechanisms.
3.  A user opens a deception mechanism to understand its purpose, basic
    implementation, examples, detection/alerting considerations,
    limitations, and related projects.
4.  A user browses an open-source project catalog to find tools that can
    implement or support specific deception mechanisms.
5.  A user follows links to authoritative ATT&CK pages, project
    repositories, and provider documentation.

## 3. Technology and deployment constraints

### Required

-   Static HTML, CSS, and JavaScript.
-   Deployable directly to GitHub Pages.
-   No backend or database.
-   No build step should be required for the basic application to run.
-   All catalog content must be stored locally in version-controlled
    JSON or JavaScript data files.
-   Must work when served from a GitHub Pages project subpath, not only
    from the domain root.
-   Responsive layout for desktop, tablet, and mobile.
-   Support modern evergreen browsers.
-   Provide a clear README with local preview and GitHub Pages
    deployment instructions.

### Preferred implementation

Use vanilla HTML, CSS, and JavaScript unless there is a compelling
reason to introduce a framework. Keep the project easy for contributors
to understand and edit.

Suggested structure:

``` text
/
├── index.html
├── scenarios.html
├── techniques.html
├── projects.html
├── mechanism.html
├── assets/
│   ├── css/
│   │   └── styles.css
│   ├── js/
│   │   ├── app.js
│   │   ├── search.js
│   │   ├── render.js
│   │   └── data-loader.js
│   └── icons/
├── data/
│   ├── techniques.json
│   ├── scenarios.json
│   ├── mechanisms.json
│   └── projects.json
├── README.md
├── CONTRIBUTING.md
└── LICENSE
```

You may adjust this structure if the result is simpler, but keep content
separate from presentation and make it straightforward to add entries.

Avoid dependencies on external services for core functionality. If a
library is used, explain why, pin or otherwise manage its version
appropriately, and ensure the site still degrades gracefully if optional
external resources are unavailable.

## 4. Information architecture and pages

### 4.1 Home page

The home page should explain the purpose of the catalog in a few
sentences and provide three prominent ways to explore:

-   Search MITRE ATT&CK techniques.
-   Browse attacker scenarios.
-   Browse open-source deception projects.

Include a prominent search field that searches techniques and optionally
mechanism/scenario names and keywords.

Show a small selection of featured scenarios or recently added catalog
entries, but do not make the home page a long dashboard.

### 4.2 Technique catalog

Create a searchable and filterable catalog of MITRE ATT&CK techniques.

Each technique entry must include:

-   ATT&CK technique ID, e.g. `T1039`.
-   Technique name.
-   Tactic or tactics, where applicable.
-   Short description of the attacker behavior, written in original
    concise wording.
-   Platform(s), if relevant.
-   Link to the official MITRE ATT&CK technique page.
-   Associated scenarios.
-   Associated deception mechanisms.

Search requirements:

-   Case-insensitive substring search.
-   Search by technique ID, technique name, description, tactic, and
    relevant keywords.
-   Search should update results without a page reload.
-   Empty and no-results states must be clear.
-   If a user enters an exact technique ID, make the matching technique
    especially easy to identify.
-   Filters may include tactic, platform, and whether deception
    mechanisms are documented.

Do not attempt to reproduce the entire MITRE ATT&CK knowledge base in
the initial version. Start with a curated set of techniques relevant to
deception. Design the data model so the catalog can be expanded later.

### 4.3 Scenario catalog

Create a curated catalog of recognizable attacker scenarios. A scenario
represents a sequence or cluster of attacker behaviors, normally
involving multiple ATT&CK techniques.

Each scenario should include:

-   Scenario title.
-   Short summary of the assumed situation and attacker objective.
-   Initial access/starting position, where useful (e.g. compromised
    workstation, external unauthenticated actor, compromised cloud
    identity).
-   Environment or technology context (e.g. Windows/AD, file services,
    Microsoft 365, cloud, Linux, web application).
-   Relevant ATT&CK technique IDs.
-   Deception mechanisms recommended for the scenario.
-   Optional sequence or phases, if this improves understanding.
-   Important assumptions and limitations.

Scenario pages should show the associated techniques and deception
mechanisms as linked items. Users must be able to navigate from a
scenario to each technique, mechanism, and relevant project.

Include at least these initial scenarios:

1.  **Compromised workstation searching network shares**
    -   Attacker has execution on a domain-joined workstation and
        searches accessible file shares for sensitive data, credentials,
        backups, or business documents.
    -   Candidate ATT&CK techniques include T1135 (Network Share
        Discovery), T1039 (Data from Network Shared Drive), and T1083
        (File and Directory Discovery).
    -   Potential deception: decoy shares, decoy directories,
        honeyfiles, decoy credentials in files, decoy file server,
        monitored access to sensitive-looking paths.
2.  **Compromised workstation discovering privileged identities**
    -   Attacker enumerates users, groups, service accounts, privileged
        groups, and service principal names.
    -   Candidate techniques should be verified against the current
        ATT&CK knowledge base before inclusion.
    -   Potential deception: decoy administrator/service accounts, decoy
        groups, honeycredentials, decoy SPNs, monitored LDAP queries
        where technically feasible.
3.  **Credential discovery and credential reuse**
    -   Attacker searches endpoints, files, scripts, configuration
        stores, and memory for credentials and then attempts to use
        them.
    -   Candidate techniques should be verified against ATT&CK.
    -   Potential deception: fake credentials, honeytokens, decoy
        configuration files, monitored authentication attempts.
4.  **Internal network and service discovery**
    -   Attacker identifies hosts, services, shares, remote management
        interfaces, and databases.
    -   Potential deception: decoy hosts, decoy services, fake network
        shares, fake databases, DNS canaries, monitored connections.
5.  **Cloud credential and resource discovery**
    -   Attacker with access to a cloud identity explores resources,
        secrets, storage, and management interfaces.
    -   Potential deception: decoy cloud keys, fake secrets, decoy
        storage objects, monitored canary resources, decoy service
        principals where safe and supported.
6.  **Web application and API reconnaissance**
    -   Attacker probes an application or API for endpoints,
        administrative paths, credentials, and sensitive resources.
    -   Potential deception: decoy endpoints, fake API keys, canary
        URLs, decoy administrative resources, monitored access to
        non-production traps.
7.  **Ransomware preparation and impact**
    -   Attacker explores backup infrastructure, file shares,
        virtualization, and recovery systems before attempting impact.
    -   Potential deception: decoy backup shares, decoy backup
        credentials, fake management interfaces, decoy files and
        monitored access to recovery infrastructure.

Treat these as initial editorial content, not as unquestionable facts.
Verify ATT&CK IDs, names, and mappings against the official source.

### 4.4 Deception mechanism catalog

This is the core of the application.

A deception mechanism is a reusable defensive technique that can be
associated with one or more ATT&CK techniques and scenarios.

Each mechanism should have a dedicated detail view or expandable detail
panel containing:

-   **Name:** short and descriptive.
-   **Purpose:** one or two sentences explaining what it is intended to
    detect, observe, delay, or disrupt.
-   **How it works:** concise technical explanation of the mechanism.
-   **Example:** a concrete example grounded in a realistic environment.
-   **Implementation options:** practical ways to implement it,
    including relevant operating system or service features.
-   **Detection and alerting:** what event or interaction is monitored,
    where telemetry is generated, and how an alert could be raised.
-   **Relevant projects:** links to catalog entries for tools that can
    implement or support it.
-   **Limitations / considerations:** important caveats such as false
    positives, telemetry gaps, operational overhead, attacker
    discoverability, or the fact that a token may only trigger when used
    rather than when merely discovered.
-   **Related ATT&CK techniques:** linked technique IDs.

Keep each mechanism concise. Prefer short paragraphs and bullets. Do not
write generic descriptions that could apply to any security control.

Potential mechanism types to include:

-   Decoy user accounts / honey accounts.
-   Decoy privileged accounts and groups.
-   Honeycredentials and fake secrets.
-   Honeyfiles / decoy documents.
-   Decoy directories and file-system objects.
-   Decoy network shares.
-   Decoy hosts and servers.
-   Decoy network services (e.g. SMB, SSH, RDP, HTTP, databases).
-   Decoy cloud resources and access keys.
-   Canary URLs and DNS tokens.
-   Decoy API endpoints and API keys.
-   Decoy service principal names and Kerberos-related traps, where
    appropriate.
-   Decoy database records or tables.
-   Decoy backup infrastructure and backup artifacts.
-   Browser, endpoint, or configuration artifacts that canary-token
    access.
-   Deception through endpoint or network telemetry designed to detect
    interaction with planted artifacts.

Do not imply that every mechanism detects every stage of an attack. Be
explicit about the trigger: discovery, enumeration, attempted access,
successful access, file opening, credential use, or outbound callback.

### 4.5 Open-source project catalog

Create a separate page listing relevant open-source deception projects.

Each project entry should include:

-   Project name.
-   Short description.
-   Primary use case.
-   Type(s) of deception supported.
-   Supported platforms or protocols, where known.
-   Project status or maintenance note, if verifiable.
-   Link to source repository.
-   Link to official documentation or project website, if available.
-   Related deception mechanisms.
-   Related scenarios.

Keep descriptions short and factual. Do not claim a project supports a
capability unless that capability is documented in its own repository or
official documentation.

Seed the catalog with candidate projects such as the following, but
verify each project's current existence, repository URL, license,
capabilities, and maintenance status before publishing:

-   **Canarytokens** --- creation of callback-based tokens such as
    document, DNS, and URL canaries; distinguish the open-source project
    from the hosted service.
-   **OpenCanary** --- multi-protocol network honeypot.
-   **DCEPT** --- Active Directory honeytoken-related tooling; verify
    current compatibility and maintenance status.
-   **PhantomFS** --- Windows decoy/virtual file-system approach; verify
    project status and exact behavior.
-   **Cowrie** --- SSH and Telnet honeypot.
-   **Conpot** --- industrial control system honeypot.
-   **Heralding** --- credential-catching honeypot for network services.
-   **T-Pot** --- multi-honeypot platform/distribution; clarify that it
    is a platform rather than a single deception mechanism.
-   **Thinkst Canarytokens** --- include the project/service distinction
    carefully; do not describe the commercial Canary product as open
    source.
-   **Other relevant projects** discovered during research.

The catalog should support projects that are useful for deception even
if they are not full honeypots. Clearly label project type, for example:

-   Honeytoken generator/service.
-   Network honeypot.
-   Endpoint/file-system deception.
-   AD/identity deception.
-   Cloud deception.
-   Honeypot orchestration/platform.
-   Detection/monitoring integration.

### 4.6 About / methodology page (optional but recommended)

Explain:

-   What cyber deception is.
-   Difference between a honeypot, honeytoken, decoy asset, and canary.
-   Difference between detecting discovery, access, and subsequent use.
-   How ATT&CK mappings are selected.
-   That mappings and product capabilities are indicative and need
    validation in the target environment.
-   How users can contribute corrections or new entries.

## 5. Content quality and research rules

Content accuracy is more important than catalog size.

-   Use the official MITRE ATT&CK website as the authority for technique
    IDs, names, tactics, and technique descriptions.
-   Link to the relevant official ATT&CK page for every technique.
-   Verify project capabilities using the project's own repository,
    documentation, or official website.
-   Link directly to the repository and documentation where possible.
-   Record a `lastVerified` date for project details and, where useful,
    technique metadata.
-   Do not invent project features, supported protocols, integrations,
    or maintenance status.
-   Clearly distinguish a project that is open source from a hosted
    commercial service.
-   Do not use a project name as proof that it is maintained or
    production-ready.
-   Prefer concise original summaries over copied text.
-   Attribute external sources and include source links in the relevant
    entry.
-   If information is uncertain, say so explicitly rather than
    presenting it as fact.

Do not scrape or bundle large portions of third-party databases without
checking their license and attribution requirements. If using the MITRE
ATT&CK STIX/TAXII data or another dataset, follow its license and
attribution requirements and document the data source.

## 6. Suggested data model

Use JSON files with stable IDs and references between entries. Avoid
duplicating the full text of mechanisms in every technique or scenario.

Example `techniques.json`:

``` json
[
  {
    "id": "T1039",
    "name": "Data from Network Shared Drive",
    "tactics": ["Collection"],
    "platforms": ["Windows", "Linux", "macOS"],
    "summary": "An adversary collects data from network shared drives.",
    "keywords": ["SMB", "file share", "network drive", "documents"],
    "url": "https://attack.mitre.org/techniques/T1039/",
    "mechanismIds": ["decoy-network-share", "honeyfile", "decoy-credentials"],
    "scenarioIds": ["compromised-workstation-file-share-discovery"],
    "lastVerified": "YYYY-MM-DD"
  }
]
```

Example `mechanisms.json`:

``` json
[
  {
    "id": "decoy-network-share",
    "name": "Decoy network share",
    "summary": "A deliberately planted file share designed to attract unauthorized discovery or access.",
    "goal": ["detect", "observe"],
    "howItWorks": "Create a share containing synthetic but plausible directory and file names. Monitor share enumeration and access to the share and its contents.",
    "example": "A file server exposes a decoy share named Finance-Archive containing synthetic financial documents. Access by an ordinary workstation is treated as suspicious and investigated.",
    "implementation": [
      "Create a dedicated decoy share with tightly controlled access.",
      "Enable suitable SMB and file-system auditing.",
      "Forward events to a SIEM and alert on access to the decoy share."
    ],
    "detection": "Monitor relevant SMB share access and file access events. Correlate the event with source host, account, requested path, and timestamp.",
    "limitations": [
      "A share that is visible to many users may generate legitimate access or noise.",
      "Share enumeration and file access require different telemetry.",
      "A decoy share must not contain real sensitive information or provide a path into production systems."
    ],
    "projectIds": ["opencanary"],
    "techniqueIds": ["T1135", "T1039"],
    "scenarioIds": ["compromised-workstation-file-share-discovery"],
    "sources": [
      {
        "label": "Relevant technical documentation",
        "url": "https://example.invalid/"
      }
    ],
    "lastVerified": "YYYY-MM-DD"
  }
]
```

Example `scenarios.json`:

``` json
[
  {
    "id": "compromised-workstation-file-share-discovery",
    "title": "Compromised workstation searching network shares",
    "summary": "An attacker with execution on an internal workstation searches accessible network shares for sensitive information, credentials, and backups.",
    "startingPosition": "Compromised domain-joined Windows workstation",
    "environment": ["Windows", "Active Directory", "SMB"],
    "techniqueIds": ["T1135", "T1039", "T1083"],
    "mechanismIds": [
      "decoy-network-share",
      "honeyfile",
      "decoy-credentials",
      "decoy-file-server"
    ],
    "phases": [
      {
        "name": "Discover shares",
        "techniqueIds": ["T1135"],
        "mechanismIds": ["decoy-network-share", "decoy-file-server"]
      },
      {
        "name": "Enumerate directories and files",
        "techniqueIds": ["T1083"],
        "mechanismIds": ["decoy-network-share", "honeyfile"]
      },
      {
        "name": "Collect interesting files",
        "techniqueIds": ["T1039"],
        "mechanismIds": ["honeyfile", "decoy-credentials"]
      }
    ],
    "assumptions": [
      "The attacker can access at least one internal workstation.",
      "The organization uses SMB file shares."
    ],
    "lastVerified": "YYYY-MM-DD"
  }
]
```

Example `projects.json`:

``` json
[
  {
    "id": "opencanary",
    "name": "OpenCanary",
    "description": "An open-source multi-protocol network honeypot.",
    "useCases": ["Detect interaction with decoy network services"],
    "categories": ["network-honeypot"],
    "platforms": ["Linux"],
    "protocols": ["Verify from current project documentation"],
    "repositoryUrl": "https://github.com/thinkst/opencanary",
    "documentationUrl": "https://github.com/thinkst/opencanary",
    "license": "Verify from repository",
    "maintenance": "Verify from recent repository activity",
    "mechanismIds": ["decoy-network-service", "decoy-file-server"],
    "scenarioIds": ["compromised-workstation-file-share-discovery"],
    "sources": [
      {
        "label": "Source repository",
        "url": "https://github.com/thinkst/opencanary"
      }
    ],
    "lastVerified": "YYYY-MM-DD"
  }
]
```

These are illustrative schemas. Improve them where necessary, but retain
stable IDs and references between data files. Validate all JSON before
rendering.

## 7. User interface and interaction requirements

### General visual direction

-   Clean, restrained, technical reference-site design.
-   Prioritize readability and information density over decoration.
-   Use a consistent navigation bar with links to Home, Techniques,
    Scenarios, Projects, and About.
-   Use clear headings, compact cards, tags, and tables where
    appropriate.
-   Avoid excessive animations, gradients, oversized hero sections, and
    unnecessary visual effects.
-   Use accessible color contrast and visible keyboard focus.
-   Do not rely on color alone to communicate meaning.
-   External links should be clearly identified and open safely.

### Search behavior

-   Search should be fast and client-side.
-   Search should work across technique ID/name/keywords and optionally
    related mechanism and scenario names.
-   Highlight or otherwise clearly identify matching terms if practical.
-   Preserve the search query in the URL where useful, so a result can
    be bookmarked or shared.
-   Provide a clear action to reset search and filters.

### Navigation and linking

-   Every technique, scenario, mechanism, and project should have a
    stable URL or addressable detail view.
-   Use URL query parameters or hash routing if necessary to support
    static hosting.
-   Directly opening or refreshing a detail URL on GitHub Pages must
    work.
-   All relationships must be navigable in both directions where
    relevant:
    -   Technique → mechanisms and scenarios.
    -   Scenario → techniques and mechanisms.
    -   Mechanism → techniques, scenarios, and projects.
    -   Project → mechanisms and scenarios.

### Accessibility

-   Use semantic HTML.
-   All controls must be keyboard accessible.
-   Search fields must have labels.
-   Use appropriate heading hierarchy.
-   Provide useful link text and focus indicators.
-   Avoid inaccessible custom controls.

## 8. Security and operational boundaries

This is a defensive reference application. Its content should help
defenders design and understand deception controls.

-   Do not build functionality that deploys honeypots, creates AD
    accounts, modifies cloud environments, or changes customer
    infrastructure.
-   Do not collect user searches or personal data.
-   Do not include API keys, credentials, or secrets in the repository.
-   Do not make runtime calls to third-party services for core catalog
    data.
-   Treat external project descriptions and links as untrusted content;
    render text safely and avoid injecting raw HTML from JSON.
-   Do not include real credentials or real sensitive information in
    examples. Use clearly fake placeholders and synthetic data.
-   Explain that decoys must be isolated and must not expose real
    production data or create an unintended route into production.
-   Explain that alerting depends on correct telemetry collection,
    configuration, and monitoring integration; creating a decoy alone
    does not guarantee an alert.

## 9. Contribution and maintenance

Create a `CONTRIBUTING.md` that explains how to add:

-   A new ATT&CK technique.
-   A new scenario.
-   A new deception mechanism.
-   A new open-source project.

Include rules for stable IDs, source links, verification dates, concise
writing, and relationship references.

Add a lightweight validation script if practical. It should check:

-   JSON syntax.
-   Duplicate IDs.
-   Broken internal references between techniques, scenarios,
    mechanisms, and projects.
-   Required fields.
-   Malformed or missing external URLs.

The validation script may use a development-time runtime such as Python
or Node, but the deployed application must remain static and must not
require that runtime.

## 10. Initial content requirements

The first working release should contain:

-   At least 15 verified ATT&CK techniques relevant to deception
    opportunities.
-   At least 6 attacker scenarios, including the seven suggested
    scenarios where feasible; if not, prioritize the first six and
    document the omission.
-   At least 12 distinct deception mechanisms.
-   At least 8 verified open-source projects or clearly labelled
    project/service entries.
-   Meaningful links between all these entries.
-   No placeholder links, fake project capabilities, or unverified
    claims presented as facts.

Prioritize quality and useful cross-linking over hitting a numerical
target. If a project or technique cannot be verified, do not silently
invent details to fill the catalog.

## 11. Acceptance criteria

The project is complete when all of the following are true:

1.  It runs locally by serving the static files.
2.  It can be published to GitHub Pages without a backend.
3.  The application works from a GitHub Pages project subpath.
4.  The technique search supports ID, name, and keyword searches.
5.  Users can browse scenarios and see their associated ATT&CK
    techniques and deception mechanisms.
6.  Users can browse the project catalog and open the relevant external
    repository/documentation links.
7.  Users can navigate between techniques, scenarios, mechanisms, and
    projects.
8.  Direct links and browser refresh work on detail views.
9.  The content is stored separately from UI code and can be extended
    without modifying rendering logic.
10. The site works on desktop and mobile and is keyboard accessible.
11. The README explains local preview, content structure, validation,
    and GitHub Pages deployment.
12. The initial content is source-checked and includes verification
    dates.
13. No backend, account, database, or runtime API dependency is
    required.

## 12. Suggested implementation order

Work in these stages and keep the application runnable at the end of
each stage:

1.  Create the static site skeleton, shared navigation, styling, and
    GitHub Pages-compatible URL handling.
2.  Define and validate the JSON data model.
3.  Implement technique search and technique detail views.
4.  Implement the deception mechanism catalog and cross-linking.
5.  Implement scenario browsing and scenario detail views.
6.  Implement the open-source project catalog and project detail views.
7.  Add source links, verification dates, and content validation.
8.  Add accessibility, responsive behavior, empty states, and error
    handling.
9.  Write README and contribution documentation.
10. Test local hosting and GitHub Pages project-subpath deployment.

Do not stop after producing mockups or static sample cards. Deliver a
working application with real, source-verified starter content.

## 13. Final deliverables

Provide:

-   Complete source code.
-   Static website ready for GitHub Pages.
-   Starter catalog content in separate data files.
-   README with deployment instructions.
-   CONTRIBUTING guide.
-   License file (choose an appropriate permissive open-source license,
    or ask the owner if the choice is unclear).
-   Validation script and instructions, if implemented.
-   A short summary of architectural decisions, content sources, and any
    unverified or intentionally deferred items.

Before finishing, run the validation checks and manually test the main
user journeys.
