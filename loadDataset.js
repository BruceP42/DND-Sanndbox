// loadDataset.js
import path from "path";
import { pathToFileURL } from "url";

/**
 * Dynamically load an ES module dataset and return its default export.
 *
 * @param {string} filePath - Absolute or relative path to dataset file
 * @returns {Promise<Array>} dataset
 */
export default async function loadDataset(filePath) {
  const resolvedPath = path.resolve(filePath);
  const fileUrl = pathToFileURL(resolvedPath).href;

  let module;
  try {
    module = await import(fileUrl);
  } catch (err) {
    throw new Error(`Failed to import dataset at ${resolvedPath}: ${err.message}`);
  }

  if (!module.default) {
    throw new Error(`Dataset at ${resolvedPath} has no default export.`);
  }

  if (!Array.isArray(module.default)) {
    throw new Error(`Default export in ${resolvedPath} is not an array.`);
  }

  return module.default;
}
