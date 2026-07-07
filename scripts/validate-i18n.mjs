import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const enPath = resolve(__dirname, '../frontend/src/i18n/locales/en/translation.json');
const arPath = resolve(__dirname, '../frontend/src/i18n/locales/ar/translation.json');

function flatten(obj, prefix = '') {
  const keys = [];
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      keys.push(...flatten(value, fullKey));
    } else {
      keys.push(fullKey);
    }
  }
  return keys;
}

let enKeys, arKeys, enData, arData;
try {
  enData = JSON.parse(readFileSync(enPath, 'utf-8'));
  arData = JSON.parse(readFileSync(arPath, 'utf-8'));
} catch (err) {
  console.error('Failed to read locale files:', err.message);
  process.exit(1);
}

enKeys = new Set(flatten(enData));
arKeys = new Set(flatten(arData));

let exitCode = 0;

const missingInAr = [...enKeys].filter(k => !arKeys.has(k));
if (missingInAr.length > 0) {
  console.error(`MISSING in ar/translation.json (${missingInAr.length}):`);
  missingInAr.forEach(k => console.error(`  - ${k}`));
  exitCode = 1;
}

const missingInEn = [...arKeys].filter(k => !enKeys.has(k));
if (missingInEn.length > 0) {
  console.error(`MISSING in en/translation.json (${missingInEn.length}):`);
  missingInEn.forEach(k => console.error(`  - ${k}`));
  exitCode = 1;
}

if (exitCode === 0) {
  console.log(`✓ i18n keys match: ${enKeys.size} en = ${arKeys.size} ar`);
} else {
  console.error(`\ni18n: ${enKeys.size} en keys, ${arKeys.size} ar keys`);
}

process.exit(exitCode);
