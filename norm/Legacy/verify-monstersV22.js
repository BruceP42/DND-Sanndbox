// norm/verify-monsters.js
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
function verifyRecord(monster, reporter) {
  const id = monster.name ?? monster.id ?? "<unnamed>";

  // Required fields
  assertExists(monster.name, "name", reporter, id);
  assertExists(monster.size, "size", reporter, id);
  assertExists(monster.creature_type, "creature_type", reporter, id);

  // Numeric fields
  assertType(monster.ac, "number", reporter, id, "ac");
  assertType(monster.hp, "number", reporter, id, "hp");

  // Optional arrays
  if (monster.actions !== undefined) {
    assertArray(monster.actions, "actions", reporter, id);
  }
  if (monster.legendaries !== undefined) {
    assertArray(monster.legendaries, "legendaries", reporter, id);
  }
  if (monster.reactions !== undefined) {
    assertArray(monster.reactions, "reactions", reporter, id);
  }
}

/* -------------------------------------------------- */
/* Verifier entry                                    */
/* -------------------------------------------------- */
export async function runVerifier(ctx) {
  const reporter = createReporter(ctx.domain);

  // Informational header
  reporter.info(`Verifying ${ctx.data.length} records for domain "${ctx.domain}"`);

  for (const monster of ctx.data) {
    try {
      verifyRecord(monster, reporter);
    } catch (err) {
      // Unexpected error — still report via reporter
      reporter.error(`Unexpected error for record ${monster.name ?? "<unnamed>"}: ${err.message}`);
    }
  }

  const counts = reporter.getCounts();

  // Summary for Phase 3 / harness
  printSummary(ctx.domain, counts);

  // Fail build if there were errors
  if (counts.errors > 0) {
    throw new Error(`${ctx.domain} failed verification: ${counts.errors} error(s)`);
  }
}

/* -------------------------------------------------- */
/* Direct run support                                */
/* -------------------------------------------------- */
if (import.meta.url === `file://${process.argv[1]}`) {
  // If run standalone, load real data
  const monsters = (await import("../data/monsters.normalized.js")).default ?? [];
  await runVerifier({ domain: "monsters", data: monsters });
}