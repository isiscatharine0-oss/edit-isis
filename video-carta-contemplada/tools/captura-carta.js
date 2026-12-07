// Captura a seleção real de uma carta na tabela de /contempladas/ (aba "Cartas contempladas").
// Uso: CARTA=1211 node tools/captura-carta.js
const { chromium, devices } = require('playwright');
const fs = require('fs');
const OUT = 'public/assets/website/';
const CARTA = process.env.CARTA || '1211';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
  const p = await ctx.newPage();
  await p.goto('https://capuaconsorcios.com.br/contempladas/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(1500);
  for (const t of await p.$$('[role=tab], .tabs button, .tab')) {
    if ((await t.innerText()).trim().toUpperCase() === 'CARTAS CONTEMPLADAS') { await t.click(); break; }
  }
  await p.waitForTimeout(1200);
  const row = await p.evaluateHandle((id) => [...document.querySelectorAll('tbody tr')].find(r => r.cells[1] && r.cells[1].innerText.trim().startsWith(id)), CARTA);
  const info = await p.evaluate((r) => {
    const rr = r.getBoundingClientRect();
    const head = [...r.closest('table').querySelectorAll('thead th')].map(th => th.innerText.trim());
    const cells = [...r.cells].map(c => { const b = c.getBoundingClientRect(); return { t: c.innerText.trim(), x: b.x, w: b.width }; });
    let sc = r.closest('table').parentElement; while (sc && getComputedStyle(sc).overflowX === 'visible') sc = sc.parentElement;
    return { y: rr.y + scrollY, h: rr.height, head, cells, scroller: !!sc };
  }, row);
  // rola até a linha ficar no meio da tela
  const scrollY = Math.round(info.y - 420);
  await p.evaluate((y) => scrollTo(0, y), scrollY);
  await p.waitForTimeout(500);
  await p.screenshot({ path: OUT + 'cont-linha.png' });
  // rolagem horizontal da tabela para mostrar PRAZO e PARCELA
  const dx = await p.evaluate((r) => { let sc = r.closest('table').parentElement; while (sc && getComputedStyle(sc).overflowX === 'visible') sc = sc.parentElement; const before = sc.scrollLeft; sc.scrollLeft = 330; return sc.scrollLeft - before; }, row);
  await p.waitForTimeout(400);
  await p.screenshot({ path: OUT + 'cont-linha-direita.png' });
  await p.evaluate((r) => { let sc = r.closest('table').parentElement; while (sc && getComputedStyle(sc).overflowX === 'visible') sc = sc.parentElement; sc.scrollLeft = 0; }, row);
  await p.waitForTimeout(300);
  // seleciona a carta (checkbox real) e captura o resumo no rodapé
  const chk = await p.evaluate((r) => { const c = r.querySelector('input[type=checkbox]'); const b = c.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; }, row);
  await p.mouse.click(chk.x, chk.y);
  await p.waitForTimeout(800);
  await p.screenshot({ path: OUT + 'cont-linha-selecionada.png' });
  const rodape = await p.evaluate(() => { const els = [...document.querySelectorAll('body *')].filter(e => getComputedStyle(e).position === 'fixed' && e.getBoundingClientRect().height > 30 && e.getBoundingClientRect().y > 400); return els.map(e => { const r = e.getBoundingClientRect(); return { t: e.innerText.slice(0, 300), x: r.x, y: r.y, w: r.width, h: r.height }; }); });
  const meta = { carta: CARTA, coletado: new Date().toISOString(), url: 'https://capuaconsorcios.com.br/contempladas/', scrollY, scrollX: dx, linha: info, checkbox: chk, rodape };
  fs.writeFileSync('data/captura-carta.json', JSON.stringify(meta, null, 1));
  console.log(JSON.stringify({ head: info.head, cells: info.cells.map(c => c.t), dx, rodape }, null, 1));
  await b.close();
})();
