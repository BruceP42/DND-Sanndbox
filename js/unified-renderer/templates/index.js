// js/unified-renderer/templates/index.js
// Version 2.0

/**
 * Unified Renderer — Template Registry
 * -----------------------------------
 * Authoritative registry for domain-specific card templates.
 *
 * Responsibilities:
 * - Explicitly register each supported domain
 * - Provide stable exports for renderer dispatch
 *
 * Constraints:
 * - No rendering logic
 * - No helper logic
 * - No side effects
 *
 * This file is the ONLY place that defines:
 *   domain → card renderer mapping
 */

import { spellCard } from './spellCard.js';
import { monsterCard } from './monsterCard.js';
import { magicItemCard } from './magicItemCard.js';

/**
 * Individual exports (explicit, stable)
 */
export {
  spellCard,
  monsterCard,
  magicItemCard
};

/**
 * Canonical domain → card renderer map
 * Used by unified renderer dispatcher only
 */
export const CARD_RENDERERS = Object.freeze({
  spells: spellCard,
  monsters: monsterCard,
  'magic-items': magicItemCard
});

/**
 * Guardrail utility (optional, dev-facing)
 * Ensures requested domain is registered
 */
export function getCardRenderer(domain) {
  const renderer = CARD_RENDERERS[domain];
  if (!renderer) {
    console.warn(`No card renderer registered for domain "${domain}"`);
    return null;
  }
  return renderer;
}
