(async () => {
  try {
    const data = await Catalog.loadAll();
    const file = location.pathname.substring(location.pathname.lastIndexOf("/") + 1);
    if (file === "" || file === "index.html") initHome(data);
    else if (file === "techniques.html") initTechniques(data);
    else if (file === "scenarios.html") initScenarios(data);
    else if (file === "mechanisms.html") initMechanisms(data);
    else if (file === "projects.html") initProjects(data);
  } catch (error) {
    console.error("Catalog initialization failed:", error);
    document.querySelector("main").innerHTML = `<div class="empty" role="alert">The catalog could not be displayed. Check the browser console for details and ensure the site is served through a web server.</div>`;
  }

  function initHome(data) {
    const featured = data.scenarios.slice(0, 3);
    document.getElementById("featured-scenarios").innerHTML = featured.map(s =>
      `<a class="card" href="${Catalog.url("scenarios.html", s.id)}"><strong>${CatalogRender.escape(s.title)}</strong><span>${CatalogRender.escape(s.summary)}</span></a>`
    ).join("");
    document.getElementById("home-search").addEventListener("submit", event => {
      event.preventDefault();
      const q = document.getElementById("home-search-input").value.trim();
      location.href = Catalog.url("techniques.html") + (q ? "?q=" + encodeURIComponent(q) : "");
    });
  }

  function initTechniques(data) {
    const id = Catalog.currentId();
    if (id) return renderTechniqueDetail(id, data);
    const search = document.getElementById("catalog-search");
    const tactic = document.getElementById("tactic-filter");
    const platform = document.getElementById("platform-filter");
    const allTactics = [...new Set(data.techniques.flatMap(t => t.tactics || []))].sort();
    const allPlatforms = [...new Set(data.techniques.flatMap(t => t.platforms || []))].sort();
    tactic.innerHTML += allTactics.map(v => `<option>${CatalogRender.escape(v)}</option>`).join("");
    platform.innerHTML += allPlatforms.map(v => `<option>${CatalogRender.escape(v)}</option>`).join("");
    const params = new URL(location.href).searchParams;
    search.value = params.get("q") || "";
    const updateUrl = () => {
      const url = new URL(location.href);
      if (search.value) url.searchParams.set("q", search.value); else url.searchParams.delete("q");
      if (tactic.value) url.searchParams.set("tactic", tactic.value); else url.searchParams.delete("tactic");
      if (platform.value) url.searchParams.set("platform", platform.value); else url.searchParams.delete("platform");
      history.replaceState(null, "", url);
      renderTechniqueList();
    };
    tactic.value = params.get("tactic") || "";
    platform.value = params.get("platform") || "";
    function renderTechniqueList() {
      const exact = search.value.trim().toUpperCase();
      let results = data.techniques.filter(t =>
        CatalogSearch.techniqueMatches(t, CatalogSearch.query(search.value), data) &&
        (!tactic.value || (t.tactics || []).includes(tactic.value)) &&
        (!platform.value || (t.platforms || []).includes(platform.value))
      );
      if (/^T\d{4}(?:\.\d{3})?$/.test(exact)) results.sort((a,b) => (b.id.toUpperCase() === exact) - (a.id.toUpperCase() === exact));
      document.getElementById("result-count").textContent = `${results.length} technique${results.length === 1 ? "" : "s"}`;
      document.getElementById("technique-results").innerHTML = results.length ? results.map(t =>
        `<article class="catalog-row ${t.id.toUpperCase() === exact ? "exact-match" : ""}"><div><a href="${Catalog.url("techniques.html", t.id)}"><strong>${CatalogRender.escape(t.id)}</strong></a></div><div><h2><a href="${Catalog.url("techniques.html", t.id)}">${CatalogRender.escape(t.name)}</a></h2><p>${CatalogRender.escape(t.summary)}</p>${CatalogRender.tags(t.tactics)}</div><div>${CatalogRender.tags(t.platforms)}</div></article>`
      ).join("") : `<div class="empty">No techniques match your search or filters.</div>`;
    }
    search.addEventListener("input", updateUrl); tactic.addEventListener("change", updateUrl); platform.addEventListener("change", updateUrl);
    document.getElementById("reset-techniques").addEventListener("click", () => {
      search.value = ""; tactic.value = ""; platform.value = ""; updateUrl();
    });
    renderTechniqueList();
  }

  function renderTechniqueDetail(id, data) {
    const t = Catalog.byId(data.techniques, id);
    document.getElementById("page-title").textContent = t ? `${t.id} ${t.name}` : "Technique not found";
    if (!t) return CatalogRender.error(document.getElementById("detail"), "This technique ID is not in the catalog.");
    document.getElementById("detail").innerHTML = `<article class="detail"><a class="back-link" href="${Catalog.url("techniques.html")}">&larr; Back to catalog</a><div class="detail-grid"><div><p class="eyebrow">${CatalogRender.escape(t.tactics.join(" / "))}</p><h1>${CatalogRender.escape(t.name)}</h1><p>${CatalogRender.escape(t.summary)}</p><section><h2>Platforms</h2>${CatalogRender.tags(t.platforms)}</section><section><h2>Deception mechanisms</h2>${CatalogRender.relationshipLinks(t.mechanismIds, "mechanisms", "mechanisms.html", "name")}</section><section><h2>Related scenarios</h2>${CatalogRender.relationshipLinks(t.scenarioIds, "scenarios", "scenarios.html", "title")}</section></div><aside class="side-panel"><h2>References</h2><div class="links">${CatalogRender.external(t.url, "MITRE ATT&CK technique")}</div><p class="muted">Last verified: ${CatalogRender.escape(t.lastVerified)}</p></aside></div></article>`;
  }

  function initScenarios(data) {
    const id = Catalog.currentId();
    if (id) return renderScenarioDetail(id, data);
    document.getElementById("scenario-results").innerHTML = data.scenarios.map(s =>
      `<a class="card" href="${Catalog.url("scenarios.html", s.id)}"><strong>${CatalogRender.escape(s.title)}</strong><span>${CatalogRender.escape(s.summary)}</span>${CatalogRender.tags(s.environment)}</a>`
    ).join("");
  }
  function renderScenarioDetail(id, data) {
    const s = Catalog.byId(data.scenarios, id);
    document.getElementById("page-title").textContent = s ? s.title : "Scenario not found";
    if (!s) return CatalogRender.error(document.getElementById("detail"), "This scenario is not in the catalog.");
    const phases = (s.phases || []).map(p => `<div class="phase"><strong>${CatalogRender.escape(p.name)}</strong><div class="tag-list">${p.techniqueIds.map(tid => `<a class="tag" href="${Catalog.url("techniques.html", tid)}">${CatalogRender.escape(tid)}</a>`).join("")}</div>${CatalogRender.relationshipLinks(p.mechanismIds, "mechanisms", "mechanisms.html", "name")}</div>`).join("");
    document.getElementById("detail").innerHTML = `<article class="detail">${CatalogRender.back("scenarios.html")}<div class="detail-grid"><div><p class="eyebrow">${CatalogRender.escape(s.environment.join(" / "))}</p><h1>${CatalogRender.escape(s.title)}</h1><p>${CatalogRender.escape(s.summary)}</p><h2>Starting position</h2><p>${CatalogRender.escape(s.startingPosition)}</p><h2>Sequence</h2>${phases}<h2>Assumptions and limitations</h2><ul>${s.assumptions.map(v => `<li>${CatalogRender.escape(v)}</li>`).join("")}</ul></div><aside class="side-panel"><h2>ATT&CK techniques</h2>${CatalogRender.relationshipLinks(s.techniqueIds, "techniques", "techniques.html", "name")}<h2>Deception mechanisms</h2>${CatalogRender.relationshipLinks(s.mechanismIds, "mechanisms", "mechanisms.html", "name")}<h2>Projects</h2>${CatalogRender.relationshipLinks(s.projectIds || [], "projects", "projects.html", "name")}<p class="muted">Last verified: ${CatalogRender.escape(s.lastVerified)}</p></aside></div></article>`;
  }

  function initMechanisms(data) {
    const id = Catalog.currentId();
    if (id) return renderMechanismDetail(id, data);
    document.getElementById("mechanism-results").innerHTML = data.mechanisms.map(m =>
      `<a class="card" href="${Catalog.url("mechanisms.html", m.id)}"><strong>${CatalogRender.escape(m.name)}</strong><span>${CatalogRender.escape(m.summary)}</span>${CatalogRender.tags(m.goal)}</a>`
    ).join("");
  }
  function renderMechanismDetail(id, data) {
    const m = Catalog.byId(data.mechanisms, id);
    document.getElementById("page-title").textContent = m ? m.name : "Mechanism not found";
    if (!m) return CatalogRender.error(document.getElementById("detail"), "This mechanism is not in the catalog.");
    const section = (title, value) => `<section><h2>${title}</h2><p>${CatalogRender.escape(value)}</p></section>`;
    const list = (title, values) => `<section><h2>${title}</h2><ul>${values.map(v => `<li>${CatalogRender.escape(v)}</li>`).join("")}</ul></section>`;
    document.getElementById("detail").innerHTML = `<article class="detail">${CatalogRender.back("mechanisms.html")}<div class="detail-grid"><div><p class="eyebrow">${CatalogRender.escape(m.goal.join(" / "))}</p><h1>${CatalogRender.escape(m.name)}</h1>${section("Purpose", m.summary)}${section("How it works", m.howItWorks)}${section("Example", m.example)}${list("Implementation options", m.implementation)}${section("Detection and alerting", m.detection)}${list("Limitations and considerations", m.limitations)}</div><aside class="side-panel"><h2>ATT&CK techniques</h2>${CatalogRender.relationshipLinks(m.techniqueIds, "techniques", "techniques.html", "name")}<h2>Scenarios</h2>${CatalogRender.relationshipLinks(m.scenarioIds, "scenarios", "scenarios.html", "title")}<h2>Related projects</h2>${CatalogRender.relationshipLinks(m.projectIds, "projects", "projects.html", "name")}<h2>Sources</h2><div class="links">${m.sources.map(s => CatalogRender.external(s.url, s.label)).join("")}</div><p class="muted">Last verified: ${CatalogRender.escape(m.lastVerified)}</p></aside></div></article>`;
  }

  function initProjects(data) {
    const id = Catalog.currentId();
    if (id) return renderProjectDetail(id, data);
    document.getElementById("project-results").innerHTML = data.projects.map(p =>
      `<a class="card" href="${Catalog.url("projects.html", p.id)}"><strong>${CatalogRender.escape(p.name)}</strong><span>${CatalogRender.escape(p.description)}</span>${CatalogRender.tags(p.categories)}</a>`
    ).join("");
  }
  function renderProjectDetail(id, data) {
    const p = Catalog.byId(data.projects, id);
    document.getElementById("page-title").textContent = p ? p.name : "Project not found";
    if (!p) return CatalogRender.error(document.getElementById("detail"), "This project is not in the catalog.");
    const repositoryLink = p.repositoryUrl ? CatalogRender.external(p.repositoryUrl, "Source repository") : "";
    document.getElementById("detail").innerHTML = `<article class="detail">${CatalogRender.back("projects.html")}<div class="detail-grid"><div><p class="eyebrow">${CatalogRender.escape(p.categories.join(" / "))}</p><h1>${CatalogRender.escape(p.name)}</h1><p>${CatalogRender.escape(p.description)}</p><h2>Primary use cases</h2><ul>${p.useCases.map(v => `<li>${CatalogRender.escape(v)}</li>`).join("")}</ul><h2>Platforms and protocols</h2>${CatalogRender.tags([...(p.platforms || []), ...(p.protocols || [])])}<h2>Maintenance note</h2><p>${CatalogRender.escape(p.maintenance)}</p></div><aside class="side-panel"><h2>Links</h2><div class="links">${repositoryLink}${p.documentationUrl ? CatalogRender.external(p.documentationUrl, "Documentation") : ""}</div><p><strong>License:</strong> ${CatalogRender.escape(p.license)}</p><h2>Mechanisms</h2>${CatalogRender.relationshipLinks(p.mechanismIds, "mechanisms", "mechanisms.html", "name")}<h2>Scenarios</h2>${CatalogRender.relationshipLinks(p.scenarioIds, "scenarios", "scenarios.html", "title")}<p class="muted">Last verified: ${CatalogRender.escape(p.lastVerified)}</p></aside></div></article>`;
  }
})();
