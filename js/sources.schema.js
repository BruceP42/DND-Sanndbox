// sources.schema.js 
export const SourcesSchema = {
  id: "string",          // canonical foreign-key ID (lowercase, stable)
  short: "string",       // short display code (e.g., PHB)
  name: "string",        // full title
  publisher: "string",
  year: "number",
  aliases: "string[]",   // optional, for normalization matching
};
