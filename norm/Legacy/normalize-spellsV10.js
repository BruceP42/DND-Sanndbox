// norm/normalize-spells.js
// Normalize raw spell datasets into schema-compliant, read-only artifacts
// BUILD SCRIPT — invokes entry normalizers and writes normalized datasets
// V1.0 working prior to refactoring based on normalize-template.js


import fs from "fs";
import path from "path";

import loadDataset from "../loadDataset.js";                         // default export: dataset loader
import normalizeSpells from "./normalizeSpells.js";                  // default export: normalization function
import normalizationHeader from "./helpers/normalizationHeader.js";  //standard header added to normalized files.

/* ---------------------------------------------------------
   PATHS
--------------------------------------------------------- */
const INPUT_PATH_SRD = path.resolve("./data/spells-SRD.js");
const INPUT_PATH_CUSTOM = path.resolve("./data/spells-custom.js");

const OUTPUT_PATH_SRD = path.resolve("./data/spells-SRD.normalized.js");
const OUTPUT_PATH_CUSTOM = path.resolve("./data/spells-custom.normalized.js");

/* ---------------------------------------------------------
   MAIN
--------------------------------------------------------- */
async function run() {
  let legacySpellsSRD;
  let legacySpellsCustom;

  /* -----------------------------------------------------
     LOAD RAW DATASETS
  ----------------------------------------------------- */
  try {
    legacySpellsSRD = await loadDataset(INPUT_PATH_SRD);
    console.log(`✓ Loaded SRD spells (${legacySpellsSRD.length})`);
  } catch (err) {
    console.error(`✗ Failed to load SRD dataset: ${err.message}`);
    process.exit(1);
  }

  try {
    legacySpellsCustom = await loadDataset(INPUT_PATH_CUSTOM);
    console.log(`✓ Loaded Custom spells (${legacySpellsCustom.length})`);
  } catch (err) {
    console.error(`✗ Failed to load Custom dataset: ${err.message}`);
    process.exit(1);
  }

  /* -----------------------------------------------------
     NORMALIZE
  ----------------------------------------------------- */
  let normalizedSpellsSRD;
  let normalizedSpellsCustom;

  try {
    normalizedSpellsSRD = normalizeSpells(legacySpellsSRD);
  } catch (err) {
    console.error(`✗ Normalization error (SRD): ${err.message}`);
    process.exit(1);
  }

  try {
    normalizedSpellsCustom = normalizeSpells(legacySpellsCustom);
  } catch (err) {
    console.error(`✗ Normalization error (Custom): ${err.message}`);
    process.exit(1);
  }

  /* -----------------------------------------------------
     WRITE OUTPUT FILES (READ-ONLY ARTIFACTS)
  ----------------------------------------------------- */
  try {
    const outputSRD =
      normalizationHeader({
        generator: "norm/normalize-spells.js",
        source: "spells-SRD-with-PHB.js"
      }) +
      `export default ${JSON.stringify(normalizedSpellsSRD, null, 2)};\n`;

    fs.writeFileSync(OUTPUT_PATH_SRD, outputSRD, "utf8");
    console.log(`✓ Wrote normalized SRD spells → ${OUTPUT_PATH_SRD}`);

    const outputCustom =
      normalizationHeader({
        generator: "norm/normalize-spells.js",
        source: "spells-custom.js"
      }) +
      `export default ${JSON.stringify(normalizedSpellsCustom, null, 2)};\n`;

    fs.writeFileSync(OUTPUT_PATH_CUSTOM, outputCustom, "utf8");
    console.log(`✓ Wrote normalized Custom spells → ${OUTPUT_PATH_CUSTOM}`);
  } catch (err) {
    console.error(`✗ Failed to write output files: ${err.message}`);
    process.exit(1);
  }
}

/* ---------------------------------------------------------
   EXECUTE
--------------------------------------------------------- */
run();
