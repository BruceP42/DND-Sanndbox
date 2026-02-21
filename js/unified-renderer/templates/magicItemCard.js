// js/unified-renderer/templates/magicItemCard.js
// Version V2.0

import {
  renderText,
  renderField,
  renderListNatural
} from './cardHelpers.js';

import { baseCard } from './baseCard.js';

export function magicItemCard(item) {
  if (!item) {
    return baseCard({
      domain: 'magic-items',
      title: 'Unknown Magic Item',
      descriptionHTML: '<p>No item data available.</p>'
    });
  }

  /* ---------- Header Fields ---------- */

  const categoryHTML = renderField('Category', item.magic_item_category);
  const typeHTML = renderField('Type', item.magic_item_type);
  const rarityHTML = renderField('Rarity', item.rarity);

  const attunementHTML = renderField(
    'Attunement',
    item.attunement ? 'Required' : 'No'
  );

  const headerLineParts = [
    categoryHTML,
    typeHTML,
    rarityHTML,
    attunementHTML
  ].filter(Boolean);

  const fieldsHTML = `
    ${headerLineParts.length
      ? `<p>${headerLineParts.join(' | ')}</p>`
      : ''
    }

    ${Array.isArray(item.attunement_restrictions) && item.attunement_restrictions.length
      ? `<p>${renderField(
          'Requires attunement by a',
          renderListNatural(item.attunement_restrictions)
        )}</p>`
      : ''
    }

    ${Array.isArray(item.properties) && item.properties.length
      ? `<p>${renderField('Properties', item.properties)}</p>`
      : ''
    }

    ${item.bonus != null
      ? `<p>${renderField('Bonus', item.bonus)}</p>`
      : ''
    }
  `;

  /* ---------- Description ---------- */

  const descriptionHTML = `
    <p>${renderText(item.item_desc)}</p>
  `;

  /* ---------- Card ---------- */

  return baseCard({
    domain: 'magic-items',
    id: item.id,
    title: item.name ?? 'Unnamed Magic Item',
    fieldsHTML,
    descriptionHTML,
    sources: Array.isArray(item.sources) && item.sources.length
      ? item.sources
      : undefined
  });
}
