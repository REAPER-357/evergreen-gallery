// Fails the build if anything in www/ loads from the internet.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
const bad = [];
(function walk(d) {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!['.html', '.css', '.js'].includes(extname(p))) continue;
    const s = readFileSync(p, 'utf8');
    const re = /(src|href)\s*=\s*["']https?:\/\/[^"']+|@import\s+url\(\s*["']?https?:|fetch\(\s*["']https?:|from\s+["']https?:/g;
    for (const m of s.matchAll(re)) bad.push(p + ': ' + m[0]);
  }
})('www');
if (bad.length) { console.error('Online loads found:\n' + bad.join('\n')); process.exit(1); }
console.log('check-offline: ok, nothing loads from the internet');
