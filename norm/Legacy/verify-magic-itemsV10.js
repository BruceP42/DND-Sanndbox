// norm/verify-magic-items.js
// V1.0
// Working version prior to creating external helpers.
import magicItems from "../data/magic-items.normalized.js";

function fail(message, itemName = "") {
  if (itemName) throw new Error(`Magic Item "${itemName}": ${message}`);
  else throw new Error(message);
}

function verifyItem(item) {
  if (typeof item !== "object" || item === null) fail("Not an object");
  if (typeof item.id !== "string") fail("Missing or invalid 'id'", item.name);
  if (typeof item.name !== "string") fail("Missing or invalid 'name'", item.name);
  if (typeof item.magic_item_category !== "string") fail("Missing or invalid 'magic_item_category'", item.name);
  if (!Array.isArray(item.sources)) fail("Missing or invalid 'sources' array", item.name);
  if (!Array.isArray(item.item_desc) || item.item_desc.length === 0) fail("'item_desc' must be a non-empty array", item.name);
  if (item.attunement && typeof item.attunement !== "boolean") fail("'attunement' must be boolean", item.name);
}

export async function runVerifier(ctx) {
  console.log("Running Level 1 magic-item verifications...");
  let errors = 0;

  for (const item of magicItems) {
    try { verifyItem(item); }
    catch (err) { console.error(err.message); errors++; }
  }

  if (errors) throw new Error(`Magic items verification failed: ${errors} item(s) had errors`);
  else console.log(`All ${magicItems.length} magic items passed verification.`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await runVerifier();
}