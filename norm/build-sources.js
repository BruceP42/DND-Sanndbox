// build-sources.js
import fs from "fs";
import normalizationHeader from "./helpers/normalizationHeader.js";
import normalizeSources from "./normalizeSources.js";

const normalized = normalizeSources();

const output =
  normalizationHeader({
    generator: "norm/build-sources.js",
    source: "source-books.js"
  }) +
  `export default ${JSON.stringify(normalized, null, 2)};\n`;

fs.writeFileSync("./data/sources.normalized.js", output, "utf8");

console.log("✓ sources.normalized.js generated");
