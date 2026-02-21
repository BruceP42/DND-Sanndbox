import fs from 'fs';
import path from 'path';
import loadDataset from './loadDataset.js';

const dataDir = path.resolve('./data');

fs.readdirSync(dataDir).forEach(file => {
    const fullPath = path.join(dataDir, file);

    // Only check JS files
    if (path.extname(file) === '.js') {
        try {
            // Try to load the dataset
            const dataset = loadDataset(fullPath);
            console.log(`✅ ${file} passed validation.`);
        } catch (err) {
            console.log(`❌ ${file} failed: ${err.message}`);
        }
    }
});
