// js/unified-renderer/tableRenderer.js
// Version 2.0
// Schema-agnostic table renderer (Phase 5 compliant)

/**
 * Table Renderer
 * --------------
 * Renders a dataset into a table using an explicit column definition.
 *
 * Responsibilities:
 * - Render tabular data
 * - Apply display-only fallbacks
 *
 * This module does NOT:
 * - Infer schema
 * - Normalize data
 * - Guess column structure
 *
 * All structural decisions must be made upstream.
 */

export function renderTable(domainId, dataset, options = {}) {
  if (!Array.isArray(dataset)) {
    throw new Error(`[tableRenderer] Dataset for "${domainId}" must be an array`);
  }

  const { columns } = options;

  if (!Array.isArray(columns) || columns.length === 0) {
    throw new Error(
      `[tableRenderer] columns[] is required and must be non-empty (${domainId})`
    );
  }

  if (dataset.length === 0) {
    return `<div class="table-empty">No entries available</div>`;
  }

  const headerHtml = columns
    .map(col => `<th>${col}</th>`)
    .join("");

  const rowsHtml = dataset
    .map(entry => {
      return `<tr>${
        columns.map(col => {
          const value = entry[col];
          return `<td>${value ?? "—"}</td>`;
        }).join("")
      }</tr>`;
    })
    .join("");

  return `
    <table class="unified-table" data-domain="${domainId}">
      <thead>
        <tr>${headerHtml}</tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>
  `;
}
