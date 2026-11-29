from playwright.sync_api import sync_playwright
from pathlib import Path
import json,subprocess,os,sys,tempfile
ROOT=os.environ.get('URL_GABARITS','http://127.0.0.1:8600/').rstrip('/')+'/'
CHROME=os.environ.get('CHROMIUM')
base=Path(os.environ.get('EXTRACTIONS',Path(__file__).resolve().parents[1])).resolve()
tmp=Path(tempfile.mkdtemp(prefix='gabarits-synth-'));short=tmp/'prises';long=tmp/'longues';short.mkdir();long.mkdir();output=Path(os.environ.get('SORTIE_RENDUS',tmp/'rendus'));output.mkdir(parents=True,exist_ok=True)
for i,color in enumerate(('blue','green','orange','purple'),1):
 for folder,duration in ((short,4.5),(long,6 if i==1 else 7)):
  subprocess.run(['ffmpeg','-v','error','-y','-f','lavfi','-i',f'color=c={color}:s=360x640:r=30:d={duration}','-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart',str(folder/f'S{i}.mp4')],check=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(**({'executable_path':CHROME} if CHROME else {}),args=['--no-sandbox','--autoplay-policy=no-user-gesture-required','--disable-dev-shm-usage'])
 context=browser.new_context(viewport={'width':390,'height':820},accept_downloads=True);p=context.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 # T1 puis T2 dans le même contexte et la même origine que T3/T4.
 for n in (1,2):
  p.goto(ROOT+f'T{n}/');p.wait_for_selector('html[data-t1-ready=yes]' if n==1 else 'html[data-ready=yes]')
  if n==1:
   fields={'salon':'Studio exemple','service':'Soin exemple','ville':'Ville fictive','prix':'5000 FCFA'}
  else:
   fields={'salon':'Studio exemple','service':'soin exemple','outil':'outil exemple','ville':'Ville fictive','prix':'5000 FCFA'}
  for k,val in fields.items():p.locator('#'+k).fill(val)
  if n==1:
   p.locator('#checkedCase').check();p.locator('input[name=source][value=client]').check()
  else:
   p.locator('#metier').select_option('maquillage');p.locator('#checkedCase').check()
  p.click('#startTest');p.wait_for_selector('html[data-t1-ready=yes]' if n==1 else 'html[data-ready=yes]')
  clips=[long/f'S{i}.mp4' for i in range(1,5)]
  for i in range(1,5):
   p.wait_for_function('(s)=>document.querySelector("#app").dataset.prise===s && document.querySelector("#app").dataset.state==="A"',arg='S'+str(i));ctx=p.locator('#caseContext').inner_text();assert fields['service'] in ctx;print('T',n,'S',i,'A',ctx,flush=True)
   p.locator('#takeFile').set_input_files(str(clips[i-1]));p.wait_for_function('document.querySelector("#app").dataset.state==="B"',timeout=60000);p.locator('#cam').evaluate('v=>{v.playbackRate=8;v.play().catch(()=>{})}');p.wait_for_function('document.querySelector("#app").dataset.state==="C" && !document.querySelector("#next").disabled',timeout=60000);p.click('#next')
  if n==1:
   p.wait_for_function("document.querySelector('#montageHeading').textContent==='Montage prêt' || document.querySelector('#montageHeading').textContent==='Le rendu n’a pas abouti'",timeout=300000)
   assert p.locator('#montageHeading').inner_text()=='Montage prêt',p.locator('#montageStatus').inner_text();p.click('#montageGo');p.wait_for_selector('#adwrap.on');p.click('#adClose');p.wait_for_selector('#panelEnd.on')
  else:
   p.wait_for_selector('#panelVoice.on');p.click('#voiceContinue');p.wait_for_function("!document.querySelector('#resultPage').hidden || document.querySelector('#montageHeading').textContent==='Le montage n’a pas abouti'",timeout=300000);assert not p.locator('#resultPage').is_hidden(),p.locator('#montageStatus').inner_text()
  state=p.evaluate("JSON.parse(localStorage.getItem('vv-musique-commune-v1'))");assert state['last_successful_music_id']==['t1_music_239426','t1_music_464383'][n-1],state;assert state['successful_render_count']==n
  print('T',n,'ETAT',json.dumps(state),flush=True)
  with p.expect_download(timeout=60000) as ev:p.click('#endDownload')
  out=output/f'Rendu-T{n}.mp4';raw=out;ev.value.save_as(raw)
  subprocess.run(['ffmpeg','-v','error','-i',str(out),'-f','null','-'],check=True);print('T',n,'décodage OK',flush=True)
 for n in (3,4):
  p.goto(ROOT+f'T{n}/coiffure-t{n}/');p.wait_for_function("!document.querySelector('#continuer').disabled",timeout=30000)
  if n==3:
   v={'nom':'Studio exemple','service':'soin exemple','outil':'outil exemple','lieu':'Ville fictive','prix':'5000 FCFA'}; D=short
  else:
   v={'nom':'Studio exemple','service':'soin exemple','geste':'clients','detail':'Résultat exemple','lieu':'Ville fictive','prix':'5000','devise':'FCFA'}; D=short
  for k,val in v.items():p.locator('[name='+k+']').fill(val)
  if n==4:
   p.select_option('[name=action]','rendez_vous');p.select_option('[name=type_prix]','exact');p.check('#prixOk');p.check('#actionOk')
  p.click('#continuer');p.locator('#captureStart').click();f=p.frame_locator('#captureFrame');f.locator('html[data-ready=yes]').wait_for(timeout=30000)
  for i in range(1,5):
   f.locator(f'#app[data-state=A][data-prise=S{i}]').wait_for(timeout=30000);text=f.locator('#caseContext').inner_text();print('T',n,'S',i,'A',text,flush=True)
   f.locator('#takeFile').set_input_files(str(D/f'S{i}.mp4'));f.locator(f'#app[data-state=B][data-prise=S{i}]').wait_for(timeout=30000);f.locator('#cam').evaluate('v=>{v.playbackRate=8;v.play().catch(()=>{})}');f.locator(f'#app[data-state=C][data-prise=S{i}]').wait_for(timeout=30000);f.locator('#replay').evaluate('v=>{v.currentTime=.5;v.play().catch(()=>{})}');f.locator('#next:not([disabled])').wait_for(timeout=30000);f.locator('#next').click()
  p.locator('#export:not([hidden])').wait_for(timeout=30000);p.select_option('#voiceMode','aucune');p.click('#rendre');p.wait_for_function("!document.querySelector('#alert').hidden || !document.querySelector('#resultat').hidden",timeout=600000)
  assert p.locator('#alert').is_hidden(),p.locator('#alert').inner_text()
  state=p.evaluate("JSON.parse(localStorage.getItem('vv-musique-commune-v1'))")
  expected=['t1_music_406552','t1_music_178406'][n-3];assert state['last_successful_music_id']==expected,state;assert state['successful_render_count']==n,state
  print('T',n,'musique',p.locator('#credit').inner_text(),'; ETAT',json.dumps(state),flush=True)
  with p.expect_download(timeout=60000) as ev:p.click('#dl')
  out=output/f'Rendu-T{n}.mp4';ev.value.save_as(out);subprocess.run(['ffmpeg','-v','error','-i',str(out),'-f','null','-'],check=True)
  print('T',n,'décodage OK',out.stat().st_size,'octets',flush=True)
 assert not errors,errors;browser.close()
print('OK : T1→T2→T3→T4, origine commune, quatre rendus avec musiques communes successives',flush=True)
