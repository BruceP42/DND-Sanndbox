/* ---------------------------------------------------------
   norm/normalizeMonsters.js
   Version V6.3 – Contract-Compliant Canonical Normalizer
   - Full reporter template compliance
   - Structured metadata logging
   - Verbose per-record logging
   - Optional/default field tracking (now suppressed when verbose=false)
   - Timing support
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

  const reporter = ctx.reporter;
  const verbose = ctx.verbose ?? false;

  reporter.startTimer();

  const monstersArray = ensureArray(legacyMonsters, "monsters", ctx, true);
  reporter.info(`[${DOMAIN_NAME}] Starting normalization`, { input: monstersArray.length });

  const normalized = [];
  let dropped = 0;

  monstersArray.forEach((monster, index) => {
    const monsterObj = ensureObject(monster, `monster[${index}]`, ctx, true);
    const fallbackName = monster?.name ?? `<unnamed-${index}>`;

    // -----------------------------------------------------
    // REQUIRED METADATA
    // -----------------------------------------------------
    const name = ensureString(monsterObj.name, "name", ctx, true);
    if (!name) reporter.requiredFieldError("name", fallbackName);

    const sourcesRaw = ensureArray(monsterObj.sources, "sources", ctx, true);
    const sources = normalizeSourcesArray(sourcesRaw, `Monster "${name ?? fallbackName}"`, ctx);
    if (!sources.length) reporter.warn(`[${DOMAIN_NAME}] Monster "${name ?? fallbackName}" has no valid sources`);

    const id =
      ensureString(monsterObj.id, "id", ctx) ||
      generateDeterministicId("mo", name ?? fallbackName, sources);

    // -----------------------------------------------------
    // REQUIRED FIELDS
    // -----------------------------------------------------
    const creature_type = ensureString(monsterObj.creature_type, "creature_type", ctx, true);
    if (!creature_type) reporter.requiredFieldError("creature_type", name, id);

    const size = ensureString(monsterObj.size, "size", ctx, true);
    if (!size) reporter.requiredFieldError("size", name, id);

    const alignment = ensureString(monsterObj.alignment, "alignment", ctx, true);
    if (!alignment) reporter.requiredFieldError("alignment", name, id);

    const ac = ensureInteger(monsterObj.ac, "ac", ctx, true);
    if (ac === undefined || ac === null) reporter.requiredFieldError("ac", name, id);

    const hp = ensureInteger(monsterObj.hp, "hp", ctx, true);
    if (hp === undefined || hp === null) reporter.requiredFieldError("hp", name, id);

    const hit_dice = ensureString(monsterObj.hit_dice, "hit_dice", ctx, true);
    if (!hit_dice) reporter.requiredFieldError("hit_dice", name, id);

    const cr = ensureNumber(monsterObj.cr, "cr", ctx, true);
    if (cr === undefined || cr === null) reporter.requiredFieldError("cr", name, id);

    // -----------------------------------------------------
    // STRUCTURED PASS-THROUGH
    // -----------------------------------------------------
    const speed = ensureObject(monsterObj.speed, "speed", ctx);
    if (!Object.keys(speed).length && verbose) reporter.optionalFieldSkipped("speed", name, id);

    const stats = ensureObject(monsterObj.stats, "stats", ctx);
    if (!Object.keys(stats).length && verbose) reporter.optionalFieldSkipped("stats", name, id);

    // -----------------------------------------------------
    // OPTIONAL FIELDS
    // -----------------------------------------------------
    const subtype = ensureString(monsterObj.subtype, "subtype", ctx);
    if (!subtype && verbose) reporter.optionalFieldSkipped("subtype", name, id);

    const armor_type = ensureString(monsterObj.armor_type, "armor_type", ctx);
    if (!armor_type && verbose) reporter.optionalFieldSkipped("armor_type", name, id);

    const saving_throws = ensureObject(monsterObj.saving_throws, "saving_throws", ctx);
    if (!Object.keys(saving_throws).length && verbose) reporter.optionalFieldSkipped("saving_throws", name, id);

    const skills = ensureObject(monsterObj.skills, "skills", ctx);
    if (!Object.keys(skills).length && verbose) reporter.optionalFieldSkipped("skills", name, id);

    const damage_vulnerabilities = ensureArray(monsterObj.damage_vulnerabilities, "damage_vulnerabilities", ctx);
    if (!damage_vulnerabilities.length && verbose) reporter.optionalFieldSkipped("damage_vulnerabilities", name, id);

    const damage_resistances = ensureArray(monsterObj.damage_resistances, "damage_resistances", ctx);
    if (!damage_resistances.length && verbose) reporter.optionalFieldSkipped("damage_resistances", name, id);

    const damage_immunities = ensureArray(monsterObj.damage_immunities, "damage_immunities", ctx);
    if (!damage_immunities.length && verbose) reporter.optionalFieldSkipped("damage_immunities", name, id);

    const condition_immunities = ensureArray(monsterObj.condition_immunities, "condition_immunities", ctx);
    if (!condition_immunities.length && verbose) reporter.optionalFieldSkipped("condition_immunities", name, id);

    const senses = ensureObject(monsterObj.senses, "senses", ctx);
    if (!Object.keys(senses).length && verbose) reporter.optionalFieldSkipped("senses", name, id);

    const languages = ensureArray(monsterObj.languages, "languages", ctx);
    if (!languages.length && verbose) reporter.optionalFieldSkipped("languages", name, id);

    const xp = ensureNumber(monsterObj.xp, "xp", ctx);
    if ((xp === undefined || xp === null) && verbose) reporter.optionalFieldSkipped("xp", name, id);

    const traits = ensureArray(monsterObj.traits, "traits", ctx);
    if (!traits.length && verbose) reporter.optionalFieldSkipped("traits", name, id);

    const actions = ensureArray(monsterObj.actions, "actions", ctx);
    if (!actions.length && verbose) reporter.optionalFieldSkipped("actions", name, id);

    const legendary_actions = ensureArray(monsterObj.legendary_actions, "legendary_actions", ctx);
    if (!legendary_actions.length && verbose) reporter.optionalFieldSkipped("legendary_actions", name, id);

    const reactions = ensureArray(monsterObj.reactions, "reactions", ctx);
    if (!reactions.length && verbose) reporter.optionalFieldSkipped("reactions", name, id);

    const lair_actions = ensureArray(monsterObj.lair_actions, "lair_actions", ctx);
    if (!lair_actions.length && verbose) reporter.optionalFieldSkipped("lair_actions", name, id);

    const regional_effects = ensureArray(monsterObj.regional_effects, "regional_effects", ctx);
    if (!regional_effects.length && verbose) reporter.optionalFieldSkipped("regional_effects", name, id);

    const last_updated = ensureString(monsterObj.last_updated, "last_updated", ctx);
    if (!last_updated && verbose) reporter.optionalFieldSkipped("last_updated", name, id);

    // -----------------------------------------------------
    // DROP INVALID RECORDS
    // -----------------------------------------------------
    if (!name || !creature_type) {
      dropped++;
      return;
    }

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
    if (Object.keys(saving_throws).length) normalizedMonster.saving_throws = saving_throws;
    if (Object.keys(skills).length) normalizedMonster.skills = skills;
    if (damage_vulnerabilities.length) normalizedMonster.damage_vulnerabilities = damage_vulnerabilities;
    if (damage_resistances.length) normalizedMonster.damage_resistances = damage_resistances;
    if (damage_immunities.length) normalizedMonster.damage_immunities = damage_immunities;
    if (condition_immunities.length) normalizedMonster.condition_immunities = condition_immunities;
    if (Object.keys(senses).length) normalizedMonster.senses = senses;
    if (languages.length) normalizedMonster.languages = languages;
    if (xp != null) normalizedMonster.xp = xp;
    if (traits.length) normalizedMonster.traits = traits;
    if (actions.length) normalizedMonster.actions = actions;
    if (legendary_actions.length) normalizedMonster.legendary_actions = legendary_actions;
    if (reactions.length) normalizedMonster.reactions = reactions;
    if (lair_actions.length) normalizedMonster.lair_actions = lair_actions;
    if (regional_effects.length) normalizedMonster.regional_effects = regional_effects;
    if (last_updated) normalizedMonster.last_updated = last_updated;

    normalized.push(normalizedMonster);

    // -----------------------------------------------------
    // VERBOSE PER-RECORD LOG
    // -----------------------------------------------------
    if (verbose) reporter.normalizedItemLog("monster", name, id);
  });

  // -----------------------------------------------------
  // COMPLETION LOG WITH STRUCTURED METADATA
  // -----------------------------------------------------
  reporter.endTimer();
  reporter.info(`[${DOMAIN_NAME}] Completed normalization`, {
    input: monstersArray.length,
    output: normalized.length,
    dropped,
  });

  // -----------------------------------------------------
  // VERIFIER HOOK
  // -----------------------------------------------------
  if (reporter.verifyResult) {
    reporter.verifyResult(DOMAIN_NAME, {
      input: monstersArray.length,
      output: normalized.length,
      dropped,
      errors: ctx.errors || 0,
      warnings: ctx.warnings || 0,
    });
  }

  return normalized;
}