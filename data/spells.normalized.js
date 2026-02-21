// data/spells.normalized.js
// DOMAIN AGGREGATION FILE
// Aggregates all normalized spell datasets for the "spells" domain.
// Exports a flat array ready for verifiers and build scripts.

import srdSpells from "./spells-srd.normalized.js";
import customSpells from "./spells-custom.normalized.js";
import { aggregateDomain } from "../norm/aggregate-domain.js";
import { pathToFileURL } from "url";

export const __normalized = true;
export const __domain = "spells";

// Synchronous aggregation
export const aggregated = aggregateDomain({
  domain: "spells",
  srd: srdSpells,
  custom: customSpells,
});

export default aggregated;

// Direct-run logging (Windows-safe)
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log("__domain:", __domain);
  console.log("SRD length:", srdSpells.length);
  console.log("Custom length:", customSpells.length);
  console.log("Aggregated length:", aggregated.length);
}