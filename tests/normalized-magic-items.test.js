import items from "../data/magic-items.normalized.js";

for (const item of items) {
  for (const src of item.sources) {
    if (!/^[a-z0-9.-]+$/.test(src.source)) {
      throw new Error(`Non-canonical source ID detected: ${src.source}`);
    }
  }
}
