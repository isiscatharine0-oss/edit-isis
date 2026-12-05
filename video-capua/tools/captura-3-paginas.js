const { chromium, devices } = require('playwright');
const fs = require('fs');
const OUT = '/home/user/edit-isis/video-capua/public/site/';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
  const p = await ctx.newPage();
  await p.goto('https://capuaconsorcios.com.br/', { waitUntil: 'networkidle' });
  await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 250) { scrollTo(0, y); await new Promise(r => setTimeout(r, 70)); } scrollTo(0, 0); });
  await p.waitForTimeout(2000);
  await p.addStyleTag({ content: '.top{visibility:hidden!important}.wa-float,.wa-tip{display:none!important}' });
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  const chunks = []; const C = 2500;
  for (let y = 0, i = 0; y < H; y += C, i++) {
    const h = Math.min(C, H - y);
    await p.screenshot({ path: OUT + `home-${i}.jpg`, type: 'jpeg', quality: 90, clip: { x: 0, y, width: 390, height: h }, fullPage: true });
    chunks.push({ src: `site/home-${i}.jpg`, y, h });
  }
  const names = await p.evaluate(() => [...document.querySelectorAll('#depoimentos cite, #depoimentos figcaption b, #depoimentos strong')].map(e => { const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); return { x: b.x, y: b.y + scrollY, w: b.width, h: b.height }; }));
  const sel = ['#entrada', '#cartas', '#motos', '#objetivos', '#depoimentos', '.final', 'footer', '.hero'];
  const secs = await p.evaluate((sel) => Object.fromEntries(sel.map(s => { const r = document.querySelector(s).getBoundingClientRect(); return [s, { y: r.y + scrollY, h: r.height }]; })), sel);
  const extra = await p.evaluate(() => {
    const f = s => [...document.querySelectorAll(s)].map(e => { const r = e.getBoundingClientRect(); return { t: (e.innerText || '').slice(0, 40), x: r.x, y: r.y + scrollY, w: r.width, h: r.height }; });
    return { verTodas: f('#ver-todas'), objCards: f('.obj'), cartaCards: f('#cartas-grid > *'), depCards: f('#depoimentos figure'), finalBtn: f('.final .btn'), footerWa: f('footer a'), heroBtns: f('.hero .ctas .btn') };
  });
  fs.writeFileSync(OUT + 'home.json', JSON.stringify({ H, chunks, names, secs, ...extra }, null, 1));
  await p.goto('https://capuaconsorcios.com.br/contempladas/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(1500);
  const tabs = await p.$$('[role=tab], .tabs button, .tab');
  for (const t of tabs) { if ((await t.innerText()).trim().toUpperCase() === 'CARTAS CONTEMPLADAS') { await t.click(); break; } }
  await p.waitForTimeout(1500);
  await p.screenshot({ path: OUT + 'cont-lista.jpg', type: 'jpeg', quality: 90, clip: { x: 0, y: 0, width: 390, height: 2000 }, fullPage: true });
  fs.writeFileSync(OUT + 'cont.json', JSON.stringify(await p.evaluate(() => document.body.innerText.slice(0, 1500))));
  await b.close();
})();
