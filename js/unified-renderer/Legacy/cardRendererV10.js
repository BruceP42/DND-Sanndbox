// js/unified-renderer/cardRenderer.js 
// Version 1.0
export function renderCard(templateFunc, data, options = {}) {
  // Defensive: fallback for empty or missing data
  if (!data) return `<div class="card empty">No data available</div>`;
  
  // Render using domain-specific template
  try {
    return templateFunc(data, options);
  } catch (err) {
    console.error("Card rendering failed:", err);
    return `<div class="card error">Error rendering card</div>`;
  }
}
