window.CatalogSearch = {
  query(input) {
    return (input || "").trim().toLowerCase();
  },
  techniqueMatches(technique, query, data) {
    if (!query) return true;
    const mechanismNames = (technique.mechanismIds || []).map(id => Catalog.byId(data.mechanisms, id)?.name).filter(Boolean).join(" ");
    const scenarioNames = (technique.scenarioIds || []).map(id => Catalog.byId(data.scenarios, id)?.title).filter(Boolean).join(" ");
    return [technique.id, technique.name, technique.summary, ...(technique.tactics || []),
      ...(technique.platforms || []), ...(technique.keywords || []), mechanismNames, scenarioNames]
      .join(" ").toLowerCase().includes(query);
  }
};
