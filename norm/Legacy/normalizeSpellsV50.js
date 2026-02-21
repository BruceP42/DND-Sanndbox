/* ---------------------------------------------------------
   normalizeSpells.js
   Version V5.0 – Contract-compliant, reporter-driven
   Canonical normalizer for Spells (Schema v1.0)
   - Normalizes legacy spell data
   - Enforces required fields via contract helpers
   - Normalizes sources using normalizeSourcesArray()
   - Requires desc[] to be non-empty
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

/**
 * normalizeSpells
 * @param {Array} legacySpells - array of raw spell objects
 * @param {Object} ctx - optional context
 * @param {Object} ctx.reporter - object with .info(), .warn(), .error()
 * @returns {Array} normalized spells
 */
export default function normalizeSpells(legacySpells, ctx = {}) {
  const reporter = ctx.reporter ?? console;

  if (!Array.isArray(legacySpells)) {
    throw new Error("normalizeSpells: legacySpells must be an array");
  }

  reporter.info(`Normalizing ${legacySpells.length} spell(s)`);

  const normalized = legacySpells.map((spell, index) => {
    if (!spell || typeof spell !== "object") {
      throw new Error(`Invalid spell at index ${index}`);
    }

    // -----------------------------------------------------
    // REQUIRED METADATA
    // -----------------------------------------------------
    const name = ensureString(spell.name, "name", true);
    const level = ensureInteger(spell.level, "level", true);
    const school = ensureString(spell.school, "school", true);

    // Sources must be normalized and non-empty
    const sourcesRaw = ensureArray(spell.sources, "sources", true);
    const sources = normalizeSourcesArray(sourcesRaw, `Spell "${name}"`);
    if (!sources || sources.length === 0) {
      reporter.warn(`Spell "${name}": sources array empty after normalization`);
    }

    // Deterministic ID generation if missing
    const id = ensureString(spell.id, "id") || generateDeterministicId("sp", name, sources);

    // -----------------------------------------------------
    // REQUIRED SPELL FIELDS
    // -----------------------------------------------------
    const casting_time = ensureString(spell.casting_time, "casting_time", true);
    const range = ensureString(spell.range, "range", true);
    const components = ensureArray(spell.components, "components", false);
    const duration = ensureString(spell.duration, "duration", true);
    const desc = ensureNonEmptyArray(spell.desc, "desc", true);

    // -----------------------------------------------------
    // OPTIONAL / LEGACY FIELDS
    // -----------------------------------------------------
    const material = ensureString(spell.material, "material", false);
    const concentration = ensureBoolean(spell.concentration, false);
    const ritual = ensureBoolean(spell.ritual, false);
    const higher_level = ensureArray(spell.higher_level, "higher_level", false);

    // Spell classes: prefer canonical `classes`, fallback to legacy `class`
    let classes =
      ensureStringArray(spell.classes, "classes", false).length > 0
        ? ensureStringArray(spell.classes, "classes", false)
        : ensureStringArray(spell.class, "class", false);
    if (!classes || classes.length === 0) {
      reporter.warn(`Spell "${name}": no classes defined`);
    }

    // -----------------------------------------------------
    // FINAL CANONICAL OBJECT
    // -----------------------------------------------------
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
      desc,
      classes,
    };

    if (material) normalizedSpell.material = material;
    if (concentration) normalizedSpell.concentration = concentration;
    if (ritual) normalizedSpell.ritual = ritual;
    if (higher_level.length > 0) normalizedSpell.higher_level = higher_level;

    return normalizedSpell;
  });

  reporter.info(`✅ Normalized ${normalized.length} spell(s) successfully`);
  return normalized;
}