const { chromium, devices } = require('playwright');
const fs = require('fs');
const OUT = '/home/user/edit-isis/video-capua/public/site/typing/';
fs.mkdirSync(OUT,{recursive:true});
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'], viewport:{width:390,height:844}, deviceScaleFactor: 3 });
  const p = await ctx.newPage();
  await p.goto('https://capuaconsorcios.com.br/', { waitUntil: 'networkidle' });
  await p.evaluate(async () => { for (let y=0;y<document.documentElement.scrollHeight;y+=300){ scrollTo(0,y); await new Promise(r=>setTimeout(r,50)); } scrollTo(0,0); });
  await p.waitForTimeout(1200);
  await p.addStyleTag({content:'.top{visibility:hidden!important}.wa-float,.wa-tip{display:none!important}'});
  const box = (s) => p.evaluate((s)=>{const e=document.querySelector(s);const r=e.getBoundingClientRect();return {x:r.x,y:r.y+scrollY,w:r.width,h:r.height};}, s);
  const ent = await box('#entrada');
  const meta = { entY: ent.y, entrada: [], form: [] };
  // entrada typing: full section strip per keystroke (fixed height = filled height)
  await p.click('#ent');
  const H = 1431;
  await p.screenshot({ path: OUT+'ent-0.png', clip:{x:0,y:Math.round(ent.y),width:390,height:H}, fullPage:true });
  const val='25000';
  for (let i=1;i<=val.length;i++){ await p.keyboard.type(val[i-1]); await p.waitForTimeout(700);
    await p.screenshot({ path: OUT+`ent-${i}.png`, clip:{x:0,y:Math.round(ent.y),width:390,height:H}, fullPage:true }); }
  // find form fields
  const fields = await p.evaluate(()=>[...document.querySelectorAll('#calc-res input, #calc-res button, #calc-res a')].map(e=>{const r=e.getBoundingClientRect();return {tag:e.tagName,type:e.type,ph:e.placeholder,t:(e.innerText||'').slice(0,40),x:r.x,y:r.y+scrollY,w:r.width,h:r.height};}));
  meta.fields = fields; console.log(fields);
  const nameI = await p.$('#calc-res input[placeholder="Seu nome"]');
  const telI = await p.$('#calc-res input[placeholder^="WhatsApp"]');
  const chk = await p.$('#calc-res input[type=checkbox]');
  const nb = await nameI.boundingBox(); const tb = await chk.boundingBox();
  // form region clip: from name field top -8 to checkbox bottom +60 (doc coords)
  const fr = await p.evaluate(()=>{const a=document.querySelector('#calc-res input[placeholder="Seu nome"]').getBoundingClientRect(); const c=document.querySelector('#calc-res input[type=checkbox]').closest('label')||document.querySelector('#calc-res input[type=checkbox]'); const cr=c.getBoundingClientRect(); return {y:a.y+scrollY-10, y2:cr.y+scrollY+cr.height+10};});
  const clip = {x:20,y:Math.round(fr.y),width:350,height:Math.round(fr.y2-fr.y)};
  meta.formClip = clip;
  let k=0;
  const snap = async()=>{ await p.screenshot({ path: OUT+`form-${k++}.png`, clip, fullPage:true }); };
  await snap();
  await nameI.click(); await snap();
  for (const ch of 'Ana Exemplo'){ await p.keyboard.type(ch); meta.form.push('n'); await snap(); }
  await telI.click(); await snap();
  for (const ch of '75900000000'){ await p.keyboard.type(ch); await p.waitForTimeout(30); await snap(); }
  await chk.click(); await p.waitForTimeout(200); await snap();
  meta.formFrames = k;
  meta.phoneValue = await telI.inputValue();
  fs.writeFileSync(OUT+'meta.json', JSON.stringify(meta,null,1));
  await b.close();
})();
