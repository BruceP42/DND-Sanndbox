// js/unified-renderer/unifiedTable.js
// versioin V1.0

/**
 * Generates HTML for a sortable, schema-driven table.
 *
 * @param {Array<Object>} data
 * @param {Array<Object>} schema
 * @returns {string}
 */
/**
 * Validates schema structure and compatibility with data.
 * Developer-facing warnings only.
 */
function validateSchemaAndData(schema, data) {
  validateSchema(schema);
  validateDefaultSort(schema);
  validateDataAgainstSchema(schema, data);
}

function validateSchema(schema) {
  if (!Array.isArray(schema)) {
    console.warn('Table schema is not an array:', schema);
    return;
  }

  schema.forEach((col, index) => {
    if (!col || typeof col !== 'object') {
      console.warn(`Schema entry at index ${index} is not an object`, col);
      return;
    }

    if (!col.key) {
      console.warn(`Schema column at index ${index} is missing "key"`, col);
    }

    if (!col.label) {
      console.warn(`Schema column "${col.key}" is missing "label"`);
    }

    if (col.sortable && col.sortValue && typeof col.sortValue !== 'function') {
      console.warn(`sortValue for "${col.key}" must be a function`);
    }

    if (col.formatter && typeof col.formatter !== 'function') {
      console.warn(`formatter for "${col.key}" must be a function`);
    }

    if (col.defaultSort && !['asc', 'desc'].includes(col.defaultSort)) {
      console.warn(
        `defaultSort for "${col.key}" must be "asc" or "desc":`,
        col.defaultSort
      );
    }
  });
}

function validateDefaultSort(schema) {
  const defaults = schema.filter(col => col.defaultSort);

  if (defaults.length > 1) {
    console.warn(
      'Multiple defaultSort columns defined:',
      defaults.map(c => c.key)
    );
  }

  defaults.forEach(col => {
    if (!col.sortable) {
      console.warn(
        `Column "${col.key}" defines defaultSort but is not sortable`
      );
    }
  });
}

function validateDataAgainstSchema(schema, data) {
  if (!Array.isArray(data) || data.length === 0) return;

  const sampleSize = Math.min(5, data.length);
  const sample = data.slice(0, sampleSize);

  sample.forEach((entry, rowIndex) => {
    if (!entry || typeof entry !== 'object') {
      console.warn(`Row ${rowIndex} is not an object`, entry);
      return;
    }

    schema.forEach(col => {
      if (!(col.key in entry)) {
        console.warn(
          `Row ${rowIndex} is missing key "${col.key}"`,
          entry
        );
      }
    });
  });
}
 
export function renderUnifiedTableHTML(data, schema) {
  validateSchemaAndData(schema, data);
  if (!Array.isArray(data) || data.length === 0) {
    return `<div class="table-empty">No entries available</div>`;
  }

  const headerHtml = schema
    .map(col => {
      const thClass = col.sortable ? 'sortable' : '';
      return `
        <th
          class="${thClass}"
          data-key="${col.key}"
        >
          ${col.label}
          ${col.sortable ? '<span class="sort-indicator"></span>' : ''}
        </th>
      `;
    })
    .join('');

  const rowsHtml = data
    .map(entry => {
      const cells = schema
        .map(col => {
          let value = entry[col.key];

          if (typeof col.formatter === 'function') {
            try {
              return col.formatter(value, entry);
            } catch {
              return '—';
            }
          }

          if (value === undefined || value === null) return '—';
          if (Array.isArray(value)) return value.join(', ');
          if (typeof value === 'object') return '—';

          return value.toString();
        })
        .map(cell => `<td>${cell}</td>`)
        .join('');

      return `<tr>${cells}</tr>`;
    })
    .join('');

  return `
    <table class="unified-table">
      <thead><tr>${headerHtml}</tr></thead>
      <tbody>${rowsHtml}</tbody>
    </table>
  `;
}

/**
 * Attaches schema-aware sorting behavior to a table.
 *
 * @param {HTMLTableElement} table
 * @param {Array<Object>} schema
 */
export function bindUnifiedTableSorting(table, schema) {
  if (!table || !Array.isArray(schema)) return;

  const headers = table.querySelectorAll('th.sortable');

  headers.forEach((th, columnIndex) => {
    th.addEventListener('click', () => {
      const tbody = table.querySelector('tbody');
      const rows = Array.from(tbody.querySelectorAll('tr'));

      const key = th.dataset.key;
      const columnSchema = schema.find(col => col.key === key);
      const ascending = th.dataset.asc !== 'true';

      // Reset all headers
      headers.forEach(h => {
        h.dataset.asc = '';
        h.classList.remove('sorted-asc', 'sorted-desc');
      });

      th.dataset.asc = ascending;
      th.classList.add(ascending ? 'sorted-asc' : 'sorted-desc');

      rows.sort((rowA, rowB) => {
        const aEntry = rowA.__entry;
        const bEntry = rowB.__entry;

        let aValue = aEntry[columnSchema.key];
        let bValue = bEntry[columnSchema.key];

        if (typeof columnSchema.sortValue === 'function') {
          aValue = columnSchema.sortValue(aValue, aEntry);
          bValue = columnSchema.sortValue(bValue, bEntry);
        }

        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return ascending ? aValue - bValue : bValue - aValue;
        }

        return ascending
          ? String(aValue).localeCompare(String(bValue))
          : String(bValue).localeCompare(String(aValue));
      });

      rows.forEach(row => tbody.appendChild(row));
    });
  });

  // ---- Apply default sort if defined ----
  const defaultColumn = schema.find(col => col.defaultSort && col.sortable);
  
  if (defaultColumn) {
    const th = Array.from(headers).find(
      h => h.dataset.key === defaultColumn.key
    );
  
    if (th) {
      th.dataset.asc = defaultColumn.defaultSort === 'desc';
      th.click();
    }
  }
};

/**
 * Internal helper: attaches source data to rows
 * Must be called after insertion into DOM
 */
export function attachRowData(table, data) {
  const rows = table.querySelectorAll('tbody tr');
  rows.forEach((row, i) => {
    row.__entry = data[i];
  });
}
