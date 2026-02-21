// canonicalSourcID.js
// Maps legacy names → canonical IDs during source registry normalization only.
const CANONICAL_SOURCE_MAP = {
  "player’s handbook 2014": "phb14",
  "players handbook 2014": "phb14",
  "player’s handbook 2024": "phb24",
  "players handbook 2024": "phb24",
  "dungeon master’s guide 2014": "dmg14",
  "dungeon master’s guide 2024": "dmg24",
  "monster manual 2014": "mm14",
  "monster manual 2024": "mm24",
  "elemental evil player’s companion": "eepc",
  "lost mine of phandelver": "lmop",
  "system reference document 2014": "srd14",
  "system reference document 2024": "srd24",
  "volo’s guide to monsters": "vgtm",
  "xanathar’s guide to everything": "xgte",
  "mordenkainen’s tome of foes": "mtof",
  "tasha’s cauldron of everything": "tcoe",
  "fizban’s treasury of dragons": "ftod",
  "mordenkainen presents: monsters of the multiverse": "mpmotm",
  "bigby presents: glory of the giants": "bpgotg",
  "the book of many things": "tbomt",
  "sword coast adventurer’s guide": "scag",
  "acquisitions incorporated": "ai",
  "dragon of icespire peak": "doip",
  "icewind dale: rime of the frostmaiden": "idrotf",
  "phandelver and below: the shattered obelisk": "pabtso",
  "the mystery of knacker’s hill": "tmokh",
  "m.t. black’s emporium of wonders": "mtbew",
  "mt black’s emporium of wonders": "mtbew",
  "mt blacks emporium of wonders": "mtbew",
  "mt black emporium of wonders": "mtbew",
  "wanderer's guide to enchanted emporiums": "wgtee"
};

export function canonicalizeSourceId(src) {
  const name = String(src.name ?? "")
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9 ]/g, "")
    .trim();

  if (CANONICAL_SOURCE_MAP[name]) {
    return CANONICAL_SOURCE_MAP[name];
  }

  // Fallback: abbreviation-based
  if (src.abbreviation) {
    return src.abbreviation.toLowerCase();
  }

  throw new Error(`Unrecognized source book: ${src.name}`);
}
