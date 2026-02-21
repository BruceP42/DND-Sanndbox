/* ---------------------------------------------------------
   normalizeMonsters.js V2.0
   Canonical normalizer for Monsters (Schema v1.0)
   - Normalizes legacy monster data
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

function ensureNumber(value, fieldName, required = false) {
  if (value === undefined || value === null) {
    if (required) {
      throw new Error(`Missing required number field: ${fieldName}`);
    }
    return undefined;
  }
  const num = Number(value);
  if (isNaN(num)) {
    throw new Error(`${fieldName} must be a number`);
  }
  return num;
}

/* ---------------------------------------------------------
   NORMALIZER
--------------------------------------------------------- */

export default function normalizeMonsters(legacyMonsters) {
  if (!Array.isArray(legacyMonsters)) {
    throw new Error("Monster dataset must be an array");
  }

  return legacyMonsters.map((monster, index) => {
    if (!monster || typeof monster !== "object") {
      throw new Error(`Invalid monster at index ${index}`);
    }

    /* -----------------------------------------------------
       REQUIRED METADATA
    ----------------------------------------------------- */
    const name = ensureString(monster.name, "name", true);
    const type = ensureString(monster.type, "type", true);
    const size = ensureString(monster.size, "size", true);

    // Normalize sources
    const sources = normalizeSourcesArray(
      monster.sources,
      `Monster "${name}"`
    );

    // Optional: id generation
    const id = ensureString(monster.id, "id") || generateId(name, sources);

    /* -----------------------------------------------------
       REQUIRED STATS
    ----------------------------------------------------- */
    const armor_class = ensureNumber(monster.armor_class, "armor_class", true);
    const hit_points = ensureNumber(monster.hit_points, "hit_points", true);
    const hit_dice = ensureString(monster.hit_dice, "hit_dice", true);
    const speed = ensureString(monster.speed, "speed", true);

    /* -----------------------------------------------------
       ABILITIES
    ----------------------------------------------------- */
    const strength = ensureNumber(monster.strength, "strength", true);
    const dexterity = ensureNumber(monster.dexterity, "dexterity", true);
    const constitution = ensureNumber(monster.constitution, "constitution", true);
    const intelligence = ensureNumber(monster.intelligence, "intelligence", true);
    const wisdom = ensureNumber(monster.wisdom, "wisdom", true);
    const charisma = ensureNumber(monster.charisma, "charisma", true);

    /* -----------------------------------------------------
       OPTIONAL FIELDS
    ----------------------------------------------------- */
    const saving_throws = ensureArray(monster.saving_throws, "saving_throws");
    const skills = ensureArray(monster.skills, "skills");
    const damage_resistances = ensureArray(monster.damage_resistances, "damage_resistances");
    const damage_immunities = ensureArray(monster.damage_immunities, "damage_immunities");
    const condition_immunities = ensureArray(monster.condition_immunities, "condition_immunities");
    const senses = ensureArray(monster.senses, "senses");
    const languages = ensureArray(monster.languages, "languages");
    const challenge_rating = ensureString(monster.challenge_rating, "challenge_rating");
    const special_traits = ensureArray(monster.special_traits, "special_traits");
    const actions = ensureArray(monster.actions, "actions");
    const legendary_actions = ensureArray(monster.legendary_actions, "legendary_actions");

    /* -----------------------------------------------------
       FINAL CANONICAL OBJECT
    ----------------------------------------------------- */
    const normalized = {
      id,
      name,
      size,
      type,
      armor_class,
      hit_points,
      hit_dice,
      speed,
      strength,
      dexterity,
      constitution,
      intelligence,
      wisdom,
      charisma,
      sources
    };

    if (saving_throws.length) normalized.saving_throws = saving_throws;
    if (skills.length) normalized.skills = skills;
    if (damage_resistances.length) normalized.damage_resistances = damage_resistances;
    if (damage_immunities.length) normalized.damage_immunities = damage_immunities;
    if (condition_immunities.length) normalized.condition_immunities = condition_immunities;
    if (senses.length) normalized.senses = senses;
    if (languages.length) normalized.languages = languages;
    if (challenge_rating) normalized.challenge_rating = challenge_rating;
    if (special_traits.length) normalized.special_traits = special_traits;
    if (actions.length) normalized.actions = actions;
    if (legendary_actions.length) normalized.legendary_actions = legendary_actions;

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

  return `mo-${sourceId}-${hash}`;
}
