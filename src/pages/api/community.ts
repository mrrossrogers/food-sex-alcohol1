import type { APIRoute } from 'astro';
import { neon } from '@neondatabase/serverless';
import { randomUUID,createHash } from 'node:crypto';
import { screen,newReceipt,owns } from '../../lib/publicDecisions.mjs';
import { evaluate,safety } from '../../lib/communityScreen.mjs';

export const prerender=false;
const headers={'Cache-Control':'no-store, private','X-Robots-Tag':'noindex','Referrer-Policy':'no-referrer'};
const send=(value:unknown,status=200)=>Response.json(value,{status,headers});
const fail=(error:string,status=400)=>send({error},status);
const uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const hash=(v:string)=>createHash('sha256').update(v).digest('hex');
const replies=[
 'Your reservation is confirmed. We have waived the cancellation fee.',
 'Your request for extra time has been filed under dessert.',
 'The Department will bring the good plates.',
 'Your paperwork is in order. Please proceed to the kitchen.'
];
export const ALL:APIRoute=async({request,cookies,url})=>{
 try{
  const db=process.env.COMMUNITY_DATABASE_URL;
  if(process.env.VERCEL_ENV!=='production'||!db)return fail('offline',503);
  const sql=neon(db);
  let guest=cookies.get('__Host-fsa_guest')?.value;
  if(!guest||!uuid.test(guest)){
    guest=randomUUID();
    cookies.set('__Host-fsa_guest',guest,{secure:true,httpOnly:true,sameSite:'lax',path:'/',maxAge:60*60*24*90});
  }
  const visitor=hash(guest);
  const [settings]=await sql`select accepting from fsa_community.settings`;
  const open=settings?.accepting===true;
  if(request.method==='GET'){
   const focus=url.searchParams.get('post')||'';
   const posts=await sql`with roots as (
    select id from fsa_community.posts where not hidden and parent is null
    order by (id::text=${focus.slice(0,36)}) desc,created desc limit 60
   )
   select p.id,p.alias,p.fields,p.parent,p.created,p.choice,p.reply,
     (select count(*)::int from fsa_community.likes where post=p.id) likes,
     exists(select 1 from fsa_community.likes where post=p.id and visitor=${visitor}) liked
   from fsa_community.posts p where not p.hidden and
    (p.id in (select id from roots) or p.parent in (select id from roots))
   order by p.created desc limit 600`;
   return send({open,posts});
  }
  if(request.method!=='POST'||request.headers.get('origin')!=='https://www.foodsexalcohol.com'||!request.headers.get('content-type')?.startsWith('application/json'))return fail('denied',403);
  if(Number(request.headers.get('content-length')||Infinity)>9000)return fail('size',413);
  const d=await request.json().catch(()=>null);
  if(!d||!['post','comment','like','unlike','report','delete'].includes(d.action))return fail('unsupported');
  if(d.action!=='post'&&(typeof d.id!=='string'||!uuid.test(d.id)))return fail('invalid');
  if(!open&&!['delete','report'].includes(d.action))return fail('paused',503);
  const write=['post','comment'].includes(d.action);
  const ip=request.headers.get('x-vercel-forwarded-for')||request.headers.get('x-real-ip')||visitor;
  const bucket=hash(ip+'-'+(write?'file':d.action)+'-'+Math.floor(Date.now()/600000));
  const [rate]=await sql`insert into fsa_community.limits as l(bucket,hits,expires) values(${bucket},1,now()+interval '10 minutes') on conflict(bucket) do update set hits=l.hits+1 returning hits`;
  if(rate.hits>(write?16:d.action==='report'?10:70))return fail('rate',429);
  if(rate.hits===1)await sql`delete from fsa_community.limits where expires<now()`;
  if(write){
   const parent=d.action==='post'?null:d.id;
   if(d.alias && (typeof d.alias!=='string'||safety({alias:d.alias.trim(),fields:[]})!=='pass'))return fail('alias',422);
   const result=await screen({fields:d.fields,alias:d.alias,consent:d.consent,reuse:d.reuse,kind:parent?'comment':'declaration'},evaluate);
   if(!result.publish||!('fingerprint' in result)||!result.fingerprint)return send({error:'reason' in result?result.reason:'check_fields',field:'field' in result?result.field:null},422);
   const {receipt,receiptHash}=newReceipt();
   const reply=parent?null:replies[parseInt(result.fingerprint.slice(0,2),16)%replies.length];
   const [p]=await sql`insert into fsa_community.posts(parent,alias,fields,reuse,choice,receipt_hash,fingerprint,reply)
    select ${parent}::uuid,${result.alias},${JSON.stringify(result.fields)}::jsonb,${result.reuse},${result.choice},${receiptHash.toString('hex')},${hash((parent||'')+result.fingerprint)},${reply}
    where exists(select 1 from fsa_community.settings where accepting) and
    (${parent}::uuid is null or exists(select 1 from fsa_community.posts where id=${parent}::uuid and parent is null and not hidden))
    on conflict(fingerprint) do nothing returning id`;
   return p?send({id:p.id,receipt},201):fail('duplicate_or_missing',409);
  }
  const [row]=await sql`select alias,fields,receipt_hash,hidden,parent from fsa_community.posts where id=${d.id}`;
  if(d.action==='delete'){
   if(!row||!owns(d.receipt,Buffer.from(row.receipt_hash,'hex')))return fail('invalid_receipt',403);
   await sql`delete from fsa_community.posts where id=${d.id}`;
   return send({ok:true});
  }
  if(!row||row.hidden)return fail('missing',404);
  if(d.action==='report'){
   await sql`insert into fsa_community.reports(post,visitor) values(${d.id},${visitor}) on conflict do nothing`;
   const unsafe=safety({alias:row.alias,fields:row.fields})!=='pass';
   await sql`update fsa_community.posts set hidden=true where id=${d.id} and (${unsafe} or (select count(*) from fsa_community.reports where post=${d.id})>=3)`;
  }else if(d.action==='like'){
   await sql`insert into fsa_community.likes(post,visitor) values(${d.id},${visitor}) on conflict do nothing`;
  }else await sql`delete from fsa_community.likes where post=${d.id} and visitor=${visitor}`;
  return send({ok:true});
 }catch{return fail('offline',503)}
};


