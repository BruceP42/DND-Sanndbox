// source-id.js 
import sources from "../data-normalized/sources.normalized.js";

const SOURCE_ID_LOOKUP = Object.fromEntries(
  sources.map(s => [s.id.toLowerCase(), s.id])
);

export function resolveSourceId(value) {
  if (!value) {
    throw new Error("Source value is required");
  }

  const raw = String(value).trim().toLowerCase();

  // Already canonical
  if (SOURCE_ID_LOOKUP[raw]) return SOURCE_ID_LOOKUP[raw];

  const match = sources.find(
    s =>
      s.id.toLowerCase() === raw ||
      s.short.toLowerCase() === raw ||
      s.name.toLowerCase() === raw
  );

  if (match) return match.id;

  throw new Error(`Unresolvable source reference: ${value}`);
}
