/* -------------------------------------------------- 
   norm/verify-artifacts.js
   V3.0 – Refactored for helper-based, contract-compliant verifiers
   Level 1 orchestrator
-------------------------------------------------- */

import fs from "fs";
import path from "path";
import url from "url";
import { createReporter } from "./helpers/reporter.js";

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));

/* -------------------------------------------------- */
/* Run all verifiers for the given domains           */
/* -------------------------------------------------- */
async function runAllVerifiers(normalizeModules) {
    console.log("=== Running Level 1 verifiers for declared domains ===");

    // Build expected verifier list from normalization modules
    const expected = normalizeModules.map(n => `verify-${n.replace("normalize-", "")}.js`);

    // Discover actual verifier files
    const actual = fs.readdirSync(__dirname)
        .filter(f => f.startsWith("verify-") &&
                     f !== "verify-artifacts.js" &&
                     f.endsWith(".js"));

    // Detect drift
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

    // Execute verifiers in declared order
    let totalErrors = 0;
    const buildSummary = {};

    for (const normalizeName of normalizeModules) {
        const domain = normalizeName.replace("normalize-", "");
        const verifierFile = `verify-${domain}.js`;
        const verifierPath = path.join(__dirname, verifierFile);

        try {
            const { runVerifier } = await import(url.pathToFileURL(verifierPath));

            const dataFile = path.resolve(__dirname, "../data", `${domain}.normalized.js`);
            if (!fs.existsSync(dataFile)) {
                console.error(`❌ Missing normalized data for domain: ${domain}`);
                totalErrors++;
                continue;
            }

            const imported = await import(url.pathToFileURL(dataFile));
            const data = imported.default ?? [];

            if (!Array.isArray(data)) {
                console.error(`❌ Normalized data for ${domain} is not an array`);
                totalErrors++;
                continue;
            }

            // Create a domain-specific reporter
            const reporter = createReporter(domain);

            // Run verifier (contract-compliant)
            const counts = await runVerifier({ domain, data, reporter });

            // Aggregate results
            buildSummary[domain] = counts;
            if (counts.errors > 0) totalErrors += counts.errors;

        } catch (err) {
            console.error(`[${domain}] ${err.message}`);
            totalErrors++;
        }
    }

    // Final result
    if (totalErrors > 0) {
        console.error(`\nVerification failed: ${totalErrors} error(s) detected across domains.`);
        process.exit(1);
    } else {
        console.log("\n✅ All domain artifacts passed Level 1 verification.");
    }

    return buildSummary;
}

/* -------------------------------------------------- */
/* Export                                              */
/* -------------------------------------------------- */
export { runAllVerifiers };