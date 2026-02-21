// D&D/norm/helpers/source-normalization.js
// V2.0

import normalizedSources from "../../data/sources.normalized.js";

/* ---------------------------------------------------------
   CANONICAL SOURCE LOOKUP
--------------------------------------------------------- */

const SOURCE_ID_LOOKUP = new Map();

for (const src of normalizedSources) {
  SOURCE_ID_LOOKUP.set(src.id, src.id);
  if (src.short) SOURCE_ID_LOOKUP.set(src.short, src.id);
  if (src.name) SOURCE_ID_LOOKUP.set(src.name, src.id);
}

/**
 * Resolve arbitrary source reference to canonical source ID.
 */
function resolveSourceId(value, contextName, reporter) {
  if (typeof value !== "string") {
    reporter.error(
      `${contextName}: invalid source reference (not a string)`
    );
    return null;
  }

  const id = SOURCE_ID_LOOKUP.get(value);

  if (!id) {
    reporter.error(
      `${contextName}: unknown source reference "${value}"`
    );
    return null;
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
 * - Always returns an array (possibly empty)
 * - All entries are canonical if valid
 * - Reporter captures all structural errors
 *
 * Wrapper decides failure based on reporter counts.
 */
export function normalizeSourcesArray(
  sources,
  contextName = "Unknown entity",
  ctx = {}
) {
  const reporter = ctx.reporter ?? console;

  if (!Array.isArray(sources)) {
    reporter.error(`${contextName}: sources must be an array`);
    return [];
  }

  if (sources.length === 0) {
    reporter.error(`${contextName}: sources[] cannot be empty`);
    return [];
  }

  const normalized = [];

  sources.forEach((src, index) => {
    if (!src || typeof src !== "object") {
      reporter.error(
        `${contextName}: invalid source entry at index ${index}`
      );
      return;
    }

    if (!src.source) {
      reporter.error(
        `${contextName}: missing source field at index ${index}`
      );
      return;
    }

    const canonicalId = resolveSourceId(
      src.source,
      contextName,
      reporter
    );

    if (!canonicalId) return;

    normalized.push({
      source: canonicalId,
      page: String(src.page ?? "")
    });
  });

  return normalized;
}