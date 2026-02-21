// js/unified-renderer/index.js
// version 2.0

/**
 * Unified Renderer — Public Entry Point
 * ------------------------------------
 * Public API boundary for all rendering operations.
 *
 * Responsibilities:
 * - Validate dataset configuration
 * - Dispatch to domain-specific templates
 * - Delegate rendering to lower-level renderers
 *
 * This layer does NOT:
 * - Normalize data
 * - Apply schema rules
 * - Perform defensive rendering
 */
import { renderCard } from './cardRenderer.js';
import { renderTable } from './tableRenderer.js';
import * as CardTemplates from './templates/index.js';

function assertDatasetConfig(config) {
  if (!config || typeof config !== "object") {
    throw new Error("[UnifiedRenderer] datasetConfig must be an object");
  }
}

export const UnifiedRenderer = {
  renderCard(datasetConfig, data, options = {}) {
    assertDatasetConfig(datasetConfig);

    const { cardTemplate } = datasetConfig;

    if (!cardTemplate || typeof cardTemplate !== "string") {
      throw new Error("[UnifiedRenderer] datasetConfig.cardTemplate is required");
    }

    const template = CardTemplates[cardTemplate];

    if (!template) {
      throw new Error(
        `[UnifiedRenderer] No card template registered for key: ${cardTemplate}`
      );
    }

    return renderCard(template, data, options);
  },

  renderTable(datasetConfig, dataset, options = {}) {
    assertDatasetConfig(datasetConfig);

    const { id, tableColumns } = datasetConfig;

    if (!id) {
      throw new Error("[UnifiedRenderer] datasetConfig.id is required for tables");
    }

    if (!Array.isArray(tableColumns) || tableColumns.length === 0) {
      throw new Error(
        `[UnifiedRenderer] datasetConfig.tableColumns must be a non-empty array (${id})`
      );
    }

    return renderTable(id, dataset, {
      columns: tableColumns,
      ...options
    });
  }
};
