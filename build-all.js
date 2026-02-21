// ---------------------------------------------------------
// build-all.js
// V6.3 "Observability II"
// Reporter-based logging + timing + build summary table
// ---------------------------------------------------------

import path from "path";
import url from "url";
import { createReporter } from "./norm/helpers/reporter.js";

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));

// Build-level reporter
const reporter = createReporter("build");

/* ---------------------------------------------------------
   Helper: run a single normalization module with timing,
   verbose logging, and metric tracking
--------------------------------------------------------- */
async function runNormalize(moduleName, options = {}) {
  const verbose = options.verbose ?? false;
  reporter.info(`\n=== Running normalization for: ${moduleName} ===`);

  const start = Date.now();

  try {
    const modulePath = path.resolve(__dirname, "norm", `${moduleName}.js`);
    const mod = await import(url.pathToFileURL(modulePath).href);

    let data = [];
    if (typeof mod.default === "function") {
      // Pass reporter and verbosity to normalizer
      const result = await mod.default({ reporter, verbose });
      data = result ?? [];
    } else if (Array.isArray(mod.default)) {
      data = mod.default;
    } else {
      reporter.warn(`Module ${moduleName} has no usable default export`);
    }

    const duration = Date.now() - start;
    const domain = moduleName.replace("normalize-", "");
    const errors = reporter.getErrorCount?.() ?? 0;
    const warnings = reporter.getWarningCount?.() ?? 0;

    reporter.info(`[normalize:${moduleName}] completed in ${duration}ms`);

    return {
      data,
      metrics: {
        records: data.length,
        errors,
        warnings,
        duration
      }
    };

  } catch (err) {
    const duration = Date.now() - start;
    reporter.error(`[normalize:${moduleName}] failed after ${duration}ms: ${err.message}`);
    throw err;
  }
}

/* ---------------------------------------------------------
   Main build entry
--------------------------------------------------------- */
async function main() {
  reporter.info("=== Starting full build process ===");

  const normalizeModules = [
    "normalize-sources",
    "normalize-spells",
    "normalize-monsters",
    "normalize-magic-items"
  ];

  const normalizedData = {};
  const buildSummary = {}; // <-- Tracks per-domain metrics

  // PHASE 1 — NORMALIZATION
  for (const modName of normalizeModules) {
    const result = await runNormalize(modName);
    const domain = modName.replace("normalize-", "");

    normalizedData[modName] = result.data;
    buildSummary[domain] = { ...result.metrics };
  }

  // PHASE 2 — VERIFICATION
  reporter.info("\n=== Running all artifact verifiers ===");

  for (const modName of normalizeModules) {
    const domain = modName.replace("normalize-", "");
    const ctx = {
      domain,
      data: normalizedData[modName] ?? [],
      reporter: createReporter(domain)
    };

    const start = Date.now();
    try {
      const verifierPath = path.resolve(__dirname, "norm", `verify-${domain}.js`);
      const { runVerifier } = await import(url.pathToFileURL(verifierPath).href);

      const counts = await runVerifier(ctx);
      const duration = Date.now() - start;

      // Merge verification counts into build summary
      buildSummary[domain].errors += counts.errors ?? 0;
      buildSummary[domain].warnings += counts.warnings ?? 0;
      buildSummary[domain].duration += duration;

      reporter.info(
        `[verify:${domain}] completed in ${duration}ms (${counts.errors} errors, ${counts.warnings ?? 0} warnings)`
      );

    } catch (err) {
      const duration = Date.now() - start;
      reporter.error(`[verify:${domain}] failed after ${duration}ms: ${err.message}`);
      process.exit(1);
    }
  }

  // PHASE 3 — BUILD SUMMARY OUTPUT
  reporter.info("\n=== Build Summary ===");
  console.table(
    Object.entries(buildSummary).map(([domain, metrics]) => ({
      Domain: domain,
      Records: metrics.records,
      Warnings: metrics.warnings,
      Errors: metrics.errors,
      Duration_ms: metrics.duration
    }))
  );

  reporter.info("\nBuild process completed successfully. All normalizations and verifications passed.");
}

/* ---------------------------------------------------------
   Execute
--------------------------------------------------------- */
main().catch(err => {
  reporter.error("Build process terminated with errors", err);
  process.exit(1);
});