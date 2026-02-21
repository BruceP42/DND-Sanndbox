/* ---------------------------------------------------------
   normalizeMagicItems.js
   Version V4.0
   Canonical normalizer for Magic Items (Schema v1.0)
   - Normalizes legacy magic item data
   - Ensures required fields
   - Normalizes sources using normalizeSourcesArray()
   - Logs every step
--------------------------------------------------------- */

import { normalizeSourcesArray } from "./helpers/source-normalization.js";
import { ensureArray, ensureString, ensureBoolean } from "./helpers/enforcement.js";
import { generateDeterministicId } from "./helpers/id-generation.js";
// Verbose reporting Option
const VERBOSE = process.env.VERBOSE === "true";
/* ---------------------------------------------------------
   NORMALIZER
--------------------------------------------------------- */

export default function normalizeMagicItems(legacyItems) {
  console.log("=== Normalizing magic items ===");

  if (!Array.isArray(legacyItems)) {
    throw new Error("normalizeMagicItems: legacyItems must be an array");
  }

  const normalized = legacyItems.map((item, index) => {
    if (VERBOSE) console.log(`Processing magic item index ${index}`);

    if (!item || typeof item !== "object") {
      throw new Error(`Invalid magic item at index ${index}`);
    }

    /* -----------------------------------------------------
       REQUIRED METADATA
    ----------------------------------------------------- */
    const name = ensureString(item.name, "name", true);
    if (VERBOSE) console.log(` - name: ${name}`);

    const sources = normalizeSourcesArray(item.sources, `Magic item "${name}"`);
    if (VERBOSE) console.log(` - normalized sources: ${sources.join(", ")}`);

    const id =
      ensureString(item.id, "id") ||
      generateDeterministicId("mi", name, sources);
    if (VERBOSE) console.log(` - assigned id: ${id}`);

    /* -----------------------------------------------------
       REQUIRED MAGIC ITEM FIELDS
    ----------------------------------------------------- */
    const magic_item_category = ensureString(item.magic_item_category, "magic_item_category", true);
    const rarity = ensureString(item.rarity, "rarity", true);
    const item_desc = ensureArray(item.item_desc ?? item.desc, "item_desc", true);

    if (item_desc.length === 0) {
      throw new Error(`Magic item "${name}" must have item_desc[]`);
    }

    if (VERBOSE) console.log(` - category: ${magic_item_category}, rarity: ${rarity}, description entries: ${item_desc.length}`);

    /* -----------------------------------------------------
       OPTIONAL / LEGACY FIELDS
    ----------------------------------------------------- */
    const magic_item_type = ensureString(item.magic_item_type ?? item.item_type, "magic_item_type");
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
      item_desc
    };

    if (magic_item_type) normalizedItem.magic_item_type = magic_item_type;
    if (attunement) normalizedItem.attunement = attunement;
    if (attunement_restrictions.length > 0) normalizedItem.attunement_restrictions = attunement_restrictions;
    if (properties.length > 0) normalizedItem.properties = properties;
    if (bonus) normalizedItem.bonus = bonus;
    if (last_updated) normalizedItem.last_updated = last_updated;

    if (VERBOSE) console.log(` - normalized magic item: ${name} (id: ${id})`);
    return normalizedItem;
  });

  console.log(`✅ Normalized ${normalized.length} magic item(s) successfully.`);
  return normalized;
}