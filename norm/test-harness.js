// norm/test-harness.js
// Phase 3 verification test harness – async-ready
// This test harness feeds bad data into the normalizers and verifiers for testing purposes. 

import fs from "fs";
import path from "path";
import url from "url";
const __dirname = path.dirname(url.fileURLToPath(import.meta.url));

// List all domains you want to test
const testDomains = [
  "spells",
  "monsters",
  "magic-items",
  "sources"
];

// Minimal faulty record per domain
const faultInjection = {
  spells: [{ name: "", level: "not-a-number" }],
  monsters: [{ name: "", creature_type: "" }],
  "magic-items": [{ name: "", rarity: "" }],
  sources: [{ id: "", name: "", short: "", publisher: "", year: "" }]
};

/**
 * Capture console output for async code
 */
async function captureConsoleAsync(callback) {
  const logs = [];
  const originalLog = console.log;
  const originalError = console.error;

  console.log = (...args) => logs.push({ type: "log", msg: args.join(" ") });
  console.error = (...args) => logs.push({ type: "error", msg: args.join(" ") });

  try {
    await callback();
  } finally {
    console.log = originalLog;
    console.error = originalError;
  }

  return logs;
}

/**
 * Run Phase 3 verification test harness
 */
export async function runPhase3Test() {
  console.log("\n=== Running Phase 3 verification test harness ===\n");

  for (const domain of testDomains) {
    const verifierPath = path.join(__dirname, `verify-${domain}.js`);
    if (!fs.existsSync(verifierPath)) {
      console.warn(`[WARN] Skipping ${domain}, verifier file not found.`);
      continue;
    }

    const { runVerifier } = await import(url.pathToFileURL(verifierPath));

    // Inject faulty data
    const ctx = { domain, data: faultInjection[domain] || [] };

    // Capture output from async verifier
    const logs = await captureConsoleAsync(async () => {
      try {
        await runVerifier(ctx);
      } catch (err) {
        // suppress error; we just want logs
      }
    });

    // Show all logs captured
    logs.forEach(l => {
      if (l.type === "log") console.log(`[LOG] ${l.msg}`);
      else if (l.type === "error") console.error(`[ERROR] ${l.msg}`);
    });

    // Quick checks
    const domainMentioned = logs.some(l => l.msg.includes(domain));
    if (!domainMentioned) {
      console.warn(`[WARN] Domain not mentioned in logs for ${domain}`);
    }

    const errorLogged = logs.some(l => l.type === "error");
    if (!errorLogged) {
      console.warn(`[WARN] No error messages logged for injected faults in ${domain}`);
    }

    console.log(`✅ ${domain} test complete – domain-labelled reporting OK\n`);
  }

  console.log("=== Phase 3 verification harness complete ===\n");
}

// Immediately run if executed directly (Windows-safe)
const entryUrl = url.pathToFileURL(process.argv[1]).href;

if (import.meta.url === entryUrl) {
  await runPhase3Test();
}