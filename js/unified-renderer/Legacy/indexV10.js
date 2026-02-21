// js/unified-renderer/indes.js
// version 1.0
/**
 * Unified Renderer — Public Entry Point
 * ------------------------------------
 * This file defines the public API for the unified rendering system.
 *
 * Responsibilities:
 * - Exposes renderCard() and renderTable()
 * - Dispatches to domain-specific templates
 *
 * Do NOT place template logic here.
 */
import { renderCard } from './cardRenderer.js';
import { renderTable } from './tableRenderer.js';
import * as CardTemplates from './templates/index.js';

export const UnifiedRenderer = {
  renderCard(datasetConfig, data, options = {}) {
    const template = CardTemplates[datasetConfig.cardTemplate];

    if (!template) {
      throw new Error(`No card template registered: ${datasetConfig.cardTemplate}`);
    }

    return renderCard(template, data, options);
  },

  renderTable(datasetConfig, dataset, options = {}) {
    return renderTable(datasetConfig.id, dataset, {
      columns: datasetConfig.tableColumns,
      ...options
    });
  }
};

