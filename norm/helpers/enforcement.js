/**
 * norm/helpers/enforcement.js
 * Version V6.1 – Reporter consistently required
 *
 * Contract Guarantees:
 * - NEVER throws
 * - NEVER exits
 * - ALWAYS reports via ctx.reporter
 * - ALWAYS returns safe fallback values
 */

/* --------------------------
   Helper to get reporter safely
--------------------------- */
function getReporter(ctx, fieldName) {
  if (!ctx || !ctx.reporter) {
    console.error(`enforcement.js missing ctx.reporter while validating "${fieldName}"`);
    return null;
  }
  return ctx.reporter;
}

/* ---------------------------------------------------------
   ARRAY ENFORCEMENT
--------------------------------------------------------- */
export function ensureArray(value, fieldName, ctx, required = false) {
  const reporter = getReporter(ctx, fieldName);

  if (value === undefined || value === null) {
    if (required && reporter) reporter.error(`Missing required field: ${fieldName}`);
    return [];
  }

  if (!Array.isArray(value)) {
    if (reporter) reporter.error(`${fieldName} must be an array`);
    return [];
  }

  return value;
}

export function ensureNonEmptyArray(value, fieldName, ctx) {
  const arr = ensureArray(value, fieldName, ctx, true);
  if (arr.length === 0) ctx?.reporter?.error(`${fieldName} must be a non-empty array`);
  return arr;
}

/* ---------------------------------------------------------
   STRING ENFORCEMENT
--------------------------------------------------------- */
export function ensureString(value, fieldName, ctx, required = false) {
  const reporter = getReporter(ctx, fieldName);

  if (value === undefined || value === null || value === "") {
    if (required && reporter) reporter.error(`Missing required field: ${fieldName}`);
    return undefined;
  }

  return String(value);
}

/* ---------------------------------------------------------
   NUMBER ENFORCEMENT
--------------------------------------------------------- */
export function ensureNumber(value, fieldName, ctx, required = false) {
  const reporter = getReporter(ctx, fieldName);

  if (value === undefined || value === null || value === "") {
    if (required && reporter) reporter.error(`Missing required number field: ${fieldName}`);
    return undefined;
  }

  const num = Number(value);
  if (Number.isNaN(num)) {
    if (reporter) reporter.error(`${fieldName} must be a number`);
    return undefined;
  }

  return num;
}

export function ensureInteger(value, fieldName, ctx, required = false) {
  const num = ensureNumber(value, fieldName, ctx, required);
  if (num === undefined) return undefined;
  if (!Number.isInteger(num)) {
    ctx?.reporter?.error(`${fieldName} must be an integer`);
    return undefined;
  }
  return num;
}

/* ---------------------------------------------------------
   BOOLEAN ENFORCEMENT
--------------------------------------------------------- */
export function ensureBoolean(value, fieldName, ctx, defaultValue = false) {
  const reporter = getReporter(ctx, fieldName);

  if (value === undefined || value === null) return defaultValue;
  if (typeof value !== "boolean") {
    if (reporter) reporter.error(`${fieldName} must be a boolean`);
    return defaultValue;
  }

  return value;
}

/* ---------------------------------------------------------
   STRING ARRAY ENFORCEMENT
--------------------------------------------------------- */
export function ensureStringArray(value, fieldName, ctx, required = false) {
  const reporter = getReporter(ctx, fieldName);
  const arr = ensureArray(value, fieldName, ctx, required);

  const cleaned = [];
  arr.forEach((v, i) => {
    if (typeof v !== "string") {
      reporter?.error(`${fieldName}[${i}] must be a string`);
      return;
    }
    if (v.trim() === "") {
      reporter?.error(`${fieldName}[${i}] must not be empty`);
      return;
    }
    cleaned.push(v);
  });

  return cleaned;
}

/* ---------------------------------------------------------
   OBJECT ENFORCEMENT
--------------------------------------------------------- */
export function ensureObject(value, fieldName, ctx, required = false) {
  const reporter = getReporter(ctx, fieldName);

  if (value === undefined || value === null) {
    if (required && reporter) reporter.error(`Missing required object field: ${fieldName}`);
    return {};
  }

  if (typeof value !== "object" || Array.isArray(value)) {
    reporter?.error(`${fieldName} must be an object`);
    return {};
  }

  return value;
}