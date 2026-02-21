// js/undefined-renderer/template/baseCard.js 
// Version 1.0
import { renderText, renderSources } from './cardHelpers.js';

/**
 * Base card template.
 *
 * @param {Object} options
 * @param {string} options.domain - The domain of the card ('spells', 'magic-items', etc.)
 * @param {string} options.id - The unique ID of the card
 * @param {string} options.title - The main title of the card
 * @param {string} options.iconHTML - Optional HTML for icons in the top-right corner
 * @param {string} options.fieldsHTML - Optional HTML for main card fields
 * @param {Array|undefined} options.sources - Array of source objects for footer
 * @param {string} options.descriptionHTML - HTML content for the description block
 */
export function baseCard({
  domain,
  id,
  title,
  iconHTML = '',
  fieldsHTML = '',
  sources,
  descriptionHTML = ''
}) {
  return `
    <div class="card" data-domain="${domain}" data-id="${id ?? ''}">
      ${iconHTML ? `<div class="spell-icons">${iconHTML}</div>` : ''}
      <h2>${title ?? 'Unknown'}</h2>
      ${fieldsHTML ? `<div class="card-fields">${fieldsHTML}</div>` : ''}
      <div class="description">
        ${descriptionHTML ? descriptionHTML : '<p>No description available.</p>'}
      </div>
      <div class="card-footer" data-footer-version="1.0">
        <div class="card-footer-left">
          ${renderSources(sources)}
        </div>
        <div class="card-footer-right"></div>
      </div>
    </div>
  `;
}
