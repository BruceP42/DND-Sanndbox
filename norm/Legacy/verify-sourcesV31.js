// norm/verify-sources.js
// V3.1 – Step 3 reporter-consistent verifier, harness-ready

import { createVerifier } from "./verify-template.js";
import { createReporter } from "./helpers/reporter.js";
import { assertExists, assertType } from "./helpers/assert.js";
import { printSummary } from "./helpers/summary.js";

/* -------------------------------------------------- */
/* Domain rules for sources                           */
/* -------------------------------------------------- */
function rules(record, ctx, counts) {
  const { domain, reporter } = ctx;
  const id = record.name ?? record.id ?? "<unnamed>";

  assertExists(record.id, "id", reporter, id);
  assertExists(record.name, "name", reporter, id);
  assertExists(record.short, "short", reporter, id);
  assertExists(record.publisher, "publisher", reporter, id);
  assertType(record.year, "number", reporter, id, "year");
}

/* -------------------------------------------------- */
/* Verifier entry (template-based)                   */
/* -------------------------------------------------- */
export const runVerifier = createVerifier(rules);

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
        reporter: createReporter("sources"),
      };

      const counts = await runVerifier(ctx);

      // ✅ Safe: always in scope inside IIFE
      printSummary(ctx.domain, counts);

      if (counts.errors > 0) {
        throw new Error(`${ctx.domain} failed verification: ${counts.errors} error(s)`);
      }
    } catch (err) {
      console.error(err);
      process.exit(1);
    }
  })();
}