/* Montage T3 : entrée JSON de plan, 4 prises à 1x, réponses visibles.
   Ne fait PAS la reconnaissance vocale ; sous-titres fournis par l'appelant. */
import {validateAnswerAnimation,answerProgress} from './animation-reponses.mjs';
import {registerAacEncoder} from './vendor/mediabunny-aac-encoder.min.mjs';
import {BufferTarget,CanvasSource,Mp4OutputFormat,Output,VideoSampleSink,BlobSource,Input,MP4,QTFF,WEBM,AudioSampleSource,AudioSample} from './vendor/mediabunny-1.66.1.min.mjs';
const W=720,H=1280,FPS=30,ids=['S1','S2','S3','S4'];
function drawVideo(ctx,s){const r=s.rotation===90||s.rotation===270,sw=r?s.squarePixelHeight:s.squarePixelWidth,sh=r?s.squarePixelWidth:s.squarePixelHeight,k=Math.max(W/sw,H/sh);s.draw(ctx,(W-sw*k)/2,(H-sh*k)/2,sw*k,sh*k);}
function wrap(ctx,text,maxWidth){let lines=[],line='';const flush=()=>{if(line){lines.push(line);line=''}};for(const word of String(text).trim().split(/\s+/)){let candidate=(line+' '+word).trim();if(ctx.measureText(candidate).width<=maxWidth){line=candidate;continue;}flush();if(ctx.measureText(word).width<=maxWidth){line=word;continue;}for(const ch of Array.from(word)){if(ctx.measureText(line+ch).width>maxWidth)flush();line+=ch;}}flush();return lines;}
function panel(ctx,lines,y,opts={}){const clean=lines.filter(x=>typeof x.text==='string'&&x.text.trim()&&x.progress.visible);if(!clean.length)return;let size=opts.size||38,rows=[];for(;size>=20;size-=2){ctx.font=`600 ${size}px T3Sans`;rows=clean.flatMap(item=>wrap(ctx,item.text,625).map(text=>({text,progress:item.progress})));if(rows.length<=(opts.maxLines||9)&&(rows.length*size*1.3+50)<=300)break;}if(size<20)throw Error('Les réponses sont trop longues pour le cadre.');ctx.save();const gap=size*1.3,h=rows.length*gap+50;y=Math.min(y,H-h);let g=ctx.createLinearGradient(0,y-25,0,y+h);g.addColorStop(0,'rgba(14,31,23,0.86)');g.addColorStop(1,'rgba(14,31,23,0.66)');ctx.fillStyle=g;ctx.fillRect(0,y-25,W,h);ctx.textAlign='center';ctx.textBaseline='top';ctx.fillStyle='#ffffff';ctx.font=`600 ${size}px T3Sans`;rows.forEach((row,i)=>{ctx.save();ctx.globalAlpha=row.progress.opacity;ctx.beginPath();ctx.rect(0,y+i*gap,W*row.progress.reveal,gap);ctx.clip();ctx.fillText(row.text,W/2,y+i*gap);ctx.restore();});ctx.restore();}
// Cassures T3 reconstituées à partir du film de référence ; repères exprimés sur 30 s.
const snap=document=>new OffscreenCanvas(W,H), premiereVue=snap();let premierePrete=false;
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
function fondT3(ctx){
 const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#f4f0df');g.addColorStop(1,'#e4ebd9');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.save();ctx.strokeStyle='rgba(148,158,133,.12)';ctx.lineWidth=1;for(let n=0;n<9;n++){ctx.beginPath();ctx.moveTo(425+n*5,-30);ctx.bezierCurveTo(400+n*5,210,555+n*5,225,520+n*5,475);ctx.stroke();ctx.beginPath();ctx.moveTo(165+n*5,1050);ctx.bezierCurveTo(195+n*5,900,210+n*5,840,145+n*5,760);ctx.stroke()}ctx.restore();
}
function cadre(ctx,src,x,y,w,h){
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();let k=Math.max(w/W,h/H),dx=x+(w-W*k)/2,dy=y+(h-H*k)/2;
 if(src instanceof OffscreenCanvas)ctx.drawImage(src,dx,dy,W*k,H*k);else src.draw(ctx,dx,dy,W*k,H*k);ctx.restore();
}
function dessinerT3(ctx,s,frame,total,index,local){
 const sec=frame/FPS*30/(total/FPS);
 if(index===0&&local%12===0){drawVideo(premiereVue.getContext('2d'),s);premierePrete=true;}
 if(sec<3.65){drawVideo(ctx,s);return;}
 if(sec<4.55){let u=smooth((sec-3.65)/.9);fondT3(ctx);let x=50*u,y=240*u,w=W-100*u,h=H-400*u;cadre(ctx,s,x,y,w,h);return;}
 if(sec<9.45){fondT3(ctx);cadre(ctx,s,50,240,620,800);return;}
 if(sec<11.30){
  fondT3(ctx);let u=smooth((sec-9.45)/.35);let boxes=[[-95,340,145,525],[50,275,155,645],[211,205,425,760],[642,290,140,610],[785,350,130,500]];
  for(let j=0;j<boxes.length;j++){let [x,y,w,h]=boxes[j],shift=(1-u)*(j-2)*120;cadre(ctx,s,x+shift,y,w,h)}return;
 }
 if(sec<20.55){drawVideo(ctx,s);return;}
 if(sec<24.80){
  fondT3(ctx);let u=smooth((sec-20.55)/.40),h1=320*u,h2=320*u;
  if(premierePrete&&h1>1)cadre(ctx,premiereVue,55,420-h1/2,610,h1);
  if(h2>1)cadre(ctx,s,55,860-h2/2,610,h2);
  if(sec>24.5){ctx.save();ctx.globalAlpha=smooth((sec-24.5)/.30);drawVideo(ctx,s);ctx.restore()}return;
 }
 drawVideo(ctx,s);
}
function visual(ctx,s,fiche,index,local,sceneLength,subs,frame,contrat,total){dessinerT3(ctx,s,frame,total,index,local);const t=local/FPS,d=sceneLength/FPS,fade=Math.min(1,t/.22,(d-t)/.22);ctx.save();ctx.globalAlpha=Math.max(0,1-fade)*.42;ctx.fillStyle='#16372a';ctx.fillRect(0,0,W,H);ctx.restore();const scene=contrat.scenes[index];let answers=scene.reponses_affichees.map((k,i)=>({text:k==='cible'&&fiche[k]?'WhatsApp : '+fiche[k]:fiche[k],progress:(()=>{const progress=answerProgress(local,sceneLength,index===3?{...scene.animation_reponses,fin_fraction:1}:scene.animation_reponses,i);if(index===3&&progress.visible)progress.opacity=1;return progress;})()}));
 // Réponses du client animées en bas ; transcription éventuelle, distincte, en haut.
 panel(ctx,answers,980,{size:44,maxLines:9});
 let active=(subs||[]).find(s=>s.start<=frame/FPS && frame/FPS<s.end);if(active)panel(ctx,[{text:active.text,progress:{visible:true,reveal:1,opacity:1}}],80,{size:38,maxLines:4});
}
self.onmessage=async({data})=>{let out,inputs=[];try{
 let {plan,files,fiche,subtitles=[],audio,credit,contrat}=data;
 validateAnswerAnimation(contrat);
 const allowed=['nom','service','outil','lieu','prix','cible'];if(contrat?.template_id!=='COIFFURE-T3'||contrat.media?.fps!==FPS||contrat.media?.largeur!==W||contrat.media?.hauteur!==H||contrat.media?.images_max_sans_audio!==900||contrat.media?.images_max_avec_audio!==899||!Array.isArray(contrat.scenes)||contrat.scenes.length!==4||contrat.scenes.some((s,i)=>s.id!==ids[i]||!Array.isArray(s.reponses_affichees)||s.reponses_affichees.some(k=>!allowed.includes(k))))throw Error('Contrat des scènes invalide.');
 if(!plan||plan.fps!==FPS||!Array.isArray(plan.scenes)||plan.scenes.length!==4||plan.totalImages<=0||plan.totalImages>900)throw Error('Plan de montage invalide.');
 let previous=0;for(let i=0;i<4;i++){let p=plan.scenes[i];if(p.id!==ids[i]||!Number.isInteger(p.images)||p.images<1||p.debutImage!==previous||p.finImage!==previous+p.images)throw Error('Plan de scènes incohérent.');previous=p.finImage;}if(previous!==plan.totalImages)throw Error('Durée du plan incohérente.');
 let endPrevious=0;for(const s of subtitles){if(typeof s.text!=='string'||!s.text.trim()||!Number.isFinite(s.start)||!Number.isFinite(s.end)||s.start<endPrevious||s.end<=s.start||s.end>plan.totalImages/FPS)throw Error('Sous-titres invalides.');endPrevious=s.end;}
 if(audio&&plan.totalImages>contrat.media.images_max_avec_audio)throw Error('Avec le son, ce montage dépasse la limite de sécurité du fichier final. Les prises ne seront pas coupées.');if(!fiche?.nom||!fiche?.service)throw Error('Fiche incomplète.');if(audio&&(!audio.left||!audio.right||audio.left.length!==plan.totalImages*1600||audio.right.length!==plan.totalImages*1600))throw Error('Audio et montage désynchronisés.');
 const face=new FontFace('T3Sans','url(Manrope.ttf)');await face.load();self.fonts.add(face);
 const support=await VideoEncoder.isConfigSupported({codec:'avc1.420020',width:W,height:H,framerate:FPS,bitrate:5200000,avc:{format:'avc'}});if(!support.supported)throw Error('Encodage vidéo indisponible.');
 let views=[];for(let i=0;i<4;i++){const file=files[ids[i]];if(!(file instanceof Blob)||!file.size||file.size>48*1024*1024)throw Error('Prise absente ou trop lourde.');let input=new Input({source:new BlobSource(file),formats:[MP4,QTFF,WEBM]});inputs.push(input);let video=await input.getPrimaryVideoTrack();if(!video||!await video.canDecode())throw Error('Prise illisible.');let start=await video.getFirstTimestamp(),end=await video.computeDuration();if(Math.floor((end-start)*FPS+0.00001)!==plan.scenes[i].images)throw Error('La durée réelle de la prise ne correspond pas au plan : aucune coupe automatique.');views.push({video,start});}
 const canvas=new OffscreenCanvas(W,H),ctx=canvas.getContext('2d',{alpha:false});ctx.imageSmoothingEnabled=true;const target=new BufferTarget();out=new Output({format:new Mp4OutputFormat({fastStart:'in-memory'}),target});const vs=new CanvasSource(canvas,{codec:'avc',fullCodecString:'avc1.420020',bitrate:5200000,keyFrameInterval:2,latencyMode:'quality'});out.addVideoTrack(vs,{frameRate:FPS});let as;if(audio){registerAacEncoder();as=new AudioSampleSource({codec:'aac',bitrate:160000});out.addAudioTrack(as)}out.setMetadataTags({title:'COIFFURE-T3',comment:credit||'Contrôle muet'});await out.start();let written=0,audioPos=0;
 for(let i=0;i<4;i++){const p=plan.scenes[i],v=views[i];const times=function*(){for(let j=0;j<p.images;j++)yield v.start+(j+.18)/FPS};const it=new VideoSampleSink(v.video).samplesAtTimestamps(times())[Symbol.asyncIterator]();try{for(let j=0;j<p.images;j++){let row=await it.next(),sample=row.value;if(row.done||!sample)throw Error('Une image manque dans une prise.');try{visual(ctx,sample,fiche,i,j,p.images,subtitles,written,contrat,plan.totalImages);await vs.add(written/FPS,1/FPS);}finally{sample.close()}written++;if(as&&(written%30===0||written===plan.totalImages)){let end=written*1600;while(audioPos<end){let len=Math.min(48000,end-audioPos),pcm=new Float32Array(len*2);pcm.set(audio.left.subarray(audioPos,audioPos+len),0);pcm.set(audio.right.subarray(audioPos,audioPos+len),len);let a=new AudioSample({format:'f32-planar',sampleRate:48000,numberOfChannels:2,timestamp:audioPos/48000,data:pcm});await as.add(a);a.close();audioPos+=len;}}if(written%30===0)self.postMessage({stage:'encode',completed:written,total:plan.totalImages});}}finally{await it.return?.();}}
 vs.close();as?.close();await out.finalize();if(written!==plan.totalImages||!target.buffer||target.buffer.byteLength<15000)throw Error('Export incomplet.');self.postMessage({stage:'done',buffer:target.buffer},[target.buffer]);
 }catch(e){if(out)await out.cancel().catch(()=>{});self.postMessage({stage:'error',message:e?.message||'Le montage a échoué.'})}finally{inputs.forEach(m=>m.dispose())}};
