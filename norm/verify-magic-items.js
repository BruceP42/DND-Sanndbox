/* -------------------------------------------------- 
   norm/verify-magic-items.js
   V4.0 – Refactored to use _core/verify-helpers.js
   Contract V1 compliant
-------------------------------------------------- */

import { assertExists, assertArray, runVerifier, printVerifierSummary } from "./_core/verify-helpers.js";

/* -------------------------------------------------- */
/* Domain rules for magic items                        */
/* -------------------------------------------------- */
function rules(record, ctx, counts) {
    const { domain, reporter } = ctx;
    const id = record.name ?? record.id ?? "<unnamed>";

    // ------------------------
    // Required Fields
    // ------------------------
    if (!assertExists(record, "name", reporter, id)) counts.errors++;
    if (!assertExists(record, "rarity", reporter, id)) counts.errors++;

    // ------------------------
    // Array Fields
    // ------------------------
    if (!assertArray(record, "sources", reporter, id)) counts.errors++;

    // ------------------------
    // Optional auto-fix example
    // ------------------------
    if (!record.rarity) {
        reporter.warn(`[${domain}] Record "${id}": Missing rarity, defaulting to "common"`);
        record.rarity = "common";
        counts.fixed++;
    }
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
    const itemsModule = await import("../data/magic-items.normalized.js");

    const items = itemsModule.default ?? [];

    const ctx = {
        domain: "magic-items",
        data: items,
        reporter: (await import("./helpers/reporter.js")).createReporter("magic-items")
    };

    const counts = await runVerifier(ctx);

    if (counts.errors > 0) {
        throw new Error(`${ctx.domain} failed verification: ${counts.errors} error(s)`);
    }
}