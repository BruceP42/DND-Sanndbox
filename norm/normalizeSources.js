/* ---------------------------------------------------------
   norm/normalizeSources.js
   Version V6.4 – Verbosity-Aligned (Phase 1 Stabilization)
   Schema v1.0 – Sources
   - Canonical registry enforcement
   - Domain-owned logging
   - Strict structural validation via reporter (never throws)
   - Verbose-aware per-record logging
--------------------------------------------------------- */

import legacySources from "../data/source-books.js";
import { ensureArray, ensureObject, ensureString, ensureInteger } from "./helpers/enforcement.js";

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
  if (!ctx || !ctx.reporter) return [];

  const reporter = ctx.reporter;
  const verbose = ctx.verbose ?? false;

  reporter.startTimer();

  const sourcesArray = ensureArray(legacySources, "legacySources", ctx, true);

  // ✅ Phase 1 reporter contract alignment
  reporter.info(`[${DOMAIN_NAME}] Starting normalization`, {
    input: sourcesArray.length
  });

  const normalized = [];
  let dropped = 0;

  sourcesArray.forEach((src, index) => {
    const srcObj = ensureObject(src, `source[${index}]`, ctx, true);

    const name = ensureString(srcObj.name, "name", ctx, true);
    const short = ensureString(srcObj.abbreviation, "abbreviation", ctx, true);
    const publisher = ensureString(srcObj.publisher, "publisher", ctx, true);
    const year = ensureInteger(srcObj.year, "year", ctx, true);

    if (!name || !short || !publisher || !year) {
      reporter.requiredFieldError("source fields", name ?? `<unnamed-${index}>`);
      dropped++;
      return;
    }

    const key = normalizeKey(name);
    const id = CANONICAL_SOURCE_MAP[key];

    if (!id) {
      reporter.error(DOMAIN_NAME, `Unrecognized source: "${name}" (normalized as "${key}")`);
      dropped++;
      return;
    }

    const normalizedSource = { id, name, short, publisher, year };
    normalized.push(normalizedSource);

    // ✅ Verbose-aware per-record logging
    if (verbose) {
      reporter.normalizedItemLog("source", name, id);
    }
  });

  reporter.endTimer();

  // ✅ Phase 1 reporter contract alignment
  reporter.info(`[${DOMAIN_NAME}] Completed normalization`, {
    input: sourcesArray.length,
    output: normalized.length,
    dropped
  });

  // Verification hook (unchanged)
  if (reporter.verifyResult) {
    reporter.verifyResult(DOMAIN_NAME, {
      input: sourcesArray.length,
      output: normalized.length,
      dropped,
      errors: ctx.errors || 0,
      warnings: ctx.warnings || 0
    });
  }

  return normalized;
}