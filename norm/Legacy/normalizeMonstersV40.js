/* ---------------------------------------------------------
   normalizeMonsters.js
   Version V4.0
   Canonical normalizer for Monsters (Schema v1.0)

   Guarantees:
   - Required schema enforcement
   - Sources normalized
   - Deterministic IDs
   - Every monster has walk speed
   - ALL damage blocks are FLAT
   - Every damage entry ALWAYS has:
       damage_dice
       damage_type.name

   Choice trees are flattened.
--------------------------------------------------------- */

import { normalizeSourcesArray } from "./helpers/source-normalization.js";
import { ensureArray, ensureString, ensureNumber, ensureObject } from "./helpers/enforcement.js";
import { generateDeterministicId } from "./helpers/id-generation.js";

/* ---------------------------------------------------------
   DAMAGE FLATTENER
--------------------------------------------------------- */

function canonicalizeDamageWithMeta(damageArray) {
  if (!Array.isArray(damageArray)) {
    return { damage: [], meta: null };
  }

  const flat = [];
  let hadChoice = false;

  function flatten(dmg) {
    if (!dmg || typeof dmg !== "object") {
      flat.push({
        damage_dice: null,
        damage_type: { name: null }
      });
      return;
    }

    if (dmg.choose && dmg.from?.options) {
      hadChoice = true;
      dmg.from.options.forEach(opt => flatten(opt));
      return;
    }

    flat.push({
      damage_dice: dmg.damage_dice ?? null,
      damage_type: { name: dmg.damage_type?.name ?? null }
    });
  }

  damageArray.forEach(flatten);

  return {
    damage: flat,
    meta: hadChoice ? { mode: "choice" } : null
  };
}

/* ---------------------------------------------------------
   ACTION DAMAGE APPLIER
--------------------------------------------------------- */

function applyDamageNormalization(actionArray) {
  return ensureArray(actionArray).map(action => {
    if (!action || typeof action !== "object") return action;

    const result = canonicalizeDamageWithMeta(action.damage);

    return {
      ...action,
      damage: result.damage,
      ...(result.meta && { damage_meta: result.meta })
    };
  });
}

/* ---------------------------------------------------------
   NORMALIZER
--------------------------------------------------------- */

export default function normalizeMonsters(legacyMonsters) {
  console.log("=== Normalizing monsters ===");

  if (!Array.isArray(legacyMonsters)) {
    throw new Error("normalizeMonsters: legacyMonsters must be an array");
  }

  const normalized = legacyMonsters.map((monster, index) => {
    if (!monster || typeof monster !== "object") {
      throw new Error(`Invalid monster at index ${index}`);
    }

    /* -----------------------------------------------------
       REQUIRED METADATA
    ----------------------------------------------------- */
    const name = ensureString(monster.name, "name", true);
    const creature_type = ensureString(monster.creature_type, "creature_type", true);
    const subtype = ensureString(monster.subtype, "subtype");
    const size = ensureString(monster.size, "size", true);
    const alignment = ensureString(monster.alignment, "alignment", true);

    const sources = normalizeSourcesArray(monster.sources, `Monster "${name}"`);
    const id =
      ensureString(monster.id, "id") ||
      generateDeterministicId("mo", name, sources);

    /* -----------------------------------------------------
       REQUIRED STATS
    ----------------------------------------------------- */
    const ac = ensureNumber(monster.ac, "ac", true);
    const armor_type = ensureString(monster.armor_type, "armor_type");
    const hp = ensureNumber(monster.hp, "hp", true);
    const hit_dice = ensureString(monster.hit_dice, "hit_dice", true);

    const rawSpeed = ensureObject(monster.speed, "speed", true);
    const speed = { ...rawSpeed };

    if (speed.walk === undefined) {
      speed.walk = 0;
    }

    /* -----------------------------------------------------
       ABILITY SCORES
    ----------------------------------------------------- */
    const stats = {
      str: ensureNumber(monster.str, "str", true),
      dex: ensureNumber(monster.dex, "dex", true),
      con: ensureNumber(monster.con, "con", true),
      int: ensureNumber(monster.int, "int", true),
      wis: ensureNumber(monster.wis, "wis", true),
      cha: ensureNumber(monster.cha, "cha", true)
    };

    /* -----------------------------------------------------
       OPTIONAL OBJECTS
    ----------------------------------------------------- */
    const saving_throws = ensureObject(monster.saving_throws, "saving_throws");
    const skills = ensureObject(monster.skills, "skills");
    const senses = ensureObject(monster.senses, "senses");
    const languages = ensureArray(monster.languages, "languages");

    const damage_vulnerabilities = ensureArray(monster.damage_vulnerabilities, "damage_vulnerabilities");
    const damage_resistances = ensureArray(monster.damage_resistances, "damage_resistances");
    const damage_immunities = ensureArray(monster.damage_immunities, "damage_immunities");
    const condition_immunities = ensureArray(monster.condition_immunities, "condition_immunities");

    /* -----------------------------------------------------
       CHALLENGE & XP
    ----------------------------------------------------- */
    const cr = ensureNumber(monster.cr, "cr", true);
    const xp = ensureNumber(monster.xp, "xp");

    /* -----------------------------------------------------
       TRAITS
    ----------------------------------------------------- */
    const traits = ensureArray(monster.traits, "traits");

    /* -----------------------------------------------------
       ACTIONS (FLATTENED)
    ----------------------------------------------------- */
    const actions = applyDamageNormalization(monster.actions);
    const legendary_actions = applyDamageNormalization(monster.legendary_actions);
    const reactions = applyDamageNormalization(monster.reactions);
    const lair_actions = applyDamageNormalization(monster.lair_actions);
    const regional_effects = ensureArray(monster.regional_effects, "regional_effects");

    /* -----------------------------------------------------
       FINAL CANONICAL OBJECT
    ----------------------------------------------------- */
    const normalizedMonster = {
      id,
      name,
      creature_type,
      subtype,
      size,
      alignment,
      ac,
      armor_type,
      hp,
      hit_dice,
      speed,
      stats,
      sources,
      cr
    };

    if (saving_throws && Object.keys(saving_throws).length) normalizedMonster.saving_throws = saving_throws;
    if (skills && Object.keys(skills).length) normalizedMonster.skills = skills;
    if (senses && Object.keys(senses).length) normalizedMonster.senses = senses;
    if (languages.length) normalizedMonster.languages = languages;

    if (damage_vulnerabilities.length) normalizedMonster.damage_vulnerabilities = damage_vulnerabilities;
    if (damage_resistances.length) normalizedMonster.damage_resistances = damage_resistances;
    if (damage_immunities.length) normalizedMonster.damage_immunities = damage_immunities;
    if (condition_immunities.length) normalizedMonster.condition_immunities = condition_immunities;

    if (xp !== undefined) normalizedMonster.xp = xp;
    if (traits.length) normalizedMonster.traits = traits;
    if (actions.length) normalizedMonster.actions = actions;
    if (legendary_actions.length) normalizedMonster.legendary_actions = legendary_actions;
    if (reactions.length) normalizedMonster.reactions = reactions;
    if (lair_actions.length) normalizedMonster.lair_actions = lair_actions;
    if (regional_effects.length) normalizedMonster.regional_effects = regional_effects;

    return normalizedMonster;
  });

  console.log(`✅ Normalized ${normalized.length} monster(s) successfully.`);
  return normalized;
}