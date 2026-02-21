/**
 * enforcement.js
 * V5.0
 *
 * Reporter-Based Cross-Domain Validation Infrastructure
 *
 * Design Principles:
 * - NEVER throws for validation errors
 * - NEVER exits the process
 * - ALWAYS reports via ctx.reporter
 * - ALWAYS returns safe fallback values
 * - Stateless and schema-agnostic
 *
 * Lifecycle authority belongs exclusively to normalizeWrapper().
 *
 * All ensure* functions require ctx.
 */

/* ---------------------------------------------------------
   INTERNAL SAFETY
--------------------------------------------------------- */

function requireCtx(ctx, fieldName) {
  if (!ctx || !ctx.reporter) {
    throw new Error(
      `enforcement.js requires ctx with reporter when validating "${fieldName}"`
    );
  }
}

/* ---------------------------------------------------------
   ARRAY ENFORCEMENT
--------------------------------------------------------- */

export function ensureArray(value, fieldName, ctx, required = false) {
  requireCtx(ctx, fieldName);

  if (value === undefined || value === null) {
    if (required) {
      ctx.reporter.error(`Missing required field: ${fieldName}`);
    }
    return [];
  }

  if (!Array.isArray(value)) {
    ctx.reporter.error(`${fieldName} must be an array`);
    return [];
  }

  return value;
}

export function ensureNonEmptyArray(value, fieldName, ctx) {
  const arr = ensureArray(value, fieldName, ctx, true);

  if (arr.length === 0) {
    ctx.reporter.error(`${fieldName} must be a non-empty array`);
  }

  return arr;
}

/* ---------------------------------------------------------
   STRING ENFORCEMENT
--------------------------------------------------------- */

export function ensureString(value, fieldName, ctx, required = false) {
  requireCtx(ctx, fieldName);

  if (value === undefined || value === null || value === "") {
    if (required) {
      ctx.reporter.error(`Missing required field: ${fieldName}`);
    }
    return undefined;
  }

  return String(value);
}

/* ---------------------------------------------------------
   NUMBER ENFORCEMENT
--------------------------------------------------------- */

export function ensureNumber(value, fieldName, ctx, required = false) {
  requireCtx(ctx, fieldName);

  if (value === undefined || value === null || value === "") {
    if (required) {
      ctx.reporter.error(`Missing required number field: ${fieldName}`);
    }
    return undefined;
  }

  const num = Number(value);

  if (Number.isNaN(num)) {
    ctx.reporter.error(`${fieldName} must be a number`);
    return undefined;
  }

  return num;
}

export function ensureInteger(value, fieldName, ctx, required = false) {
  const num = ensureNumber(value, fieldName, ctx, required);

  if (num === undefined) return undefined;

  if (!Number.isInteger(num)) {
    ctx.reporter.error(`${fieldName} must be an integer`);
    return undefined;
  }

  return num;
}

/* ---------------------------------------------------------
   BOOLEAN ENFORCEMENT
--------------------------------------------------------- */

export function ensureBoolean(value, defaultValue = false) {
  if (value === undefined || value === null) {
    return defaultValue;
  }

  return Boolean(value);
}

/* ---------------------------------------------------------
   STRING ARRAY ENFORCEMENT
--------------------------------------------------------- */

export function ensureStringArray(value, fieldName, ctx, required = false) {
  requireCtx(ctx, fieldName);

  const arr = ensureArray(value, fieldName, ctx, required);

  const cleaned = [];

  for (let i = 0; i < arr.length; i++) {
    const v = arr[i];

    if (typeof v !== "string") {
      ctx.reporter.error(`${fieldName}[${i}] must be a string`);
      continue;
    }

    if (v.trim() === "") {
      ctx.reporter.error(`${fieldName}[${i}] must not be empty`);
      continue;
    }

    cleaned.push(v);
  }

  return cleaned;
}

/* ---------------------------------------------------------
   OBJECT ENFORCEMENT
--------------------------------------------------------- */

export function ensureObject(value, fieldName, ctx, required = false) {
  requireCtx(ctx, fieldName);

  if (value === undefined || value === null) {
    if (required) {
      ctx.reporter.error(`Missing required object field: ${fieldName}`);
    }
    return {};
  }

  if (typeof value !== "object" || Array.isArray(value)) {
    ctx.reporter.error(`${fieldName} must be an object`);
    return {};
  }

  return value;
}