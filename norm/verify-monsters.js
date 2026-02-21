/* -------------------------------------------------- 
   norm/verify-monsters.js
   V4.0 – Refactored to use _core/verify-helpers.js
   Contract V1 compliant
-------------------------------------------------- */

import { assertExists, assertType, assertArray, defaultIfMissing, runVerifier, printVerifierSummary } from "./_core/verify-helpers.js";

/* -------------------------------------------------- */
/* Domain rules for monsters                          */
/* -------------------------------------------------- */
function rules(record, ctx, counts) {
    const { domain, reporter } = ctx;
    const id = record.name ?? record.id ?? "<unnamed>";

    // ------------------------
    // Required Fields
    // ------------------------
    if (!assertExists(record, "name", reporter, id)) counts.errors++;
    if (!assertExists(record, "size", reporter, id)) counts.errors++;
    if (!assertExists(record, "creature_type", reporter, id)) counts.errors++;

    // ------------------------
    // Type Checks
    // ------------------------
    if (!assertType(record, "ac", "number", reporter, id)) counts.errors++;
    if (!assertType(record, "hp", "number", reporter, id)) counts.errors++;

    // ------------------------
    // Optional Arrays
    // ------------------------
    if (record.actions !== undefined && !assertArray(record, "actions", reporter, id)) counts.errors++;
    if (record.legendaries !== undefined && !assertArray(record, "legendaries", reporter, id)) counts.errors++;
    if (record.reactions !== undefined && !assertArray(record, "reactions", reporter, id)) counts.errors++;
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
    const dataModule = await import("../data/monsters.normalized.js");
    const monsters = dataModule.default ?? [];

    const ctx = {
        domain: "monsters",
        data: monsters,
        reporter: (await import("./helpers/reporter.js")).createReporter("monsters")
    };

    const counts = await runVerifier(ctx);

    if (counts.errors > 0) {
        throw new Error(`${ctx.domain} failed verification: ${counts.errors} error(s)`);
    }
}