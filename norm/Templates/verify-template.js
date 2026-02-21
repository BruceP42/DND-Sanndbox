// norm/verify-template.js
// Phase 3+ domain verifier template
//
// HOW TO USE
// 1. Copy → verify-<domain>.js
// 2. Replace <domain>
// 3. Implement rules inside verifyRecord()
// Done.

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
function verifyRecord(record, reporter) {
  const id = record.name ?? record.id ?? "<unnamed>";

  // REQUIRED EXAMPLES
  assertExists(record.id, "id", reporter, id);
  assertExists(record.name, "name", reporter, id);

  // TYPE EXAMPLES
  // assertType(record.level, "number", reporter, id, "level");

  // ARRAY EXAMPLES
  // assertArray(record.sources, "sources", reporter, id);

  // Add domain-specific rules below
}

/* -------------------------------------------------- */
/* Verifier entry                                    */
/* -------------------------------------------------- */
export async function runVerifier(ctx) {
  const reporter = createReporter(ctx.domain);

  reporter.info(`Verifying ${ctx.data.length} records for domain "${ctx.domain}"`);

  for (const record of ctx.data) {
    try {
      verifyRecord(record, reporter);
    } catch (err) {
      reporter.error(
        `Unexpected error for record ${record.name ?? "<unnamed>"}: ${err.message}`
      );
    }
  }

  const counts = reporter.getCounts();

  printSummary(ctx.domain, counts);

  if (counts.errors > 0) {
    throw new Error(`${ctx.domain} failed verification: ${counts.errors} error(s)`);
  }
}

/* -------------------------------------------------- */
/* Standalone execution                              */
/* -------------------------------------------------- */
if (import.meta.url === `file://${process.argv[1]}`) {
  const domain = "<domain>";
  const data = (await import(`../data/${domain}.normalized.js`)).default ?? [];
  await runVerifier({ domain, data });
}