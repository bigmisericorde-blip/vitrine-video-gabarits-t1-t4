import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {makeVisualPlan} from '../assets/texte/modele-visuel.mjs';
const read=async p=>JSON.parse(await readFile(new URL('../'+p,import.meta.url),'utf8'));
const [questions,habillage]=await Promise.all([read('formulaire/questions.json'),read('formulaire/habillage.json')]);
const data={salon:'Activité test',service:'Soin test',outil:'Outil test',ville:'Ville test',numero:'+2290100000000',tarif:'À partir de 5 000 FCFA',geste:'',preuve:'',accroche:'',canal:'whatsapp'};
for(const variant of ['A','B','C','D']){
 const p=makeVisualPlan(data,variant,habillage,questions),byKey=Object.fromEntries(p.captions.map(x=>[x.key,x]));
 for(const [id,value] of Object.entries({gesture:data.outil,service:data.service+' · '+data.tarif,signature:'Activité test · Ville test',price:data.tarif,number:data.numero})){
  assert.equal(byKey[id]?.text,value,`${variant}/${id}`);
  assert(byKey[id].on<byKey[id].off && p.animation.entryFrames>0,`${variant}/${id} doit être animé`);
 }
 assert.equal(byKey.signature.off,900);
 const empty=makeVisualPlan({...data,outil:'',numero:'',tarif:'',ville:'',canal:'aucun'},variant,habillage,questions);
 assert(!empty.captions.some(x=>['gesture','price','number'].includes(x.key)));
 assert(!empty.captions.some(x=>/undefined|null/.test(x.text)));
}
console.log('T2 : six réponses liées aux blocs, durées et entrées pour quatre variantes ; valeurs facultatives vides omises.');
