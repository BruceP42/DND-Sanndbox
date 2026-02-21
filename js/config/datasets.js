// js/config/datasets.js 
/**
 * Dataset Configuration (Read-Only)
 * ---------------------------------
 * Canonical registry of all datasets known to the system.
 *
 * Phase 4:
 * - Read-only
 * - No persistence
 * - No UI editing
 */

export const DATASETS = {
  spells: {
    id: 'spells',
    file: '/data/spells.normalized.js',
    cardTemplate: 'spellCard',
    tableColumns: ['name', 'level', 'school', 'class']
  },

  monsters: {
    id: 'monsters',
    file: '/data/monsters.normalized.js',
    cardTemplate: 'monsterCard',
    tableColumns: ['name', 'cr', 'type', 'hp', 'ac']
  },

  magicItems: {
    id: 'magicItems',
    file: '/data/magic-items.normalized.js',
    cardTemplate: 'magicItemCard',
    tableColumns: ['name', 'rarity', 'magic_item_category', 'attunement']
  }
};
