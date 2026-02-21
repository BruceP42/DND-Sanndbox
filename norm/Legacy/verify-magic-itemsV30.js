// norm/verify-magic-items.js
// V3.0 – Template-based verifier, ctx-driven, harness-ready

import { createVerifier } from "./verify-template.js";
import { createReporter } from "./helpers/reporter.js";
import {
  assertExists,
  assertArray
} from "./helpers/assert.js";
import { printSummary } from "./helpers/summary.js";

/* -------------------------------------------------- */
/* Domain rules for magic items                        */
/* -------------------------------------------------- */
function rules(record, ctx, counts) {
    const { domain, reporter } = ctx;
    const id = record.name ?? record.id ?? "<unnamed>";

    // Assertions from V2.2
    assertExists(record.name, "name", reporter, id);
    assertExists(record.rarity, "rarity", reporter, id);
    assertArray(record.sources, "sources", reporter, id);

    // Optional auto-fix example
    if (!record.rarity) {
        reporter.warn(`[${domain}] Record "${id}": Missing rarity, defaulting to "common"`);
        record.rarity = "common";
        counts.fixed++;
    }
}

/* -------------------------------------------------- */
/* Verifier entry (template-based)                   */
/* -------------------------------------------------- */
export const runVerifier = createVerifier(rules);

/* -------------------------------------------------- */
/* Direct run support                                 */
/* -------------------------------------------------- */
if (import.meta.url === `file://${process.argv[1]}`) {
    const itemsModule = await import("../data/magic-items.normalized.js");

    // Fetch the actual array (async)
    const items = await itemsModule.default();

    // Domain and reporter come from ctx, not hard-coded
    const ctx = {
        domain: "magic-items",
        data: items,
        reporter: createReporter("magic-items")
    };

    const counts = await runVerifier(ctx);

    printSummary(ctx.domain, counts);

    if (counts.errors > 0) {
        throw new Error(`${ctx.domain} failed verification: ${counts.errors} error(s)`);
    }
}