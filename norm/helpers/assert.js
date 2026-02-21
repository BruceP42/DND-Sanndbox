// norm/helpers/assert.js

export function assertExists(value, field, reporter, recordId) {
  if (value === undefined || value === null || value === "") {
    reporter.error(`Missing ${field}`, recordId);
    return false;
  }
  return true;
}

export function assertType(value, expectedType, reporter, recordId, field = "") {
  if (typeof value !== expectedType) {
    const label = field || "value";
    reporter.error(`${label} must be ${expectedType}`, recordId);
    return false;
  }
  return true;
}

export function assertArray(value, field, reporter, recordId) {
  if (!Array.isArray(value)) {
    reporter.error(`${field} must be an array`, recordId);
    return false;
  }
  return true;
}