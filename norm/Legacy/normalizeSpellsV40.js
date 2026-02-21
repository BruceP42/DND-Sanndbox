/* ---------------------------------------------------------
   normalizeSpells.js
   Version V4.0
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
  ensureStringArray,
  ensureInteger,
} from "./helpers/enforcement.js";

import { generateDeterministicId } from "./helpers/id-generation.js";
// Verbose reporting Option
const VERBOSE = process.env.VERBOSE === "true";
/* ---------------------------------------------------------
   NORMALIZER
--------------------------------------------------------- */

export default function normalizeSpells(legacySpells) {
  console.log("=== Normalizing spells ===");

  if (!Array.isArray(legacySpells)) {
    throw new Error("normalizeSpells: legacySpells must be an array");
  }

  const normalized = legacySpells.map((spell, index) => {
    if (!spell || typeof spell !== "object") {
      throw new Error(`Invalid spell at index ${index}`);
    }

    /* -----------------------------------------------------
       REQUIRED METADATA
    ----------------------------------------------------- */
    const name = ensureString(spell.name, "name", true);
    const level = ensureInteger(spell.level, "level", true);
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

    // Components optional vs required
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

    // Spell class array (canonical name = classes)
    const classes =
      ensureStringArray(spell.classes, "classes").length > 0
        ? ensureStringArray(spell.classes, "classes")
        : ensureStringArray(spell.class, "class"); // legacy fallback

    /* -----------------------------------------------------
       FINAL CANONICAL OBJECT
    ----------------------------------------------------- */
    const normalizedSpell = {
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

    if (material) normalizedSpell.material = material;
    if (concentration) normalizedSpell.concentration = concentration;
    if (ritual) normalizedSpell.ritual = ritual;

    if (higher_level.length > 0) normalizedSpell.higher_level = higher_level;
    normalizedSpell.classes = classes;

    return normalizedSpell;
  });

  console.log(`✅ Normalized ${normalized.length} spell(s) successfully.`);
  return normalized;
}