/* ---------------------------------------------------------
   norm/normalize-sources.js
   Version V5.1 – Canonical registry execution wrapper
--------------------------------------------------------- */

import path from "path";
import url from "url";
import normalizeSources from "./normalizeSources.js";

const DOMAIN_NAME = "sources";
const OUTPUT_PATH = path.resolve("./data/sources.normalized.js");

export default async function(ctx) {
  const { reporter, domain } = ctx;

  try {
    const normalized = normalizeSources(ctx);

    reporter.info(`[${domain}] Writing normalized sources to disk...`);

    const fileContent = `export default ${JSON.stringify(normalized, null, 2)};`;
    await import("fs/promises").then(fs =>
      fs.writeFile(OUTPUT_PATH, fileContent)
    );

    reporter.info(`[${domain}] Sources normalized successfully.`);

    return normalized;

  } catch (err) {
    reporter.error(`[${domain}] ERROR: ${err.message}`);
    process.exit(1);
  }
}