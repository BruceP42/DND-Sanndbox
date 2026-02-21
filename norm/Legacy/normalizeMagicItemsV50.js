/* ---------------------------------------------------------
   normalizeMagicItems.js
   Version V5.0 – Contract-compliant canonical normalizer
   Schema v1.0 – Magic Items
   - Uses enforcement helpers for all required/optional fields
   - ctx-driven: reporter & domain
   - Deterministic IDs if missing
--------------------------------------------------------- */

import { normalizeSourcesArray } from "./helpers/source-normalization.js";
import {
  ensureArray,
  ensureNonEmptyArray,
  ensureString,
  ensureBoolean,
} from "./helpers/enforcement.js";
import { generateDeterministicId } from "./helpers/id-generation.js";

/**
 * normalizeMagicItems
 * @param {Array} legacyItems – raw magic item objects
 * @param {Object} ctx – { domain: string, reporter: object with info/warn/error }
 * @returns {Array} normalized magic items
 */
export default function normalizeMagicItems(legacyItems, ctx) {
  const { reporter, domain } = ctx;

  reporter.info(`[${domain}] Starting normalization of ${legacyItems.length} magic item(s)...`);

  if (!Array.isArray(legacyItems)) {
    throw new Error(`[${domain}] Input must be an array`);
  }

  const normalized = legacyItems.map((item, index) => {
    const itemId = item?.name ?? `<unnamed-${index}>`;

    if (!item || typeof item !== "object") {
      throw new Error(`[${domain}] Invalid magic item at index ${index}`);
    }

    /* -----------------------------------------------------
       REQUIRED METADATA
    ----------------------------------------------------- */
    const name = ensureString(item.name, "name", true);
    const sources = normalizeSourcesArray(item.sources, `[${domain}] Magic item "${name}"`);

    const id =
      ensureString(item.id, "id") || generateDeterministicId("mi", name, sources);

    /* -----------------------------------------------------
       REQUIRED MAGIC ITEM FIELDS
    ----------------------------------------------------- */
    const magic_item_category = ensureString(
      item.magic_item_category,
      "magic_item_category",
      true
    );

    const rarity = ensureString(item.rarity, "rarity", true);

    // item_desc is required; normalize desc[] fallback
    const item_desc = ensureNonEmptyArray(
      item.item_desc ?? item.desc,
      "item_desc",
      true
    );

    /* -----------------------------------------------------
       OPTIONAL / LEGACY FIELDS
    ----------------------------------------------------- */
    const magic_item_type = ensureString(
      item.magic_item_type ?? item.item_type,
      "magic_item_type"
    );

    const attunement = ensureBoolean(item.attunement, false);
    const attunement_restrictions = ensureArray(item.attunement_restrictions, "attunement_restrictions");
    const properties = ensureArray(item.properties, "properties");
    const bonus = ensureString(item.bonus, "bonus");
    const last_updated = ensureString(item.last_updated, "last_updated");

    /* -----------------------------------------------------
       FINAL CANONICAL OBJECT
    ----------------------------------------------------- */
    const normalizedItem = {
      id,
      name,
      sources,
      magic_item_category,
      rarity,
      item_desc,
    };

    if (magic_item_type) normalizedItem.magic_item_type = magic_item_type;
    if (attunement) normalizedItem.attunement = attunement;
    if (attunement_restrictions.length > 0)
      normalizedItem.attunement_restrictions = attunement_restrictions;
    if (properties.length > 0) normalizedItem.properties = properties;
    if (bonus) normalizedItem.bonus = bonus;
    if (last_updated) normalizedItem.last_updated = last_updated;

    reporter.info(
      `[${domain}] Normalized magic item "${name}" (id: ${id})`
    );

    return normalizedItem;
  });

  reporter.info(`[${domain}] Completed normalization of ${normalized.length} magic item(s).`);
  return normalized;
}