/* ---------------------------------------------------------
   normalizeMonsters.js
   Version V5.0 – Contract-compliant canonical normalizer
   Schema v1.0 – Monsters
   - Uses enforcement helpers for required/optional fields
   - ctx-driven: reporter & domain
   - Deterministic IDs if missing
--------------------------------------------------------- */

import { normalizeSourcesArray } from "./helpers/source-normalization.js";
import {
  ensureString,
  ensureInteger,
  ensureNumber,
  ensureBoolean,
  ensureArray,
  ensureNonEmptyArray,
} from "./helpers/enforcement.js";
import { generateDeterministicId } from "./helpers/id-generation.js";

/**
 * normalizeMonsters
 * @param {Array} legacyMonsters – raw monster objects
 * @param {Object} ctx – { domain: string, reporter: object with info/warn/error }
 * @returns {Array} normalized monsters
 */
export default function normalizeMonsters(legacyMonsters, ctx) {
  const { reporter, domain } = ctx;

  reporter.info(`[${domain}] Starting normalization of ${legacyMonsters.length} monster(s)...`);

  if (!Array.isArray(legacyMonsters)) {
    throw new Error(`[${domain}] Input must be an array`);
  }

  const normalized = legacyMonsters.map((monster, index) => {
    const monsterId = monster?.name ?? `<unnamed-${index}>`;

    if (!monster || typeof monster !== "object") {
      throw new Error(`[${domain}] Invalid monster at index ${index}`);
    }

    /* -----------------------------------------------------
       REQUIRED METADATA
    ----------------------------------------------------- */
    const name = ensureString(monster.name, "name", true);
    const sources = normalizeSourcesArray(monster.sources, `[${domain}] Monster "${name}"`);
    const id =
      ensureString(monster.id, "id") || generateDeterministicId("mo", name, sources);

    /* -----------------------------------------------------
       REQUIRED MONSTER FIELDS
    ----------------------------------------------------- */
    const creature_type = ensureString(monster.creature_type, "creature_type", true);
    const size = ensureString(monster.size, "size", true);
    const alignment = ensureString(monster.alignment, "alignment", true);
    const ac = ensureInteger(monster.ac, "ac", true);
    const hp = ensureInteger(monster.hp, "hp", true);
    const hit_dice = ensureString(monster.hit_dice, "hit_dice", true);
    const speed = monster.speed || {};
    const stats = monster.stats || {};
    const cr = ensureNumber(monster.cr, "cr", true);

    /* -----------------------------------------------------
       OPTIONAL FIELDS
    ----------------------------------------------------- */
    const subtype = ensureString(monster.subtype, "subtype");
    const armor_type = ensureString(monster.armor_type, "armor_type");
    const saving_throws = monster.saving_throws || {};
    const skills = monster.skills || {};
    const damage_vulnerabilities = ensureArray(monster.damage_vulnerabilities, "damage_vulnerabilities");
    const damage_resistances = ensureArray(monster.damage_resistances, "damage_resistances");
    const damage_immunities = ensureArray(monster.damage_immunities, "damage_immunities");
    const condition_immunities = ensureArray(monster.condition_immunities, "condition_immunities");
    const senses = monster.senses || {};
    const languages = ensureArray(monster.languages, "languages");
    const xp = monster.xp ?? null;
    const traits = ensureArray(monster.traits, "traits");
    const actions = ensureArray(monster.actions, "actions");
    const legendary_actions = ensureArray(monster.legendary_actions, "legendary_actions");
    const reactions = ensureArray(monster.reactions, "reactions");
    const lair_actions = ensureArray(monster.lair_actions, "lair_actions");
    const regional_effects = ensureArray(monster.regional_effects, "regional_effects");
    const last_updated = ensureString(monster.last_updated, "last_updated");

    /* -----------------------------------------------------
       FINAL CANONICAL OBJECT
    ----------------------------------------------------- */
    const normalizedMonster = {
      id,
      name,
      sources,
      creature_type,
      size,
      alignment,
      ac,
      hp,
      hit_dice,
      speed,
      stats,
      cr,
    };

    if (subtype) normalizedMonster.subtype = subtype;
    if (armor_type) normalizedMonster.armor_type = armor_type;
    if (Object.keys(saving_throws).length > 0) normalizedMonster.saving_throws = saving_throws;
    if (Object.keys(skills).length > 0) normalizedMonster.skills = skills;
    if (damage_vulnerabilities.length > 0) normalizedMonster.damage_vulnerabilities = damage_vulnerabilities;
    if (damage_resistances.length > 0) normalizedMonster.damage_resistances = damage_resistances;
    if (damage_immunities.length > 0) normalizedMonster.damage_immunities = damage_immunities;
    if (condition_immunities.length > 0) normalizedMonster.condition_immunities = condition_immunities;
    if (Object.keys(senses).length > 0) normalizedMonster.senses = senses;
    if (languages.length > 0) normalizedMonster.languages = languages;
    if (xp != null) normalizedMonster.xp = xp;
    if (traits.length > 0) normalizedMonster.traits = traits;
    if (actions.length > 0) normalizedMonster.actions = actions;
    if (legendary_actions.length > 0) normalizedMonster.legendary_actions = legendary_actions;
    if (reactions.length > 0) normalizedMonster.reactions = reactions;
    if (lair_actions.length > 0) normalizedMonster.lair_actions = lair_actions;
    if (regional_effects.length > 0) normalizedMonster.regional_effects = regional_effects;
    if (last_updated) normalizedMonster.last_updated = last_updated;

    reporter.info(`[${domain}] Normalized monster "${name}" (id: ${id})`);
    return normalizedMonster;
  });

  reporter.info(`[${domain}] Completed normalization of ${normalized.length} monster(s).`);
  return normalized;
}