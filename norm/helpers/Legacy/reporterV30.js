/* ---------------------------------------------------------
   helpers/reporter.js
   Version V3.0

   Domain-Scoped Reporter

   Purpose:
   - Provide structured logging for a normalization domain
   - Track warning and error counts
   - Provide deterministic CI-friendly output
   - Separate reporting (data collection) from failure policy

   Design Principles:
   - Reporter NEVER exits the process
   - Reporter NEVER throws
   - Reporter ONLY records and prints
   - The wrapper (or orchestrator) decides if the build fails
--------------------------------------------------------- */

/**
 * createReporter
 *
 * Creates a domain-scoped reporter instance.
 *
 * @param {string} domain - Logical dataset name (e.g. "spells", "monsters")
 * @returns {{
 *   info: Function,
 *   warn: Function,
 *   error: Function,
 *   getCounts: Function,
 *   summary: Function
 * }}
 */
export function createReporter(domain) {
  // Internal counters (private via closure)
  let errors = 0;
  let warnings = 0;

  /**
   * info()
   * Informational log — does NOT affect counts.
   */
  function info(message) {
    console.log(`[${domain}] ${message}`);
  }

  /**
   * warn()
   * Records a non-fatal validation issue.
   */
  function warn(message, context = null) {
    warnings++;

    const contextStr = context
      ? ` | Context: ${JSON.stringify(context)}`
      : "";

    console.warn(`[${domain}] ⚠️ ${message}${contextStr}`);
  }

  /**
   * error()
   * Records a fatal validation issue.
   * Does NOT exit — wrapper decides lifecycle policy.
   */
  function error(message, context = null) {
    errors++;

    const contextStr = context
      ? ` | Context: ${JSON.stringify(context)}`
      : "";

    console.error(`[${domain}] ❌ ${message}${contextStr}`);
  }

  /**
   * getCounts()
   * Used by wrapper to determine build success/failure.
   */
  function getCounts() {
    return { errors, warnings };
  }

  /**
   * summary()
   * Prints a deterministic domain summary.
   * Intended to be called once at end of normalization.
   */
  function summary() {
    console.log(`[${domain}] --- Summary ---`);
    console.log(`[${domain}] Warnings: ${warnings}`);
    console.log(`[${domain}] Errors: ${errors}`);
  }

  return {
    info,
    warn,
    error,
    getCounts,
    summary
  };
}