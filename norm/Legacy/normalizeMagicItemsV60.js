/* ---------------------------------------------------------
   norm/normalizeMagicItems.js
   Version V6.0 – Fully Contract-Compliant
--------------------------------------------------------- */

import { normalizeSourcesArray } from "./helpers/source-normalization.js";
import {
  ensureArray,
  ensureNonEmptyArray,
  ensureString,
  ensureBoolean,
} from "./helpers/enforcement.js";
import { generateDeterministicId } from "./helpers/id-generation.js";

export default function normalizeMagicItems(legacyItems, ctx) {
  // -----------------------------------------------------
  // SAFETY GUARD (No Throw – Wrapper Owns Lifecycle)
  // -----------------------------------------------------
  if (!ctx || !ctx.reporter) {
    return [];
  }

  const { reporter, domain } = ctx;

  // -----------------------------------------------------
  // TOP-LEVEL ARRAY ENFORCEMENT
  // -----------------------------------------------------
  const items = ensureArray(legacyItems, "magic_items", ctx, true);

  reporter.info(
    `[${domain}] Starting normalization of ${items.length} magic item(s)...`
  );

  const normalized = [];

  for (let index = 0; index < items.length; index++) {
    const item = items[index];

    if (!item || typeof item !== "object") {
      reporter.error(
        `[${domain}] Invalid magic item at index ${index}`
      );
      continue;
    }

    const nameFallback = item?.name ?? `<unnamed-${index}>`;

    /* -----------------------------------------------------
       REQUIRED METADATA
    ----------------------------------------------------- */

    const name = ensureString(item.name, "name", ctx, true);

    const sources = normalizeSourcesArray(
      item.sources,
      `[${domain}] Magic item "${name ?? nameFallback}"`,
      ctx
    );

    const id =
      ensureString(item.id, "id", ctx) ||
      generateDeterministicId(
        "mi",
        name ?? nameFallback,
        sources
      );

    /* -----------------------------------------------------
       REQUIRED MAGIC ITEM FIELDS
    ----------------------------------------------------- */

    const magic_item_category = ensureString(
      item.magic_item_category,
      "magic_item_category",
      ctx,
      true
    );

    const rarity = ensureString(
      item.rarity,
      "rarity",
      ctx,
      true
    );

    // -----------------------------------------------------
    // DESC RECONCILIATION
    // -----------------------------------------------------

    const hasItemDesc = item.item_desc !== undefined;
    const hasLegacyDesc = item.desc !== undefined;

    let item_desc;

    if (hasItemDesc && hasLegacyDesc) {
      reporter.warn(
        `[${domain}] Magic item "${name ?? nameFallback}": both "item_desc" and legacy "desc" provided; using "item_desc"`
      );
      item_desc = ensureNonEmptyArray(
        item.item_desc,
        "item_desc",
        ctx
      );
    } else if (hasItemDesc) {
      item_desc = ensureNonEmptyArray(
        item.item_desc,
        "item_desc",
        ctx
      );
    } else {
      item_desc = ensureNonEmptyArray(
        item.desc,
        "item_desc",
        ctx
      );
    }

    /* -----------------------------------------------------
       OPTIONAL / LEGACY FIELDS
    ----------------------------------------------------- */

    const magic_item_type = ensureString(
      item.magic_item_type ?? item.item_type,
      "magic_item_type",
      ctx
    );

    const attunement = ensureBoolean(item.attunement, false);

    const attunement_restrictions = ensureArray(
      item.attunement_restrictions,
      "attunement_restrictions",
      ctx
    );

    const properties = ensureArray(
      item.properties,
      "properties",
      ctx
    );

    const bonus = ensureString(item.bonus, "bonus", ctx);

    const last_updated = ensureString(
      item.last_updated,
      "last_updated",
      ctx
    );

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

    if (magic_item_type)
      normalizedItem.magic_item_type = magic_item_type;

    if (attunement)
      normalizedItem.attunement = attunement;

    if (attunement_restrictions.length > 0)
      normalizedItem.attunement_restrictions =
        attunement_restrictions;

    if (properties.length > 0)
      normalizedItem.properties = properties;

    if (bonus)
      normalizedItem.bonus = bonus;

    if (last_updated)
      normalizedItem.last_updated = last_updated;

    reporter.info(
      `[${domain}] Normalized magic item "${name ?? nameFallback}" (id: ${id})`
    );

    normalized.push(normalizedItem);
  }

  reporter.info(
    `[${domain}] Completed normalization of ${normalized.length} magic item(s).`
  );

  return normalized;
}