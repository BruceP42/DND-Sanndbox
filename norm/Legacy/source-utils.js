// source-utils.js
import sources from "../data/sources.normalized.js";

const SOURCE_ID_LOOKUP = new Set(sources.map(s => s.id));

export function resolveSourceId(value) {
  if (!value) {
    throw new Error("Source value is required");
  }

  const raw = String(value).trim().toLowerCase();

  if (SOURCE_ID_LOOKUP.has(raw)) return raw;

  const match = sources.find(
    s =>
      s.id === raw ||
      s.short.toLowerCase() === raw ||
      s.name.toLowerCase() === raw
  );

  if (match) return match.id;

  throw new Error(`Unresolvable source reference: ${value}`);
}
