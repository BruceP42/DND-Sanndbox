/* ---------------------------------------------------------
   norm/normalizeMonsters.js
   Version V6.2 – Contract-Compliant Canonical Normalizer
   - Fixed reporter/verbose scoping
   - Consistent DOMAIN_NAME usage
   - Verbose-aware per-record logging
--------------------------------------------------------- */

import { normalizeSourcesArray } from "./helpers/source-normalization.js";
import {
  ensureString,
  ensureInteger,
  ensureNumber,
  ensureBoolean,
  ensureArray,
  ensureObject,
} from "./helpers/enforcement.js";
import { generateDeterministicId } from "./helpers/id-generation.js";

/* ---------------------------------------------------------
   DOMAIN OWNERSHIP
--------------------------------------------------------- */
const DOMAIN_NAME = "monsters";

/* ---------------------------------------------------------
   NORMALIZATION PIPELINE
--------------------------------------------------------- */
export default function normalizeMonsters(legacyMonsters, ctx) {
  if (!ctx || !ctx.reporter) return [];

  const { reporter, verbose } = ctx;

  const monstersArray = ensureArray(legacyMonsters, "monsters", ctx, true);

  reporter.info(
    `[${DOMAIN_NAME}] Starting normalization of ${monstersArray.length} monster(s)...`
  );

  const normalized = [];

  monstersArray.forEach((monster, index) => {
    const monsterObj = ensureObject(monster, `monster[${index}]`, ctx, true);
    const monsterNameFallback = monster?.name ?? `<unnamed-${index}>`;

    // -----------------------------------------------------
    // REQUIRED METADATA
    // -----------------------------------------------------
    const name = ensureString(
      monsterObj.name,
      `monster[${index}].name`,
      ctx,
      true
    );

    const sources = normalizeSourcesArray(
      monsterObj.sources,
      `Monster "${name ?? monsterNameFallback}"`,
      ctx
    );

    const id =
      ensureString(monsterObj.id, `monster[${index}].id`, ctx) ||
      generateDeterministicId("mo", name ?? monsterNameFallback, sources);

    // -----------------------------------------------------
    // REQUIRED MONSTER FIELDS
    // -----------------------------------------------------
    const creature_type = ensureString(
      monsterObj.creature_type,
      `monster[${index}].creature_type`,
      ctx,
      true
    );

    const size = ensureString(
      monsterObj.size,
      `monster[${index}].size`,
      ctx,
      true
    );

    const alignment = ensureString(
      monsterObj.alignment,
      `monster[${index}].alignment`,
      ctx,
      true
    );

    const ac = ensureInteger(
      monsterObj.ac,
      `monster[${index}].ac`,
      ctx,
      true
    );

    const hp = ensureInteger(
      monsterObj.hp,
      `monster[${index}].hp`,
      ctx,
      true
    );

    const hit_dice = ensureString(
      monsterObj.hit_dice,
      `monster[${index}].hit_dice`,
      ctx,
      true
    );

    const cr = ensureNumber(
      monsterObj.cr,
      `monster[${index}].cr`,
      ctx,
      true
    );

    // -----------------------------------------------------
    // STRUCTURED FIELDS
    // -----------------------------------------------------
    const speed = ensureObject(
      monsterObj.speed,
      `monster[${index}].speed`,
      ctx
    );

    const stats = ensureObject(
      monsterObj.stats,
      `monster[${index}].stats`,
      ctx
    );

    // -----------------------------------------------------
    // OPTIONAL FIELDS
    // -----------------------------------------------------
    const subtype = ensureString(
      monsterObj.subtype,
      `monster[${index}].subtype`,
      ctx
    );

    const armor_type = ensureString(
      monsterObj.armor_type,
      `monster[${index}].armor_type`,
      ctx
    );

    const saving_throws = ensureObject(
      monsterObj.saving_throws,
      `monster[${index}].saving_throws`,
      ctx
    );

    const skills = ensureObject(
      monsterObj.skills,
      `monster[${index}].skills`,
      ctx
    );

    const damage_vulnerabilities = ensureArray(
      monsterObj.damage_vulnerabilities,
      `monster[${index}].damage_vulnerabilities`,
      ctx
    );

    const damage_resistances = ensureArray(
      monsterObj.damage_resistances,
      `monster[${index}].damage_resistances`,
      ctx
    );

    const damage_immunities = ensureArray(
      monsterObj.damage_immunities,
      `monster[${index}].damage_immunities`,
      ctx
    );

    const condition_immunities = ensureArray(
      monsterObj.condition_immunities,
      `monster[${index}].condition_immunities`,
      ctx
    );

    const senses = ensureObject(
      monsterObj.senses,
      `monster[${index}].senses`,
      ctx
    );

    const languages = ensureArray(
      monsterObj.languages,
      `monster[${index}].languages`,
      ctx
    );

    const xp = ensureNumber(
      monsterObj.xp,
      `monster[${index}].xp`,
      ctx
    );

    const traits = ensureArray(
      monsterObj.traits,
      `monster[${index}].traits`,
      ctx
    );

    const actions = ensureArray(
      monsterObj.actions,
      `monster[${index}].actions`,
      ctx
    );

    const legendary_actions = ensureArray(
      monsterObj.legendary_actions,
      `monster[${index}].legendary_actions`,
      ctx
    );

    const reactions = ensureArray(
      monsterObj.reactions,
      `monster[${index}].reactions`,
      ctx
    );

    const lair_actions = ensureArray(
      monsterObj.lair_actions,
      `monster[${index}].lair_actions`,
      ctx
    );

    const regional_effects = ensureArray(
      monsterObj.regional_effects,
      `monster[${index}].regional_effects`,
      ctx
    );

    const last_updated = ensureString(
      monsterObj.last_updated,
      `monster[${index}].last_updated`,
      ctx
    );

    // -----------------------------------------------------
    // FINAL OBJECT
    // -----------------------------------------------------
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
    if (Object.keys(saving_throws).length)
      normalizedMonster.saving_throws = saving_throws;
    if (Object.keys(skills).length)
      normalizedMonster.skills = skills;
    if (damage_vulnerabilities.length)
      normalizedMonster.damage_vulnerabilities = damage_vulnerabilities;
    if (damage_resistances.length)
      normalizedMonster.damage_resistances = damage_resistances;
    if (damage_immunities.length)
      normalizedMonster.damage_immunities = damage_immunities;
    if (condition_immunities.length)
      normalizedMonster.condition_immunities = condition_immunities;
    if (Object.keys(senses).length)
      normalizedMonster.senses = senses;
    if (languages.length)
      normalizedMonster.languages = languages;
    if (xp != null) normalizedMonster.xp = xp;
    if (traits.length) normalizedMonster.traits = traits;
    if (actions.length) normalizedMonster.actions = actions;
    if (legendary_actions.length)
      normalizedMonster.legendary_actions = legendary_actions;
    if (reactions.length)
      normalizedMonster.reactions = reactions;
    if (lair_actions.length)
      normalizedMonster.lair_actions = lair_actions;
    if (regional_effects.length)
      normalizedMonster.regional_effects = regional_effects;
    if (last_updated) normalizedMonster.last_updated = last_updated;

    // -----------------------------------------------------
    // VERBOSE LOGGING (PER-RECORD)
    // -----------------------------------------------------
    if (verbose) {
      reporter.info(
        `[${DOMAIN_NAME}] Normalized monster "${name ?? monsterNameFallback}" (id: ${id})`
      );
    }

    normalized.push(normalizedMonster);
  });

  reporter.info(
    `[${DOMAIN_NAME}] Completed normalization of ${normalized.length} monster(s).`
  );

  return normalized;
}