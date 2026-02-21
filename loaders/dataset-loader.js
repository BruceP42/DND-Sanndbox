// loaders/dataset-loader.js
// Version 2.0
// Unified loader for SRD + Custom datasets
// Applies mandatory normalization and enforcement
// Phase 5–compliant: loaders never emit unnormalized data

import { enforceNormalization } from "../norm/helpers/enforcement.js";

/**
 * Load, merge, normalize, and enforce a dataset.
 *
 * @param {Object} options
 * @param {string} options.baseVarName   Global SRD variable name (e.g. "jsonSpells")
 * @param {string} options.customVarName Global Custom variable name (e.g. "SpellsCustom")
 * @param {function} options.normalizeFn Mandatory per-entry normalizer
 * @param {string} options.domain        Domain name for enforcement ("spell", "monster", etc.)
 * @returns {Array} Fully normalized and enforced dataset
 */
export function loadDataset({
  baseVarName,
  customVarName,
  normalizeFn,
  domain
}) {
  if (typeof normalizeFn !== "function") {
    throw new Error(
      `[dataset-loader] normalizeFn is required and must be a function (${domain})`
    );
  }

  if (!domain) {
    throw new Error(
      "[dataset-loader] domain is required for enforcement"
    );
  }

  const baseRaw = Array.isArray(window[baseVarName])
    ? window[baseVarName]
    : [];

  const customRaw = Array.isArray(window[customVarName])
    ? window[customVarName]
    : [];

  if (!window[baseVarName]) {
    console.warn(`[dataset-loader] Dataset not found: ${baseVarName}`);
  }

  if (!window[customVarName]) {
    console.warn(`[dataset-loader] Dataset not found: ${customVarName}`);
  }

  const merged = [...baseRaw, ...customRaw];

  // --- Mandatory normalization + enforcement -----------------------------

  const normalized = merged.map((entry, index) => {
    const normalizedEntry = normalizeFn(entry);

    // Fail fast on any contract violation
    enforceNormalization(normalizedEntry, {
      domain,
      index,
      source: `${baseVarName}/${customVarName}`
    });

    return normalizedEntry;
  });

  console.log(
    `[dataset-loader] Loaded "${domain}": `
    + `${baseRaw.length} SRD + ${customRaw.length} custom `
    + `= ${normalized.length} total (normalized & enforced)`
  );

  return normalized;
}

/* ============================================================
   CONVENIENCE LOADERS — domain-specific entry points
   ============================================================ */

import { normalizeSpellEntry } from "../norm/spells/normalizeSpellEntry.js";
import { normalizeMonsterEntry } from "../norm/monsters/normalizeMonsterEntry.js";
import { normalizeMagicItemEntry } from "../norm/magic-items/normalizeMagicItemEntry.js";

export function loadSpells() {
  return loadDataset({
    baseVarName: "jsonSpells",
    customVarName: "SpellsCustom",
    normalizeFn: normalizeSpellEntry,
    domain: "spell"
  });
}

export function loadMonsters() {
  return loadDataset({
    baseVarName: "jsonMonsters",
    customVarName: "MonstersCustom",
    normalizeFn: normalizeMonsterEntry,
    domain: "monster"
  });
}

export function loadMagicItems() {
  return loadDataset({
    baseVarName: "jsonMagicItems",
    customVarName: "MagicItemsCustom",
    normalizeFn: normalizeMagicItemEntry,
    domain: "magic-item"
  });
}

/*
Future datasets must follow the same pattern:

export function loadFeats() {
  return loadDataset({
    baseVarName: "jsonFeats",
    customVarName: "FeatsCustom",
    normalizeFn: normalizeFeatEntry,
    domain: "feat"
  });
}
*/
