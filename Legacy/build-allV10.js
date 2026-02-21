// ---------------------------------------------------------
// build-all.js
// V1.0 Working version prior to "Stability"
//
// Full build pipeline for the project.
// Executes normalization followed by artifact verification.
//
// ---------------------------------------------------------
/// BUILD ORDER NOTE
/// Sources must be normalized and verified before
/// any other domain because they provide canonical IDs.
/// Downstream domains (spells, monsters, magic items, etc.)
/// rely on these stable identifiers during normalization.
// ---------------------------------------------------------

import path from "path";
import url from "url";
import { runAllVerifiers } from "./norm/verify-artifacts.js";

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));

/* ---------------------------------------------------------
   Helper: run a single normalization module
--------------------------------------------------------- */
async function runNormalize(moduleName) {
  console.log(`\n=== Running normalization for: ${moduleName} ===`);

  try {
    const modulePath = path.resolve(__dirname, "norm", `${moduleName}.js`);

    // Use file URL import to avoid Windows path issues
    const mod = await import(url.pathToFileURL(modulePath).href);

    if (typeof mod.default === "function") {
      await mod.default();
      console.log(`✅ Normalization complete for: ${moduleName}`);
    } else {
      console.warn(`⚠️ Module ${moduleName} has no default export function`);
    }
  } catch (err) {
    console.error(`❌ Normalization failed for ${moduleName}: ${err.message}`);
    throw err; // stop the build immediately
  }
}

/* ---------------------------------------------------------
   Main build entry
--------------------------------------------------------- */
async function main() {
  console.log("=== Starting full build process ===");

  /* -----------------------------------------------------
     PHASE 1 — NORMALIZATION
     
     Order matters.
     Sources FIRST.
     Everything else depends on them.
  ----------------------------------------------------- */
  const normalizeModules = [
    "normalize-sources",      // foundational registry
    "normalize-spells",
    "normalize-monsters",
    "normalize-magic-items"
  ];

  for (const modName of normalizeModules) {
    await runNormalize(modName);
  }

  /* -----------------------------------------------------
     PHASE 2 — VERIFICATION
     
     Verifiers run after ALL domains are normalized.
     They validate final artifacts, not intermediate state.
  ----------------------------------------------------- */
  console.log("\n=== Running all artifact verifiers ===");

  try {
    await runAllVerifiers();
  } catch (err) {
    console.error(`\n❌ Verification failed: ${err.message}`);
    process.exit(1);
  }

  /* -----------------------------------------------------
     SUCCESS
  ----------------------------------------------------- */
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