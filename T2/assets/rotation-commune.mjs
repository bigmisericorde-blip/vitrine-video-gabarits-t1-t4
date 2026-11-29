// Contrat commun inspiré de l'état JSON du partenaire, commit 9d761f4.
// Une origine de navigateur seulement : pas de synchronisation inter-appareils.
export const KEY='vv-musique-commune-v1';
export const IDS=Object.freeze(['t1_music_239426','t1_music_464383','t1_music_406552','t1_music_178406']);
const fields=['schema_version','last_successful_music_id','last_successful_render_job_id','successful_render_count','successful_render_jobs'];
export const empty=()=>({schema_version:'1.0.0',last_successful_music_id:null,last_successful_render_job_id:null,successful_render_count:0,successful_render_jobs:{}});
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function validJob(job){return typeof job==='string'&&job.length>0&&job.length<=200&&job.trim()===job;}
export function validate(state){
 if(!state||typeof state!=='object'||Array.isArray(state)||Object.keys(state).sort().join('|')!==[...fields].sort().join('|')||state.schema_version!=='1.0.0')throw Error('État musical invalide.');
 const last=state.last_successful_music_id, lastJob=state.last_successful_render_job_id, count=state.successful_render_count, jobs=state.successful_render_jobs;
 if((last!==null&&!IDS.includes(last))||!Number.isSafeInteger(count)||count<0||!jobs||typeof jobs!=='object'||Array.isArray(jobs))throw Error('État musical invalide.');
 const entries=Object.entries(jobs);
 if(entries.length!==count||entries.some(([j,v])=>!validJob(j)||!IDS.includes(v)))throw Error('Registre musical invalide.');
 if(count===0 ? last!==null||lastJob!==null : !IDS.includes(last)||!validJob(lastJob)||!own(jobs,lastJob)||jobs[lastJob]!==last)throw Error('Dernière réussite incohérente.');
 return state;
}
export function select(state,jobId,requested='auto'){
 validate(state);if(!validJob(jobId))throw Error('Identifiant de rendu invalide.');
 const track=own(state.successful_render_jobs,jobId)?state.successful_render_jobs[jobId]:IDS[(IDS.indexOf(state.last_successful_music_id)+1)%IDS.length];
 if(requested!=='auto'&&requested!==track)throw Error('La piste demandée ne respecte pas la rotation.');
 return track;
}
export function record(state,jobId,track){
 const expected=select(state,jobId);if(track!==expected)throw Error('Piste incorrecte pour ce rendu.');
 if(own(state.successful_render_jobs,jobId))return state;
 const jobs=Object.fromEntries([...Object.entries(state.successful_render_jobs),[jobId,track]]);
 return validate({schema_version:'1.0.0',last_successful_music_id:track,last_successful_render_job_id:jobId,successful_render_count:state.successful_render_count+1,successful_render_jobs:jobs});
}
export async function withRotation(jobId,render,{signal,requested='auto',storage=globalThis.localStorage,locks=globalThis.navigator?.locks}={}){
 if(!locks?.request||!storage)throw Error('La rotation commune nécessite Web Locks et un stockage local disponible.');
 const options=signal?{mode:'exclusive',signal}:{mode:'exclusive'};
 return locks.request(KEY,options,async()=>{
  signal?.throwIfAborted();
  let state;try{const raw=storage.getItem(KEY);state=raw===null?empty():validate(JSON.parse(raw));}catch{throw Error('État musical illisible : aucun rendu ne sera validé.');}
  const track=select(state,jobId,requested);
  // Un rejeu d'un succès ne doit pas lancer un second export hors cycle.
  if(own(state.successful_render_jobs,jobId))throw Error('Ce rendu a déjà réussi : utilise son résultat existant ou crée un nouveau rendu.');
  const result=await render(track);
  signal?.throwIfAborted();
  const updated=record(state,jobId,track);
  if(updated!==state){try{storage.setItem(KEY,JSON.stringify(updated));}catch{throw Error('Impossible de sauvegarder la rotation : rendu non validé.');}}
  return {track,result};
 });
}
