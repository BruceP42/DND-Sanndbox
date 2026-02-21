/* -------------------------------------------------- 
   norm/verify-spells.js
   V4.0 – Refactored to use _core/verify-helpers.js
   Contract V1 compliant
-------------------------------------------------- */

import { assertExists, assertType, assertArray, defaultIfMissing, runVerifier, printVerifierSummary } from "./_core/verify-helpers.js";

/* -------------------------------------------------- */
/* Domain rules for spells                            */
/* -------------------------------------------------- */
function rules(record, ctx, counts) {
    const { domain, reporter } = ctx;
    const id = record.name ?? record.id ?? "<unnamed>";

    // ------------------------
    // Required Fields
    // ------------------------
    if (!assertExists(record, "id", reporter, id)) counts.errors++;
    if (!assertExists(record, "name", reporter, id)) counts.errors++;
    if (!assertExists(record, "school", reporter, id)) counts.errors++;
    if (!assertExists(record, "range", reporter, id)) counts.errors++;

    // ------------------------
    // Type Checks
    // ------------------------
    if (!assertType(record, "level", "number", reporter, id)) counts.errors++;
    if (!assertArray(record, "classes", reporter, id)) counts.errors++;
    if (!assertArray(record, "sources", reporter, id)) counts.errors++;

    // ------------------------
    // Domain Rules / Defaults
    // ------------------------
    const fixed = defaultIfMissing(record, "level", 1, reporter, id, domain);
    if (fixed) counts.fixed++;
}

/* -------------------------------------------------- */
/* Verifier Entry Point                               */
/* -------------------------------------------------- */
export async function runVerifier(ctx) {
    const { domain, data, reporter } = ctx;
    reporter.info(`[${domain}] Starting verification`, { count: data.length });

    const counts = await runVerifier(data, rules, ctx);

    // ------------------------
    // Completion Log
    // ------------------------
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
if (import.meta.url === `file://${process.argv[1]}`) {
    const dataModule = await import("../data/spells.normalized.js");
    const spells = dataModule.default ?? [];

    const ctx = {
        domain: "spells",
        data: spells,
        reporter: (await import("./helpers/reporter.js")).createReporter("spells")
    };

    const counts = await runVerifier(ctx);

    if (counts.errors > 0) {
        throw new Error(`${ctx.domain} failed verification: ${counts.errors} error(s)`);
    }
}