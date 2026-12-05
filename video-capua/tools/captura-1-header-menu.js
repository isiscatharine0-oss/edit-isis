const { chromium, devices } = require('playwright');
const fs = require('fs');
const OUT = '/home/user/edit-isis/video-capua/public/site/';
const BASE = 'https://capuaconsorcios.com.br';
const meta = {};
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'], viewport:{width:390,height:844}, deviceScaleFactor: 3 });
  const p = await ctx.newPage();
  const settle = async () => {
    await p.evaluate(async () => { for (let y=0;y<document.documentElement.scrollHeight;y+=300){ scrollTo(0,y); await new Promise(r=>setTimeout(r,60)); } scrollTo(0,0); });
    await p.waitForTimeout(1200);
  };
  const box = async (sel) => p.evaluate((s) => { const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x,y:r.y+scrollY,w:r.width,h:r.height}; }, sel);
  const boxes = async (sel) => p.evaluate((s) => [...document.querySelectorAll(s)].map(e=>{const r=e.getBoundingClientRect(); return {x:r.x,y:r.y+scrollY,w:r.width,h:r.height,t:e.innerText.slice(0,40)};}), sel);
  const strip = async (name, y, h) => { await p.screenshot({ path: OUT+name+'.png', clip:{x:0,y,width:390,height:h}, fullPage:true }); meta[name]={y,h}; };
  const hideFixed = () => p.addStyleTag({content:'.top{visibility:hidden!important}.wa-float,.wa-tip,[class*=wa-bal]{display:none!important}'});

  await p.goto(BASE+'/', { waitUntil: 'networkidle' });
  await settle();
  // header + menu + wa button
  await p.screenshot({ path: OUT+'header.png', clip:{x:0,y:0,width:390,height:69} });
  const wa = await box('.wa-float'); meta.waFloat = {x:wa.x, y:wa.y-0, w:wa.w, h:wa.h, vy: await p.evaluate(()=>document.querySelector('.wa-float').getBoundingClientRect().y)};
  await p.locator('.wa-float').screenshot({ path: OUT+'wa-float.png', omitBackground:true });
  await p.click('#menu-btn'); await p.waitForTimeout(700);
  await p.screenshot({ path: OUT+'menu-open.png' });
  meta.menuItems = await p.evaluate(()=>[...document.querySelectorAll('#nav a')].map(e=>{const r=e.getBoundingClientRect();return {t:e.innerText,x:r.x,y:r.y,w:r.width,h:r.height};}));
  meta.menuBtn = await p.evaluate(()=>{const r=document.querySelector('#menu-btn').getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};});
  await p.click('#menu-btn'); await p.waitForTimeout(500);

  await hideFixed();
  const secs = {};
  for (const id of ['entrada','cartas','motos','objetivos','depoimentos',]) secs[id] = await box('#'+id);
  secs.hero = await box('.hero'); secs.final = await box('section.final, .final'); secs.footer = await box('footer');
  meta.secs = secs;
  console.log(secs);
  await strip('home-a', 0, Math.round(secs.cartas.y));
  await strip('home-cartas', Math.round(secs.cartas.y), Math.round(secs.cartas.h));
  await strip('home-obj', Math.round(secs.objetivos.y), Math.round(secs.objetivos.h));
  await strip('home-dep', Math.round(secs.depoimentos.y), Math.round(secs.depoimentos.h));
  await strip('home-end', Math.round(secs.final.y), Math.round(secs.final.h + secs.footer.h));
  meta.heroBtns = await boxes('.hero .ctas .btn');
  meta.cartaCards = await boxes('#cartas-grid > *');
  meta.objCards = await boxes('.obj');
  meta.depCards = await boxes('#depoimentos blockquote, #depoimentos figure, #depoimentos .dep, #depoimentos article');
  meta.depNames = await boxes('#depoimentos cite, #depoimentos figcaption b, #depoimentos .nome, #depoimentos strong');
  meta.calcInput = await box('#ent'); meta.calcBox = await box('.calc-box');
  meta.footerWa = await boxes('footer a[href*="wa"], footer a[data-wa]');
  meta.finalBtn = await boxes('#final .btn');
  // calculator filled with fictitious value
  await p.fill('#ent', '');
  await p.type('#ent', '25000', {delay:60});
  await p.waitForTimeout(1500);
  const ent = await box('#entrada');
  meta.secsFilled = ent;
  await strip('home-calc-filled', Math.round(ent.y), Math.round(ent.h));
  meta.calcRes = await box('#calc-res');
  meta.calcText = await p.evaluate(()=>document.querySelector('#calc-res').innerText);
  meta.calcInputValue = await p.evaluate(()=>document.querySelector('#ent').value);

  // consorcio de carro page
  await p.goto(BASE+'/consorcio-de-carro/', { waitUntil: 'networkidle' }); await settle(); await hideFixed();
  await strip('carro-top', 0, 1400);
  // contempladas page, cards tab
  await p.goto(BASE+'/contempladas/', { waitUntil: 'networkidle' }); await p.waitForTimeout(2000);
  meta.contTabs = await boxes('[role=tab], .tabs button, .tab');
  await strip('cont-top', 0, 844);
  fs.writeFileSync(OUT+'meta.json', JSON.stringify(meta,null,1));
  await b.close();
})();
