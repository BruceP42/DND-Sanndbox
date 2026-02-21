// data/monsters.normalized.js
// DOMAIN AGGREGATION FILE
// Aggregates all normalized monster datasets for the "monsters" domain.
// Exports a flat array ready for verifiers and build scripts.

import srdMonsters from "./monsters-srd.normalized.js";
import customMonsters from "./monsters-custom.normalized.js";
import { aggregateDomain } from "../norm/aggregate-domain.js";

export const __normalized = true;
export const __domain = "monsters";

// Synchronous aggregation
export const aggregated = aggregateDomain({
  domain: "monsters",
  srd: srdMonsters,
  custom: customMonsters,
});

export default aggregated;

// Direct-run logging
import { pathToFileURL } from "url";

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log("__domain:", __domain);
  console.log("SRD length:", srdMonsters.length);
  console.log("Custom length:", customMonsters.length);
  console.log("Aggregated length:", aggregated.length);
}