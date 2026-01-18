// crxp-helpers.js
// ========================================
// 🧮 CR ↔ XP Conversion Helpers (ES Module)
// ========================================

console.log("crxp-helpers.js loaded ✅");

export function getXPFromCR(cr) {
  const crToXP = {
    "0": 10, "1/8": 25, "1/4": 50, "1/2": 100,
    "1": 200, "2": 450, "3": 700, "4": 1100, "5": 1800,
    "6": 2300, "7": 2900, "8": 3900, "9": 5000, "10": 5900,
    "11": 7200, "12": 8400, "13": 10000, "14": 11500,
    "15": 13000, "16": 15000, "17": 18000, "18": 20000,
    "19": 22000, "20": 25000, "21": 33000, "22": 41000,
    "23": 50000, "24": 62000, "25": 75000, "26": 90000,
    "27": 105000, "28": 120000, "29": 135000, "30": 155000
  };

  let crKey;
  switch (cr) {
    case 0: crKey = "0"; break;
    case 0.125: crKey = "1/8"; break;
    case 0.25: crKey = "1/4"; break;
    case 0.5: crKey = "1/2"; break;
    default: crKey = String(cr);
  }

  return crToXP[crKey] ?? null;
}

export function getCRFromXP(xp) {
  const crToXP = {
    "0": 10, "1/8": 25, "1/4": 50, "1/2": 100,
    "1": 200, "2": 450, "3": 700, "4": 1100, "5": 1800,
    "6": 2300, "7": 2900, "8": 3900, "9": 5000, "10": 5900,
    "11": 7200, "12": 8400, "13": 10000, "14": 11500,
    "15": 13000, "16": 15000, "17": 18000, "18": 20000,
    "19": 22000, "20": 25000, "21": 33000, "22": 41000,
    "23": 50000, "24": 62000, "25": 75000, "26": 90000,
    "27": 105000, "28": 120000, "29": 135000, "30": 155000
  };

  for (const [crKey, value] of Object.entries(crToXP)) {
    if (value === xp) {
      switch (crKey) {
        case "1/8": return 0.125;
        case "1/4": return 0.25;
        case "1/2": return 0.5;
        default: return parseFloat(crKey);
      }
    }
  }

  return null;
}

export function formatCR(cr) {
  switch (cr) {
    case 0.125: return "1/8";
    case 0.25:  return "1/4";
    case 0.5:   return "1/2";
    default:    return String(cr);
  }
}

export function parseCRValue(v) {
  if (v === null || v === undefined || v === "") return null;
  if (typeof v === "number") return v;
  const s = String(v).trim();
  if (s.includes("/")) {
    const [num, den] = s.split("/").map(Number);
    if (!isNaN(num) && !isNaN(den) && den > 0) return num / den;
  }
  const n = Number(s);
  return isNaN(n) ? null : n;
}
