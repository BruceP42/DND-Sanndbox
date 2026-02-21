/* ---------------------------------------------------------
   norm/normalize-monsters.js
   Version V5.0 – Contract-compliant aggregator
--------------------------------------------------------- */

import path from "path";
import url from "url";
import { normalizeWrapper } from "./normalizeTemplate.js";
import normalizeMonsters from "./normalizeMonsters.js";

const DOMAIN_NAME = "monsters";

const INPUT_PATH_SRD = path.resolve("./data/monsters-SRD.js");
const INPUT_PATH_CUSTOM = path.resolve("./data/monsters-custom.js");
const OUTPUT_PATH_SRD = path.resolve("./data/monsters-SRD.normalized.js");
const OUTPUT_PATH_CUSTOM = path.resolve("./data/monsters-custom.normalized.js");

export default async function(ctx) {
  try {
    await normalizeWrapper(
      `${DOMAIN_NAME}-SRD`,
      INPUT_PATH_SRD,
      OUTPUT_PATH_SRD,
      data => normalizeMonsters(data, ctx)
    );

    await normalizeWrapper(
      `${DOMAIN_NAME}-custom`,
      INPUT_PATH_CUSTOM,
      OUTPUT_PATH_CUSTOM,
      data => normalizeMonsters(data, ctx)
    );

    ctx.reporter.info(`[${ctx.domain}] All datasets normalized successfully.`);

    const aggregatedPath = path.resolve("./data/monsters.normalized.js");
    const aggregatedModule = await import(
      url.pathToFileURL(aggregatedPath).href + `?update=${Date.now()}`
    );

    return aggregatedModule.default;

  } catch (err) {
    ctx.reporter.error(`[${ctx.domain}] ERROR: ${err.message}`);
    process.exit(1);
  }
}