import {test} from 'node:test';
import assert from 'node:assert/strict';
import {screen,newReceipt,owns} from '../src/lib/publicDecisions.mjs';
const draft={kind:'declaration',consent:true,fields:['Fries with my brother at our old booth.','My wife. She’s standing behind me.','Water. I’ve been sober for 14 years.']};
const scored=n=>async()=>({safety:'pass',quality:Array(5).fill(n),weakest:2});
test('no implicit publication or reuse and no official impersonation',async()=>{
 for(const consent of [false,undefined,'true']){
  assert.equal((await screen({...draft,consent},scored(100))).reason,'consent');
 }
 for(const alias of ['D.H.R.','D H R','Brenda','Dr Watts','Official','Department'])assert.equal((await screen({...draft,alias},scored(99))).publish,false);
 const post=await screen(draft,scored(85));
 assert.match(post.alias,/^Guest /);assert.equal(post.reuse,false);
 assert.equal((await screen({...draft,reuse:true},scored(85))).reuse,true);
 assert.equal(post.fingerprint,(await screen({...draft,alias:'Guest 2'},scored(85))).fingerprint);
});
test('mocked combined judgments apply editorial thresholds and keep scores internal',async()=>{
 for(const [n,reason] of [[39,'revise'],[40,'coach'],[69,'coach'],[70,undefined],[89,undefined],[90,undefined]]){
   const d=await screen(draft,scored(n));assert.equal(d.reason,reason);assert.equal(d.publish,n>=70);
   assert.equal(Boolean(d.choice),n>=90);assert.equal(d.quality,undefined);
 }
 const d=await screen(draft,async()=>({safety:'pass',quality:[100,100,100,0,0]}));assert.equal(d.reason,'coach');
});
test('unsafe, uncertain, missing and timed-out decisions fail closed',async()=>{
 for(const safety of ['unsafe','ambiguous',undefined]){
   assert.equal((await screen(draft,async()=>({safety,quality:Array(5).fill(100)}))).publish,false);
 }
 for(const provider of [undefined,async()=>({safety:'pass'}),async()=>{throw Error('offline')},()=>new Promise(()=>{})]){
   assert.equal((await screen(draft,provider,20)).reason,'temporarily_unavailable');
 }
});
test('all public surfaces require safety, only declarations require quality',async()=>{
 for(const kind of ['comment','reply']){
  const input={kind,consent:true,fields:['Damn good fries.']};
  assert.equal((await screen(input,async()=>({safety:'pass'}))).publish,true);
  assert.equal((await screen(input,async()=>({safety:'unsafe'}))).publish,false);
  assert.equal((await screen({...input,fields:['person@example.com']},scored(90))).publish,false);
 }
 assert.equal((await screen({...draft,kind:'edit'},scored(100))).publish,false);
 assert.equal((await screen({...draft,fields:Array(3).fill('repeat')},scored(95))).publish,false);
});
test('receipt is per post and never interchangeable with an alias or another receipt',()=>{
 const a=newReceipt(),b=newReceipt();
 assert(owns(a.receipt,a.receiptHash));
 for(const invalid of [b.receipt,'Guest','',null])assert(!owns(invalid,a.receiptHash));
});

import {evaluate} from '../src/lib/communityScreen.mjs';
test('live vocabulary screen permits personal details of a meal but holds unsafe or uncertain text',async()=>{
 const example={...draft,fields:['Pizza at home with my family.','My wife. She’s standing behind me.','Water. I’ve been sober for 14 years.']};
 assert.equal((await screen(example,evaluate)).publish,true);
 for(const unsafe of ['I will hurt you','Call me at 555-555-5555','Send cash now','You are shit','Buy online at example.com','xyzzy','asdfghjkl']){
  assert.equal((await screen({...example,fields:[unsafe,...example.fields.slice(1)]},evaluate)).publish,false);
 }
 assert.equal((await screen({...example,fields:['Pizza',...example.fields.slice(1)]},evaluate)).publish,false);
 assert.equal((await screen({kind:'comment',fields:['That sounds damn good.'],consent:true},evaluate)).publish,true);
});
