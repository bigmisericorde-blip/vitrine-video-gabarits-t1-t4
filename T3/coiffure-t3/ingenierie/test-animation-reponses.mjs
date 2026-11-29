import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {validateAnswerAnimation,answerProgress} from '../animation-reponses.mjs';
const plan=JSON.parse(await readFile(new URL('../plan-t3-candidat.json',import.meta.url),'utf8'));
validateAnswerAnimation(plan);
for (const scene of plan.scenes){
 const a=scene.animation_reponses;
 for(const n of [60,90,240,300]){
  const end=Math.floor(n*a.fin_fraction);
  for(let i=0;i<scene.reponses_affichees.length;i++){
   assert.equal(answerProgress(0,n,a,i).visible,false);
   assert.equal(answerProgress(end,n,a,i).visible,false);
   if(a.maintien_fin){assert.equal(answerProgress(n-1,n,a,i).visible,true);assert.equal(answerProgress(n-1,n,a,i).opacity,1);}
   const complete=Math.ceil(n*a.debut_fraction)+i*a.decalage_images+a.entree_images-1;
   assert.equal(answerProgress(complete,n,a,i).reveal,1);
   assert.equal(answerProgress(complete,n,a,i).opacity,1);
   assert(complete<end-a.sortie_images,'la valeur doit être lisible avant le fondu');
  }
 }
}
for(const change of [p=>p.scenes[0].animation_reponses.entree_images=0,p=>p.scenes[3].animation_reponses.decalage_images=100,p=>p.scenes[0].animation_reponses.fin_fraction=2,p=>p.scenes[0].reponses_affichees.push('nom'),p=>p.scenes[1].reponses_affichees=['intrus']]){
 const corrupted=structuredClone(plan);change(corrupted);assert.throws(()=>validateAnswerAnimation(corrupted));
}
console.log('T3 : révélations progressives, champs et fenêtres minimales/maximales validés ; plans invalides rejetés.');
