/* ---------------------------------------------------------
   norm/normalize-magic-items.js
   Version V6.1 – Contract-compliant aggregator
   normalizeTemplate changed to normalizeWrapper due to recent file name change.
--------------------------------------------------------- */

import path from "path";
import url from "url";
import { normalizeWrapper } from "./normalizeWrapper.js";
import normalizeMagicItems from "./normalizeMagicItems.js";

const DOMAIN_NAME = "magic-items";

const INPUT_PATH_SRD = path.resolve("./data/magic-items-SRD.js");
const INPUT_PATH_CUSTOM = path.resolve("./data/magic-items-custom.js");
const OUTPUT_PATH_SRD = path.resolve("./data/magic-items-SRD.normalized.js");
const OUTPUT_PATH_CUSTOM = path.resolve("./data/magic-items-custom.normalized.js");

export default async function normalizeMagicItemsAggregator(ctx) {
  if (!ctx || !ctx.reporter) {
    return [];
  }

  const { reporter } = ctx;

  try {
    reporter.info(`[${DOMAIN_NAME}] Starting normalization pipeline...`);

    /* -----------------------------------------------------
       SRD Dataset
    ----------------------------------------------------- */
    await normalizeWrapper(
      `${DOMAIN_NAME}-SRD`,
      INPUT_PATH_SRD,
      OUTPUT_PATH_SRD,
      data =>
        normalizeMagicItems(data, {
          ...ctx,
          domain: `${DOMAIN_NAME}-SRD`,
        })
    );

    /* -----------------------------------------------------
       Custom Dataset
    ----------------------------------------------------- */
    await normalizeWrapper(
      `${DOMAIN_NAME}-custom`,
      INPUT_PATH_CUSTOM,
      OUTPUT_PATH_CUSTOM,
      data =>
        normalizeMagicItems(data, {
          ...ctx,
          domain: `${DOMAIN_NAME}-custom`,
        })
    );

    reporter.info(
      `[${DOMAIN_NAME}] All datasets normalized successfully.`
    );

    /* -----------------------------------------------------
       Load Aggregated Output
    ----------------------------------------------------- */
    const aggregatedPath = path.resolve("./data/magic-items.normalized.js");

    const aggregatedModule = await import(
      url.pathToFileURL(aggregatedPath).href +
        `?update=${Date.now()}`
    );

    const aggregated = aggregatedModule?.default;

    if (!Array.isArray(aggregated)) {
      reporter.error(
        `[${DOMAIN_NAME}] Aggregated output is not an array.`
      );
      return [];
    }

    reporter.info(
      `[${DOMAIN_NAME}] Aggregation complete (${aggregated.length} magic item(s)).`
    );

    return aggregated;

  } catch (err) {
    reporter.error(
      `[${DOMAIN_NAME}] ERROR: ${err.message}`
    );
    throw err; // Orchestrator decides fatality
  }
}