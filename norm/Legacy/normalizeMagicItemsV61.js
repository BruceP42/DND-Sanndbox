/* ---------------------------------------------------------
   norm/normalizeMagicItems.js
   Version V6.1 – Contract-Compliant Canonical Normalizer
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
   DOMAIN OWNERSHIP
--------------------------------------------------------- */
const DOMAIN_NAME = "magic_items";

/* ---------------------------------------------------------
   NORMALIZATION PIPELINE
--------------------------------------------------------- */
export default function normalizeMagicItems(legacyItems, ctx) {
  if (!ctx || !ctx.reporter) return [];

  const { reporter, domain = DOMAIN_NAME, verbose = false } = ctx;

  const itemsArray = ensureArray(legacyItems, "magic_items", ctx, true);
  reporter.info(`[${domain}] Starting normalization of ${itemsArray.length} magic item(s)...`);

  const normalized = [];

  itemsArray.forEach((item, index) => {
    const itemObj = ensureObject(item, `magic_items[${index}]`, ctx, true);
    const nameFallback = item?.name ?? `<unnamed-${index}>`;

    const name = ensureString(itemObj.name, `magic_items[${index}].name`, ctx, true);

    const sources = normalizeSourcesArray(
      itemObj.sources,
      `[${domain}] Magic item "${name ?? nameFallback}"`,
      ctx
    );

    const id =
      ensureString(itemObj.id, `magic_items[${index}].id`, ctx) ||
      generateDeterministicId("mi", name ?? nameFallback, sources);

    const magic_item_category = ensureString(itemObj.magic_item_category, `magic_items[${index}].magic_item_category`, ctx, true);
    const rarity = ensureString(itemObj.rarity, `magic_items[${index}].rarity`, ctx, true);

    const hasItemDesc = itemObj.item_desc !== undefined;
    const hasLegacyDesc = itemObj.desc !== undefined;
    let item_desc;

    if (hasItemDesc && hasLegacyDesc) {
      reporter.warn(`[${domain}] Magic item "${name ?? nameFallback}": both "item_desc" and legacy "desc" provided; using "item_desc"`);
      item_desc = ensureNonEmptyArray(itemObj.item_desc, `magic_items[${index}].item_desc`, ctx);
    } else if (hasItemDesc) {
      item_desc = ensureNonEmptyArray(itemObj.item_desc, `magic_items[${index}].item_desc`, ctx);
    } else {
      item_desc = ensureNonEmptyArray(itemObj.desc, `magic_items[${index}].item_desc`, ctx);
    }

    const magic_item_type = ensureString(itemObj.magic_item_type ?? itemObj.item_type, `magic_items[${index}].magic_item_type`, ctx);
    const attunement = ensureBoolean(itemObj.attunement, `magic_items[${index}].attunement`, ctx, false);
    const attunement_restrictions = ensureArray(itemObj.attunement_restrictions, `magic_items[${index}].attunement_restrictions`, ctx);
    const properties = ensureArray(itemObj.properties, `magic_items[${index}].properties`, ctx);
    const bonus = ensureString(itemObj.bonus, `magic_items[${index}].bonus`, ctx);
    const last_updated = ensureString(itemObj.last_updated, `magic_items[${index}].last_updated`, ctx);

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

    // ✅ ONLY CHANGE THAT MATTERS
    if (verbose) {
      reporter.info(
        `[${domain}] Normalized magic item "${name ?? nameFallback}" (id: ${id})`
      );
    }

    normalized.push(normalizedItem);
  });

  reporter.info(`[${domain}] Completed normalization of ${normalized.length} magic item(s).`);
  return normalized;
}