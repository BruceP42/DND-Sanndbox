import fs from 'fs';
import path from 'path';
import { PHB_SOURCES } from './norm/source-maps/spell-PHB-pg-map.js';
import rawSpells from './data/spells-SRD.js'; // now works

// Helper to normalize spell IDs from SRD dataset
const normalizeId = (name) =>
  name.toLowerCase().replace(/\s+/g, '_').replace(/'/g, '');

// Iterate through all spells
const updatedSpells = rawSpells.map((spell) => {
  const spellId = normalizeId(spell.index || spell.name);

  // Fix higher_level: ensure it's an array if it's non-empty
  if (typeof spell.higher_level === 'string') {
    spell.higher_level = spell.higher_level
      ? [spell.higher_level]
      : [];
  }

  // Add PHB source if available
  const phbPage = PHB_SOURCES[spellId];
  if (phbPage) {
    spell.sources = spell.sources || [];
    // Avoid duplicates
    if (!spell.sources.some(s => s.source === 'PHB')) {
      spell.sources.push({ source: 'PHB', page: phbPage });
    }
  }

  return spell;
});

// Write the updated dataset
const outputPath = path.resolve('./data/spells-SRD-with-PHB.js');
const fileContent =
  '// AUTO-GENERATED FILE — DO NOT EDIT BY HAND\n' +
  'export default ' +
  JSON.stringify(updatedSpells, null, 2) +
  ';\n';

fs.writeFileSync(outputPath, fileContent, 'utf-8');

console.log(`Updated SRD spell dataset saved to ${outputPath}`);
