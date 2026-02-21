/* ---------------------------------------------------------
   norm/normalize-monsters.js
   Version V6.1 – Contract-compliant aggregator
   normalizeTemplate changed to normalizeWrapper due to recent file name change.
--------------------------------------------------------- */

import path from "path";
import url from "url";
import { normalizeWrapper } from "./normalizeWrapper.js";
import normalizeMonsters from "./normalizeMonsters.js";

const DOMAIN_NAME = "monsters";

const INPUT_PATH_SRD = path.resolve("./data/monsters-SRD.js");
const INPUT_PATH_CUSTOM = path.resolve("./data/monsters-custom.js");
const OUTPUT_PATH_SRD = path.resolve("./data/monsters-SRD.normalized.js");
const OUTPUT_PATH_CUSTOM = path.resolve("./data/monsters-custom.normalized.js");

export default async function normalizeMonstersAggregator(ctx) {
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
        normalizeMonsters(data, {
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
        normalizeMonsters(data, {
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
    const aggregatedPath = path.resolve("./data/monsters.normalized.js");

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
      `[${DOMAIN_NAME}] Aggregation complete (${aggregated.length} monster(s)).`
    );

    return aggregated;

  } catch (err) {
    reporter.error(
      `[${DOMAIN_NAME}] ERROR: ${err.message}`
    );
    throw err; // let orchestrator decide fatality
  }
}