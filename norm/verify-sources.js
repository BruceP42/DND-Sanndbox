/* -------------------------------------------------- 
   norm/verify-sources.js
   V4.0 – Refactored to use _core/verify-helpers.js
   Contract V1 compliant
-------------------------------------------------- */

import { assertExists, assertType, runVerifier, printVerifierSummary } from "./_core/verify-helpers.js";

/* -------------------------------------------------- */
/* Domain rules for sources                           */
/* -------------------------------------------------- */
function rules(record, ctx, counts) {
    const { domain, reporter } = ctx;
    const id = record.name ?? record.id ?? "<unnamed>";

    // Required fields
    if (!assertExists(record, "id", reporter, id)) counts.errors++;
    if (!assertExists(record, "name", reporter, id)) counts.errors++;
    if (!assertExists(record, "short", reporter, id)) counts.errors++;
    if (!assertExists(record, "publisher", reporter, id)) counts.errors++;

    // Type checks
    if (!assertType(record, "year", "number", reporter, id)) counts.errors++;
}

/* -------------------------------------------------- */
/* Verifier Entry Point                               */
/* -------------------------------------------------- */
export async function runVerifier(ctx) {
    const { domain, data, reporter } = ctx;
    reporter.info(`[${domain}] Starting verification`, { count: data.length });

    const counts = await runVerifier(data, rules, ctx);

    reporter.info(`[${domain}] Completed verification`, {
        count: data.length,
        errors: counts.errors,
        warnings: counts.warnings,
        fixed: counts.fixed,
        status: counts.errors === 0 ? "passed" : "failed"
    });

    printVerifierSummary(domain, counts);

    return counts;
}

/* -------------------------------------------------- */
/* Direct run support                                 */
/* -------------------------------------------------- */
if (process.argv[1] && process.argv[1].endsWith("verify-sources.js")) {
    (async () => {
        try {
            const dataModule = await import("../data/sources.normalized.js");
            const sources = dataModule.default ?? [];

            const ctx = {
                domain: "sources",
                data: sources,
                reporter: (await import("./helpers/reporter.js")).createReporter("sources")
            };

            const counts = await runVerifier(ctx);

            if (counts.errors > 0) {
                throw new Error(`${ctx.domain} failed verification: ${counts.errors} error(s)`);
            }
        } catch (err) {
            console.error(err);
            process.exit(1);
        }
    })();
}