// ---------------------------------------------------------
// build-all.js
// V2.1 "Stability II" version
//
// Full build pipeline for the project.
// Executes normalization followed by artifact verification.
//
// ---------------------------------------------------------

import path from "path";
import url from "url";
import { runAllVerifiers } from "./norm/verify-artifacts.js";

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));

/* ---------------------------------------------------------
   Helper: run a single normalization module (with timer)
--------------------------------------------------------- */
async function runNormalize(moduleName) {
  console.log(`\n=== Running normalization for: ${moduleName} ===`);
  console.time(`[normalize:${moduleName}]`);

  try {
    const modulePath = path.resolve(__dirname, "norm", `${moduleName}.js`);
    const mod = await import(url.pathToFileURL(modulePath).href);

    let data;

    if (typeof mod.default === "function") {
      // Function-style normalizer
      data = await mod.default();
    } else if (Array.isArray(mod.default)) {
      // Aggregator-style module exporting an array
      data = mod.default;
    } else {
      console.warn(`⚠️ Module ${moduleName} has no usable default export`);
      data = [];
    }

    console.timeEnd(`[normalize:${moduleName}]`);
    console.log(`✅ Normalization complete for: ${moduleName}`);
    return data ?? [];
  } catch (err) {
    console.timeEnd(`[normalize:${moduleName}]`);
    console.error(`❌ Normalization failed for ${moduleName}: ${err.message}`);
    throw err; // stop the build immediately
  }
}

/* ---------------------------------------------------------
   Main build entry
--------------------------------------------------------- */
async function main() {
  console.log("=== Starting full build process ===");

  // PHASE 1 — NORMALIZATION
  const normalizeModules = [
    "normalize-sources",
    "normalize-spells",
    "normalize-monsters",
    "normalize-magic-items"
  ];

  // Store normalized data for verifiers
  const normalizedData = {};

  for (const modName of normalizeModules) {
    normalizedData[modName] = await runNormalize(modName);
  }

  // PHASE 2 — VERIFICATION
  console.log("\n=== Running all artifact verifiers ===");
  for (const modName of normalizeModules) {
    const domain = modName.replace("normalize-", ""); // derive domain name
    const ctx = { domain, data: normalizedData[modName] ?? [] };

    console.time(`[verify:${domain}]`);
    try {
      const verifierPath = path.resolve(__dirname, "norm", `verify-${domain}.js`);
      const { runVerifier } = await import(url.pathToFileURL(verifierPath).href);
      await runVerifier(ctx);
      console.timeEnd(`[verify:${domain}]`);
    } catch (err) {
      console.timeEnd(`[verify:${domain}]`);
      console.error(`❌ Verification failed for ${domain}: ${err.message}`);
      process.exit(1);
    }
  }

  console.log(
    "\n✅ Build process completed successfully. All normalizations and verifications passed."
  );
}

/* ---------------------------------------------------------
   Execute
--------------------------------------------------------- */
main().catch(err => {
  console.error("\n❌ Build process terminated with errors:", err);
  process.exit(1);
});