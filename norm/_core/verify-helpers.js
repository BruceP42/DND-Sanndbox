/* --------------------------------------------------------- 
   norm/_core/verify-helpers.js
   Version V1.0 – Shared Verification Helpers
   Provides reusable functions for domain verifiers
--------------------------------------------------------- */

import { assertExists as coreAssertExists, assertType as coreAssertType, assertArray as coreAssertArray } from "./assert.js";

/* --------------------------------------------------------- 
   Default value assignment with logging
--------------------------------------------------------- */
export function defaultIfMissing(record, field, defaultValue, reporter, id, domain) {
    if (record[field] === undefined || record[field] === null) {
        reporter.warn(`[${domain}] Record "${id}": Missing "${field}", defaulting to "${defaultValue}"`);
        record[field] = defaultValue;
        return true; // indicates a fix was applied
    }
    return false;
}

/* --------------------------------------------------------- 
   Field assertion helpers
--------------------------------------------------------- */
export function assertExists(record, field, reporter, id) {
    return coreAssertExists(record[field], field, reporter, id);
}

export function assertType(record, field, expectedType, reporter, id) {
    return coreAssertType(record[field], expectedType, reporter, id, field);
}

export function assertArray(record, field, reporter, id) {
    return coreAssertArray(record[field], field, reporter, id);
}

/* --------------------------------------------------------- 
   Generic summary printer for domain verifiers
--------------------------------------------------------- */
export function printVerifierSummary(domain, counts) {
    console.log(`\n[${domain}] Verification complete`);
    console.log(`[${domain}] Errors: ${counts.errors}`);
    console.log(`[${domain}] Warnings: ${counts.warnings}`);
    console.log(`[${domain}] Fixed / Defaulted: ${counts.fixed || 0}`);
    console.log(`[${domain}] ✅ ${counts.errors === 0 ? "PASSED" : "FAILED"}`);
}

/* --------------------------------------------------------- 
   Standardized run function for domain verifiers
   - Accepts a rules function (per-domain) 
   - Applies rules to each record
   - Tracks errors, warnings, fixes
--------------------------------------------------------- */
export async function runVerifier(records, rules, ctx) {
    const counts = { errors: 0, warnings: 0, fixed: 0 };
    const { reporter, domain } = ctx;

    for (const record of records) {
        try {
            rules(record, ctx, counts);
        } catch (e) {
            counts.errors++;
            reporter.error(`[${domain}] Record "${record.name ?? record.id ?? "<unnamed>"}" threw exception: ${e.message}`);
        }
    }

    return counts;
}