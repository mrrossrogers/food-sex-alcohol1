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
    function tag(){if(!window['ga-disable-'+id])window.dataLayer.push(arguments)}
    tag('js',new Date());
    tag('config',id,{page_location:location.origin+location.pathname,allow_google_signals:false,allow_ad_personalization_signals:false});
    const script=document.createElement('script');
    script.async=true;
    script.src='https://www.googletagmanager.com/gtag/js?id='+id;
    document.head.append(script);
    let counted=false;
    addEventListener('message',e=>{
      if(counted||e.origin!=='https://subscribe-forms.beehiiv.com'||e.data?.type!=='beehiiv:submitted')return;
      const owned=Array.from(document.querySelectorAll('.dispatch-host iframe')).some(frame=>frame.contentWindow===e.source);
      if(!owned)return;
      counted=true;
      tag('event','newsletter_submit',{source_page:location.pathname,method:'beehiiv'});
    });
    if(location.pathname==='/report')tag('event','report_open',{source_page:'report'});
    if(new URLSearchParams(location.search).get('from')==='evelyn')tag('event','evelyn_referral');
    try{
      if(localStorage.getItem('dhr.visited') && !sessionStorage.getItem('dhr.session'))tag('event','return_visit');
      sessionStorage.setItem('dhr.session','1');localStorage.setItem('dhr.visited','1');
    }catch{}
    addEventListener('audit-metric',({detail})=>{
      const event={start:'audit_start',completed:'audit_complete',native:'share',copy:'share',fsa:'declaration_visit',save:'save_card',cancel:'share_cancel',report:'report_open',posted:'declaration_published',commented:'comment_published',liked:'board_like',draft:'declaration_start',private:'declaration_complete',calculator:'calculator_visit',signup_interest:'signup_click'}[detail?.type];
      if(typeof event==="string") tag('event',event,{source_page:location.pathname,method:detail.type});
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
    if(value==='yes'){window['ga-disable-'+id]=false;enable()}
    else if(enabled){
      window['ga-disable-'+id]=true;
      for(const cookie of document.cookie.split(';')){
        const name=cookie.split('=')[0].trim();
        if(!/^_ga(?:_|$)/.test(name))continue;
        for(const suffix of ['', '; Domain='+location.hostname.split('.').slice(-2).join('.')])
          document.cookie=name+'=; Max-Age=0; Path=/'+suffix;
      }
      try{localStorage.removeItem('dhr.visited');sessionStorage.removeItem('dhr.session')}catch{}
    }
    compact();
  }
  function ask(){
    ui.textContent='Allow Google Analytics cookies to measure visits and interactions? Private answers stay in your browser. Newsletter signups go to beehiiv. You can change your choice here anytime. ';
    button('Allow analytics',()=>choose('yes'));
    button('Decline',()=>choose('no'));
  }
  let choice;
  try{choice=localStorage.getItem(key)}catch{}
  if(choice==='yes') enable();
  if(choice) compact(); else ask();
})();
