window.Catalog = window.Catalog || {};

Catalog.basePath = (() => {
  const path = window.location.pathname;
  const file = path.substring(path.lastIndexOf("/") + 1);
  return file && file.includes(".") ? path.slice(0, -(file.length)) : path.endsWith("/") ? path : path + "/";
})();

Catalog.url = (page, id) => Catalog.basePath + page + (id ? "?id=" + encodeURIComponent(id) : "");
Catalog.fetchJson = async (name) => {
  const response = await fetch(Catalog.basePath + "data/" + name + ".json");
  if (!response.ok) throw new Error("Unable to load " + name + " catalog data");
  return response.json();
};
Catalog.loadAll = async () => {
  const [techniques, scenarios, mechanisms, projects] = await Promise.all([
    Catalog.fetchJson("techniques"), Catalog.fetchJson("scenarios"),
    Catalog.fetchJson("mechanisms"), Catalog.fetchJson("projects")
  ]);
  Catalog.data = { techniques, scenarios, mechanisms, projects };
  return Catalog.data;
};
Catalog.byId = (items, id) => items.find(item => item.id === id);
Catalog.currentId = () => new URL(window.location.href).searchParams.get("id");
