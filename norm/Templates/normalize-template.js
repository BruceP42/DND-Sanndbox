/* ---------------------------------------------------------
   norm/normalize-template.js
   Version V1.0

   Wrapper Scaffold (Human Copy Template)
   - Demonstrates standard wrapper structure
   - Shows how to invoke normalizeTemplate.js
   - Must be copied and renamed for real domains

   Not used by the build.
   Not imported by any script.

   Real normalization authority lives in:
   normalize<Domain>.js
--------------------------------------------------------- */
import { normalizeWrapper } from './normalizeTemplate.js';
import { normalizeDomain } from './normalize-domain.js'; // replace with actual logic file

const DOMAIN_NAME = 'template';
const INPUT_FILE = `../data/${DOMAIN_NAME}-raw.json`;
const OUTPUT_FILE = `../data/${DOMAIN_NAME}-normalized.json`;

try {
    normalizeWrapper(DOMAIN_NAME, INPUT_FILE, OUTPUT_FILE, normalizeDomain);
} catch (err) {
    console.error(`[${DOMAIN_NAME}] ERROR:`, err.message);
    process.exit(1); // fail-fast
}