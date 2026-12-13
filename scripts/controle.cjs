const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
async function run(){
 const browser = await chromium.launch({executablePath:process.env.CHROME,headless:true});
 try {
 const context = await browser.newContext();
 await context.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:8123/')?route.continue():route.abort());
 let p=await context.newPage(),errors=[];
 p.on('pageerror',err=>errors.push(err.message));
 for(const path of ['/','/es/','/ca/','/en/','/agent-immobilier-francophone-roses.html','/en/estate-agent-roses.html','/a-propos-elodie-cimiotta.html','/en/about-elodie-cimiotta.html','/article-rosas-elodie.html','/en/guides/buying-property-in-spain.html','/en/guides/index.html','/article-dpe-herault-elodie.html']){
 const resp=await p.goto('http://127.0.0.1:8123'+path,{waitUntil:'load'}); assert.equal(resp.status(),200);
 for(const width of [390,320,360,1440]){
 await p.setViewportSize({width,height:width==1440?960:width===320?568:width===360?640:844});
 await p.evaluate(()=>document.fonts.ready);
 await p.waitForTimeout(100);
 let data=await p.evaluate(()=>{
 const first=document.querySelector('.ec-first'),banner=document.querySelector('#ccBanner'),icon=document.querySelector('.ec-iad-mark');
 return {overflow:document.documentElement.scrollWidth-innerWidth,cta:first?.getBoundingClientRect().bottom,consent:banner?.offsetHeight,top:banner?.getBoundingClientRect().top,icon:icon?.naturalWidth&&icon.offsetWidth,broken:[...document.images].filter(el=>el.complete&&!el.naturalWidth).map(el=>el.src),choices:[...document.querySelectorAll('#ccBanner button')].map(b=>b.offsetHeight)};
 });
 if(path==="/"||path==="/en/")console.log(path,width,JSON.stringify(data));
 if(data.overflow>1||!data.icon||data.broken.length||data.choices.length!==2||data.choices.some(h=>h<44)||data.cta>data.top) errors.push([path,width,data]);
 }
 if(path.includes('estate-agent')||path.includes('agent-immobilier')){
 for(const [k,n] of [240000,24000,3500].entries())await p.fill('#budget-'+k,String(n));
 assert.equal((await p.textContent('#total')).replace(/\D/g,'').slice(0,6),'267500');
 }
 }
 await p.goto('http://127.0.0.1:8123/');
 await p.locator('#ccRefuse').click();assert.equal(await p.locator('#ccBanner').count(),0);
 await p.reload();assert.equal(await p.locator('#ccBanner').count(),0);
 await p.locator('#ccManage').click();assert.equal(await p.locator('#ccBanner').count(),1);
 assert.equal(await p.locator('script[src*="googletagmanager"]').count(),0);
 console.log('Issues',JSON.stringify(errors));assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
