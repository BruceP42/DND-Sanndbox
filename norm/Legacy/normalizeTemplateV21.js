/* ---------------------------------------------------------
   norm/normalizeTemplate.js
   Version V2.1

   Build Infrastructure — Shared Wrapper Executor
   ES Module–based ingestion
--------------------------------------------------------- */

import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

/**
 * normalizeWrapper
 * @param {string} domainName
 * @param {string} inputModulePath - path to raw JS dataset
 * @param {string} outputFilePath - path to write normalized JS module
 * @param {Function} normalizeFn - async function returning array
 */
export async function normalizeWrapper(
  domainName,
  inputModulePath,
  outputFilePath,
  normalizeFn
) {
  console.log(`[${domainName}] Starting normalization...`);

  const resolvedInput = path.resolve(inputModulePath);
  const resolvedOutput = path.resolve(outputFilePath);

  if (!fs.existsSync(resolvedInput)) {
    throw new Error(`[${domainName}] Input module not found: ${resolvedInput}`);
  }

  // Load input module
  let rawData;
  try {
    const moduleUrl = pathToFileURL(resolvedInput).href;
    const imported = await import(moduleUrl);

    if (!imported.default || !Array.isArray(imported.default)) {
      throw new Error(`Default export must be an array`);
    }

    rawData = imported.default;
  } catch (e) {
    throw new Error(`[${domainName}] Failed to load input module: ${e.message}`);
  }

  // Normalize
  let normalizedData;
  try {
    normalizedData = await normalizeFn(rawData);
  } catch (e) {
    throw new Error(`[${domainName}] Normalization failed: ${e.message}`);
  }

  // Write output as proper ES module
  try {
    const moduleContent = `// Auto-generated normalized dataset
export default ${JSON.stringify(normalizedData, null, 2)};
`;

    fs.writeFileSync(resolvedOutput, moduleContent, 'utf-8');
    console.log(`[${domainName}] Normalization complete → ${resolvedOutput}`);
    console.log(`[${domainName}] Records normalized: ${normalizedData.length}`);
  } catch (e) {
    throw new Error(`[${domainName}] Failed to write output: ${e.message}`);
  }
}