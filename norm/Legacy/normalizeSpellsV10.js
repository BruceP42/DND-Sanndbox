// normalizeSpells Version 1.0
/**
 * Normalize a legacy spell dataset to schema v1.0
 * @param {Array} legacySpells
 * @param {Object} options
 * @param {boolean} options.fromSRD - true if the dataset is from SRD
 * @returns {Array} normalizedSpells
 */
export default function normalizeSpells(legacySpells, { fromSRD = false } = {}) {
  if (!Array.isArray(legacySpells)) {
    throw new Error("Expected an array of spells.");
  }

  return legacySpells.map(spell => {
    // Deep copy to avoid mutating original
    const s = { ...spell };

    // Add required type if missing
    if (!s.type) s.type = "spell";

    // Rename desc → spell_desc
    if (s.desc) {
      s.spell_desc = s.desc;
      delete s.desc;
    }

    // Ensure higher_level is always an array of strings
    if (Array.isArray(s.higher_level)) {
      s.higher_level = s.higher_level.map(String);
    } else if (typeof s.higher_level === "string" && s.higher_level.trim()) {
      s.higher_level = [s.higher_level];
    } else {
      s.higher_level = [];
    }

    // Ensure sources array exists and normalize its contents
    if (!Array.isArray(s.sources)) {
      // Use "SRD" if from SRD dataset, "Custom" otherwise
      s.sources = [{ source: fromSRD ? "SRD" : "Custom", page: "" }];
    }
    s.sources = s.sources.map(src => ({
      source: src.source || (fromSRD ? "SRD" : "Custom"),
      page: typeof src.page === "string" ? src.page : ""
    }));

    // Ensure classes is an array
    if (!Array.isArray(s.classes)) s.classes = [];

    // Ensure components array exists
    if (!Array.isArray(s.components)) s.components = [];

    // Ensure material field exists
    if (!s.material) s.material = "";

    // Ensure ritual and concentration are booleans
    s.ritual = !!s.ritual;
    s.concentration = !!s.concentration;

    return s;
  });
}
