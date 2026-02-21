// js/unified-renderer/unifiedTable.js
// version V2.0
// Unified schema-driven table renderer with sorting (Phase 5)

/**
 * Authority:
 * - UI-level schema enforcement
 * - Presentation formatting
 * - Client-side sorting
 *
 * This module does NOT:
 * - Normalize data
 * - Infer schema
 * - Mutate datasets
 */

function assertValidSchema(schema) {
  if (!Array.isArray(schema) || schema.length === 0) {
    throw new Error("[unifiedTable] schema[] is required and must be non-empty");
  }

  schema.forEach((col, index) => {
    if (!col || typeof col !== "object") {
      throw new Error(`Schema entry at index ${index} is not an object`);
    }

    if (!col.key) {
      throw new Error(`Schema column at index ${index} is missing required "key"`);
    }

    if (!col.label) {
      throw new Error(`Schema column "${col.key}" is missing required "label"`);
    }

    if (col.sortable && col.sortValue && typeof col.sortValue !== "function") {
      throw new Error(`sortValue for "${col.key}" must be a function`);
    }

    if (col.formatter && typeof col.formatter !== "function") {
      throw new Error(`formatter for "${col.key}" must be a function`);
    }

    if (
      col.defaultSort &&
      !["asc", "desc"].includes(col.defaultSort)
    ) {
      throw new Error(
        `defaultSort for "${col.key}" must be "asc" or "desc"`
      );
    }
  });

  const defaults = schema.filter(c => c.defaultSort);
  if (defaults.length > 1) {
    console.warn(
      "[unifiedTable] Multiple defaultSort columns defined:",
      defaults.map(c => c.key)
    );
  }
}

function warnOnDataMismatch(schema, data) {
  if (!Array.isArray(data) || data.length === 0) return;

  data.slice(0, 5).forEach((entry, rowIndex) => {
    if (!entry || typeof entry !== "object") return;

    schema.forEach(col => {
      if (!(col.key in entry)) {
        console.warn(
          `[unifiedTable] Row ${rowIndex} missing key "${col.key}"`
        );
      }
    });
  });
}

export function renderUnifiedTableHTML(data, schema) {
  assertValidSchema(schema);

  if (!Array.isArray(data)) {
    throw new Error("[unifiedTable] data must be an array");
  }

  warnOnDataMismatch(schema, data);

  if (data.length === 0) {
    return `<div class="table-empty">No entries available</div>`;
  }

  const headerHtml = schema
    .map(col => `
      <th
        class="${col.sortable ? "sortable" : ""}"
        data-key="${col.key}"
      >
        ${col.label}
        ${col.sortable ? '<span class="sort-indicator"></span>' : ""}
      </th>
    `)
    .join("");

  const rowsHtml = data
    .map(entry => {
      const cells = schema.map(col => {
        let value = entry[col.key];

        if (col.formatter) {
          try {
            return col.formatter(value, entry);
          } catch (err) {
            console.warn(`[unifiedTable] formatter failed for ${col.key}`, err);
            return "—";
          }
        }

        if (value === undefined || value === null) return "—";
        if (Array.isArray(value)) return value.join(", ");
        if (typeof value === "object") return "—";

        return String(value);
      });

      return `<tr>${cells.map(c => `<td>${c}</td>`).join("")}</tr>`;
    })
    .join("");

  return `
    <table class="unified-table">
      <thead><tr>${headerHtml}</tr></thead>
      <tbody>${rowsHtml}</tbody>
    </table>
  `;
}

export function bindUnifiedTableSorting(table, schema) {
  if (!table) return;

  const headers = table.querySelectorAll("th.sortable");
  const tbody = table.querySelector("tbody");

  headers.forEach(th => {
    th.addEventListener("click", () => {
      const key = th.dataset.key;
      const column = schema.find(c => c.key === key);
      const ascending = th.dataset.order !== "asc";

      headers.forEach(h => {
        h.dataset.order = "";
        h.classList.remove("sorted-asc", "sorted-desc");
      });

      th.dataset.order = ascending ? "asc" : "desc";
      th.classList.add(ascending ? "sorted-asc" : "sorted-desc");

      const rows = Array.from(tbody.querySelectorAll("tr"));

      rows.sort((a, b) => {
        const av = a.__entry?.[key];
        const bv = b.__entry?.[key];

        const aVal = column.sortValue ? column.sortValue(av, a.__entry) : av;
        const bVal = column.sortValue ? column.sortValue(bv, b.__entry) : bv;

        if (typeof aVal === "number" && typeof bVal === "number") {
          return ascending ? aVal - bVal : bVal - aVal;
        }

        return ascending
          ? String(aVal).localeCompare(String(bVal))
          : String(bVal).localeCompare(String(aVal));
      });

      rows.forEach(row => tbody.appendChild(row));
    });
  });

  const defaultCol = schema.find(c => c.defaultSort && c.sortable);
  if (defaultCol) {
    const th = table.querySelector(`th[data-key="${defaultCol.key}"]`);
    if (th) {
      th.dataset.order = defaultCol.defaultSort;
      th.click();
    }
  }
}

export function attachRowData(table, data) {
  const rows = table.querySelectorAll("tbody tr");
  rows.forEach((row, i) => {
    row.__entry = data[i];
  });
}
