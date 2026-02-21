// js/unified-renderer/templates/cardHelpers.js
// Version V2.0
/* -----------------------------
   Shared Card Rendering Helpers
   - Stateless
   - Domain-agnostic
   - Safe for user/legacy/custom data
----------------------------- */

/**
 * Escape text for safe HTML rendering.
 * Prevents injection from untrusted strings.
 * @param {string} str
 * @returns {string}
 */
export function escapeHTML(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Render a string or array of strings as HTML.
 * @param {string|string[]} value
 * @param {string} fallback
 * @returns {string}
 */
export const renderText = (value, fallback = 'No description available.') => {
  if (value == null) return fallback;
  if (Array.isArray(value)) return value.map(escapeHTML).join('<br>');
  return escapeHTML(value);
};

/**
 * Render a list of values in natural language: "A, B, or C"
 * @param {Array} values
 * @param {string} fallback
 * @returns {string}
 */
export function renderListNatural(values, fallback = 'N/A') {
  if (!Array.isArray(values) || values.length === 0) return fallback;
  const sanitized = values.map(v => (v == null ? fallback : escapeHTML(v)));
  if (sanitized.length === 1) return sanitized[0];
  if (sanitized.length === 2) return `${sanitized[0]} or ${sanitized[1]}`;
  return `${sanitized.slice(0, -1).join(', ')}, or ${sanitized[sanitized.length - 1]}`;
}

/**
 * Render a generic list as comma-separated string.
 * @param {Array|string|null} value
 * @param {string} fallback
 * @returns {string}
 */
export const renderList = (value, fallback = 'N/A') => {
  if (value == null) return fallback;
  if (Array.isArray(value) && value.length === 0) return fallback;
  return Array.isArray(value)
    ? value.map(v => (v == null ? fallback : escapeHTML(v))).join(', ')
    : escapeHTML(value);
};

/**
 * Render a labeled field if value is present.
 * @param {string} label
 * @param {string|Array|null} value
 * @returns {string}
 */
export const renderField = (label, value) => {
  if (value == null) return '';
  if (Array.isArray(value) && value.length === 0) return '';
  const content = Array.isArray(value)
    ? value.map(v => (v == null ? '' : escapeHTML(v))).join(', ')
    : escapeHTML(value);
  return `<strong>${escapeHTML(label)}:</strong> ${content}`;
};

/**
 * Render a sources list for card footer.
 * @param {Array<{source:string,page?:string|number}>} sources
 * @returns {string}
 */
export const renderSources = (sources) => {
  if (!Array.isArray(sources) || sources.length === 0) return '';
  const itemsHTML = sources.map(s => {
    const sourceText = escapeHTML(s.source ?? '');
    const pageText = s.page != null ? `, Pg. ${escapeHTML(String(s.page))}` : '';
    return `<li>${sourceText}${pageText}</li>`;
  }).join('');
  return `
    <div class="sources">
      <strong>${sources.length > 1 ? 'Sources:' : 'Source:'}</strong>
      <ul>${itemsHTML}</ul>
    </div>
  `;
};

/**
 * Render a monster's stat line.
 * @param {Object} stats {str, dex, con, int, wis, cha}
 * @returns {string}
 */
export function renderStatLine(stats) {
  if (!stats || typeof stats !== 'object') {
    return '<p class="stat-line">STR -, DEX -, CON -, INT -, WIS -, CHA -</p>';
  }
  const stat = key => escapeHTML(stats[key] ?? '-');
  return `
    <p class="stat-line">
      <strong>STR:</strong> ${stat('str')},
      <strong>DEX:</strong> ${stat('dex')},
      <strong>CON:</strong> ${stat('con')},
      <strong>INT:</strong> ${stat('int')},
      <strong>WIS:</strong> ${stat('wis')},
      <strong>CHA:</strong> ${stat('cha')}
    </p>
  `;
}

/**
 * Render a monster section (traits, actions, etc.).
 * @param {string} title
 * @param {Array<Object>} items
 * @param {Object} options
 * @param {string} options.className
 * @param {string|null} options.intro
 * @returns {string}
 */
export function renderMonsterSection(title, items, options = {}) {
  if (!Array.isArray(items) || items.length === 0) return '';

  const { className = '', intro = null } = options;

  const itemsHTML = items.map(item => {
    let descHTML = '';
    if (Array.isArray(item.desc)) {
      descHTML = item.desc.map(d => `<p>${escapeHTML(d)}</p>`).join('');
    } else if (typeof item.desc === 'string') {
      descHTML = `<p>${escapeHTML(item.desc)}</p>`;
    }
    return `
      <div class="monster-entry">
        <p><strong class="monster-entry-name">${escapeHTML(item.name)}.</strong></p>
        ${descHTML}
      </div>
    `;
  }).join('');

  return `
    <section class="${escapeHTML(className)}">
      <h3>${escapeHTML(title)}</h3>
      ${intro ? `<p class="monster-section-intro">${escapeHTML(intro)}</p>` : ''}
      ${itemsHTML}
    </section>
  `;
}

/**
 * Render a monster divider.
 * @returns {string}
 */
export function renderMonsterDivider() {
  return `<div class="monster-divider"></div>`;
}
