// ---------------------------------------------------------
// norm/helpers/reporter.js
// Version V6.3 — Enhanced + Backward-Compatible Reporter
// ---------------------------------------------------------

export function createReporter(domainName) {
  const counters = { errors: 0, warnings: 0, infos: 0 };
  let _timerStart = 0;

  function format(context, message, meta = {}) {
    const metaString =
      meta && Object.keys(meta).length
        ? " (" + Object.entries(meta).map(([k,v]) => `${k}=${v}`).join(", ") + ")"
        : "";
    return `[${context}] ${message}${metaString}`;
  }

  return {
    domain: domainName,

    // --- v1.0 contract methods ---
    start(context, message, meta) {
      console.log(format(context, message, meta));
    },
    complete(context, message, meta) {
      console.log(format(context, message, meta));
    },
    verifyStart(domain, count) {
      console.log(format(`verify:${domain}`, "Starting verification", { count }));
    },
    verifyResult(domain, { errors, warnings }) {
      console.log(format(`verify:${domain}`, errors===0?"PASSED":"FAILED", { errors, warnings }));
    },

    // --- Legacy methods kept ---
    info(msg, meta) {
      counters.infos++;
      console.info(`[${domainName}] INFO: ${msg}${meta ? " | Context: " + JSON.stringify(meta) : ""}`);
    },
    warn(msg, meta) {
      counters.warnings++;
      console.warn(`[${domainName}] ⚠️ WARN: ${msg}${meta ? " | Context: " + JSON.stringify(meta) : ""}`);
    },
    error(msg, meta) {
      counters.errors++;
      console.error(`[${domainName}] ❌ ERROR: ${msg}${meta ? " | Context: " + JSON.stringify(meta) : ""}`);
    },
    success(msg, meta) {
      console.log(`[${domainName}] ✅ ${msg}${meta ? " | Context: " + JSON.stringify(meta) : ""}`);
    },

    // --- Backwards-compatible helpers ---
    normalizedItemLog(itemType, name, id) {
      this.info(`Normalized ${itemType} "${name}" (id: ${id})`);
    },
    optionalFieldSkipped(fieldName, id) {
      this.warn(`Optional field "${fieldName}" skipped for ${id}`);
    },

    startTimer() { _timerStart = Date.now(); },
    endTimer() {
      const elapsed = Date.now() - _timerStart;
      this.info(`Normalization completed in ${elapsed}ms`);
      return elapsed;
    },

    getCounts() { return { errors: counters.errors, warnings: counters.warnings }; }
  };
}