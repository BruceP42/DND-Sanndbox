// js/unified-renderer/cardRenderer.js
// Version 2.0

/**
 * Render a single domain card using a template function.
 *
 * Contract:
 * - `data` MUST be a fully normalized, schema-compliant object
 * - `templateFunc` MUST be a valid rendering function
 *
 * Renderers are not defensive against invalid data.
 * All validation is enforced upstream (loaders + normalizers).
 */
export function renderCard(templateFunc, data, options = {}) {
  if (typeof templateFunc !== "function") {
    throw new Error("[renderCard] templateFunc must be a function");
  }

  if (!data) {
    throw new Error("[renderCard] Missing data object — normalization or loader failure");
  }

  try {
    return templateFunc(data, options);
  } catch (err) {
    console.error("[renderCard] Template rendering failed", {
      error: err,
      data,
      options
    });
    throw err; // preserve fail-fast behaviour
  }
}
