// norm/verify-spells.js
// V2.2 – ctx-driven domain identity, harness-ready

import { createReporter } from "./helpers/reporter.js";
import {
  assertExists,
  assertType,
  assertArray
} from "./helpers/assert.js";
import { printSummary } from "./helpers/summary.js";

/* -------------------------------------------------- */
/* Domain rule set                                   */
/* -------------------------------------------------- */
function verifyRecord(spell, reporter) {
  const id = spell.name ?? spell.id ?? "<unnamed>";

  assertExists(spell.id, "id", reporter, id);
  assertExists(spell.name, "name", reporter, id);

  assertType(spell.level, "number", reporter, id, "level");

  assertExists(spell.school, "school", reporter, id);
  assertExists(spell.range, "range", reporter, id);

  assertArray(spell.classes, "classes", reporter, id);
  assertArray(spell.sources, "sources", reporter, id);
}

/* -------------------------------------------------- */
/* Verifier entry                                    */
/* -------------------------------------------------- */
export async function runVerifier(ctx) {
  const reporter = createReporter(ctx.domain);

  reporter.info(`Verifying ${ctx.data.length} records for domain "${ctx.domain}"`);

  for (const spell of ctx.data) {
    try {
      verifyRecord(spell, reporter);
    } catch (err) {
      reporter.error(`Unexpected error for record ${spell.name ?? "<unnamed>"}: ${err.message}`);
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
  const spells = (await import("../data/spells.normalized.js")).default ?? [];
  await runVerifier({ domain: "spells", data: spells });
}