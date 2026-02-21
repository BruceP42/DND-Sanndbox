/* ---------------------------------------------------------
   norm/normalizeSources.js
   Version V6.0 – Contract-compliant canonical normalizer
   Schema v1.0 – Sources
   - Canonical registry enforcement
   - Domain-owned logging
   - Strict structural validation (throws on violation)
--------------------------------------------------------- */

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
  Object.entries(RAW_SOURCE_MAP).map(([name, id]) => [
    normalizeKey(name),
    id
  ])
);

/* ---------------------------------------------------------
   DOMAIN OWNERSHIP
--------------------------------------------------------- */
const DOMAIN_NAME = "sources";

/* ---------------------------------------------------------
   NORMALIZATION PIPELINE
--------------------------------------------------------- */
export default function normalizeSources(ctx) {
  if (!ctx || !ctx.reporter) {
    return [];
  }

  const { reporter } = ctx;

  reporter.info(
    `[${DOMAIN_NAME}] Starting normalization of ${legacySources.length} source(s)...`
  );

  if (!Array.isArray(legacySources)) {
    throw new Error(
      `[${DOMAIN_NAME}] Input must be an array`
    );
  }

  const normalized = legacySources.map((src, index) => {
    if (!src || typeof src !== "object") {
      throw new Error(
        `[${DOMAIN_NAME}] Invalid source at index ${index}`
      );
    }

    const key = normalizeKey(src.name);
    const id = CANONICAL_SOURCE_MAP[key];

    if (!id) {
      throw new Error(
        `[${DOMAIN_NAME}] Unrecognized source: "${src.name}" (normalized as "${key}")`
      );
    }

    const { name } = src;
    const short = src.abbreviation;
    const { publisher, year } = src;

    if (!name || !short || !publisher || !Number.isInteger(year)) {
      throw new Error(
        `[${DOMAIN_NAME}] Source "${name}" missing required field(s)`
      );
    }

    reporter.info(
      `[${DOMAIN_NAME}] Normalized source "${name}" (id: ${id})`
    );

    return { id, name, short, publisher, year };
  });

  reporter.info(
    `[${DOMAIN_NAME}] Completed normalization of ${normalized.length} source(s).`
  );

  return normalized;
}