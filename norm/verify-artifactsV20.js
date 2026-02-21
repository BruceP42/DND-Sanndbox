// norm/verify-artifacts.js
// V2.0 "Stability" version.
// Level 1 verifier orchestrator with registry authority

import fs from "fs";
import path from "path";
import url from "url";

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));

async function runAllVerifiers(normalizeModules) {
  console.log("=== Running Level 1 verifiers for declared domains ===");

  /* ---------------------------------------------------------
     Build expected verifier list from registry
  --------------------------------------------------------- */
  const expected = normalizeModules.map(n =>
    n.replace("normalize-", "verify-") + ".js"
  );

  /* ---------------------------------------------------------
     Discover actual verifier files
  --------------------------------------------------------- */
  const actual = fs.readdirSync(__dirname)
    .filter(f => f.startsWith("verify-") &&
                 f !== "verify-artifacts.js" &&
                 f.endsWith(".js"));

  /* ---------------------------------------------------------
     Drift detection
  --------------------------------------------------------- */

  const missing = expected.filter(e => !actual.includes(e));
  const extra   = actual.filter(a => !expected.includes(a));

  if (missing.length || extra.length) {
    console.error("\n❌ Verifier drift detected.");

    if (missing.length) {
      console.error("Missing verifiers:");
      missing.forEach(m => console.error("  - " + m));
    }

    if (extra.length) {
      console.error("Unexpected verifiers:");
      extra.forEach(e => console.error("  - " + e));
    }

    process.exit(1);
  }

  /* ---------------------------------------------------------
     Execute verifiers in declared order
  --------------------------------------------------------- */
  let totalErrors = 0;
  
  for (const normalizeName of normalizeModules) {
    const domain = normalizeName.replace("normalize-", "");
    const file = `verify-${domain}.js`;
    const modPath = path.join(__dirname, file);
  
    const { runVerifier } = await import(url.pathToFileURL(modPath));
  
    try {
      const dataFile = path.resolve(__dirname, "../data", `${domain}.normalized.js`);
  
      if (!fs.existsSync(dataFile)) {
        console.error(`❌ Missing normalized data for domain: ${domain}`);
        process.exit(1);
      }
  
      const imported = await import(url.pathToFileURL(dataFile));
      const data = imported.default;
  
      if (!Array.isArray(data)) {
        console.error(`❌ Normalized data for ${domain} is not an array`);
        process.exit(1);
      }
  
      await runVerifier({ domain, data });
  
    } catch (err) {
      console.error(`[${domain}] ${err.message}`);
      totalErrors++;
    }
  }

  /* ---------------------------------------------------------
     Final result
  --------------------------------------------------------- */
  if (totalErrors > 0) {
    console.error(`\nVerification failed: ${totalErrors} domain(s) reported errors.`);
    process.exit(1);
  } else {
    console.log("\nAll domain artifacts passed Level 1 verification.");
  }
}

export { runAllVerifiers };