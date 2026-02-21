// D&D/norm/helpers/source-normalization.js
// V1.0

import normalizedSources from "../../data/sources.normalized.js";

/* ---------------------------------------------------------
   CANONICAL SOURCE LOOKUP
--------------------------------------------------------- */

/**
 * Build lookup tables once at module load.
 *
 * We support resolving by:
 * - canonical id   (e.g. "phb14")
 * - short code     (e.g. "PHB2014")
 * - full name      (exact match)
 */
const SOURCE_ID_LOOKUP = new Map();

for (const src of normalizedSources) {
  SOURCE_ID_LOOKUP.set(src.id, src.id);
  if (src.short) SOURCE_ID_LOOKUP.set(src.short, src.id);
  if (src.name) SOURCE_ID_LOOKUP.set(src.name, src.id);
}

/**
 * Resolve an arbitrary source reference to a canonical source ID.
 *
 * @param {string} value
 * @returns {string} canonical source id
 * @throws if the source cannot be resolved
 */
function resolveSourceId(value) {
  if (typeof value !== "string") {
    throw new Error(`Invalid source reference (not a string): ${value}`);
  }

  const id = SOURCE_ID_LOOKUP.get(value);

  if (!id) {
    throw new Error(`Unknown source reference: "${value}"`);
  }

  return id;
}

/* ---------------------------------------------------------
   PUBLIC API
--------------------------------------------------------- */

/**
 * Canonicalize a sources[] array.
 *
 * Guarantees:
 * - sources is always an array
 * - sources[*].source is a canonical source ID
 * - sources[*].page is always a string
 *
 * @param {Array} sources
 * @param {string} contextName
 * @returns {Array<{source: string, page: string}>}
 */
export function normalizeSourcesArray(
  sources,
  contextName = "Unknown entity"
) {
  if (!Array.isArray(sources)) {
    throw new Error(`${contextName}: sources must be an array`);
  }

  if (sources.length === 0) {
    throw new Error(`${contextName}: sources[] cannot be empty`);
  }

  return sources.map((src, index) => {
    if (!src || typeof src !== "object") {
      throw new Error(
        `${contextName}: invalid source entry at index ${index}`
      );
    }

    if (!src.source) {
      throw new Error(
        `${contextName}: missing source field at index ${index}`
      );
    }

    return {
      source: resolveSourceId(src.source),
      page: String(src.page ?? "")
    };
  });
}
