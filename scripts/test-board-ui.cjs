const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 for(const width of [375,1366]){
 const p=await browser.newPage({viewport:{width,height:812}});
 p.setDefaultTimeout(3000);
 let posts=[],errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',async r=>{
 const req=r.request(),u=new URL(req.url());
 if(u.host!=='www.foodsexalcohol.com')return r.abort();
 if(u.pathname==='/api/community'){
 if(req.method()==='GET')return r.fulfill({json:{open:true,posts}});
 const d=req.postDataJSON();
 if(d.action==='post'||d.action==='comment'){
  assert.equal(d.consent,true);
  const id=crypto.randomUUID();posts.unshift({id,parent:d.id||null,fields:d.fields,alias:'Quiet Fox',reply:d.action==='post'?'The Department will bring the good plates.':null,likes:0});
  return r.fulfill({json:{id,receipt:'qa-only'}})
 }
 if(d.action==='delete')posts=[];
 return r.fulfill({json:{ok:true}})
 }
 let f='dist/client'+u.pathname;
 if(!fs.existsSync(f))return r.abort();
 if(fs.statSync(f).isDirectory())f+='/index.html';
 return r.fulfill({path:f})
 });
 await p.goto('https://www.foodsexalcohol.com/');
 await p.click('#start');
 for(const [i,t] of ['Pizza at home with my family.','My wife. She is standing behind me.','Water. I have been sober for 14 years.'].entries())await p.locator('#filing textarea').nth(i).fill(t);
 await p.click('#publish summary');await p.click('#post');assert.equal(posts.length,0);await p.check('#public-ok');await p.click('#post');await p.waitForSelector('#published article');
 assert.equal(posts.length,1);assert(await p.locator('#receipts input').inputValue());
 await p.click('#published summary');await p.fill('#published textarea','That sounds damn good.');await p.check('#published input[type=checkbox]');await p.getByRole('button',{name:'Post comment'}).first().click();
 await p.waitForSelector('#published article article');assert.equal(posts.length,2);
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.locator('#receipts button').first().click();await p.click('#remove');await p.waitForSelector('#posts article');assert.equal(posts.length,0);assert.deepEqual(errors,[]);
 console.log('Board UI passed',width);
 await p.close()
 }
 }finally{await browser.close()}
})()
