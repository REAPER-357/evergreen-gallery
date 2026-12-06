// Adds permissions, gallery intent filters and the GalleryTools plugin to the Android project. Safe to re-run.
import { existsSync, readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
const android = process.argv[2] || 'android';
const mp = join(android, 'app/src/main/AndroidManifest.xml');
const perms = [
  '<uses-permission android:name="android.permission.READ_MEDIA_IMAGES"/>',
  '<uses-permission android:name="android.permission.READ_MEDIA_VIDEO"/>',
  '<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32"/>',
  '<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="29"/>',
  '<uses-permission android:name="android.permission.MANAGE_EXTERNAL_STORAGE"/>',
];
if (existsSync(mp)) {
  let s = readFileSync(mp, 'utf8'); const orig = s; let add = '';
  for (const p of perms) { const name = p.split('"')[1]; if (!s.includes(name)) add += '    ' + p + '\n'; }
  if (add) s = s.replace('<application', add + '    <application');
  if (!s.includes('requestLegacyExternalStorage')) s = s.replace('<application', '<application android:requestLegacyExternalStorage="true"');
  if (!s.includes('APP_GALLERY') && s.includes('</activity>')) {
    const filt = `            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.APP_GALLERY" />
                <category android:name="android.intent.category.DEFAULT" />
            </intent-filter>
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:mimeType="image/*" />
                <data android:mimeType="video/*" />
            </intent-filter>
`;
    const i = s.indexOf('</activity>'); s = s.slice(0, i) + filt + '        ' + s.slice(i);
  }
  if (s !== orig) writeFileSync(mp, s); console.log('manifest:', s !== orig ? 'updated' : 'already patched');
} else console.log('no AndroidManifest.xml at', mp, '- run npm run android:add first');
function find(d, name) {
  if (!existsSync(d)) return null;
  for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) { const r = find(p, name); if (r) return r; } else if (n === name) return p; }
  return null;
}
const ma = find(join(android, 'app/src/main/java'), 'MainActivity.java');
if (ma) {
  const dir = dirname(ma); const pkg = readFileSync(ma, 'utf8').match(/^package\s+([\w.]+);/m)[1];
  for (const f of ['GalleryToolsPlugin', 'MainActivity']) {
    const src = readFileSync(join('native/android', f + '.java'), 'utf8').replace(/^package\s+[\w.]+;/m, 'package ' + pkg + ';');
    const dst = join(dir, f + '.java');
    if (!existsSync(dst) || readFileSync(dst, 'utf8') !== src) { writeFileSync(dst, src); console.log('wrote', dst); }
  }
} else console.log('no MainActivity.java found');
