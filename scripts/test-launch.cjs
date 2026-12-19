const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome'});
try{
for(const width of [375,320,1366]){
const p=await browser.newPage({viewport:{width,height:812}}), errors=[];
p.setDefaultTimeout(4500);
p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(()=>{Object.defineProperty(navigator,'share',{configurable:true,value:()=>Promise.reject(new DOMException('canceled','AbortError'))});Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>window.copied=s}})});
await p.route('**/*',r=>{
 const u=new URL(r.request().url());
 if(!['pdoomcalculator.com','www.foodsexalcohol.com'].includes(u.hostname))return r.abort();
 if(u.pathname==='/api/community')return r.fulfill({json:{open:true,posts:[]}});const base=u.host==='pdoomcalculator.com'?'pdoom/dist':'dist/client';
 let f=base+u.pathname;
 if(!fs.existsSync(f))return r.abort();
 if(fs.statSync(f).isDirectory()) f+='/index.html';
 return r.fulfill({path:f,headers:{'Access-Control-Allow-Origin':'*'}})
});
const check=async name=>{
 await p.evaluate(()=>document.fonts.ready);
 const sw=await p.evaluate(()=>document.documentElement.scrollWidth);
 assert(sw<=width,name+' overflow '+sw);
 if(width===375)await p.screenshot({path:'dist/'+name+'.png',fullPage:true});
 assert.deepEqual(errors,[])
};
await p.goto('https://pdoomcalculator.com/');
await check('watts');
await p.click('text=Allow analytics');await p.click('#intake button:first-of-type');
let lines=[];
for(let i=0;i<5;i++){
  if(await p.locator('#remark').count())lines.push(await p.innerText('#remark'));
 if(i===2){
   const old=await p.innerText('.prompt');
   await p.click('#previous');await p.locator('button.alt').first().press('Enter');
   assert.equal(await p.innerText('.prompt'),old);assert.equal(await p.locator('#remark').count(),0)
 }
 await p.locator('button.alt').first().press('Enter');
}
assert.equal(new Set(lines).size,2);
await p.waitForSelector('#save[href^="data:image"]');await check('verdict-live');
await p.click('#share');assert(await p.evaluate(()=>dataLayer.some(a=>a[1]==='share_cancel')));
await p.evaluate(()=>Object.defineProperty(navigator,'share',{value:undefined}));await p.click('#challenge');assert((await p.evaluate(()=>window.copied)).endsWith('https://pdoomcalculator.com/'));
await p.click('[data-report]');await p.keyboard.press('Escape');assert.equal(await p.evaluate(()=>document.activeElement.hasAttribute('data-report')),true);
await p.click('#bridge');
assert.equal(p.url(),'https://www.foodsexalcohol.com/last-24-hours?from=evelyn');
assert.match(await p.innerText('#greeting'),/Evelyn/);await check('brenda');
await p.click('#start');
const f=p.locator('#filing textarea');
for(let [i,t] of ['Pizza','My wife. She’s standing behind me.','Water. I’ve been sober for 14 years.'].entries()){await f.nth(i).fill(t);await f.nth(i).blur()}
assert.match(await p.innerText('#tip0'),/pizza/);assert.match(await p.innerText('#tip1'),/Ready/);assert.match(await p.innerText('#tip2'),/Ready/);await check('private-form');
await p.click('#private');await p.waitForSelector('#result');await check('private-complete');
assert.equal(await p.locator('dialog[open]').count(),0);
await p.click('#see');await p.click('#mine');assert.equal(await f.first().inputValue(),'Pizza');
await p.click('#result [data-audit]');await p.waitForSelector('#bridge');await p.goBack();await p.waitForSelector('#result');assert.equal(await f.first().inputValue(),'Pizza');
await p.evaluate(()=>Object.defineProperty(navigator,'share',{value:undefined}));await p.click('#challenge');assert(!(await p.evaluate(()=>window.copied)).includes('Pizza'));
await p.click('#edit');assert.equal(await f.first().inputValue(),'Pizza');await p.click('#private');assert.equal(await p.locator('dialog[open]').count(),0);
await p.route('**/current-issue.json',r=>r.fulfill({json:{published:true,date:'2026-12-10',title:'QA edition',paragraphs:['Synthetic issue test']}}));
await p.locator('[data-report]').first().click();await p.waitForSelector('text=Synthetic issue test');await p.keyboard.press('Escape');
await p.click('#erase');assert.equal(await f.first().inputValue(),'');
await p.goto('https://www.foodsexalcohol.com/');assert.doesNotMatch(await p.innerText('#greeting'),/Evelyn/);await check('direct-fsa');
assert.equal(await p.locator('a[href="/journal"],a[href*="news.foodsexalcohol.com"]').count(),0);
for(const link of ['nav .subscribe-report','footer .subscribe-report']){
 await p.click(link);assert.equal(new URL(p.url()).hash,'#subscribe');
 assert(await p.locator('#subscribe .dispatch-host').count());
}
await p.goto('https://www.foodsexalcohol.com/report');await check('weekly');
await p.click('text=Allow analytics');
await p.evaluate(()=>{
  const iframe=document.createElement('iframe');
  document.querySelector('.dispatch-host').append(iframe);
  for(const origin of ['https://example.org','https://subscribe-forms.beehiiv.com','https://subscribe-forms.beehiiv.com'])
    dispatchEvent(new MessageEvent('message',{origin,source:iframe.contentWindow,data:{type:'beehiiv:submitted',email:'test@example.invalid'}}));
});
assert.equal(await p.evaluate(()=>dataLayer.filter(a=>a[1]==='newsletter_submit').length),1);
assert(!await p.evaluate(()=>JSON.stringify(dataLayer).includes('test@example.invalid')));
await p.goto('https://www.foodsexalcohol.com/journal');await check('journal-test');
console.log('PASS',width);await p.close()
}
}finally{await browser.close()}
})()

