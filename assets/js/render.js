window.CatalogRender = {
  escape(value) {
    const element = document.createElement("div");
    element.textContent = value == null ? "" : String(value);
    return element.innerHTML;
  },
  tags(values) { return `<div class="tag-list">${(values || []).map(v => `<span class="tag">${this.escape(v)}</span>`).join("")}</div>`; },
  links(items, page, idField = "id", labelField = "name") {
    if (!items || !items.length) return '<p class="muted">None documented.</p>';
    return `<div class="links">${items.map(item => `<a href="${Catalog.url(page, item[idField])}">${this.escape(item[labelField] || item[idField])}</a>`).join("")}</div>`;
  },
  relationshipLinks(ids, collectionName, page, labelField) {
    const collection = Catalog.data[collectionName] || [];
    return this.links(ids.map(id => Catalog.byId(collection, id)).filter(Boolean), page, "id", labelField);
  },
  external(url, label) {
    return `<a href="${this.escape(url)}" target="_blank" rel="noopener noreferrer">${this.escape(label)} (opens in a new tab)</a>`;
  },
  back(page) { return `<a class="back-link" href="${Catalog.url(page)}">&larr; Back to catalog</a>`; },
  error(container, message) {
    container.innerHTML = `<div class="empty" role="alert">${this.escape(message)}</div>`;
  }
};
