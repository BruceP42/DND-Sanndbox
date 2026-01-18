// js/unified-renderer/utils.js

/**
 * Safely renders text or paragraph-style fields.
 * Accepts string or array; returns HTML-safe string.
 */
export function renderText(value, fallback = 'No description available.') {
  if (value === null || value === undefined) return fallback;
  if (Array.isArray(value)) return value.join('<br>');
  return String(value);
}

/**
 * Safely renders list-style fields (classes, types, etc).
 */
export function renderList(value, fallback = 'N/A') {
  if (!value || (Array.isArray(value) && value.length === 0)) return fallback;
  return Array.isArray(value) ? value.join(', ') : String(value);
}

/**
 * Safely renders booleans for human display.
 */
export function renderBoolean(value, trueLabel = 'Yes', falseLabel = 'No') {
  if (value === true) return trueLabel;
  if (value === false) return falseLabel;
  return 'N/A';
}
