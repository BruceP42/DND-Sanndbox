/* ---------------------------------------------------------
   norm/normalizeWrapper.js
   Version V5.1 – Step 3 Compliant
   Unified lifecycle authority with consistent ctx.reporter
   - Single exit point based on reporter counts
   - Canonical normalizers never exit
   - Data-validation errors reported via reporter
   Perviously in V3.0 this file was norm/normalizeTemplate. The file name was changed for version V4.0
--------------------------------------------------------- */

import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";
import { createReporter } from "./helpers/reporter.js";
import { ensureArray } from "./helpers/enforcement.js";

/**
 * normalizeWrapper
 * @param {string} domainName
 * @param {string} inputModulePath
 * @param {string} outputFilePath
 * @param {Function} normalizeFn – canonical normalizer: (data, ctx) => array
 * @returns {Array} normalized data
 */
export async function normalizeWrapper(
  domainName,
  inputModulePath,
  outputFilePath,
  normalizeFn
) {
  const reporter = createReporter(domainName);
  const ctx = { domain: domainName, reporter };

  reporter.info("Starting normalization...");

  const resolvedInput = path.resolve(inputModulePath);
  const resolvedOutput = path.resolve(outputFilePath);

  // ----------------------------
  // Infrastructure Validation
  // ----------------------------
  let rawData = [];
  if (!fs.existsSync(resolvedInput)) {
    reporter.error(`Input module not found: ${resolvedInput}`);
  } else {
    try {
      const moduleUrl = pathToFileURL(resolvedInput).href + `?update=${Date.now()}`;
      const imported = await import(moduleUrl);

      // Always pass ctx to enforcement
      rawData = ensureArray(imported.default, "input module", ctx);
    } catch (e) {
      reporter.error(`Failed to load input module: ${e.message}`);
      rawData = [];
    }
  }

  // ----------------------------
  // Normalize
  // ----------------------------
  let normalizedData = [];
  try {
    // Forward ctx to normalize function
    normalizedData = await normalizeFn(rawData, ctx);

    // Ensure the output is an array
    normalizedData = ensureArray(normalizedData, "normalized output", ctx);
  } catch (e) {
    reporter.error(`Normalizer crashed: ${e.message}`);
    throw e; // let the caller handle exit if needed
  }

  // ----------------------------
  // Write Output
  // ----------------------------
  try {
    const moduleContent =
      `// Auto-generated normalized dataset\n` +
      `export default ${JSON.stringify(normalizedData, null, 2)};\n`;

    await fs.promises.writeFile(resolvedOutput, moduleContent, "utf-8");
    reporter.info(`Normalized data written → ${resolvedOutput}`);
  } catch (e) {
    reporter.error(`Failed to write output: ${e.message}`);
    throw e;
  }

  // ----------------------------
  // Authority Decision Point
  // ----------------------------
  const { errors, warnings } = reporter.getCounts();
  if (errors > 0) {
    reporter.error(
      `Normalization failed with ${errors} error(s) and ${warnings} warning(s)`
    );
    process.exit(1); // ✅ single exit authority
  }

  reporter.info("Normalization complete");
  reporter.info(`Records normalized: ${normalizedData.length}`);
  reporter.info(`Warnings: ${warnings}`);

  return normalizedData;
}