/* ---------------------------------------------------------
   norm/normalizeTemplate.js
   Version V3.0 – Step 3 compliant wrapper
   file name changed to norm/normalizeWrapper.js for version 4.0
--------------------------------------------------------- */

import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";
import { createReporter } from "./helpers/reporter.js";

/**
 * normalizeWrapper
 * @param {string} domainName
 * @param {string} inputModulePath
 * @param {string} outputFilePath
 * @param {Function} normalizeFn
 */
export async function normalizeWrapper(
  domainName,
  inputModulePath,
  outputFilePath,
  normalizeFn
) {
  const reporter = createReporter(domainName);
  const ctx = { domain: domainName, reporter };

  reporter.info(`[${domainName}] Starting normalization...`);

  const resolvedInput = path.resolve(inputModulePath);
  const resolvedOutput = path.resolve(outputFilePath);

  if (!fs.existsSync(resolvedInput)) {
    reporter.error(`Input module not found: ${resolvedInput}`);
    process.exit(1);
  }

  // Load input module (cache-busted)
  let rawData;
  try {
    const moduleUrl =
      pathToFileURL(resolvedInput).href + `?update=${Date.now()}`;

    const imported = await import(moduleUrl);

    if (!Array.isArray(imported.default)) {
      throw new Error("Default export must be an array");
    }

    rawData = imported.default;
  } catch (e) {
    reporter.error(`Failed to load input module: ${e.message}`);
    process.exit(1);
  }

  // Normalize (with ctx)
  let normalizedData;
  try {
    normalizedData = await normalizeFn(rawData, ctx);
  } catch (e) {
    reporter.error(`Normalization failed: ${e.message}`);
    process.exit(1);
  }

  // Write output
  try {
    const moduleContent = `// Auto-generated normalized dataset
export default ${JSON.stringify(normalizedData, null, 2)};
`;

    fs.writeFileSync(resolvedOutput, moduleContent, "utf-8");

    reporter.info(`Normalization complete → ${resolvedOutput}`);
    reporter.info(`Records normalized: ${normalizedData.length}`);
  } catch (e) {
    reporter.error(`Failed to write output: ${e.message}`);
    process.exit(1);
  }

  return normalizedData;
}