/* ---------------------------------------------------------
   norm/normalizeSpells.js
   Version V6.2 – Contract-Compliant & Observability-Aligned
--------------------------------------------------------- */

import { normalizeSourcesArray } from "./helpers/source-normalization.js";
import {
  ensureArray,
  ensureNonEmptyArray,
  ensureString,
  ensureBoolean,
  ensureStringArray,
  ensureInteger,
} from "./helpers/enforcement.js";
import { generateDeterministicId } from "./helpers/id-generation.js";

/* ---------------------------------------------------------
   DOMAIN OWNERSHIP
--------------------------------------------------------- */
const DOMAIN_NAME = "spells";

/* ---------------------------------------------------------
   NORMALIZATION PIPELINE
--------------------------------------------------------- */
export default function normalizeSpells(legacySpells, ctx) {
  // -----------------------------------------------------
  // SAFETY GUARD (No Throw – Wrapper Owns Lifecycle)
  // -----------------------------------------------------
  if (!ctx || !ctx.reporter) {
    return [];
  }

  const { reporter, domain = DOMAIN_NAME, verbose = false } = ctx;

  // -----------------------------------------------------
  // TOP-LEVEL ARRAY ENFORCEMENT
  // -----------------------------------------------------
  const spells = ensureArray(legacySpells, "spells", ctx, true);

  reporter.info(
    `[${domain}] Starting normalization of ${spells.length} spell(s)...`
  );

  const normalized = [];

  for (let index = 0; index < spells.length; index++) {
    const spell = spells[index];

    if (!spell || typeof spell !== "object") {
      reporter.error(`[${domain}] Invalid spell at index ${index}`);
      continue;
    }

    // -----------------------------------------------------
    // REQUIRED METADATA
    // -----------------------------------------------------

    const name = ensureString(spell.name, "name", ctx, true);
    const level = ensureInteger(spell.level, "level", ctx, true);
    const school = ensureString(spell.school, "school", ctx, true);

    const sourcesRaw = ensureArray(spell.sources, "sources", ctx, true);
    const sources = normalizeSourcesArray(
      sourcesRaw,
      `[${domain}] Spell "${name ?? "UNKNOWN"}"`,
      ctx
    );

    if (sources.length === 0) {
      reporter.warn(
        `[${domain}] Spell "${name ?? "UNKNOWN"}": sources empty`
      );
    }

    const id =
      ensureString(spell.id, "id", ctx) ||
      generateDeterministicId("sp", name ?? "unknown", sources);

    // -----------------------------------------------------
    // REQUIRED SPELL FIELDS
    // -----------------------------------------------------

    const casting_time = ensureString(
      spell.casting_time,
      "casting_time",
      ctx,
      true
    );

    const range = ensureString(spell.range, "range", ctx, true);

    const components = ensureArray(
      spell.components,
      "components",
      ctx
    );

    const duration = ensureString(
      spell.duration,
      "duration",
      ctx,
      true
    );

    const desc = ensureNonEmptyArray(spell.desc, "desc", ctx);

    // -----------------------------------------------------
    // OPTIONAL FIELDS
    // -----------------------------------------------------

    const material = ensureString(spell.material, "material", ctx);
    const concentration = ensureBoolean(
      spell.concentration,
      "concentration",
      ctx,
      false
    );
    const ritual = ensureBoolean(spell.ritual, "ritual", ctx, false);
    const higher_level = ensureArray(
      spell.higher_level,
      "higher_level",
      ctx
    );

    // -----------------------------------------------------
    // CLASS FIELD RECONCILIATION
    // -----------------------------------------------------

    const hasPlural = spell.classes !== undefined;
    const hasSingular = spell.class !== undefined;

    let classes = [];

    if (hasPlural && hasSingular) {
      reporter.warn(
        `[${domain}] Spell "${name ?? "UNKNOWN"}": both "classes" and "class" provided; using "classes"`
      );
      classes = ensureStringArray(spell.classes, "classes", ctx);
    } else if (hasPlural) {
      classes = ensureStringArray(spell.classes, "classes", ctx);
    } else if (hasSingular) {
      classes = ensureStringArray(spell.class, "class", ctx);
    }

    if (classes.length === 0) {
      reporter.warn(
        `[${domain}] Spell "${name ?? "UNKNOWN"}": no classes defined`
      );
    }

    // -----------------------------------------------------
    // FINAL OBJECT
    // -----------------------------------------------------

    const normalizedSpell = {
      id,
      name,
      level,
      school,
      casting_time,
      range,
      components,
      duration,
      sources,
      desc,
      classes,
    };

    if (material) normalizedSpell.material = material;
    if (concentration) normalizedSpell.concentration = concentration;
    if (ritual) normalizedSpell.ritual = ritual;
    if (higher_level.length > 0) {
      normalizedSpell.higher_level = higher_level;
    }

    // -----------------------------------------------------
    // VERBOSE LOGGING (PER RECORD)
    // -----------------------------------------------------
    if (verbose) {
      reporter.info(
        `[${domain}] Normalized spell "${name ?? "UNKNOWN"}" (id: ${id})`
      );
    }

    normalized.push(normalizedSpell);
  }

  reporter.info(
    `[${domain}] Completed normalization of ${normalized.length} spell(s).`
  );

  return normalized;
}