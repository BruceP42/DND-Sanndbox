// js/unified-renderer/tableRenderer.js
// version V1.0
export function renderTable(domain, dataset, options = {}) {
  if (!Array.isArray(dataset) || dataset.length === 0) {
    return `<div class="table-empty">No entries available</div>`;
  }

  // Generate columns from schema or options
  const columns = options.columns || Object.keys(dataset[0]);
  
  const headerHtml = columns.map(c => `<th>${c}</th>`).join('');
  const rowsHtml = dataset.map(entry => {
    return `<tr>${columns.map(col => `<td>${entry[col] ?? 'N/A'}</td>`).join('')}</tr>`;
  }).join('');

  return `
    <table class="unified-table">
      <thead><tr>${headerHtml}</tr></thead>
      <tbody>${rowsHtml}</tbody>
    </table>
  `;
}
