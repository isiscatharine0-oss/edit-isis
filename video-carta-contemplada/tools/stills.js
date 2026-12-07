// Renderiza quadros de revisão: node tools/stills.js 1.5 3 10 ...  → out/stills/t-<s>.png
const path = require('path');
const { bundle } = require('@remotion/bundler');
const { renderStill, selectComposition } = require('@remotion/renderer');
const BROWSER = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
(async () => {
  const times = process.argv.slice(2).map(Number);
  const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
  const comp = await selectComposition({ serveUrl, id: 'CartaContemplada', browserExecutable: BROWSER });
  for (const s of times) {
    const frame = Math.min(comp.durationInFrames - 1, Math.round(s * 30));
    await renderStill({ composition: comp, serveUrl, frame, output: `out/stills/t-${s}.png`, scale: 0.5, browserExecutable: BROWSER, chromiumOptions: { gl: 'swangle' } });
    console.log('ok', s);
  }
})().catch((e) => { console.error(e); process.exit(1); });
