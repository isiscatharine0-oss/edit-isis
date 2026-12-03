// Renderiza quadros de revisão: node scripts/dev/stills.mjs out/stills 2.0 9.2 ...
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';
const [outDir, ...secs] = process.argv.slice(2);
fs.mkdirSync(outDir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browserExecutable = process.env.REMOTION_BROWSER ?? null;
const chromiumOptions = {gl: 'angle'};
const composition = await selectComposition({serveUrl, id: 'DiaDaPropaganda', browserExecutable, chromiumOptions});
console.log('duration', composition.durationInFrames / 30);
for (const s of secs) {
  const frame = Math.round(parseFloat(s) * 30);
  await renderStill({serveUrl, composition, frame, output: path.join(outDir, `f${String(frame).padStart(4, '0')}.jpg`), imageFormat: 'jpeg', jpegQuality: 85, browserExecutable, chromiumOptions, scale: 0.5});
  console.log('ok', s);
}
