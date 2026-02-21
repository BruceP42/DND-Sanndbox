export function createReporter(domain) {
  let errors = 0;
  let warnings = 0;

  function error(msg, ctx = "") {
    errors++;
    console.error(`[${domain}] ❌ ${msg}`, ctx);
  }

  function warn(msg, ctx = "") {
    warnings++;
    console.warn(`[${domain}] ⚠️ ${msg}`, ctx);
  }

  function info(msg) {
    console.log(`[${domain}] ${msg}`);
  }

  function getCounts() {
    return { errors, warnings };
  }

  return { error, warn, info, getCounts };
}