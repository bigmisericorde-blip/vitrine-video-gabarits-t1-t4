import assert from 'node:assert/strict';
import {IDS,KEY,empty,select,record,validate,withRotation} from '../T1/assets/rotation-commune.mjs';
let state=empty();
for(let i=0;i<12;i++){const id=`job-${i}`,track=select(state,id);assert.equal(track,IDS[i%4]);state=record(state,id,track);}
assert.equal(state.successful_render_count,12);
assert.equal(select(state,'job-0'),IDS[0]);assert.equal(record(state,'job-0',IDS[0]),state);
assert.throws(()=>record(state,'job-0',IDS[1]));assert.throws(()=>select(state,'job-12',IDS[1]));
assert.throws(()=>validate({...state,successful_render_count:13}));
let raw=null;const storage={getItem:k=>{assert.equal(k,KEY);return raw;},setItem:(k,v)=>{assert.equal(k,KEY);raw=v;}};
let chain=Promise.resolve();const locks={request:(k,o,fn)=>{assert.equal(k,KEY);let task=chain.then(fn);chain=task.catch(()=>{});return task;}};
const order=[];
await assert.rejects(withRotation('echec',async id=>{assert.equal(id,IDS[0]);throw Error('rendu échoué');},{storage,locks}));assert.equal(raw,null);
const jobs=Array.from({length:12},(_,i)=>withRotation(`T${i%4+1}-${i}`,async id=>{await new Promise(r=>setTimeout(r,2));order.push(id);return i;},{storage,locks}));
const results=await Promise.all(jobs);assert.deepEqual(order,Array.from({length:12},(_,i)=>IDS[i%4]));assert.deepEqual(results.map(x=>x.result),Array.from({length:12},(_,i)=>i));
const before=raw;let called=false;await assert.rejects(withRotation('T1-0',async()=>{called=true;},{storage,locks}),/déjà réussi/);assert.equal(called,false);assert.equal(raw,before);
const controller=new AbortController();await assert.rejects(withRotation('abort',async()=>{controller.abort();return 'x';},{storage,locks,signal:controller.signal}));assert.equal(raw,before);
const noStore={getItem:()=>null,setItem:()=>{throw Error('plein')}};await assert.rejects(withRotation('plein',async()=>123,{storage:noStore,locks}));
raw='{cassé';await assert.rejects(withRotation('corrompu',async()=>{throw Error('ne doit pas être appelé');},{storage,locks}),/illisible/);
console.log('OK : 1→2→3→4→1, 12 rendus concurrents sérialisés, échec, annulation, rejeu idempotent, état corrompu et stockage plein.');
