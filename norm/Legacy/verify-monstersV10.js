// norm/verify-monsters.js
// V1.0
// Working version prior to creating external helpers.
// Level 1 verifier for the "monsters" domain

import path from "path";
import url from "url";

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
const monstersFile = path.resolve(__dirname, "../data/monsters.normalized.js");
const monsters = (await import(url.pathToFileURL(monstersFile))).default;

function checkType(value, type) {
  if (type === "array") return Array.isArray(value);
  if (type === "object") return typeof value === "object" && value !== null && !Array.isArray(value);
  return typeof value === type;
}

function verifyMonster(monster) {
  const errors = [];

  const requiredFields = [
    ["id","string"], ["name","string"], ["creature_type","string"], ["size","string"],
    ["alignment","string"], ["ac","number"], ["hp","number"], ["hit_dice","string"],
    ["speed","object"], ["stats","object"], ["cr","number"]
  ];

  for (const [field, type] of requiredFields) {
    if (!(field in monster)) {
      errors.push(`Missing required field: ${field}`);
    } else if (!checkType(monster[field], type)) {
      errors.push(`Field "${field}" has wrong type: expected ${type}, got ${typeof monster[field]}`);
    }
  }

  if (monster.stats) {
    ["str","dex","con","int","wis","cha"].forEach(k => {
      if (!(k in monster.stats)) errors.push(`Missing stat: ${k}`);
    });
  }

  if (monster.speed && !("walk" in monster.speed)) errors.push(`Missing "walk" in speed`);

  if (monster.traits) {
    monster.traits.forEach((t,i) => {
      if (!t.name) errors.push(`Trait ${i} missing name`);
      if (!t.desc) errors.push(`Trait ${i} missing desc`);
    });
  }

  if (monster.actions) {
    monster.actions.forEach((a,i) => {
      if (!a.name) errors.push(`Action ${i} missing name`);
      if (!a.desc) errors.push(`Action ${i} missing desc`);
      if (a.damage) {
        a.damage.forEach((d,j) => {
          if (!d.damage_type?.name) errors.push(`Action ${i} damage ${j} missing damage_type.name`);
          if (!d.damage_dice) errors.push(`Action ${i} damage ${j} missing damage_dice`);
        });
      }
    });
  }

  return errors;
}

export async function runVerifier(ctx) {
  console.log("Running Level 1 monster verifications...");
  const allErrors = [];

  monsters.forEach((m, idx) => {
    const errs = verifyMonster(m);
    if (errs.length) allErrors.push({ monster: m.name || `#${idx}`, errors: errs });
  });

  if (allErrors.length) {
    console.warn("Monsters verification completed with errors:");
    allErrors.forEach(m => {
      console.group(`Monster: ${m.monster}`);
      m.errors.forEach(e => console.warn("  - " + e));
      console.groupEnd();
    });
    throw new Error(`Monsters verification failed: ${allErrors.length} monster(s) had errors`);
  } else {
    console.log(`All ${monsters.length} monsters passed verification.`);
  }
}