'use strict';
(async()=>{const $=id=>document.getElementById(id), key=document.body.dataset.hpCollection==='corporate'?'detleng.hp.speaking-studio.corporate.v1':'detleng.hp.speaking-studio.v1';const expectedGroups=Number(document.body.dataset.hpGroupCount||20);let groups, all;try{const r=await fetch('curriculum.json');if(!r.ok)throw Error('HTTP '+r.status);groups=await r.json();all=groups.flatMap(g=>g.sentences.map(s=>({...s,group:g.id,title:g.title})));if(groups.length!==expectedGroups||groups.some(g=>g.sentences.length!==25)||all.length!==expectedGroups*25||new Set(all.map(s=>s.id)).size!==all.length)throw Error('Invalid curriculum');}catch(e){$('sentence').textContent='Curriculum could not load. Open this site through HTTP and refresh.';return;}
let state={target:10,done:[],days:{},saved:[],notes:{},current:1};try{const x=JSON.parse(localStorage.getItem(key));if(x&&typeof x==='object'){state={...state,...x};if(![5,10,25].includes(state.target))state.target=10;for(const k of ['done','saved'])if(!Array.isArray(state[k]))state[k]=[];for(const k of ['days','notes'])if(!state[k]||typeof state[k]!=='object')state[k]={};}}catch{}let pos=Math.max(0,all.findIndex(s=>s.id===state.current)), hidden=false, reviewing=false;const colors=['#153d39','#234678','#773049','#59408a','#86421e','#145b64','#394b24'];
const date=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};function save(){try{localStorage.setItem(key,JSON.stringify(state));}catch{$('status').textContent='Browser storage unavailable. Export progress before leaving.';}}/* DeTLeng Smart Listening v1 — inserted inside existing studio closure. */
let speechRun=0, activeUtterance=null, speechMode='', activeGroup=null;
const synth=window.speechSynthesis;
const settingsKey='detleng.hp.listening.v1';
let listeningPrefs={};
try{listeningPrefs=JSON.parse(localStorage.getItem(settingsKey))||{};}catch{}
function rememberListening(field){try{const current=JSON.parse(localStorage.getItem(settingsKey))||{};localStorage.setItem(settingsKey,JSON.stringify({...current,[field]:listeningPrefs[field]}));}catch{}}
function stop(){
  ++speechRun; speechMode='';window.HPPlaybackWake?.set("communication-studio",false); activeGroup=null; activeUtterance=null;
  if(synth)synth.cancel();
  if($('speech-stop'))$('speech-stop').disabled=true;
  if($('speech-count'))$('speech-count').textContent='Ready';
}
function initListening(){
  const voice=$('speech-voice');const speed=$('speed');if(['0.75','0.9','1'].includes(String(listeningPrefs.speed)))speed.value=String(listeningPrefs.speed);speed.addEventListener('change',()=>{listeningPrefs.speed=speed.value;rememberListening('speed');});
  function refreshVoices(){
    const voices=synth?synth.getVoices().filter(v=>/^en(?:[-_]|$)/i.test(v.lang)):[];
    const wanted=listeningPrefs.voice||'';
    voice.replaceChildren(new Option('Automatic English',''));
    voices.forEach(v=>voice.add(new Option(`${v.lang} · ${v.name}`,v.voiceURI)));
    if(voices.some(v=>v.voiceURI===wanted))voice.value=wanted;
    else voice.value=(voices.find(v=>/^en[-_]US$/i.test(v.lang)&&/^Microsoft Brian Online \(Natural\)(?:$|\s*-)/i.test(v.name))||voices.find(v=>/^en[-_]GB$/i.test(v.lang))||voices.find(v=>v.default)||voices[0])?.voiceURI||'';
  }
  refreshVoices(); if(synth)synth.addEventListener('voiceschanged',refreshVoices);
  voice.onchange=()=>{listeningPrefs.voice=voice.value;rememberListening('voice');};
  for(const scope of ['single','group']){
    const select=$(`repeat-${scope}`), custom=$(`custom-${scope}`);
    const sync=()=>{custom.hidden=select.value!=='custom';};
    select.onchange=sync;sync();
  }
  $('translate-lang').value=listeningPrefs.language||'ur';
  if(!$('translate-lang').value)$('translate-lang').value='ur';
  $('translate-lang').onchange=()=>{listeningPrefs.language=$('translate-lang').value;rememberListening('language');};
  $('listen').onclick=()=>playListening(false);
  $('listen-group').onclick=()=>{playListening(true);if(speechMode==='group'&&!immersive)void enterImmersive();}; /* Academy Group Fullscreen v1 */
  $('speech-stop').onclick=()=>{stop();$('status').textContent='Listening stopped.';};
  $('translate-group').onclick=()=>{
    const text=groupText();const lang=$('translate-lang').value;
    const url=new URL('https://translate.google.com/');
    url.search=new URLSearchParams({sl:'en',tl:lang,text,op:'translate'}).toString();
    if(text.length>5000||url.href.length>7500){$('status').textContent='Group is too long for reliable direct transfer. Use Copy group, then paste into Google Translate.';window.open(`https://translate.google.com/?sl=en&tl=${encodeURIComponent(lang)}&op=translate`,'_blank','noopener,noreferrer');return;}
    window.open(url.href,'_blank','noopener,noreferrer');
    $('status').textContent='Google Translate requested in a new tab. If transfer fails, use Copy group.';
  };
  $('copy-group').onclick=async()=>{
    const text=groupText();try{await navigator.clipboard.writeText(text);$('status').textContent='25 sentences copied.';}catch{const t=document.createElement('textarea');t.value=text;t.readOnly=true;document.body.append(t);t.select();let ok=false;try{ok=document.execCommand('copy');}catch{}if(ok){t.remove();$('status').textContent='25 sentences copied.';}else{t.setAttribute('aria-label','Group text — copy manually');t.style.cssText='position:fixed;inset:10%;width:80%;height:65%;z-index:9999;background:white;color:black';const b=document.createElement('button');b.textContent='Close copy panel';b.style.cssText='position:fixed;bottom:5%;left:10%;z-index:10000';b.onclick=()=>{t.remove();b.remove();};document.body.append(b);$('status').textContent='Select and copy the group text manually.';}}};
  if(!synth||!window.SpeechSynthesisUtterance){for(const id of ['listen','listen-group','speech-voice','speech-stop'])$(id).disabled=true;}
}
function groupText(){return all.filter(s=>s.group===all[pos].group).map(s=>s.text).join('\n');}
function playListening(groupMode){
  if(!synth||!window.SpeechSynthesisUtterance){$('status').textContent='Speech playback is unavailable in this browser.';return;}
  const scope=groupMode?'group':'single';const selected=$(`repeat-${scope}`).value;
  const rounds=Number(selected==='custom'?$(`custom-${scope}`).value:selected);
  if(!Number.isInteger(rounds)||rounds<1||rounds>100){$('status').textContent='Enter a whole number from 1 to 100.';return;}
  const each=groupMode?Number($('repeat-single').value==='custom'?$('custom-single').value:$('repeat-single').value):1;
  if(!Number.isInteger(each)||each<1||each>100){$('status').textContent='Enter 1–100 sentence repetitions.';return;}
  stop();const token=speechRun;const list=groupMode?all.filter(s=>s.group===all[pos].group):[all[pos]];
  const rate=Number($('speed').value)||1;const voice=synth.getVoices().find(v=>v.voiceURI===$('speech-voice').value)||synth.getVoices().find(v=>/^en[-_]US$/i.test(v.lang)&&/^Microsoft Brian Online \(Natural\)(?:$|\s*-)/i.test(v.name))||synth.getVoices().find(v=>/^en[-_]GB$/i.test(v.lang))||synth.getVoices().find(v=>/^en(?:[-_]|$)/i.test(v.lang));
  speechMode=scope;window.HPPlaybackWake?.set("communication-studio",true);activeGroup=groupMode?list[0].group:null;$('speech-stop').disabled=false;
  if(groupMode){reviewing=false;hidden=false;}
  let index=0,round=1,repeat=1;
  function next(){
    if(token!==speechRun)return;
    if(round>rounds){stop();$('speech-count').textContent='Complete';$('status').textContent=`Listening complete: ${list.length*rounds*each} readings.`;return;}
    const s=list[index];if(groupMode){pos=all.findIndex(x=>x.id===s.id);render();}
    $('speech-count').textContent=groupMode?`${index+1}/${list.length} · Each ${repeat}/${each} · Round ${round}/${rounds}`:`Repeat ${round}/${rounds}`;
    const u=new SpeechSynthesisUtterance(s.text);activeUtterance=u;u.lang=voice?.lang||'en-GB';if(voice)u.voice=voice;u.rate=rate;
    u.onend=()=>{if(token!==speechRun)return;activeUtterance=null;if(++repeat>each){repeat=1;index++;if(index===list.length){index=0;round++;}}next();};
    u.onerror=()=>{if(token!==speechRun)return;stop();$('status').textContent='Speech playback interrupted or unavailable. Press Listen to retry.';};
    try{synth.speak(u);}catch{if(token===speechRun){stop();$('status').textContent='Speech playback unavailable.';}}
  }
  next();
}function pool(){return reviewing?all.filter(s=>state.saved.includes(s.id)):all;}function stats(){const done=new Set(state.done);const today=new Set(Array.isArray(state.days[date()])?state.days[date()]:[]).size;$('today').textContent=`${today} / ${state.target}`;$('daily').max=state.target;$('daily').value=today;$('total').textContent=`${done.size} / ${all.length}`;$('overall').max=all.length;$('overall').value=done.size;$('completed').textContent=`${groups.filter(g=>g.sentences.every(s=>done.has(s.id))).length} / ${groups.length}`;$('cycle').textContent=`${Math.ceil(all.length/state.target)}-day first cycle at ${state.target} per day`;$('groups').replaceChildren(...groups.map(g=>{const b=document.createElement('button');b.textContent=`${String(g.id).padStart(2,'0')} · ${g.title}`;b.setAttribute('aria-current',String(all[pos].group===g.id));const sub=document.createElement('small');sub.textContent=`${g.sentences.filter(s=>done.has(s.id)).length}/25 practised`;b.append(sub);b.onclick=()=>{reviewing=false;go((g.id-1)*25);};return b;}));}
function render(){const s=all[pos];state.current=s.id;$('topic').textContent=`GROUP ${String(s.group).padStart(2,'0')} · ${s.title}`;$('sentence').textContent=hidden?'Speak the sentence from memory.':s.text;$('position').textContent=`${s.id} / ${all.length} · ${((s.id-1)%25)+1} / 25`;$('stage').style.background=colors[pos%colors.length];$('hide').textContent=hidden?'Reveal sentence':'Hide sentence';$('star').textContent=state.saved.includes(s.id)?'★ Saved — remove':'☆ Save for review';$('mark').textContent=state.done.includes(s.id)?'✓ Practise again today':'✓ Mark as practised';$('notes').value=state.notes[s.id]||'';const list=pool(), i=list.findIndex(x=>x.id===s.id);$('prev').disabled=i<=0;$('next').disabled=i<0||i>=list.length-1;$('review').textContent=reviewing?'Exit saved review':`Review saved (${state.saved.length})`;stats();save();}function go(n){stop();pos=Math.min(all.length-1,Math.max(0,n));hidden=false;render();}function move(d){const list=pool(),i=list.findIndex(s=>s.id===all[pos].id);if(list[i+d])go(list[i+d].id-1);}
$('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);$('target').value=state.target;$('target').onchange=()=>{state.target=Number($('target').value);stats();save();};$('resume').onclick=()=>{reviewing=false;const s=all.find(s=>!state.done.includes(s.id));go(s?s.id-1:0);};$('random').onclick=()=>{reviewing=false;go(Math.floor(Math.random()*all.length));};$('hide').onclick=()=>{hidden=!hidden;render();};$('star').onclick=()=>{const id=all[pos].id;state.saved=state.saved.includes(id)?state.saved.filter(x=>x!==id):[...state.saved,id];if(reviewing&&!state.saved.includes(id)){reviewing=false;}render();};$('review').onclick=()=>{if(reviewing){reviewing=false;render();}else if(state.saved.length){reviewing=true;go(pool()[0].id-1);}else $('status').textContent='Save a sentence first to build your review list.';};$('mark').onclick=()=>{const id=all[pos].id;state.done=[...new Set([...state.done,id])];state.days[date()]=[...new Set([...(Array.isArray(state.days[date()])?state.days[date()]:[]),id])];render();$('status').textContent=state.days[date()].length>=state.target?'Daily goal reached! Keep practising if you wish.':'Practice saved. Move forward when ready.';};$('notes').oninput=()=>{state.notes[all[pos].id]=$('notes').value;save();};/* DeTLeng Studio Immersive v3 */
let immersive=false,immersiveOwned=false,immersivePending=false;
const immersiveBar=document.createElement('div');immersiveBar.id='hp-immersive-bar';immersiveBar.hidden=true;
const immersiveToggle=document.createElement('button'),immersiveExit=document.createElement('button'),immersiveStop=document.createElement('button'),immersivePlay=document.createElement('button'),immersiveCount=document.createElement('span');
for(const b of [immersiveToggle,immersiveExit,immersiveStop,immersivePlay])b.type='button';
immersiveToggle.textContent='Show controls';immersiveExit.textContent='Exit';immersiveStop.textContent='Stop';immersivePlay.textContent='Group';immersiveCount.setAttribute('aria-live','off');immersiveBar.append(immersiveToggle,immersivePlay,immersiveStop,immersiveExit,immersiveCount);document.body.append(immersiveBar);
immersiveToggle.onclick=()=>{const v=document.body.classList.toggle('hp-immersive-controls');immersiveToggle.textContent=v?'Hide controls':'Show controls';};
immersiveStop.onclick=()=>stop();immersivePlay.onclick=()=>playListening(true);
function leaveImmersive(exit=true){if(!immersive)return;immersive=false;document.body.classList.remove('hp-immersive','hp-immersive-controls');immersiveBar.hidden=true;immersiveToggle.textContent='Show controls';stop();const owned=immersiveOwned;immersiveOwned=false;if(exit&&owned&&document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{});$('full').focus();}
immersiveExit.onclick=()=>leaveImmersive();
async function enterImmersive(){if(immersive){leaveImmersive();return;}immersive=true;document.body.classList.add('hp-immersive');immersiveBar.hidden=false;immersiveToggle.focus();if(!document.fullscreenElement&&document.documentElement.requestFullscreen){immersivePending=true;try{await document.documentElement.requestFullscreen();if(immersive)immersiveOwned=true;else if(document.fullscreenElement===document.documentElement)await document.exitFullscreen();}catch{}finally{immersivePending=false;}}}
document.addEventListener('fullscreenchange',()=>{if(immersive&&immersiveOwned&&!document.fullscreenElement&&!immersivePending)leaveImmersive(false);});
document.addEventListener('keydown',e=>{if(immersive&&e.key==='Escape'){e.preventDefault();leaveImmersive();}});
new MutationObserver(()=>{immersiveCount.textContent=$('speech-count').textContent;}).observe($('speech-count'),{childList:true,characterData:true,subtree:true});immersiveCount.textContent=$('speech-count').textContent;
$('full').onclick=enterImmersive;$('export').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));a.download=document.body.dataset.hpCollection==='corporate'?'detleng-corporate-speaking-progress.json':'detleng-speaking-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};$('reset').onclick=()=>{if(confirm('Reset all studio progress, saved sentences and notes on this browser?')){state={target:state.target,done:[],days:{},saved:[],notes:{},current:1};reviewing=false;go(0);}};document.addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT|BUTTON|A/.test(e.target.tagName)||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1);}});window.addEventListener('pagehide',stop);$('exit').onclick=e=>{if(window.parent!==window&&window.parent.location.origin===location.origin){const d=window.parent.document.getElementById('hp-studio-dialog');if(d?.open){e.preventDefault();stop();d.close();}}};initListening();render();})();
