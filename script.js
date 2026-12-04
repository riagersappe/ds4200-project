// Embed the Altair charts exported from the group's notebooks.
const charts = {1:spec1, 2:spec2, 3:spec3, 5:spec5, 6:spec6, 8:spec8};
const loadedCharts = new Set();
function loadChart(article) {
  // Load Tableau only after its visualization tab becomes visible.
  const frame = article.querySelector('iframe[data-src]');
  if (frame && !frame.hasAttribute('src')) {
    frame.src = frame.dataset.src;
  }
  const target = article.querySelector('.chart[id^="viz"]');
  if (!target || loadedCharts.has(target.id)) return;
  const spec = charts[Number(target.id.slice(3))];
  loadedCharts.add(target.id);
  vegaEmbed('#' + target.id, spec, {actions: false}).catch(error => {
    loadedCharts.delete(target.id);
    target.textContent = 'Chart could not load. Check your internet connection.';
    console.error(error);
  });
}

