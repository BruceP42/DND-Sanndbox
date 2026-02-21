/* ---------------------------------------------------------
   normalizeSpells.js V20
   Canonical normalizer for Spells (Schema v1.0)
   - Normalizes legacy spell data
   - Ensures required fields
   - Normalizes sources using normalizeSourcesArray()
--------------------------------------------------------- */

import { normalizeSourcesArray } from "./helpers/source-normalization.js";

/* ---------------------------------------------------------
   HELPERS
--------------------------------------------------------- */

function ensureArray(value, fieldName) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) {
    throw new Error(`${fieldName} must be an array`);
  }
  return value;
}

function ensureString(value, fieldName, required = false) {
  if (value === undefined || value === null || value === "") {
    if (required) {
      throw new Error(`Missing required field: ${fieldName}`);
    }
    return undefined;
  }
  return String(value);
}

function ensureBoolean(value, defaultValue = false) {
  if (value === undefined || value === null) return defaultValue;
  return Boolean(value);
}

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
    const sources = normalizeSourcesArray(
      spell.sources,
      `Spell "${name}"`
    );

    // Optional: id generation for spells can follow same deterministic pattern
    const id = ensureString(spell.id, "id") || generateId(name, sources);

    /* -----------------------------------------------------
       REQUIRED SPELL FIELDS
    ----------------------------------------------------- */
    const casting_time = ensureString(spell.casting_time, "casting_time", true);
    const range = ensureString(spell.range, "range", true);
    const components = ensureArray(spell.components, "components");
    const duration = ensureString(spell.duration, "duration", true);

    // Optional/legacy fields
    const material = ensureString(spell.material, "material");
    const concentration = ensureBoolean(spell.concentration, false);
    const ritual = ensureBoolean(spell.ritual, false);
    const higher_level = ensureArray(spell.higher_level, "higher_level");
    const desc = ensureArray(spell.desc, "desc");
    const classes = ensureArray(spell.class, "class");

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

/* ---------------------------------------------------------
   ID GENERATION HELPER
   Uses name + first canonical source to generate deterministic ID
--------------------------------------------------------- */
import crypto from "crypto";

function generateId(name, sources) {
  const sourceId =
    Array.isArray(sources) && sources.length > 0
      ? sources[0].source
      : "UNKNOWN";

  const hash = crypto
    .createHash("md5")
    .update(`${name}-${sourceId}`)
    .digest("hex")
    .slice(0, 8);

  return `sp-${sourceId}-${hash}`;
}
