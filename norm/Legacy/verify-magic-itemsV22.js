// norm/verify-magic-items.js
// V2.2 – ctx-driven domain identity, harness-ready

import { createReporter } from "./helpers/reporter.js";
import {
  assertExists,
  assertArray
} from "./helpers/assert.js";
import { printSummary } from "./helpers/summary.js";

/* -------------------------------------------------- */
/* Domain rule set                                   */
/* -------------------------------------------------- */
function verifyRecord(item, reporter) {
  const id = item.name ?? item.id ?? "<unnamed>";

  // Required fields
  assertExists(item.name, "name", reporter, id);
  assertExists(item.rarity, "rarity", reporter, id);

  // Array fields
  assertArray(item.sources, "sources", reporter, id);
}

/* -------------------------------------------------- */
/* Verifier entry                                    */
/* -------------------------------------------------- */
export async function runVerifier(ctx) {
  const reporter = createReporter(ctx.domain);

  // SANITY CHECK: log how many records are being passed
  console.log(`[SANITY] Domain "${ctx.domain}" received ${ctx.data?.length ?? 0} records`);

  // Informational header
  reporter.info(`Verifying ${ctx.data.length} records for domain "${ctx.domain}"`);

  for (const record of ctx.data) {
    try {
      verifyRecord(record, reporter);
    } catch (err) {
      reporter.error(`Unexpected error for record ${record.name ?? "<unnamed>"}: ${err.message}`);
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
  const magicItemsModule = await import("../data/magic-items.normalized.js");

  // CALL the async default export to get the actual array
  const items = await magicItemsModule.default();

  await runVerifier({ domain: "magic-items", data: items });
}