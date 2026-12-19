(()=>{
const el=id=>document.getElementById(id), metric=type=>dispatchEvent(new CustomEvent('audit-metric',{detail:{type}}));
const add=(parent,tag,text='')=>{const node=document.createElement(tag);node.textContent=text;parent.append(node);return node};
const button=(parent,text,fn)=>{const b=add(parent,'button',text);b.type='button';b.onclick=fn;return b};
let posts=[],open=false,current=null,returnY=0;
const messages={consent:'Please confirm public posting first.',alias:'Try Quiet Fox, Happy Guest or leave the alias blank.',remove_contact_details:'Remove contact details and links.',revise_safely:'The automatic check couldn’t clear that wording. Try simple English without names, links or personal details, or keep it private.',repetition:'Use a different answer for each question.',coach:'Add a personal detail to your answer',revise:'Tell us a little more about each choice.',duplicate_or_missing:'Already filed, or the original post is no longer available.',invalid_receipt:'That receipt doesn’t match an existing post.',rate:'Please wait ten minutes before trying again.',check_fields:'Complete all the answers first.'};
async function api(data){
 const focus=location.hash.match(/^#post-([a-f0-9-]{36})$/)?.[1];
 const r=await fetch('/api/community'+(!data&&focus?'?post='+focus:''),data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{cache:'no-store'});
 const json=await r.json();
 if(!r.ok)throw Error((messages[json.error]||'Unavailable right now. Your draft is still here. Try again shortly.')+(Number.isInteger(json.field)?' '+(json.field+1)+'.':''));
 return json;
}
const example={alias:'Brenda · Fictional Department example',fields:['Spaghetti at the little table by the stove.','My sister and the radio, loud enough to drown out the clock.','Lime soda in the wedding crystal. To whoever does the dishes.'],reply:'Dish duty has been deferred until tomorrow.'};
function receipt(r){
 const section=add(el('receipts'),'aside'),text=r.id+':'+r.receipt;
 section.id='receipt-'+r.id;
 add(section,'strong','Save your private deletion receipt');
 add(section,'p','Anyone with this receipt can remove the post. Keep it private. It disappears when you leave.');
 const input=add(section,'input');input.readOnly=true;input.value=text;input.setAttribute('aria-label','Private deletion receipt');
 const link=add(section,'a','Download receipt (TXT)');
 link.download='private-receipt.txt';link.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));
 button(section,'Delete this post',()=>{el('receipt').value=text;el('receipt').closest('details').open=true;el('receipt').focus()});
 section.scrollIntoView({block:'center'});
}
function card(target,p,child=false){
 const wrap=add(target,'article');
 if(p.id)wrap.dataset.post=p.id;
 add(wrap,'strong',p.alias);
 for(const t of p.fields)add(wrap,'p',t);
 if(p.reply)add(wrap,'blockquote','Department reply · '+p.reply);
 if(!p.id)return;
 const actions=add(wrap,'div'),status=add(wrap,'small');status.setAttribute('role','status');
 async function act(action){
   try{await api({action,id:p.id});if(action==='like')metric('liked');await reload();if(action==='report')el('board-status').textContent='Report received. Automatic checks applied.'}
   catch(e){status.textContent=e.message}
 }
 button(actions,(p.liked?'Unlike':'Like')+' · '+p.likes,()=>act(p.liked?'unlike':'like')).disabled=!open;
 button(actions,'Report',()=>act('report'));
 if(child)return;
 button(actions,'Share public declaration',()=>window.departmentShare('Read these final arrangements','https://www.foodsexalcohol.com/last-24-hours#post-'+p.id,status));
 for(const comment of posts.filter(x=>x.parent===p.id).reverse())card(wrap,comment,true);
 if(!open)return;
 const details=add(wrap,'details');add(details,'summary','Comment or reply');
 const alias=add(add(details,'label','Alias (optional)'),'input');alias.placeholder='Happy Guest';alias.maxLength=24;
 const text=add(add(details,'label','Public comment'),'textarea');text.maxLength=280;text.rows=2;
 const consent=add(add(details,'label','Publish this comment and alias. Once posted, you can delete this, but you can’t edit it. '),'input');consent.type='checkbox';
 const notice=add(details,'small');notice.setAttribute('role','status');
 const b=button(details,'Post comment',async()=>{
  if(!consent.checked){notice.textContent=messages.consent;return}
  b.disabled=true;
  try{
    const r=await api({action:'comment',id:p.id,fields:[text.value],alias:alias.value,consent:true});
    metric('commented');receipt(r);await reload()
  }catch(e){notice.textContent=e.message}finally{b.disabled=false}
 });
}
function render(){
 const list=el('posts');list.replaceChildren();
 let roots=posts.filter(x=>!x.parent);
 const sort=el('order').selectedIndex;
 if(sort===0)roots.sort((a,b)=>Number(b.choice)-Number(a.choice));
 if(sort===2)roots.sort((a,b)=>b.likes-a.likes);
 if(sort===3)roots=roots.filter(p=>p.reply);
 for(const p of roots)card(list,p);
 if(!roots.length)card(list,example);
 el('published').replaceChildren();
 const mine=roots.find(p=>p.id===current);
 if(mine)card(el('published'),mine);
 else if(current){current=null;window.dhrShow('intro')}
}
async function reload(){
 try{
   const r=await api();posts=r.posts;open=r.open;
   el('board-status').textContent=open?(posts.length?'':'No public declarations yet. Be the first.'):'New posts are paused. You can still finish privately.';
 }catch{open=false;el('board-status').textContent='Live feed unavailable. Please refresh shortly.'}
 el('post').disabled=!open;
 render()
}
el('filing').addEventListener('input',e=>{
 if(e.target.matches('textarea,#nickname'))el('public-ok').checked=false;
});
el('private').addEventListener('click',()=>{el('public-ok').checked=false;el('reuse').checked=false});
el('erase').addEventListener('click',()=>{el('filing').reset();el('feedback').textContent='';el('publish').open=false});
el('post').onclick=async()=>{
 if(!el('public-ok').checked){el('feedback').textContent=messages.consent;return}
 el('post').disabled=true;
 try{
  const fields=Array.from(document.querySelectorAll('#filing textarea'),t=>t.value);
  const r=await api({action:'post',fields,alias:el('nickname').value,consent:true,reuse:el('reuse').checked});
  current=r.id;el('filing').reset();el('publish').open=false;document.querySelectorAll('.answer p').forEach(p=>p.textContent='');el('public-ok').checked=false;el('feedback').textContent='';
  try{sessionStorage.removeItem('fsa.draft')}catch{}
  metric('posted');window.dhrShow('confirmation');receipt(r);await reload();
  el('confirmation').scrollIntoView();window.showPublishedIssue?.()
 }catch(e){el('feedback').textContent=e.message}finally{el('post').disabled=!open}
};
el('remove').onclick=async()=>{
 const [id,receipt]=el('receipt').value.trim().split(':');
 if(!receipt){el('removal').textContent=messages.invalid_receipt;return}
 try{await api({action:'delete',id,receipt});el('receipt').value='';el('receipt-'+id)?.remove();el('removal').textContent='Deleted.';posts=posts.filter(p=>p.id!==id&&p.parent!==id);render();await reload()}
 catch(e){el('removal').textContent=e.message}
};
el('see').onclick=e=>{e.preventDefault();returnY=scrollY;el('board').scrollIntoView();el('board').querySelector('h2').focus({preventScroll:true})};
el('mine').onclick=()=>{if(!el('confirmation').hidden)el('confirmation').scrollIntoView();else scrollTo(0,returnY)};
el('refresh').onclick=reload;el('order').onchange=render;
function permalink(){
 if(location.hash.startsWith('#post-')){
 const node=Array.from(el('posts').querySelectorAll('article')).find(x=>x.dataset.post===location.hash.slice(6));
 if(!node)el('board-status').textContent='That declaration is unavailable.';
 (node||el('board')).scrollIntoView()
 }
}
addEventListener('hashchange',()=>reload().then(permalink));
addEventListener('pageshow',e=>{if(e.persisted)reload()});
reload().then(permalink);
})();
