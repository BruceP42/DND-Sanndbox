// test-normalize-sources.mjs
import normalizeSources from './norm/normalizeSources.js';
import legacySources from './data/source-books.js';

(async () => {
  try {
    const normalized = await normalizeSources();
    console.log("Number of sources normalized:", normalized.length);
    console.log(normalized);  // optional: see the full array
  } catch (err) {
    console.error("Error during normalization:", err);
  }
})();