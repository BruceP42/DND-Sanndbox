// js/undefined-renderer/template/spellCard.js
// Version V1.0
import { renderText, renderList, renderField } from './cardHelpers.js';
import { baseCard } from './baseCard.js';

export function spellCard(spell) {
  const iconHTML = `
    ${spell.ritual ? '<span class="icon ritual" title="Ritual">R</span>' : ''}
    ${spell.concentration ? '<span class="icon concentration" title="Concentration">C</span>' : ''}
  `;

  const fieldsHTML = `
    <p>
      ${renderField('Level', spell.level)} |
      ${renderField('School', spell.school)}
    </p>
    <p>
      ${renderField('Casting Time', spell.casting_time)} |
      ${renderField('Range', spell.range)}
    </p>
    <p>
      <strong>Components:</strong> ${renderList(spell.components)}
      ${spell.material ? `(<span class="material">${spell.material}</span>)` : ''}
    </p>
    <p>
      ${renderField('Duration', spell.duration)}
      ${spell.concentration ? ' (Concentration)' : ''}
      ${spell.ritual ? ' (Ritual)' : ''}
    </p>
    ${
      Array.isArray(spell.classes) && spell.classes.length > 0
        ? `<p><strong>${spell.classes.length === 1 ? 'Class' : 'Classes'}:</strong> ${spell.classes.join(', ')}</p>`
        : ''
    }
  `;

  const descriptionHTML = `
    <p>${renderText(spell.spell_desc)}</p>
    ${
      Array.isArray(spell.higher_level) && spell.higher_level.length > 0
        ? `<p><em>At Higher Levels:</em><br>${spell.higher_level.join('<br>')}</p>`
        : ''
    }
  `;

  return baseCard({
    domain: 'spells',
    id: spell.id,
    title: spell.name,
    iconHTML,
    fieldsHTML,
    sources: spell.sources,
    descriptionHTML
  });
}
