// norm/verify-spells.js
// V1.0
// Working version prior to creating external helpers.
// Level 1 artifact verification for spells

import path from "path";
import url from "url";

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
const SPELLS_FILE = path.resolve(__dirname, "../data/spells.normalized.js");

/* ---------------------------------------------------------
   Load artifact (crashes here are real system failures,
   not validation errors)
--------------------------------------------------------- */
const spells = (await import(url.pathToFileURL(SPELLS_FILE))).default;


/* ---------------------------------------------------------
   Logging helpers
--------------------------------------------------------- */
function error(ctx, state, msg, spellName = "") {
  state.errors++;
  const prefix = `[${ctx.domain}]`;

  if (spellName) console.error(`${prefix} Spell "${spellName}": ${msg}`);
  else console.error(`${prefix} ${msg}`);
}

function warn(ctx, state, msg, spellName = "") {
  state.warnings++;
  const prefix = `[${ctx.domain}]`;

  if (spellName) console.warn(`${prefix} Spell "${spellName}": ${msg}`);
  else console.warn(`${prefix} ${msg}`);
}


/* ---------------------------------------------------------
   Verify a single spell
--------------------------------------------------------- */
function verifySpell(spell, ctx, state) {
  // catastrophic structural failure
  if (typeof spell !== "object" || spell === null) {
    error(ctx, state, "Spell is not an object", spell?.name);
    return;
  }

  if (!spell.id) error(ctx, state, "Missing 'id'", spell.name);
  if (!spell.name) error(ctx, state, "Missing 'name'", spell.name);

  if (spell.level === undefined || spell.level === null)
    error(ctx, state, "Missing 'level'", spell.name);

  if (!spell.school)
    error(ctx, state, "Missing 'school'", spell.name);

  if (!Array.isArray(spell.classes))
    error(ctx, state, "Missing 'classes' array", spell.name);

  if (!Array.isArray(spell.sources))
    error(ctx, state, "Missing 'sources' array", spell.name);

  if (!Array.isArray(spell.desc) || spell.desc.length === 0)
    error(ctx, state, "'desc' must be a non-empty array", spell.name);

  /* -----------------------------------------------------
     Example of a WARNING instead of ERROR
     (does not stop build)
  ----------------------------------------------------- */
  if (!spell.range)
    warn(ctx, state, "Missing 'range'", spell.name);
}


/* ---------------------------------------------------------
   Entry point for runner
--------------------------------------------------------- */
export async function runVerifier(ctx) {
  console.log(`[${ctx.domain}] Running Level 1 spell verifications...`);

  const state = {
    errors: 0,
    warnings: 0
  };

  for (const spell of spells) {
    verifySpell(spell, ctx, state);
  }

  /* -----------------------------------------------------
     Summary
  ----------------------------------------------------- */
  if (state.warnings) {
    console.log(
      `[${ctx.domain}] ${state.warnings} warning(s) detected.`
    );
  }

  if (state.errors) {
    throw new Error(
      `Spells verification failed: ${state.errors} error(s) detected`
    );
  }

  console.log(
    `[${ctx.domain}] All ${spells.length} spells passed verification.`
  );
}