// js/unified-renderer/templates/spellCard.js
// Version V2.0

import {
  renderText,
  renderList,
  renderField
} from './cardHelpers.js';

import { baseCard } from './baseCard.js';

export function spellCard(spell) {
  if (!spell) {
    return baseCard({
      domain: 'spells',
      title: 'Unknown Spell',
      descriptionHTML: '<p>No spell data available.</p>'
    });
  }

  /* ---------- Icons ---------- */

  const iconHTML = `
    ${spell.ritual ? '<span class="icon ritual" title="Ritual">R</span>' : ''}
    ${spell.concentration ? '<span class="icon concentration" title="Concentration">C</span>' : ''}
  `;

  /* ---------- Header Fields ---------- */

  const levelSchoolLine = [
    renderField('Level', spell.level),
    renderField('School', spell.school)
  ].filter(Boolean);

  const castingRangeLine = [
    renderField('Casting Time', spell.casting_time),
    renderField('Range', spell.range)
  ].filter(Boolean);

  const durationText = [
    spell.duration,
    spell.concentration ? 'Concentration' : null,
    spell.ritual ? 'Ritual' : null
  ].filter(Boolean).join(', ');

  const fieldsHTML = `
    ${levelSchoolLine.length
      ? `<p>${levelSchoolLine.join(' | ')}</p>`
      : ''
    }

    ${castingRangeLine.length
      ? `<p>${castingRangeLine.join(' | ')}</p>`
      : ''
    }

    ${spell.components
      ? `<p>
          <strong>Components:</strong> ${renderList(spell.components)}
          ${spell.material ? ` (<span class="material">${spell.material}</span>)` : ''}
        </p>`
      : ''
    }

    ${durationText
      ? `<p><strong>Duration:</strong> ${durationText}</p>`
      : ''
    }

    ${Array.isArray(spell.classes) && spell.classes.length
      ? `<p>
          <strong>${spell.classes.length === 1 ? 'Class' : 'Classes'}:</strong>
          ${spell.classes.join(', ')}
        </p>`
      : ''
    }
  `;

  /* ---------- Description ---------- */

  const descriptionHTML = `
    <p>${renderText(spell.spell_desc)}</p>

    ${Array.isArray(spell.higher_level) && spell.higher_level.length
      ? `<p>
          <em>At Higher Levels:</em><br>
          ${spell.higher_level.map(l => renderText(l)).join('<br>')}
        </p>`
      : ''
    }
  `;

  /* ---------- Card ---------- */

  return baseCard({
    domain: 'spells',
    id: spell.id,
    title: spell.name ?? 'Unnamed Spell',
    iconHTML,
    fieldsHTML,
    descriptionHTML,
    sources: Array.isArray(spell.sources) && spell.sources.length
      ? spell.sources
      : undefined
  });
}
