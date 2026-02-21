// norm/normalize-sources.js
// V2.0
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

function normalizeKey(value) {
  return String(value)
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9 ]/g, "")
    .trim();
}

/* ---------------------------------------------------------
   CANONICAL SOURCE REGISTRY
--------------------------------------------------------- */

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

const CANONICAL_SOURCE_MAP = Object.fromEntries(
  Object.entries(RAW_SOURCE_MAP).map(([name, id]) => [normalizeKey(name), id])
);

/* ---------------------------------------------------------
   NORMALIZATION PIPELINE
--------------------------------------------------------- */

export default async function normalizeSources() {
  console.log("=== Normalizing sources ===");

  if (!Array.isArray(legacySources)) {
    throw new Error("normalizeSources: legacySources must be an array");
  }

  const normalized = legacySources.map(src => {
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

  console.log(`✅ Normalized ${normalized.length} source(s) successfully.`);
  return normalized;
}