// js/undefined-renderer/template/magicItemCard.js
// Version V1.0
import { renderText, renderField, renderListNatural } from './cardHelpers.js';
import { baseCard } from './baseCard.js';

export function magicItemCard(item) {
  const fieldsHTML = `
    <p>
      ${renderField('Category', item.magic_item_category)}
      ${item.magic_item_type ? ` | ${renderField('Type', item.magic_item_type)}` : ''}
      ${item.magic_item_category || item.magic_item_type ? ' | ' : ''} 
      ${renderField('Rarity', item.rarity)}
      | ${renderField('Attunement', item.attunement ? 'Required' : 'No')}
    </p>

    ${item.attunement_restrictions?.length
      ? `<p>${renderField(
          'Requires attunement by a',
          renderListNatural(item.attunement_restrictions)
        )}</p>`
      : ''}

    ${item.properties?.length ? `<p>${renderField('Properties', item.properties)}</p>` : ''}
    ${item.bonus ? `<p>${renderField('Bonus', item.bonus)}</p>` : ''}
  `;

  const descriptionHTML = `<p>${renderText(item.item_desc)}</p>`;

  return baseCard({
    domain: 'magic-items',
    id: item.id,
    title: item.name,
    iconHTML: '', // No top-right icons for magic items
    fieldsHTML,
    sources: item.sources,
    descriptionHTML
  });
}
