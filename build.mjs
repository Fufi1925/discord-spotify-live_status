/**
 * Build-Skript: ESM → CJS Bundle (esbuild) → eigenstaendige .exe (pkg)
 *
 * Ausgabe: dist/discord-lyrics-status.exe
 * Nutzer muessen nur die .exe doppelklicken — kein Node.js erforderlich.
 */

import { build } from 'esbuild';
import { execSync } from 'child_process';
import { mkdirSync } from 'fs';

mkdirSync('dist', { recursive: true });

console.log('📦 Buelle mit esbuild...');
await build({
  entryPoints: ['src/index.js'],
  bundle: true,
  platform: 'node',
  format: 'cjs',
  outfile: 'dist/bundle.cjs',
  external: [],
});
console.log('   ✓ dist/bundle.cjs');

console.log('📦 Verpacke mit pkg...');
execSync(
  'npx pkg dist/bundle.cjs --targets node18-win-x64 --output dist/discord-lyrics-status.exe',
  { stdio: 'inherit' }
);
console.log('   ✓ dist/discord-lyrics-status.exe');
console.log('\n✅ Build abgeschlossen! Starten: dist\\discord-lyrics-status.exe');
