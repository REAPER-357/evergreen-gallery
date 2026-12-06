// Compiles Tailwind to www/css/app.css (no CDN).
import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
mkdirSync('www/css', { recursive: true });
const cli = require.resolve('tailwindcss/lib/cli.js');
const r = spawnSync(process.execPath, [cli, '-c', 'tailwind.config.cjs', '-i', 'src/tailwind.css', '-o', 'www/css/app.css', '--minify'], { stdio: 'inherit' });
if (r.status !== 0) process.exit(r.status || 1);
