/* ---------------------------------------------------------
   norm/normalizeSpells.js
   Version V6.3 – Contract-Compliant Canonical Normalizer
   - Full reporter template compliance
   - Structured metadata logging
   - Verbose per-record logging
   - Optional/default field tracking
   - Timing support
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
  if (!ctx || !ctx.reporter) return [];

  const reporter = ctx.reporter;
  const verbose = ctx.verbose ?? false;

  reporter.startTimer();

  const spellsArray = ensureArray(legacySpells, "spells", ctx, true);
  reporter.info(`[${DOMAIN_NAME}] Starting normalization`, { input: spellsArray.length });

  const normalized = [];
  let dropped = 0;

  spellsArray.forEach((spell, index) => {
    if (!spell || typeof spell !== "object") {
      reporter.error(`[${DOMAIN_NAME}] Invalid spell at index ${index}`);
      dropped++;
      return;
    }

    // -----------------------------------------------------
    // REQUIRED METADATA
    // -----------------------------------------------------
    const name = ensureString(spell.name, "name", ctx, true);
    if (!name) reporter.requiredFieldError("name", `<unnamed-${index}>`);

    const level = ensureInteger(spell.level, "level", ctx, true);
    if (level === undefined || level === null) reporter.requiredFieldError("level", name ?? `<unnamed-${index}>`);

    const school = ensureString(spell.school, "school", ctx, true);
    if (!school) reporter.requiredFieldError("school", name ?? `<unnamed-${index}>`);

    // -----------------------------------------------------
    // SOURCES
    // -----------------------------------------------------
    const sourcesRaw = ensureArray(spell.sources, "sources", ctx, true);
    const sources = normalizeSourcesArray(sourcesRaw, `Spell "${name ?? `<unnamed-${index}>`}"`, ctx);
    if (!sources.length) reporter.warn(`[${DOMAIN_NAME}] Spell "${name ?? `<unnamed-${index}>`}" has no valid sources`);

    // -----------------------------------------------------
    // ID
    // -----------------------------------------------------
    const id =
      ensureString(spell.id, "id", ctx) ||
      generateDeterministicId("sp", name ?? `<unnamed-${index}>`, sources);

    // -----------------------------------------------------
    // REQUIRED SPELL FIELDS
    // -----------------------------------------------------
    const casting_time = ensureString(spell.casting_time, "casting_time", ctx, true);
    if (!casting_time) reporter.requiredFieldError("casting_time", name, id);

    const range = ensureString(spell.range, "range", ctx, true);
    if (!range) reporter.requiredFieldError("range", name, id);

    const components = ensureArray(spell.components, "components", ctx);
    if (!components.length) reporter.optionalFieldSkipped("components", name, id);

    const duration = ensureString(spell.duration, "duration", ctx, true);
    if (!duration) reporter.requiredFieldError("duration", name, id);

    const desc = ensureNonEmptyArray(spell.desc, "desc", ctx);
    if (!desc.length) reporter.optionalFieldSkipped("desc", name, id);

    // -----------------------------------------------------
    // OPTIONAL FIELDS
    // -----------------------------------------------------
    const material = ensureString(spell.material, "material", ctx);
    if (!material) reporter.optionalFieldSkipped("material", name, id);

    const concentration = ensureBoolean(spell.concentration, "concentration", ctx, false);
    if (concentration === undefined) reporter.optionalFieldDefault("concentration", name, id, false);

    const ritual = ensureBoolean(spell.ritual, "ritual", ctx, false);
    if (ritual === undefined) reporter.optionalFieldDefault("ritual", name, id, false);

    const higher_level = ensureArray(spell.higher_level, "higher_level", ctx);
    if (!higher_level.length) reporter.optionalFieldSkipped("higher_level", name, id);

    // -----------------------------------------------------
    // CLASS FIELD RECONCILIATION
    // -----------------------------------------------------
    const hasPlural = spell.classes !== undefined;
    const hasSingular = spell.class !== undefined;
    let classes = [];

    if (hasPlural && hasSingular) {
      reporter.warn(DOMAIN_NAME, `Spell "${name}": both "classes" and "class" provided; using "classes"`);
      classes = ensureStringArray(spell.classes, "classes", ctx);
    } else if (hasPlural) {
      classes = ensureStringArray(spell.classes, "classes", ctx);
    } else if (hasSingular) {
      classes = ensureStringArray(spell.class, "class", ctx);
    }

    if (!classes.length) {
      reporter.requiredFieldError("classes", name, id);
    }

    // -----------------------------------------------------
    // DROP INVALID RECORDS
    // -----------------------------------------------------
    if (!name || !level || !school || !classes.length) {
      dropped++;
      return;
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
    if (concentration !== undefined) normalizedSpell.concentration = concentration;
    if (ritual !== undefined) normalizedSpell.ritual = ritual;
    if (higher_level.length) normalizedSpell.higher_level = higher_level;

    normalized.push(normalizedSpell);

    // -----------------------------------------------------
    // VERBOSE PER-RECORD LOG
    // -----------------------------------------------------
    reporter.normalizedItemLog("spell", name, id);
  });

  // -----------------------------------------------------
  // COMPLETION LOG WITH STRUCTURED METADATA
  // -----------------------------------------------------
  reporter.endTimer();
  reporter.info(DOMAIN_NAME, "Completed normalization", {
    input: spellsArray.length,
    output: normalized.length,
    dropped,
  });

  // -----------------------------------------------------
  // VERIFIER HOOK
  // -----------------------------------------------------
  if (reporter.verifyResult) {
    reporter.verifyResult(DOMAIN_NAME, {
      input: spellsArray.length,
      output: normalized.length,
      dropped,
      errors: ctx.errors || 0,
      warnings: ctx.warnings || 0,
    });
  }

  return normalized;
}