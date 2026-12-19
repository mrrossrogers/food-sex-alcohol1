(()=>{
 const base='https://www.foodsexalcohol.com';
 const metric=(type)=>window.dispatchEvent(new CustomEvent('audit-metric',{detail:{type}}));
 const modal=document.createElement('dialog');
 modal.id='report-reader';
 modal.setAttribute('aria-labelledby','report-title');
 modal.innerHTML='<button type="button" autofocus id="close-reader">Close ×</button><h2 id="report-title">The State of Humanity Report</h2><article></article><a class="subscribe-report" href="https://www.foodsexalcohol.com/report#subscribe" target="_blank" rel="noopener noreferrer">Send me next week’s report ↗</a>';
 document.body.append(modal);
 const signup=modal.querySelector('.subscribe-report');
 if(document.getElementById('subscribe')){
   signup.href='#subscribe';signup.removeAttribute('target');signup.onclick=()=>modal.close();
 }
 const article=modal.querySelector('article');
 const close=modal.querySelector('button');
 close.onclick=()=>modal.close();
 let last;
 modal.onclose=()=>last?.focus({preventScroll:true});
 function reader(){
   if(modal.open)return;
   last=document.activeElement;
   article.textContent='Our first issue is in preparation. You can read it here without signing up once it’s published.';
   modal.showModal();modal.scrollTop=0;close.focus();metric('report');
   fetch(base+'/current-issue.json',{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'}).then(r=>r.ok?r.json():null).then(issue=>{
     if(issue?.published!==true || !Array.isArray(issue.paragraphs) || !issue.paragraphs.length)return;
     const date=Date.parse(issue.date);
     if(!Number.isFinite(date)||date>Date.now())return;
     article.replaceChildren();
     for(const line of [new Date(date).toLocaleDateString('en-US',{dateStyle:'long',timeZone:'America/Los_Angeles'}),issue.title,...issue.paragraphs]){
       const p=document.createElement('p');p.textContent=line;article.append(p)
     }
   }).catch(()=>{});
 }
 document.addEventListener('click',e=>{
   if(e.target.closest('[data-report]')){e.preventDefault();reader()}
   if(e.target.closest('.subscribe-report'))metric('signup_interest')
 });
 window.departmentReader=reader;
 window.showPublishedIssue=async()=>{
   try{const issue=await (await fetch(base+'/current-issue.json',{cache:'no-store'})).json();
   if(issue?.published===true&&Date.parse(issue.date)<=Date.now()&&issue.paragraphs?.length)reader()}catch{}
 };
 window.departmentShare=async(text,url,status)=>{
   if(navigator.share){
     try{await navigator.share({text,url});metric('native');status.textContent='Shared.';return}
     catch(e){if(e.name==='AbortError'){metric('cancel');status.textContent='Sharing canceled.';return}}
   }
   try{await navigator.clipboard.writeText(text+' '+url);metric('copy');status.textContent='Link copied.'}
   catch{prompt('Copy this invitation',text+' '+url)}
 };
})();
