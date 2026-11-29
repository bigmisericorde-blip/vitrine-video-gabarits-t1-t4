// Timing déclaratif des réponses T3. Les sous-titres restent une couche distincte.
const fields=new Set(['nom','service','outil','lieu','prix','cible']);
export function validateAnswerAnimation(contract){
 if(!Array.isArray(contract?.scenes)||contract.scenes.length!==4)throw Error('Scènes T3 invalides.');
 contract.scenes.forEach((s,i)=>{
  const a=s.animation_reponses;
  if(s.id!==`S${i+1}`||!Array.isArray(s.reponses_affichees)||new Set(s.reponses_affichees).size!==s.reponses_affichees.length||s.reponses_affichees.some(k=>!fields.has(k)))throw Error('Réponses T3 invalides.');
  if(!a||typeof a.maintien_fin!=='boolean'||(a.maintien_fin&&(i!==3||a.fin_fraction!==1))||a.type!=='masque_horizontal' || !Number.isFinite(a.debut_fraction)||!Number.isFinite(a.fin_fraction)||a.debut_fraction<0||a.fin_fraction>1||a.debut_fraction>=a.fin_fraction||!Number.isInteger(a.entree_images)||a.entree_images<1||a.entree_images>30||!Number.isInteger(a.decalage_images)||a.decalage_images<0||a.decalage_images>10||!Number.isInteger(a.sortie_images)||a.sortie_images<1||a.sortie_images>15)throw Error('Animation T3 invalide.');
  // Même pour une prise minimale de 60 images, laisser toutes les valeurs finies lisibles.
  if(Math.ceil(a.debut_fraction*60)+(s.reponses_affichees.length-1)*a.decalage_images+a.entree_images+a.sortie_images>Math.floor(a.fin_fraction*60))throw Error('Animation trop longue pour une prise minimale.');
 });
 return contract;
}
const clamp=x=>Math.max(0,Math.min(1,x));
export function answerProgress(local,length,animation,index){
 const start=Math.ceil(length*animation.debut_fraction),end=Math.floor(length*animation.fin_fraction);
 const entry=clamp((local-start-index*animation.decalage_images+1)/animation.entree_images);
 const exit=animation.maintien_fin?1:clamp((end-local)/animation.sortie_images);
 return {reveal:entry,opacity:exit,visible:local>=start&&local<end&&entry>0&&exit>0};
}
