// js/unified-renderer/templates/baseCard.js
// Version 2.0

import { renderSources } from './cardHelpers.js';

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
        ${descriptionHTML || '<p>No description available.</p>'}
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
