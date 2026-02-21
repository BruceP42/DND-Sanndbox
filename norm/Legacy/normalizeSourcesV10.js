// D&D/norm/normalizeSources.js
// V1.0
//
// Purpose:
//   Normalize legacy source book definitions into a canonical registry
//   with stable, short source IDs (e.g. "phb14", "dmg24").
//
// Design principles:
//   • All lookups are performed against normalized keys
//   • Human-readable names are preserved verbatim for display
//   • Canonical IDs are the ONLY identifiers downstream systems should use
//   • Fail fast if an unknown source is encountered
//

import legacySources from "../data/source-books.js";

/* ---------------------------------------------------------
   NORMALIZATION UTILITIES
--------------------------------------------------------- */

/**
 * Normalize a source name into a stable lookup key.
 *
 * Rules:
 *   - lowercase
 *   - replace smart quotes with ASCII apostrophe
 *   - strip punctuation
 *   - preserve spaces and digits
 *
 * Example:
 *   "Dungeon Master’s Guide 2014"
 *     → "dungeon masters guide 2014"
 */
function normalizeKey(value) {
  return String(value)
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9 ]/g, "")
    .trim();
}

/* ---------------------------------------------------------
   CANONICAL SOURCE REGISTRY (RAW)
--------------------------------------------------------- */

/**
 * RAW source name → canonical source ID
 *
 * IMPORTANT:
 *   These keys are NOT used directly.
 *   They are normalized at runtime to prevent drift.
 *
 * Canonical ID rules:
 *   - lowercase
 *   - short
 *   - stable
 *   - no spaces or punctuation
 */
const RAW_SOURCE_MAP = {
  "Player’s Handbook 2014": "phb14",
  "Player’s Handbook 2024": "phb24",

  "Dungeon Master’s Guide 2014": "dmg14",
  "Dungeon Master’s Guide 2024": "dmg24",

  "Monster Manual 2014": "mm14",
  "Monster Manual 2024": "mm24",

  "Elemental Evil Player’s Companion": "eepc",
  "Lost Mine of Phandelver": "lmop",

  "System Reference Document 2014": "srd14",
  "System Reference Document 2024": "srd24",

  "Volo’s Guide to Monsters": "vgtm",
  "Xanathar’s Guide to Everything": "xgte",
  "Mordenkainen’s Tome of Foes": "mtof",
  "Tasha’s Cauldron of Everything": "tcoe",
  "Fizban’s Treasury of Dragons": "ftod",
  "Mordenkainen Presents: Monsters of the Multiverse": "mpmotm",
  "Bigby Presents: Glory of the Giants": "bpgotg",
  "The Book of Many Things": "tbomt",
  "Sword Coast Adventurer’s Guide": "scag",
  "Acquisitions Incorporated": "ai",
  "Dragon of Icespire Peak": "doip",
  "Icewind Dale: Rime of the Frostmaiden": "idrotf",
  "Phandelver and Below: The Shattered Obelisk": "pabtso",
  "The Mystery of Knacker’s Hill": "tmokh",
  "Wanderer's Guide to Enchanted Emporiums": "wgtee",

  "The Emporium of Wonders": "EoW",
  "Humblewood Campaign Setting": "hcs"
};

/* ---------------------------------------------------------
   CANONICAL SOURCE REGISTRY (NORMALIZED)
--------------------------------------------------------- */

/**
 * Normalized lookup table:
 *   normalized-name → canonical ID
 *
 * This guarantees that lookup keys and input keys
 * are normalized using the same logic.
 */
const CANONICAL_SOURCE_MAP = Object.fromEntries(
  Object.entries(RAW_SOURCE_MAP).map(([name, id]) => [
    normalizeKey(name),
    id
  ])
);

/* ---------------------------------------------------------
   NORMALIZATION PIPELINE
--------------------------------------------------------- */

/**
 * Normalize legacy source book records into a canonical format.
 *
 * Output shape:
 *   {
 *     id:        "phb14",
 *     name:      "Player’s Handbook 2014",
 *     short:     "PHB2014",
 *     publisher: "Wizards of the Coast",
 *     year:      2014
 *   }
 *
 * Throws:
 *   - If legacySources is not an array
 *   - If a source name cannot be resolved
 */
export default function normalizeSources() {
  if (!Array.isArray(legacySources)) {
    throw new Error("normalizeSources: legacySources must be an array");
  }

  return legacySources.map(src => {
    const key = normalizeKey(src.name);
    const id = CANONICAL_SOURCE_MAP[key];

    if (!id) {
      throw new Error(
        `Unrecognized source book: "${src.name}" (normalized as "${key}")`
      );
    }

    return {
      id,
      name: src.name,
      short: src.abbreviation,
      publisher: src.publisher,
      year: src.year
    };
  });
}
