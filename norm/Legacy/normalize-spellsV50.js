/* ---------------------------------------------------------
   norm/normalize-spells.js
   Version V5.0 – Contract-compliant aggregator
--------------------------------------------------------- */

import path from "path";
import url from "url";
import { normalizeWrapper } from "./normalizeTemplate.js";
import normalizeSpells from "./normalizeSpells.js";

const DOMAIN_NAME = "spells";

const INPUT_PATH_SRD = path.resolve("./data/spells-SRD.js");
const INPUT_PATH_CUSTOM = path.resolve("./data/spells-custom.js");
const OUTPUT_PATH_SRD = path.resolve("./data/spells-SRD.normalized.js");
const OUTPUT_PATH_CUSTOM = path.resolve("./data/spells-custom.normalized.js");

export default async function(ctx) {
  try {
    // SRD
    await normalizeWrapper(
      `${DOMAIN_NAME}-SRD`,
      INPUT_PATH_SRD,
      OUTPUT_PATH_SRD,
      data => normalizeSpells(data, ctx)
    );

    // Custom
    await normalizeWrapper(
      `${DOMAIN_NAME}-custom`,
      INPUT_PATH_CUSTOM,
      OUTPUT_PATH_CUSTOM,
      data => normalizeSpells(data, ctx)
    );

    ctx.reporter.info(`[${ctx.domain}] All datasets normalized successfully.`);

    // Return aggregated dataset
    const aggregatedPath = path.resolve("./data/spells.normalized.js");
    const aggregatedModule = await import(
      url.pathToFileURL(aggregatedPath).href + `?update=${Date.now()}`
    );

    return aggregatedModule.default;

  } catch (err) {
    ctx.reporter.error(`[${ctx.domain}] ERROR: ${err.message}`);
    process.exit(1);
  }
}