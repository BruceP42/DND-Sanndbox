// js/undefined-renderer/template/cardhelpers.js 
// Version V1.0
/* -----------------------------
   Shared Card Rendering Helpers
----------------------------- */

/**
 * Render a string or array of strings as HTML.
 * If null/undefined, returns the fallback text.
 */
export const renderText = (value, fallback = 'No description available.') => {
  if (value === null || value === undefined) return fallback;
  if (Array.isArray(value)) return value.join('<br>');
  return String(value);
};
export function renderListNatural(values, fallback = 'N/A') {
  if (!Array.isArray(values) || values.length === 0) return fallback;
  if (values.length === 1) return values[0];
  if (values.length === 2) return `${values[0]} or ${values[1]}`;
  // For 3 or more: "A, B, or C"
  const allButLast = values.slice(0, -1).join(', ');
  const last = values[values.length - 1];
  return `${allButLast}, or ${last}`;
}

/**
 * Render a list as a comma-separated string.
 * If empty or null, returns the fallback text.
 */
export const renderList = (value, fallback = 'N/A') => {
  if (!value || (Array.isArray(value) && value.length === 0)) return fallback;
  return Array.isArray(value) ? value.join(', ') : String(value);
};

/**
 * Render a labeled field only if the value is non-empty.
 * Returns empty string if value is null/empty.
 */
export const renderField = (label, value) => {
  if (!value || (Array.isArray(value) && value.length === 0)) return '';
  return `<strong>${label}:</strong> ${Array.isArray(value) ? value.join(', ') : value}`;
};
/**
 * Render the stats for a monster card
 */
export function renderStatLine(stats) {
  if (!stats || typeof stats !== 'object') {
    return '<p class="stat-line">STR -, DEX -, CON -, INT -, WIS -, CHA -</p>';
  }

  const stat = key => stats[key] ?? '-';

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
 * Render a sources list for the card footer.
 * Returns empty string if sources array is empty.
 */
export const renderSources = (sources) => {
  if (!Array.isArray(sources) || sources.length === 0) return '';
  return `
    <div class="sources">
      <strong>${sources.length > 1 ? 'Sources:' : 'Source:'}</strong>
      <ul>
        ${sources.map(s => `<li>${s.source}${s.page ? `, Pg. ${s.page}` : ''}</li>`).join('')}
      </ul>
    </div>
  `;
};
export function renderMonsterSection(title, items, options = {}) {
  if (!Array.isArray(items) || items.length === 0) return '';

  const {
    className = '',
    intro = null
  } = options;

  const itemsHTML = items.map(item => {
    let descHTML = '';

    if (Array.isArray(item.desc)) {
      descHTML = item.desc.map(d => `<p>${d}</p>`).join('');
    } else if (typeof item.desc === 'string') {
      descHTML = `<p>${item.desc}</p>`;
    }

    return `
      <div class="monster-entry">
        <p>
          <strong class="monster-entry-name">${item.name}.</strong>
        </p>
        ${descHTML}
      </div>
    `;
  }).join('');

  return `
    <section class="${className}">
      <h3>${title}</h3>
      ${intro ? `<p class="monster-section-intro">${intro}</p>` : ''}
      ${itemsHTML}
    </section>
  `;
}


function renderParagraphs(descArray) {
  if (!Array.isArray(descArray)) return '';
  return descArray.map(p => `<p>${p}</p>`).join('');
}
export function renderMonsterDivider() {
  return `<div class="monster-divider"></div>`;
}
