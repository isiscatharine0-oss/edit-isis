// Captura real da versão mobile de capuaconsorcios.com.br (Playwright, iPhone 13, 390×844, 3x)
// Uso: node tools/captura-site.js   (rodar na pasta do projeto)
const { chromium, devices } = require('playwright');
const fs = require('fs');
const OUT = 'public/assets/website/';
const BASE = 'https://capuaconsorcios.com.br';
const CARTA = process.env.CARTA || '1243';
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
  const p = await ctx.newPage();
  const meta = { coletado: new Date().toISOString(), urls: [] };
  const go = async (u) => { await p.goto(BASE + u, { waitUntil: 'networkidle' }); meta.urls.push(BASE + u); await p.waitForTimeout(1500); };
  const rect = (sel) => p.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y + scrollY, w: r.width, h: r.height }; }, sel);

  // 1) Home: topo com e sem menu
  await go('/');
  await p.screenshot({ path: OUT + 'home-topo.png' });
  await p.click('#menu-btn'); await p.waitForTimeout(700);
  await p.screenshot({ path: OUT + 'home-menu.png' });
  meta.menuItens = await p.evaluate(() => [...document.querySelectorAll('#nav a')].map(e => { const r = e.getBoundingClientRect(); return { t: e.innerText, x: r.x, y: r.y, w: r.width, h: r.height }; }));
  meta.menuBtn = await rect('#menu-btn');
  await p.click('#menu-btn'); await p.waitForTimeout(400);
  // seção de cartas em destaque da home (para a cena de comparação)
  await p.evaluate(async () => { for (let y = 0; y < 6000; y += 300) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } scrollTo(0, 0); });
  await p.waitForTimeout(1200);
  await p.addStyleTag({ content: '.top{visibility:hidden!important}.wa-float,.wa-tip{display:none!important}' });
  const cards = await p.evaluate(() => [...document.querySelectorAll('#cartas-grid > *')].map(e => { const r = e.getBoundingClientRect(); return { t: e.innerText, x: r.x, y: r.y + scrollY, w: r.width, h: r.height }; }));
  meta.homeCards = cards;
  for (let i = 0; i < cards.length; i++) {
    const c = cards[i];
    await p.screenshot({ path: OUT + `home-carta-${i}.png`, clip: { x: c.x - 2, y: c.y - 2, width: c.w + 4, height: c.h + 4 }, fullPage: true });
  }

  // 2) Página de cartas contempladas
  await go('/contempladas/');
  await p.screenshot({ path: OUT + 'cont-topo.png' });
  meta.abas = await p.evaluate(() => [...document.querySelectorAll('[role=tab], .tabs button, .tab')].map(e => { const r = e.getBoundingClientRect(); return { t: e.innerText.trim(), x: r.x, y: r.y + scrollY, w: r.width, h: r.height }; }));
  for (const t of await p.$$('[role=tab], .tabs button, .tab')) {
    if ((await t.innerText()).trim().toUpperCase() === 'CARTAS CONTEMPLADAS') { await t.click(); break; }
  }
  await p.waitForTimeout(1500);
  await p.screenshot({ path: OUT + 'cont-lista.png', clip: { x: 0, y: 0, width: 390, height: 1700 }, fullPage: true });
  // carta escolhida nos destaques
  meta.carta = await p.evaluate((id) => {
    const out = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      if (n.textContent.includes('cód. ' + id) || n.textContent.includes('cód.' + id)) {
        let card = n.parentElement;
        while (card && card.getBoundingClientRect().height < 70) card = card.parentElement;
        const r = card.getBoundingClientRect();
        const spans = [];
        const w2 = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
        let m;
        while ((m = w2.nextNode())) {
          if (!m.textContent.trim()) continue;
          const rg = document.createRange(); rg.selectNodeContents(m); const b = rg.getBoundingClientRect();
          spans.push({ t: m.textContent.trim(), x: b.x, y: b.y + scrollY, w: b.width, h: b.height });
        }
        out.push({ texto: card.innerText, x: r.x, y: r.y + scrollY, w: r.width, h: r.height, spans });
        break;
      }
    }
    return out[0] || null;
  }, CARTA);
  // linha da tabela da mesma carta
  meta.linhaTabela = await p.evaluate((id) => {
    const tr = [...document.querySelectorAll('tr')].find(r => r.innerText.includes(id));
    if (!tr) return null; const r = tr.getBoundingClientRect();
    return { texto: tr.innerText, x: r.x, y: r.y + scrollY, w: r.width, h: r.height };
  }, CARTA);
  meta.cabecalhoTabela = await p.evaluate(() => { const th = document.querySelector('thead') || document.querySelector('tr'); if (!th) return null; const r = th.getBoundingClientRect(); return { texto: th.innerText, x: r.x, y: r.y + scrollY, w: r.width, h: r.height }; });
  fs.writeFileSync('data/captura-site.json', JSON.stringify(meta, null, 1));
  await b.close();
  console.log('ok', meta.carta && meta.carta.texto);
})();
