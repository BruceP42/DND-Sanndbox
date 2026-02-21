/* ---------------------------------------------------------
   norm/normalize-sources.js
   Version V6.1 – Contract-aligned registry execution
--------------------------------------------------------- */

import path from "path";
import fs from "fs/promises";
import normalizeSources from "./normalizeSources.js";

const DOMAIN_NAME = "sources";
const OUTPUT_PATH = path.resolve("./data/sources.normalized.js");

export default async function normalizeSourcesRegistry(ctx) {
  if (!ctx || !ctx.reporter) {
    throw new Error(`[${DOMAIN_NAME}] Invalid execution context`);
  }

  const { reporter } = ctx;

  try {
    reporter.info(`[${DOMAIN_NAME}] Starting normalization...`);

    const normalized = normalizeSources({
      ...ctx,
      domain: DOMAIN_NAME,
    });

    reporter.info(`[${DOMAIN_NAME}] Writing normalized output to disk...`);

    const fileContent =
      `export default ${JSON.stringify(normalized, null, 2)};`;

    await fs.writeFile(OUTPUT_PATH, fileContent);

    reporter.info(`[${DOMAIN_NAME}] Normalization complete.`);

    return normalized;

  } catch (err) {
    reporter.error(`[${DOMAIN_NAME}] ERROR: ${err.message}`);
    throw err;
  }
}