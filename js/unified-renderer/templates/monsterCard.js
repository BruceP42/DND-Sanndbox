// js/unified-renderer/templates/monsterCard.js
// Version V2.0
import { baseCard } from './baseCard.js';
import { formatCR, getXPFromCR } from '../../crxp-helpers.js';

/* -----------------------------
   Monster-Specific Helpers
----------------------------- */

/**
 * Capitalize first letter
 */
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : '';

/**
 * Render stats line (STR, DEX, etc.)
 */
function renderStatLine(stats) {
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
 * Render a labeled object as key/value string
 */
function renderObjectLine(label, obj) {
  if (!obj || Object.keys(obj).length === 0) return '';
  return `<p><strong>${label}:</strong> ${
    Object.entries(obj).map(([k, v]) => `${cap(k)} +${v}`).join(', ')
  }</p>`;
}

/**
 * Render a labeled array as comma-separated string
 */
function renderListLine(label, arr) {
  if (!Array.isArray(arr) || arr.length === 0) return '';
  return `<p><strong>${label}:</strong> ${arr.join(', ')}</p>`;
}

/**
 * Render monster sections (traits, actions, legendary, etc.)
 */
function renderMonsterSection(title, items, options = {}) {
  if (!Array.isArray(items) || items.length === 0) return '';

  const { className = '', intro = null } = options;

  const itemsHTML = items.map(item => {
    let descHTML = '';

    if (Array.isArray(item.desc)) {
      descHTML = item.desc.map(d => `<p>${d}</p>`).join('');
    } else if (typeof item.desc === 'string') {
      descHTML = `<p>${item.desc}</p>`;
    }

    return `
      <div class="monster-entry">
        <p><strong class="monster-entry-name">${item.name}.</strong></p>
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

function renderMonsterDivider() {
  return `<div class="monster-divider"></div>`;
}

/* -----------------------------
   Monster Card Renderer
----------------------------- */
export function monsterCard(monster) {
  /* ---------- Meta line ---------- */
  const typeLine = [
    monster.size,
    monster.creature_type,
    monster.subtype ? `(${monster.subtype})` : null
  ].filter(Boolean).join(' ');

  const metaLine = `${typeLine}, ${monster.alignment}`;

  /* ---------- Speed ---------- */
  const speedHTML = monster.speed
    ? Object.entries(monster.speed).map(([k, v]) => `${cap(k)} ${v}`).join(', ')
    : '—';

  /* ---------- Defences ---------- */
  const acLine = monster.armor_type ? `${monster.ac} (${monster.armor_type})` : monster.ac;
  const hpLine = `${monster.hp} (${monster.hit_dice})`;

  /* ---------- Sections ---------- */
  const traitsHTML = renderMonsterSection('Traits', monster.traits, { className: 'monster-traits' });
  const actionsHTML = renderMonsterSection('Actions', monster.actions, { className: 'monster-actions' });
  const reactionsHTML = renderMonsterSection('Reactions', monster.reactions, { className: 'monster-reactions' });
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
  const lairHTML = renderMonsterSection('Lair Actions', monster.lair_actions, { className: 'monster-lair-actions' });
  const regionalHTML = renderMonsterSection('Regional Effects', monster.regional_effects, { className: 'monster-regional-effects' });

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

    sources: monster.sources?.length ? monster.sources : undefined
  });
}
