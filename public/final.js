(()=>{
const el=id=>document.getElementById(id);
const fields=Array.from(document.querySelectorAll('#filing textarea'));
const metric=type=>window.dispatchEvent(new CustomEvent('audit-metric',{detail:{type}}));
if(new URLSearchParams(location.search).get('from')==='evelyn'){
 el('greeting').textContent='Evelyn sent you? I’m sorry. Let’s make the most of the time we have.';
}
document.querySelectorAll('[data-audit]').forEach(a=>a.onclick=()=>metric('calculator'));
const hints=['Which dish, where, and what makes it yours?','What makes that person or time alone special?','Where are you sitting, and what would you toast?'];
const values=()=>fields.map(f=>f.value.trim());
function check(i){
 const v=values()[i], words=v.toLowerCase().split(/\s+/);
 const repeat=words.length>2&&new Set(words).size===1;
 if(!v)return 'Add a thought here before finishing.';
 if(repeat||/^[bcdfghjklmnpqrstvwxyz]{6,}$/i.test(v)||/(.)\1{5}|^(?:asdf|qwer|zxcv|[\W\d_]+$)/i.test(v)||values().indexOf(v)<i)return 'Could you put this one in your own words?';
 if(/^(pizza|beer)[.!]?$/i.test(v))return i===0&&/^pizza/i.test(v)?'Which pizza, and why that one?':hints[i];
 if(words.length===1&&!/^(alone|solitude|water|silence|nobody|myself)[.!]?$/i.test(v))return hints[i];
 return 'Ready for your private declaration.';
}
function update(){
 const n=values().filter(Boolean).length;
 const ready=fields.filter((_,i)=>check(i).startsWith('Ready')).length;el('progress').textContent=n+' of 3 answered · '+ready+' ready. Suggestions are optional.';
}
fields.forEach((f,i)=>{
 f.oninput=()=>{f.setCustomValidity('');el('tip'+i).textContent='';f.dataset.ready=check(i).startsWith('Ready')?'yes':'no';update()};
 f.onblur=()=>el('tip'+i).textContent=check(i);
});
function show(id){
 for(const key of ['intro','filing','result','confirmation'])el(key).hidden=key!==id;
 (el(id).querySelector('h2')||el('start')).focus({preventScroll:true});
 el(id).scrollIntoView({block:'start'});
}
let started=false,finished=false;
window.dhrShow=show;
el('start').onclick=()=>{if(!started)metric('draft');started=true;show('filing')};
el('back').onclick=()=>show('intro');
el('edit').onclick=()=>show('filing');
el('filing').onsubmit=e=>{
 e.preventDefault();
 const answers=values(),missing=answers.findIndex(a=>!a);
 if(missing>=0){fields[missing].setCustomValidity('Please add your answer.');fields[missing].reportValidity();return}
 document.querySelectorAll('.answer p').forEach((p,i)=>p.textContent=answers[i]);
 show('result');
 if(!finished){finished=true;metric('private');window.showPublishedIssue?.()}
};
el('erase').onclick=()=>{try{sessionStorage.removeItem('fsa.draft')}catch{}
 fields.forEach(f=>{f.value='';f.oninput()});
 document.querySelectorAll('.answer p').forEach(p=>p.textContent='');
 el('message').textContent='Only the invitation is shared. Your answers stay private.';started=finished=false;show('intro');
};
el('challenge').onclick=()=>window.departmentShare('How would you spend your last 24 hours?','https://www.foodsexalcohol.com/last-24-hours',el('message'));
el('save').onclick=()=>{
 const text=['FOOD SEX ALCOHOL','Department of Human Retention • Private final declaration',...values(),'A work of satire.'].join('\n\n');
 const a=document.createElement('a');a.download='my-final-declaration.txt';
 a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),3000);metric('save');
};

function persist(){
 try{if(el('confirmation').hidden)sessionStorage.setItem('fsa.draft',JSON.stringify({values:values(),stage:!el('result').hidden?'result':!el('filing').hidden?'filing':'intro'}))}catch{}
}
window.addEventListener('pagehide',persist);
window.addEventListener('pageshow',()=>{el('public-ok').checked=false;el('reuse').checked=false});
try{
 const d=JSON.parse(sessionStorage.getItem('fsa.draft'));
 if(d?.values?.some(Boolean)){
 fields.forEach((f,i)=>f.value=d.values[i]||'');update();
 if(d.stage==='result'){finished=true;el('filing').requestSubmit()}
 else if(d.stage==='filing')show('filing')
 }
}catch{}
if(new URLSearchParams(location.search).get('from')==='evelyn'){
 document.querySelectorAll('[data-audit]').forEach(a=>{a.textContent='Back to my verdict ↗';a.href='https://pdoomcalculator.com/#verdict'})
}
})();
