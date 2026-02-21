// data/magic-items.normalized.js
// DOMAIN AGGREGATION FILE
// Aggregates all normalized magic item datasets for the "magic-items" domain.
// Exports a flat array ready for verifiers and build scripts.

import srdItems from "./magic-items-srd.normalized.js";
import customItems from "./magic-items-custom.normalized.js";
import { aggregateDomain } from "../norm/aggregate-domain.js";

export const __normalized = true;
export const __domain = "magic-items";

// Synchronous aggregation
export const aggregated = aggregateDomain({
  domain: "magic-items",
  srd: srdItems,
  custom: customItems,
});

export default aggregated;

// Direct-run logging
import { pathToFileURL } from "url";

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log("__domain:", __domain);
  console.log("SRD length:", srdItems.length);
  console.log("Custom length:", customItems.length);
  console.log("Aggregated length:", aggregated.length);
}