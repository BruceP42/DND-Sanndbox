/**
 * enforcement.js
 * V4.0
 * Cross-domain validation infrastructure for normalization.
 *
 * This module provides schema-agnostic `ensure*` primitives used by
 * all canonical normalizers.
 *
 * IMPORTANT:
 * - Stateless.
 * - No dataset imports.
 * - No domain logic.
 * - No schema ownership.
 *
 * Required/optional rules are defined by the caller.
 */

/* ---------------------------------------------------------
   ARRAY ENFORCEMENT
--------------------------------------------------------- */

/**
 * Ensures a value is an array.
 *
 * Behaviour:
 * - undefined/null → [] (or throw if required)
 * - non-array → throw
 */
export function ensureArray(value, fieldName, required = false) {
  if (value === undefined || value === null) {
    if (required) {
      throw new Error(`Missing required field: ${fieldName}`);
    }
    return [];
  }

  if (!Array.isArray(value)) {
    throw new Error(`${fieldName} must be an array`);
  }

  return value;
}

/**
 * Ensures a value is an array and is non-empty.
 */
export function ensureNonEmptyArray(value, fieldName) {
  const arr = ensureArray(value, fieldName, true);
  if (arr.length === 0) {
    throw new Error(`${fieldName} must be a non-empty array`);
  }
  return arr;
}

/* ---------------------------------------------------------
   STRING ENFORCEMENT
--------------------------------------------------------- */

/**
 * Ensures a value is a string.
 *
 * Behaviour:
 * - undefined/null/"" → undefined (or throw if required)
 * - otherwise coerces to String
 */
export function ensureString(value, fieldName, required = false) {
  if (value === undefined || value === null || value === "") {
    if (required) {
      throw new Error(`Missing required field: ${fieldName}`);
    }
    return undefined;
  }

  return String(value);
}

/* ---------------------------------------------------------
   NUMBER ENFORCEMENT
--------------------------------------------------------- */

/**
 * Ensures a value is a number.
 *
 * Behaviour:
 * - undefined/null/"" → undefined (or throw if required)
 * - otherwise coerces to Number
 * - NaN → throw
 */
export function ensureNumber(value, fieldName, required = false) {
  if (value === undefined || value === null || value === "") {
    if (required) {
      throw new Error(`Missing required number field: ${fieldName}`);
    }
    return undefined;
  }

  const num = Number(value);
  if (Number.isNaN(num)) {
    throw new Error(`${fieldName} must be a number`);
  }

  return num;
}
/**
 * Ensures a value is an integer.
 *
 * Behaviour:
 * - undefined/null/"" → undefined (or throw if required)
 * - otherwise coerces to Number
 * - if NaN → throw
 * - if not an integer → throw
 *
 * Note:
 * Does NOT enforce domain ranges (e.g. 0–9 for spell level).
 */
export function ensureInteger(value, fieldName, required = false) {
  const num = ensureNumber(value, fieldName, required);

  if (num === undefined) return undefined;

  if (!Number.isInteger(num)) {
    throw new Error(`${fieldName} must be an integer`);
  }

  return num;
}

/* ---------------------------------------------------------
   BOOLEAN ENFORCEMENT
--------------------------------------------------------- */

/**
 * Ensures a value is a boolean using permissive casting.
 *
 * Behaviour:
 * - undefined/null → defaultValue
 * - otherwise → Boolean(value)
 *
 * WARNING:
 * - "false" (string) becomes true.
 * - Not for strict schema parsing.
 */
export function ensureBoolean(value, defaultValue = false) {
  if (value === undefined || value === null) return defaultValue;
  return Boolean(value);
}

/* ---------------------------------------------------------
   STRING ARRAY ENFORCEMENT
--------------------------------------------------------- */

/**
 * Ensures a value is an array of strings.
 *
 * Behaviour:
 * - undefined/null → [] (or throw if required)
 * - non-array → throw
 * - non-string elements → throw
 * - empty strings → throw
 */
export function ensureStringArray(value, fieldName, required = false) {
  const arr = ensureArray(value, fieldName, required);

  for (let i = 0; i < arr.length; i++) {
    const v = arr[i];

    if (typeof v !== "string") {
      throw new Error(`${fieldName}[${i}] must be a string`);
    }

    if (v.trim() === "") {
      throw new Error(`${fieldName}[${i}] must not be an empty string`);
    }
  }

  return arr;
}

/* ---------------------------------------------------------
   OBJECT ENFORCEMENT
--------------------------------------------------------- */

/**
 * Ensures a value is an object.
 *
 * Behaviour:
 * - undefined/null → {} (or throw if required)
 * - array or non-object → throw
 */
export function ensureObject(value, fieldName, required = false) {
  if (value === undefined || value === null) {
    if (required) {
      throw new Error(`Missing required object field: ${fieldName}`);
    }
    return {};
  }

  if (typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`${fieldName} must be an object`);
  }

  return value;
}