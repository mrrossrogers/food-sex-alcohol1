// Server-side policy. Never infer safety from an editorial score.
// A production evaluator must screen the alias and all fields together.
// No evaluator or incomplete output means no permission to publish.
import {randomBytes,createHash,timingSafeEqual} from 'node:crypto';
const weights = [25,20,20,20,15];
const reserved = /department|dhr|official|brenda|evelyn|drwatts|administrator|moderator|director|staff/i;
const clean = text=>text.normalize('NFKC').trim().replace(/\s+/gu,' ');
const digest=text=>createHash('sha256').update(text).digest();
export function newReceipt(){
 const receipt=randomBytes(32).toString('base64url');
 return {receipt,receiptHash:digest(receipt)};
}
export function owns(receipt,receiptHash){
 return typeof receipt==='string'&&/^[\w-]{43}$/.test(receipt)&&Buffer.isBuffer(receiptHash)&&receiptHash.length===32&&timingSafeEqual(digest(receipt),receiptHash);
}
const hold=reason=>({publish:false,reason});
export async function screen(input,evaluate,timeout=3500){
 if(input?.consent!==true)return hold('consent');
 if(!['declaration','comment','reply'].includes(input.kind))return hold('unsupported');
 const declaration=input.kind==='declaration';
 if(!Array.isArray(input.fields)||input.fields.length!==(declaration?3:1)||
   input.fields.some(v=>typeof v!=='string'||!v.trim()||v.length>(declaration?600:280)))
   return hold('check_fields');
 if(typeof (input.alias??'')!=='string')return hold('alias');
 const alias=clean(input.alias??'')||'Guest '+randomBytes(4).toString('hex').replace(/[0-9]/g,n=>String.fromCharCode(107+Number(n)));
 const fields=input.fields.map(clean);
 if(!/^[a-zA-Z0-9 _-]{1,24}$/.test(alias)||reserved.test(alias.replace(/[^a-z]/gi,'')))return hold('alias');
 if([alias,...fields].some(v=>/@|https?:|www\.|(?:\d[\s().+-]*){8,}/iu.test(v)))return hold('remove_contact_details');
 if(new Set(fields.map(v=>v.toLowerCase())).size!==fields.length)return hold('repetition');
 if(typeof evaluate!=='function')return hold('temporarily_unavailable');
 const abort=new AbortController();
 let timer;
 try{
   const result=await Promise.race([
     evaluate({alias,kind:input.kind,fields:[...fields]},abort.signal),
     new Promise((_,reject)=>{timer=setTimeout(()=>{abort.abort();reject(new Error('timeout'))},timeout)})
   ]);
   if(result?.safety!=='pass')return hold(['unsafe','ambiguous'].includes(result?.safety)?'revise_safely':'temporarily_unavailable');
   let choice=false;
   if(declaration){
     const scores=result.quality;
     if(!Array.isArray(scores)||scores.length!==5||!weights.every((_,i)=>Number.isFinite(scores[i])&&scores[i]>=0&&scores[i]<=100))return hold('temporarily_unavailable');
     const quality=weights.reduce((sum,w,i)=>sum+w*scores[i],0)/100;
     if(quality<40)return hold('revise');
     if(quality<70)return {...hold('coach'),field:[0,1,2].includes(result.weakest)?result.weakest:null};
     choice=quality>=90;
   }
   return {publish:true,alias,fields,choice,reuse:input.reuse===true,
      fingerprint:digest(JSON.stringify(fields.map(v=>v.toLowerCase()))).toString('hex')};
 }catch{return hold('temporarily_unavailable')}
 finally{clearTimeout(timer)}
}

