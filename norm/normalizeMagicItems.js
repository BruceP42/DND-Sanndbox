/* ---------------------------------------------------------
   norm/normalizeMagicItems.js
   Version V6.3 – Contract-Compliant Canonical Normalizer
   - Reporter contract v1.0 compliance
   - Verbose per-record logging gated by ctx.verbose
   - Optional/default field tracking
   - Timing support
--------------------------------------------------------- */

import { normalizeSourcesArray } from "./helpers/source-normalization.js";
import {
  ensureArray,
  ensureNonEmptyArray,
  ensureString,
  ensureBoolean,
  ensureObject,
} from "./helpers/enforcement.js";
import { generateDeterministicId } from "./helpers/id-generation.js";

/* ---------------------------------------------------------
   DOMAIN NAME
--------------------------------------------------------- */
const DOMAIN_NAME = "magic_items";

/* ---------------------------------------------------------
   NORMALIZATION PIPELINE
--------------------------------------------------------- */
export default function normalizeMagicItems(legacyItems, ctx) {
  if (!ctx || !ctx.reporter) return [];

  const reporter = ctx.reporter;
  const verbose = ctx.verbose ?? false;

  // -------------------------
  // Start normalization
  // -------------------------
  const itemsArray = ensureArray(legacyItems, DOMAIN_NAME, ctx, true);
  reporter.start(`${DOMAIN_NAME}-pipeline`, "Starting normalization", {
    input: itemsArray.length,
  });

  const normalized = [];
  let dropped = 0;

  // -------------------------
  // Process each item
  // -------------------------
  itemsArray.forEach((item, index) => {
    const itemObj = ensureObject(item, `${DOMAIN_NAME}[${index}]`, ctx, true);
    const fallbackName = item?.name ?? `<unnamed-${index}>`;

    // -----------------------------------------------------
    // REQUIRED METADATA
    // -----------------------------------------------------
    const name = ensureString(itemObj.name, "name", ctx, true);
    if (!name) reporter.error(DOMAIN_NAME, `Required field "name" missing`, { id: fallbackName });

    const sourcesRaw = ensureArray(itemObj.sources, "sources", ctx, true);
    const sources = normalizeSourcesArray(sourcesRaw, `Magic item "${name ?? fallbackName}"`, ctx);
    if (!sources.length)
      reporter.warn(DOMAIN_NAME, `Magic item has no valid sources`, { id: name ?? fallbackName });

    const id =
      ensureString(itemObj.id, "id", ctx) ||
      generateDeterministicId("mi", name ?? fallbackName, sources);

    // -----------------------------------------------------
    // REQUIRED FIELDS
    // -----------------------------------------------------
    const magic_item_category = ensureString(itemObj.magic_item_category, "magic_item_category", ctx, true);
    if (!magic_item_category)
      reporter.error(DOMAIN_NAME, `Required field "magic_item_category" missing`, { id });

    const rarity = ensureString(itemObj.rarity, "rarity", ctx, true);
    if (!rarity) reporter.error(DOMAIN_NAME, `Required field "rarity" missing`, { id });

    // -----------------------------------------------------
    // DESCRIPTION HANDLING
    // -----------------------------------------------------
    const hasItemDesc = itemObj.item_desc !== undefined;
    const hasLegacyDesc = itemObj.desc !== undefined;
    let item_desc;

    if (hasItemDesc && hasLegacyDesc) {
      reporter.warn(DOMAIN_NAME, `Both "item_desc" and legacy "desc" provided; using "item_desc"`, { id });
      item_desc = ensureNonEmptyArray(itemObj.item_desc, "item_desc", ctx);
    } else if (hasItemDesc) {
      item_desc = ensureNonEmptyArray(itemObj.item_desc, "item_desc", ctx);
    } else {
      item_desc = ensureNonEmptyArray(itemObj.desc, "item_desc", ctx);
    }

    // -----------------------------------------------------
    // OPTIONAL FIELDS
    // -----------------------------------------------------
    const magic_item_type = ensureString(itemObj.magic_item_type ?? itemObj.item_type, "magic_item_type", ctx);
    const attunement = ensureBoolean(itemObj.attunement, "attunement", ctx, false);
    const attunement_restrictions = ensureArray(itemObj.attunement_restrictions, "attunement_restrictions", ctx);
    const properties = ensureArray(itemObj.properties, "properties", ctx);
    const bonus = ensureString(itemObj.bonus, "bonus", ctx);
    const last_updated = ensureString(itemObj.last_updated, "last_updated", ctx);

    // -------------------------
    // DROP INVALID RECORDS
    // -------------------------
    if (!name || !magic_item_category) {
      dropped++;
      return;
    }

    // -------------------------
    // BUILD FINAL NORMALIZED OBJECT
    // -------------------------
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
    if (attunement_restrictions.length) normalizedItem.attunement_restrictions = attunement_restrictions;
    if (properties.length) normalizedItem.properties = properties;
    if (bonus) normalizedItem.bonus = bonus;
    if (last_updated) normalizedItem.last_updated = last_updated;

    normalized.push(normalizedItem);

    // -------------------------
    // VERBOSE LOGGING (only if verbose=true)
    // -------------------------
    if (verbose) {
      reporter.info(DOMAIN_NAME, `Normalized magic_item`, { name, id });
      if (!magic_item_type)
        reporter.warn(DOMAIN_NAME, `Optional field "magic_item_type" skipped`, { id });
      if (!attunement_restrictions.length)
        reporter.warn(DOMAIN_NAME, `Optional field "attunement_restrictions" skipped`, { id });
      if (!properties.length)
        reporter.warn(DOMAIN_NAME, `Optional field "properties" skipped`, { id });
      if (!bonus)
        reporter.warn(DOMAIN_NAME, `Optional field "bonus" skipped`, { id });
      if (!last_updated)
        reporter.warn(DOMAIN_NAME, `Optional field "last_updated" skipped`, { id });
    }
  });

  // -------------------------
  // COMPLETION LOG
  // -------------------------
  reporter.complete(`${DOMAIN_NAME}-pipeline`, "Completed normalization", {
    input: itemsArray.length,
    output: normalized.length,
    dropped,
  });

  // -------------------------
  // VERIFIER HOOK (if exists)
  // -------------------------
  if (reporter.verifyResult) {
    reporter.verifyResult(DOMAIN_NAME, {
      input: itemsArray.length,
      output: normalized.length,
      dropped,
      errors: ctx.errors || 0,
      warnings: ctx.warnings || 0,
    });
  }

  return normalized;
}