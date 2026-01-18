// monsterCard.js
import {
  renderStatLine,
  renderMonsterSection,
  renderMonsterDivider
} from './cardHelpers.js';

import { baseCard } from './baseCard.js';
import { formatCR, getXPFromCR } from '../../crxp-helpers.js'; // ✅ ES module import

export function monsterCard(monster) {
  const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : '';

  /* ---------- Meta line ---------- */
  const typeLine = [
    monster.size,
    monster.creature_type,
    monster.subtype ? `(${monster.subtype})` : null
  ].filter(Boolean).join(' ');

  const metaLine = `${typeLine}, ${monster.alignment}`;

  /* ---------- Speed ---------- */
  const speedHTML = monster.speed
    ? Object.entries(monster.speed)
        .map(([k, v]) => `${cap(k)} ${v}`)
        .join(', ')
    : '—';

  /* ---------- Defences ---------- */
  const acLine = monster.armor_type
    ? `${monster.ac} (${monster.armor_type})`
    : monster.ac;

  const hpLine = `${monster.hp} (${monster.hit_dice})`;

  /* ---------- Optional lists ---------- */
  const renderListLine = (label, arr) =>
    Array.isArray(arr) && arr.length
      ? `<p><strong>${label}:</strong> ${arr.join(', ')}</p>`
      : '';

  const renderObjectLine = (label, obj) =>
    obj && Object.keys(obj).length
      ? `<p><strong>${label}:</strong> ${
          Object.entries(obj).map(([k, v]) => `${cap(k)} +${v}`).join(', ')
        }</p>`
      : '';

  /* ---------- Sections ---------- */
  const traitsHTML = renderMonsterSection(
    'Traits',
    monster.traits,
    { className: 'monster-traits' }
  );

  const actionsHTML = renderMonsterSection(
    'Actions',
    monster.actions,
    { className: 'monster-actions' }
  );

  const reactionsHTML = renderMonsterSection(
    'Reactions',
    monster.reactions,
    { className: 'monster-reactions' }
  );

  const legendaryHTML = renderMonsterSection(
    'Legendary Actions',
    monster.legendary_actions,
    {
      className: 'monster-legendary-actions',
      intro: monster.legendary_actions?.length
        ? `The ${monster.name} can take ${monster.legendary_actions.length} legendary actions, choosing from the options below. Only one legendary action option can be used at a time and only at the end of another creature’s turn. The ${monster.name} regains spent legendary actions at the start of its turn.`
        : null
    }
  );

  const lairHTML = renderMonsterSection(
    'Lair Actions',
    monster.lair_actions,
    { className: 'monster-lair-actions' }
  );

  const regionalHTML = renderMonsterSection(
    'Regional Effects',
    monster.regional_effects,
    { className: 'monster-regional-effects' }
  );

  /* ---------- Challenge / XP ---------- */
  const challengeLine = monster.cr != null
    ? `CR ${formatCR(monster.cr)}${monster.xp ? ` (${monster.xp.toLocaleString()} XP)` : ''}`
    : monster.xp
      ? `${monster.xp.toLocaleString()} XP`
      : '—';

  return baseCard({
    domain: 'monsters',
    id: monster.id,
    title: `${monster.name} (${challengeLine})`,
  
    descriptionHTML: `
      <div class="monster-card">
  
        <div class="monster-meta">${metaLine}</div>
        ${renderMonsterDivider()}
  
        <div class="monster-defences">
          <p><strong>Armor Class:</strong> ${acLine}</p>
          <p><strong>Hit Points:</strong> ${hpLine}</p>
          <p><strong>Speed:</strong> ${speedHTML}</p>
        </div>
  
        ${renderMonsterDivider()}
        ${renderStatLine(monster.stats)}
        ${renderMonsterDivider()}
        ${renderObjectLine('Saving Throws', monster.saving_throws)}
        ${renderObjectLine('Skills', monster.skills)}
        ${renderListLine('Damage Vulnerabilities', monster.damage_vulnerabilities)}
        ${renderListLine('Damage Resistances', monster.damage_resistances)}
        ${renderListLine('Damage Immunities', monster.damage_immunities)}
        ${renderListLine('Condition Immunities', monster.condition_immunities)}
        ${renderObjectLine('Senses', monster.senses)}
        ${renderListLine('Languages', monster.languages)}
  
        ${renderMonsterDivider()}
        ${traitsHTML}
        ${renderMonsterDivider()}
        ${actionsHTML}
        ${reactionsHTML}
        ${legendaryHTML}
        ${lairHTML}
        ${regionalHTML}
  
      </div>
    `,
    
    sources: monster.sources && monster.sources.length ? monster.sources : undefined
  });

}
