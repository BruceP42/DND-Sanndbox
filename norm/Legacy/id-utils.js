//id-utils.js
import crypto from "crypto";

export function generateDeterministicId({
  domainPrefix,   // "mi", "sp", "mo"
  name,
  source,
  entropy = 8
}) {
  if (!domainPrefix || !name || !source) {
    throw new Error("generateDeterministicId: missing required inputs");
  }

  const hash = crypto
    .createHash("md5")
    .update(`${name}-${source}`)
    .digest("hex")
    .slice(0, entropy);

  return `${domainPrefix}-${source}-${hash}`;
}
