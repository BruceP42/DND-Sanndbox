// norm/verify-monsters.js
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
/* Domain rules for monsters                          */
/* -------------------------------------------------- */
function rules(record, ctx, counts) {
    const { domain, reporter } = ctx;
    const id = record.name ?? record.id ?? "<unnamed>";

    assertExists(record.name, "name", reporter, id);
    assertExists(record.size, "size", reporter, id);
    assertExists(record.creature_type, "creature_type", reporter, id);

    assertType(record.ac, "number", reporter, id, "ac");
    assertType(record.hp, "number", reporter, id, "hp");

    if (record.actions !== undefined) assertArray(record.actions, "actions", reporter, id);
    if (record.legendaries !== undefined) assertArray(record.legendaries, "legendaries", reporter, id);
    if (record.reactions !== undefined) assertArray(record.reactions, "reactions", reporter, id);
}

/* -------------------------------------------------- */
/* Verifier entry (template-based)                   */
/* -------------------------------------------------- */
export const runVerifier = createVerifier(rules);

/* -------------------------------------------------- */
/* Direct run support                                 */
/* -------------------------------------------------- */
if (import.meta.url === `file://${process.argv[1]}`) {
    const dataModule = await import("../data/monsters.normalized.js");
    const monsters = dataModule.default ?? [];

    const ctx = {
        domain: "monsters",
        data: monsters,
        reporter: createReporter("monsters")
    };

    const counts = await runVerifier(ctx);

    printSummary(ctx.domain, counts);

    if (counts.errors > 0) {
        throw new Error(`${ctx.domain} failed verification: ${counts.errors} error(s)`);
    }
}