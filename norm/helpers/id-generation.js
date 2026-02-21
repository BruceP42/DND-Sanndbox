/* ---------------------------------------------------------
   id-generation.js
   Shared deterministic ID generator for canonical normalization

   Rules:
   - ID is deterministic based on: name + first canonical source ID
   - Uses md5 hash and truncates to 8 chars
   - ID format: <prefix>-<sourceId>-<hash>

   Example:
   - prefix: "sp"
   - sourceId: "phb14"
   - output: "sp-phb14-1a2b3c4d"
--------------------------------------------------------- */

import crypto from "crypto";

/**
 * Generate a deterministic ID for a record.
 *
 * @param {string} prefix - Domain prefix ("sp", "mo", "mi", etc.)
 * @param {string} name - Canonical record name (required)
 * @param {Array} sources - Normalized sources array (optional)
 * @returns {string} Deterministic ID
 */
export function generateDeterministicId(prefix, name, sources) {
  if (!prefix || typeof prefix !== "string") {
    throw new Error("generateDeterministicId: prefix must be a non-empty string");
  }

  if (!name || typeof name !== "string") {
    throw new Error("generateDeterministicId: name must be a non-empty string");
  }

  const sourceId =
    Array.isArray(sources) && sources.length > 0 && sources[0]?.source
      ? String(sources[0].source)
      : "UNKNOWN";

  const hash = crypto
    .createHash("md5")
    .update(`${name}-${sourceId}`)
    .digest("hex")
    .slice(0, 8);

  return `${prefix}-${sourceId}-${hash}`;
}
