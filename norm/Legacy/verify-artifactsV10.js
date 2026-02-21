// norm/verify-artifacts.js
// V1.0 stable version prior to building the "Stability" version.
// Dynamically load all verifier modules in this folder
// Level 1 verifier orchestrator for all domains

import fs from "fs";
import path from "path";
import url from "url";

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));

async function runAllVerifiers() {
  console.log("=== Running Level 1 verifiers for all domains ===");

  const files = fs.readdirSync(__dirname)
                  .filter(f => f.startsWith("verify-") && f !== "verify-artifacts.js" && f.endsWith(".js"));

  let totalErrors = 0;

  for (const file of files) {
    const modPath = path.join(__dirname, file);
    const { runVerifier } = await import(url.pathToFileURL(modPath));
    try {
      await runVerifier();
    } catch (err) {
      console.error(err.message);
      totalErrors++;
    }
  }

  if (totalErrors > 0) {
    console.error(`\nVerification failed: ${totalErrors} domain(s) reported errors.`);
    process.exit(1);
  } else {
    console.log("\nAll domain artifacts passed Level 1 verification.");
  }
}

// Export for CI / other scripts
export { runAllVerifiers };