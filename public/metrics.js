(() => {
  const id = {'www.foodsexalcohol.com':'G-NXKLVFEFNN','pdoomcalculator.com':'G-F4PTEBBL1K'}[location.hostname];
  if (!id || window.dhrMetrics) return;
  window.dhrMetrics = true;
  const key='dhr.analytics';
  let enabled=false;
  function enable(){
    if(enabled) return;
    enabled=true;
    window.dataLayer=window.dataLayer||[];
    function tag(){window.dataLayer.push(arguments)}
    tag('js',new Date());
    tag('config',id,{page_location:location.origin+location.pathname,allow_google_signals:false,allow_ad_personalization_signals:false});
    const script=document.createElement('script');
    script.async=true;
    script.src='https://www.googletagmanager.com/gtag/js?id='+id;
    document.head.append(script);
    addEventListener('audit-metric',({detail})=>{
      const event={start:'audit_start',completed:'audit_complete',native:'share',copy:'share',fsa:'declaration_visit',save:'save_card'}[detail?.type];
      if(event) tag('event',event);
    });
  }
  const ui=document.createElement('div');
  ui.style.cssText='padding:16px;background:#161616;color:white;font:14px/1.5 Arial;text-align:center;position:relative;z-index:10';
  document.body.append(ui);
  function button(label,action){
    const b=document.createElement('button');
    b.type='button'; b.textContent=label;
    b.style.cssText='display:inline-block;width:auto;margin:5px;padding:7px 12px;background:#fff;color:#111;border:1px solid #aaa;cursor:pointer;font:14px Arial';
    b.onclick=action;ui.append(b);
  }
  function compact(){ui.replaceChildren();button('Privacy & cookies',ask)}
  function choose(value){
    try{localStorage.setItem(key,value)}catch{}
    if(value==='yes') enable();
    else if(enabled){location.reload();return}
    compact();
  }
  function ask(){
    ui.textContent='Allow Google Analytics cookies to measure visits and interactions? Quiz answers and declaration drafts stay in your browser. Newsletter signups go to beehiiv. You can change your choice here anytime. ';
    button('Allow analytics',()=>choose('yes'));
    button('Decline',()=>choose('no'));
  }
  let choice;
  try{choice=localStorage.getItem(key)}catch{}
  if(choice==='yes') enable();
  if(choice) compact(); else ask();
})();
