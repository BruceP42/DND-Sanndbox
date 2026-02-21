// js\shared\formatters.js
// Version V1.0 
export function safe(text) {
  return text == null ? "" : text.toString().trim();
}

export function formatCRValue(cr) {
  if (cr == null) return "—";
  return cr === 0.125 ? "1/8"
       : cr === 0.25  ? "1/4"
       : cr === 0.5   ? "1/2"
       : String(cr);
}

export function numericOrString(a, b) {
  const na = parseFloat(a);
  const nb = parseFloat(b);
  if (!isNaN(na) && !isNaN(nb)) return na - nb;
  return String(a).localeCompare(String(b));
}
