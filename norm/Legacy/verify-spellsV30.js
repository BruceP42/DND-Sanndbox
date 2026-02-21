// norm/verify-spells.js
// V3.0 – Template-based verifier, ctx-driven, harness-ready

import { createVerifier } from "./verify-template.js";
import { createReporter } from "./helpers/reporter.js";
import {
  assertExists,
  assertType,
  assertArray
} from "./helpers/assert.js";
import { printSummary } from "./helpers/summary.js";

/* -------------------------------------------------- */
/* Domain rules for spells                            */
/* -------------------------------------------------- */
function rules(record, ctx, counts) {
    const { domain, reporter } = ctx;
    const id = record.name ?? record.id ?? "<unnamed>";

    assertExists(record.id, "id", reporter, id);
    assertExists(record.name, "name", reporter, id);
    assertType(record.level, "number", reporter, id, "level");
    assertExists(record.school, "school", reporter, id);
    assertExists(record.range, "range", reporter, id);
    assertArray(record.classes, "classes", reporter, id);
    assertArray(record.sources, "sources", reporter, id);

    if (record.level == null) {
        reporter.warn(`[${domain}] Record "${id}": Missing level, defaulting to 1`);
        record.level = 1;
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
    const dataModule = await import("../data/spells.normalized.js");
    const spells = dataModule.default ?? [];

    const ctx = {
        domain: "spells",
        data: spells,
        reporter: createReporter("spells")
    };

    const counts = await runVerifier(ctx);

    printSummary(ctx.domain, counts);

    if (counts.errors > 0) {
        throw new Error(`${ctx.domain} failed verification: ${counts.errors} error(s)`);
    }
}