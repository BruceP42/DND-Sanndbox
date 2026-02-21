// norm/normalize-monsters.js
// Normalize raw magic-item datasets into schema-compliant, read-only artifacts
// BUILD SCRIPT — invokes pure normalizers and writes frozen normalized datasets
// V1.0 working prior to refactoring based on normalize.template.js

import fs from "fs";
import path from "path";
import normalizeMonsters from "./normalizeMonsters.js";              // pure normalization function
import loadDataset from "../loadDataset.js";                         // dataset loader (ESM)
import normalizationHeader from "./helpers/normalizationHeader.js";  // standardized header writer

(async () => {
  /* ---------------------------------------------------------
     PATHS
  --------------------------------------------------------- */
  const INPUT_PATH_SRD = path.resolve("./data/monsters-SRD.js");
  const INPUT_PATH_CUSTOM = path.resolve("./data/monsters-custom.js");

  const OUTPUT_PATH_SRD = path.resolve("./data/monsters-SRD.normalized.js");
  const OUTPUT_PATH_CUSTOM = path.resolve("./data/monsters-custom.normalized.js");

  /* ---------------------------------------------------------
     LOAD LEGACY DATA
  --------------------------------------------------------- */
  let legacyMonstersSRD, legacyMonstersCustom;

  try {
    legacyMonstersSRD = await loadDataset(INPUT_PATH_SRD);

    if (!Array.isArray(legacyMonstersSRD)) {
      throw new Error("SRD dataset must be an array");
    }
  } catch (err) {
    console.error(`Failed to load SRD dataset: ${err.message}`);
    process.exit(1);
  }

  try {
    legacyMonstersCustom = await loadDataset(INPUT_PATH_CUSTOM);

    if (!Array.isArray(legacyMonstersCustom)) {
      throw new Error("Custom dataset must be an array");
    }
  } catch (err) {
    console.error(`Failed to load Custom dataset: ${err.message}`);
    process.exit(1);
  }

  // debug logs
  console.log("SRD path:", INPUT_PATH_SRD);
  console.log("SRD loaded type:", typeof legacyMonstersSRD);
  console.log("SRD isArray:", Array.isArray(legacyMonstersSRD));
  console.log("SRD value:", legacyMonstersSRD);

  /* ---------------------------------------------------------
     NORMALIZE
  --------------------------------------------------------- */
  let normalizedMonstersSRD, normalizedMonstersCustom;

  try {
    normalizedMonstersSRD = normalizeMonsters(legacyMonstersSRD);
  } catch (err) {
    console.error(`Normalization error (SRD): ${err.message}`);
    process.exit(1);
  }

  try {
    normalizedMonstersCustom = normalizeMonsters(legacyMonstersCustom);
  } catch (err) {
    console.error(`Normalization error (Custom): ${err.message}`);
    process.exit(1);
  }

  /* ---------------------------------------------------------
     WRITE OUTPUT (NON-DESTRUCTIVE)
  --------------------------------------------------------- */
  try {
    const outputSRD =
      normalizationHeader({
        generator: "norm/normalize-monsters.js",
        source: "monsters-SRD.js"
      }) +
      `export default ${JSON.stringify(normalizedMonstersSRD, null, 2)};\n`;

    fs.writeFileSync(OUTPUT_PATH_SRD, outputSRD, "utf8");
    console.log(`✓ Monsters SRD normalized → ${OUTPUT_PATH_SRD}`);

    const outputCustom =
      normalizationHeader({
        generator: "norm/normalize-monsters.js",
        source: "monsters-custom.js"
      }) +
      `export default ${JSON.stringify(normalizedMonstersCustom, null, 2)};\n`;

    fs.writeFileSync(OUTPUT_PATH_CUSTOM, outputCustom, "utf8");
    console.log(`✓ Monsters Custom normalized → ${OUTPUT_PATH_CUSTOM}`);
  } catch (err) {
    console.error(`Failed to write output files: ${err.message}`);
    process.exit(1);
  }
})();