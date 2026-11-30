// Uso: node scripts/stills.mjs <pastaSaida> <seg1> <seg2> ...  → PNGs (escala 0.5) para revisão
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const [out, ...times] = process.argv.slice(2);
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id: 'AnnaReels', browserExecutable});
for (const t of times) {
  await renderStill({composition, serveUrl, output: `${out}/s_${t}.png`, frame: Math.round(Number(t) * 30), scale: 0.5, browserExecutable});
  console.log('ok', t);
}
