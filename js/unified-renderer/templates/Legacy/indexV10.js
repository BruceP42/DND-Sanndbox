// js/undefined-renderer/template/index.js
// Version V1.0
/**
 * Unified Renderer — Template Registry
 * -----------------------------------
 * Internal aggregation module for card templates.
 *
 * Responsibilities:
 * - Re-exports domain-specific card templates
 * - Used by ../index.js only
 *
 * Do NOT import rendering logic here.
 */
export { spellCard } from './spellCard.js';
export { monsterCard } from './monsterCard.js';
export { magicItemCard } from './magicItemCard.js';
