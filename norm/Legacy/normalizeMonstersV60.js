/* ---------------------------------------------------------
   norm/normalizeMonsters.js
   Version V6.0 – Fully Contract-Compliant
--------------------------------------------------------- */

import { normalizeSourcesArray } from "./helpers/source-normalization.js";
import {
  ensureString,
  ensureInteger,
  ensureNumber,
  ensureBoolean,
  ensureArray,
} from "./helpers/enforcement.js";
import { generateDeterministicId } from "./helpers/id-generation.js";

export default function normalizeMonsters(legacyMonsters, ctx) {
  // -----------------------------------------------------
  // SAFETY GUARD (No Throw – Wrapper Owns Lifecycle)
  // -----------------------------------------------------
  if (!ctx || !ctx.reporter) {
    return [];
  }

  const { reporter, domain } = ctx;

  // -----------------------------------------------------
  // TOP-LEVEL ARRAY ENFORCEMENT
  // -----------------------------------------------------
  const monsters = ensureArray(legacyMonsters, "monsters", ctx, true);

  reporter.info(
    `[${domain}] Starting normalization of ${monsters.length} monster(s)...`
  );

  const normalized = [];

  for (let index = 0; index < monsters.length; index++) {
    const monster = monsters[index];

    if (!monster || typeof monster !== "object") {
      reporter.error(
        `[${domain}] Invalid monster at index ${index}`
      );
      continue;
    }

    const monsterNameFallback = monster?.name ?? `<unnamed-${index}>`;

    /* -----------------------------------------------------
       REQUIRED METADATA
    ----------------------------------------------------- */

    const name = ensureString(monster.name, "name", ctx, true);

    const sources = normalizeSourcesArray(
      monster.sources,
      `[${domain}] Monster "${name ?? monsterNameFallback}"`,
      ctx
    );

    const id =
      ensureString(monster.id, "id", ctx) ||
      generateDeterministicId(
        "mo",
        name ?? monsterNameFallback,
        sources
      );

    /* -----------------------------------------------------
       REQUIRED MONSTER FIELDS
    ----------------------------------------------------- */

    const creature_type = ensureString(
      monster.creature_type,
      "creature_type",
      ctx,
      true
    );

    const size = ensureString(monster.size, "size", ctx, true);
    const alignment = ensureString(monster.alignment, "alignment", ctx, true);
    const ac = ensureInteger(monster.ac, "ac", ctx, true);
    const hp = ensureInteger(monster.hp, "hp", ctx, true);
    const hit_dice = ensureString(monster.hit_dice, "hit_dice", ctx, true);
    const cr = ensureNumber(monster.cr, "cr", ctx, true);

    /* -----------------------------------------------------
       STRUCTURED PASS-THROUGH FIELDS
    ----------------------------------------------------- */

    const speed =
      monster.speed && typeof monster.speed === "object"
        ? monster.speed
        : {};

    const stats =
      monster.stats && typeof monster.stats === "object"
        ? monster.stats
        : {};

    /* -----------------------------------------------------
       OPTIONAL FIELDS
    ----------------------------------------------------- */

    const subtype = ensureString(monster.subtype, "subtype", ctx);
    const armor_type = ensureString(monster.armor_type, "armor_type", ctx);

    const saving_throws =
      monster.saving_throws && typeof monster.saving_throws === "object"
        ? monster.saving_throws
        : {};

    const skills =
      monster.skills && typeof monster.skills === "object"
        ? monster.skills
        : {};

    const damage_vulnerabilities = ensureArray(
      monster.damage_vulnerabilities,
      "damage_vulnerabilities",
      ctx
    );

    const damage_resistances = ensureArray(
      monster.damage_resistances,
      "damage_resistances",
      ctx
    );

    const damage_immunities = ensureArray(
      monster.damage_immunities,
      "damage_immunities",
      ctx
    );

    const condition_immunities = ensureArray(
      monster.condition_immunities,
      "condition_immunities",
      ctx
    );

    const senses =
      monster.senses && typeof monster.senses === "object"
        ? monster.senses
        : {};

    const languages = ensureArray(
      monster.languages,
      "languages",
      ctx
    );

    const xp = monster.xp ?? null;

    const traits = ensureArray(monster.traits, "traits", ctx);
    const actions = ensureArray(monster.actions, "actions", ctx);
    const legendary_actions = ensureArray(
      monster.legendary_actions,
      "legendary_actions",
      ctx
    );
    const reactions = ensureArray(monster.reactions, "reactions", ctx);
    const lair_actions = ensureArray(
      monster.lair_actions,
      "lair_actions",
      ctx
    );
    const regional_effects = ensureArray(
      monster.regional_effects,
      "regional_effects",
      ctx
    );

    const last_updated = ensureString(
      monster.last_updated,
      "last_updated",
      ctx
    );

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
    if (Object.keys(saving_throws).length > 0)
      normalizedMonster.saving_throws = saving_throws;
    if (Object.keys(skills).length > 0)
      normalizedMonster.skills = skills;
    if (damage_vulnerabilities.length > 0)
      normalizedMonster.damage_vulnerabilities = damage_vulnerabilities;
    if (damage_resistances.length > 0)
      normalizedMonster.damage_resistances = damage_resistances;
    if (damage_immunities.length > 0)
      normalizedMonster.damage_immunities = damage_immunities;
    if (condition_immunities.length > 0)
      normalizedMonster.condition_immunities = condition_immunities;
    if (Object.keys(senses).length > 0)
      normalizedMonster.senses = senses;
    if (languages.length > 0)
      normalizedMonster.languages = languages;
    if (xp != null) normalizedMonster.xp = xp;
    if (traits.length > 0) normalizedMonster.traits = traits;
    if (actions.length > 0) normalizedMonster.actions = actions;
    if (legendary_actions.length > 0)
      normalizedMonster.legendary_actions = legendary_actions;
    if (reactions.length > 0)
      normalizedMonster.reactions = reactions;
    if (lair_actions.length > 0)
      normalizedMonster.lair_actions = lair_actions;
    if (regional_effects.length > 0)
      normalizedMonster.regional_effects = regional_effects;
    if (last_updated) normalizedMonster.last_updated = last_updated;

    reporter.info(
      `[${domain}] Normalized monster "${name ?? monsterNameFallback}" (id: ${id})`
    );

    normalized.push(normalizedMonster);
  }

  reporter.info(
    `[${domain}] Completed normalization of ${normalized.length} monster(s).`
  );

  return normalized;
}