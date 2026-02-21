/**
 * source-normalization.js
 * V3.0
 *
 * Canonical Source Reference Resolver
 *
 * Purpose:
 * - Canonicalizes sources[] arrays embedded in domain entities
 * - Resolves id / short / name to canonical source.id
 *
 * Contract:
 * - Stateless
 * - Requires ctx with reporter
 * - NEVER throws for validation errors
 * - NEVER creates reporter
 * - NEVER decides fatality
 * - Always returns an array (possibly empty)
 */

import normalizedSources from "../../data/sources.normalized.js";
import { ensureArray, ensureObject, ensureString } from "./enforcement.js";

/* ---------------------------------------------------------
   CANONICAL LOOKUP TABLE
--------------------------------------------------------- */

const SOURCE_ID_LOOKUP = new Map();

for (const src of normalizedSources) {
  if (!src?.id) continue;

  SOURCE_ID_LOOKUP.set(src.id, src.id);
  if (src.short) SOURCE_ID_LOOKUP.set(src.short, src.id);
  if (src.name) SOURCE_ID_LOOKUP.set(src.name, src.id);
}

/* ---------------------------------------------------------
   INTERNAL RESOLUTION
--------------------------------------------------------- */

function resolveSourceId(value, contextName, ctx) {
  const id = ensureString(value, `${contextName}.source`, ctx, true);

  if (!id) return null;

  const canonical = SOURCE_ID_LOOKUP.get(id);

  if (!canonical) {
    ctx.reporter.error(
      `${contextName}: unknown source reference "${id}"`
    );
    return null;
  }

  return canonical;
}

/* ---------------------------------------------------------
   PUBLIC API
--------------------------------------------------------- */

/**
 * normalizeSourcesArray
 *
 * Canonicalizes an embedded sources[] array.
 *
 * @param {any} sources
 * @param {string} contextName
 * @param {object} ctx
 * @returns {Array<{source: string, page: string}>}
 */
export function normalizeSourcesArray(
  sources,
  contextName,
  ctx
) {
  const arr = ensureArray(sources, `${contextName}.sources`, ctx, true);

  if (arr.length === 0) {
    ctx.reporter.error(`${contextName}: sources[] cannot be empty`);
    return [];
  }

  const normalized = [];

  for (let i = 0; i < arr.length; i++) {
    const entry = ensureObject(
      arr[i],
      `${contextName}.sources[${i}]`,
      ctx,
      true
    );

    const canonicalId = resolveSourceId(
      entry.source,
      `${contextName}.sources[${i}]`,
      ctx
    );

    if (!canonicalId) continue;

    normalized.push({
      source: canonicalId,
      page: String(entry.page ?? "")
    });
  }

  return normalized;
}