// norm/verify-sources.js
// V2.2 – ctx-driven domain identity, harness-ready

import { createReporter } from "./helpers/reporter.js";
import {
  assertExists,
  assertType
} from "./helpers/assert.js";
import { printSummary } from "./helpers/summary.js";

/* -------------------------------------------------- */
/* Domain rule set                                   */
/* -------------------------------------------------- */
function verifyRecord(src, reporter) {
  const id = src.name ?? src.id ?? "<unnamed>";

  assertExists(src.id, "id", reporter, id);
  assertExists(src.name, "name", reporter, id);
  assertExists(src.short, "short", reporter, id);
  assertExists(src.publisher, "publisher", reporter, id);

  assertType(src.year, "number", reporter, id, "year");
}

/* -------------------------------------------------- */
/* Verifier entry                                    */
/* -------------------------------------------------- */
export async function runVerifier(ctx) {
  const reporter = createReporter(ctx.domain);

  reporter.info(`Verifying ${ctx.data.length} records for domain "${ctx.domain}"`);

  for (const src of ctx.data) {
    try {
      verifyRecord(src, reporter);
    } catch (err) {
      reporter.error(`Unexpected error for record ${src.name ?? "<unnamed>"}: ${err.message}`);
    }
  }

  const counts = reporter.getCounts();

  printSummary(ctx.domain, counts);

  if (counts.errors > 0) {
    throw new Error(`${ctx.domain} failed verification: ${counts.errors} error(s)`);
  }
}

/* -------------------------------------------------- */
/* Direct run support                                */
/* -------------------------------------------------- */
if (import.meta.url === `file://${process.argv[1]}`) {
  const sources = (await import("../data/sources.normalized.js")).default ?? [];
  await runVerifier({ domain: "sources", data: sources });
}