/* ---------------------------------------------------------
   normalizeSpells.js
   Version V3.0
   Canonical normalizer for Spells (Schema v1.0)
   - Normalizes legacy spell data
   - Ensures required fields
   - Normalizes sources using normalizeSourcesArray()
   - Requires desc[] be non-empty (Phase 5C decision)
--------------------------------------------------------- */

import { normalizeSourcesArray } from "./helpers/source-normalization.js";

import {
  ensureArray,
  ensureNonEmptyArray,
  ensureString,
  ensureBoolean,
  ensureStringArray
} from "./helpers/enforcement.js";

import { generateDeterministicId } from "./helpers/id-generation.js";

/* ---------------------------------------------------------
   NORMALIZER
--------------------------------------------------------- */

export default function normalizeSpells(legacySpells) {
  if (!Array.isArray(legacySpells)) {
    throw new Error("Spell dataset must be an array");
  }

  return legacySpells.map((spell, index) => {
    if (!spell || typeof spell !== "object") {
      throw new Error(`Invalid spell at index ${index}`);
    }

    /* -----------------------------------------------------
       REQUIRED METADATA
    ----------------------------------------------------- */
    const name = ensureString(spell.name, "name", true);
    const level = ensureString(spell.level, "level", true);
    const school = ensureString(spell.school, "school", true);

    // Normalize sources
    const sources = normalizeSourcesArray(spell.sources, `Spell "${name}"`);

    // ID (deterministic if missing)
    const id =
      ensureString(spell.id, "id") ||
      generateDeterministicId("sp", name, sources);

    /* -----------------------------------------------------
       REQUIRED SPELL FIELDS
    ----------------------------------------------------- */
    const casting_time = ensureString(spell.casting_time, "casting_time", true);
    const range = ensureString(spell.range, "range", true);

    // Keeping components optional vs required is a schema decision.
    // If you want it required/non-empty, switch to ensureNonEmptyArray().
    const components = ensureArray(spell.components, "components");

    const duration = ensureString(spell.duration, "duration", true);

    // Canonical requirement: desc[] must be non-empty
    const desc = ensureNonEmptyArray(spell.desc, "desc");

    /* -----------------------------------------------------
       OPTIONAL / LEGACY FIELDS
    ----------------------------------------------------- */
    const material = ensureString(spell.material, "material");
    const concentration = ensureBoolean(spell.concentration, false);
    const ritual = ensureBoolean(spell.ritual, false);

    const higher_level = ensureArray(spell.higher_level, "higher_level");

    // Legacy: spell.class should be an array of strings when present
    // Canonical output keeps field name "class" (array) to avoid breaking existing consumers.
    const classes = ensureStringArray(spell.class, "class");

    /* -----------------------------------------------------
       FINAL CANONICAL OBJECT
    ----------------------------------------------------- */
    const normalized = {
      id,
      name,
      level,
      school,
      casting_time,
      range,
      components,
      duration,
      sources,
      desc
    };

    if (material) normalized.material = material;
    if (concentration) normalized.concentration = concentration;
    if (ritual) normalized.ritual = ritual;

    if (higher_level.length > 0) normalized.higher_level = higher_level;
    if (classes.length > 0) normalized.class = classes;

    return normalized;
  });
}
