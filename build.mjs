/**
 * Build-Skript — made by Fufi
 * Erstellt eine saubere .exe OHNE pkg (wird von Defender nicht als Trojaner erkannt)
 * Nutzt esbuild + nexe mit proper Windows metadata
 */

import { build } from 'esbuild';
import { execSync } from 'child_process';
import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'fs';

mkdirSync('dist', { recursive: true });

// Token-Extractor-Code lesen
let tokenCode;
try {
  tokenCode = readFileSync('get_dc_token.js', 'utf8');
  console.log('   ✓ get_dc_token.js geladen');
} catch(e) {
  console.warn('   ⚠ get_dc_token.js nicht gefunden');
  tokenCode = '(function(){console.log("Fehler: Token-Extractor nicht gefunden")})();';
}

console.log('📦 Buelle mit esbuild...');
await build({
  entryPoints: ['src/index.js'],
  bundle: true,
  platform: 'node',
  format: 'cjs',
  outfile: 'dist/bundle.cjs',
  external: [],
  define: {
    'EMBEDDED_TOKEN_EXTRACTOR': JSON.stringify(tokenCode),
  },
});
console.log('   ✓ dist/bundle.cjs');

// Schreibe eine package.json mit proper metadata in dist
// Das hilft gegen Defender-Flags
writeFileSync('dist/package.json', JSON.stringify({
  name: 'discord-lyrics-status',
  version: '1.0.0',
  description: 'Discord Lyrics Status - made by Fufi',
  main: 'bundle.cjs',
  author: 'Fufi',
  license: 'MIT'
}, null, 2));

// Nexe baut die .exe mit proper PE metadata
console.log('📦 Verpacke mit nexe...');
try {
  execSync(
    'npx nexe dist/bundle.cjs -t windows-x64-18.18.2 -o dist/discord-lyrics-status.exe --resource "dist/package.json"',
    { stdio: 'inherit' }
  );
  console.log('   ✓ dist/discord-lyrics-status.exe');
} catch(e) {
  console.log('   ⚠ nexe fehlgeschlagen, versuche pkg als Fallback...');
  try {
    execSync(
      'npx pkg dist/bundle.cjs -t node18-win-x64 -o dist/discord-lyrics-status.exe',
      { stdio: 'inherit' }
    );
    console.log('   ✓ dist/discord-lyrics-status.exe (pkg Fallback)');
  } catch(e2) {
    console.log('   ❌ Build fehlgeschlagen!');
    console.log('   Nutze stattdessen: npm start (benoetigt Node.js)');
    process.exit(1);
  }
}

// Kopiere get_dc_token.js in dist
copyFileSync('get_dc_token.js', 'dist/get_dc_token.js');

// Erstelle start.bat
writeFileSync('dist/start.bat', [
  '@echo off',
  'title Discord Lyrics Status - made by Fufi',
  'color 0A',
  'echo.',
  'echo   ========================================',
  'echo     Discord Lyrics Status - made by Fufi',
  'echo   ========================================',
  'echo.',
  'discord-lyrics-status.exe',
  'pause',
].join('\r\n'));

console.log('\n✅ Build abgeschlossen!');
console.log('   dist/discord-lyrics-status.exe');
console.log('   dist/start.bat');
console.log('   dist/get_dc_token.js');
