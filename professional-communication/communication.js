(()=>{'use strict';
const groups=window.HPProfessionalGroups,grid=document.getElementById('hp-pro-groups'),reader=document.getElementById('hp-pro-reader'),status=document.getElementById('hp-pro-status');
const expectedGroups=Number(document.body.dataset.hpGroupCount||20);
if(!Array.isArray(groups)||groups.length!==expectedGroups||groups.some(g=>g.sentences.length!==25)||new Set(groups.flatMap(g=>g.sentences)).size!==expectedGroups*25){status.textContent='The sentence collection is incomplete.';return;}
let opener=null,oldOverflow='',ownsFullscreen=false,active=0;
function make(tag,cls,txt){const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el;}
async function full(){if(document.fullscreenElement)return;try{const root=document.documentElement;if(root.requestFullscreen){await root.requestFullscreen();if(reader.open)ownsFullscreen=true;else if(document.fullscreenElement===root)await document.exitFullscreen();}}catch{status.textContent='Browser fullscreen is unavailable; the reading view still fills the window.';}}
function openRead(group,i,button){if(reader.open)return;active=i;opener=button;document.getElementById('hp-pro-reader-label').textContent=`GROUP ${String(i+1).padStart(2,'0')} · 25 sentences`;document.getElementById('hp-pro-reader-title').textContent=group.title;document.getElementById('hp-pro-lines').replaceChildren(...group.sentences.map(s=>make('p','',s)));oldOverflow=document.body.style.overflow;document.body.style.overflow='hidden';reader.showModal();reader.scrollTop=0;document.getElementById('hp-pro-close').focus();full();readStart(group);}
function openCinema(group,i,button){active=i;if(typeof window.HPProfessionalCinemaOpen!=='function'){status.textContent='Sentence Cinema is still loading. Please try again.';return;}status.textContent='';readStop();window.HPProfessionalCinemaOpen(group.sentences,button);}
/* DeTLeng Read All Auto Listening v2 */
const readSynth=window.speechSynthesis, readKey='detleng.hp.listening.v1';
let readToken=0, readUtterance=null, readRunning=false;
const readPrefs=()=>{try{return JSON.parse(localStorage.getItem(readKey))||{};}catch{return {};}};
function readSave(p){try{localStorage.setItem(readKey,JSON.stringify({...readPrefs(),...p}));}catch{}}
const readBar=make('div','hp-read-settings');readBar.setAttribute('aria-label','Read All listening settings');
function readSelect(label, options){const s=make('select','');s.setAttribute('aria-label',label);s.title=label;for(const [v,t] of options){const o=make('option','',t);o.value=v;s.append(o);}return s;}
const readRounds=readSelect('Read All repetitions',[['1','1'],['2','2'],['3','3'],['5','5'],['7','7'],['custom','Custom']]);
const readCustom=make('input','');readCustom.type='number';readCustom.min='1';readCustom.max='100';readCustom.step='1';readCustom.setAttribute('aria-label','Custom repetitions');
/* DeTLeng Dual Repetition v4 */
const eachRead=readSelect('Each sentence repetitions',[['1','1'],['2','2'],['3','3'],['5','5'],['7','7'],['custom','Custom']]);
const eachCustom=make('input','');eachCustom.type='number';eachCustom.min='1';eachCustom.max='100';eachCustom.step='1';eachCustom.setAttribute('aria-label','Custom sentence repetitions');
const readVoice=readSelect('English voice',[['','Automatic English']]);
const readSpeed=readSelect('Voice speed',[['0.75','Slow'],['0.9','Clear'],['1','Natural']]);
readBar.append(make('span','','Each sentence'),eachRead,eachCustom,make('span','','Group rounds'),readRounds,readCustom,readVoice,readSpeed);grid.before(readBar);
const readControls=make('div','hp-read-player'),readPlay=make('button','','▶ Listen'),readStopButton=make('button','','■ Stop'),readCount=make('span','','Ready');
readPlay.type=readStopButton.type='button';readCount.setAttribute('role','status');readControls.append(readPlay,readStopButton,readCount);reader.querySelector('.hp-pro-toolbar').append(readControls);
function readRefreshVoices(){const wanted=readPrefs().voice||'';const voices=readSynth?readSynth.getVoices().filter(v=>/^en(?:[-_]|$)/i.test(v.lang)):[];readVoice.replaceChildren();for(const [v,t] of [['','Automatic English'],...voices.map(v=>[v.voiceURI,`${v.lang} · ${v.name}`])]){const o=make('option','',t);o.value=v;readVoice.append(o);}if(voices.some(v=>v.voiceURI===wanted))readVoice.value=wanted;else readVoice.value='';}
function readRefreshSettings(){const p=readPrefs();eachRead.value=['1','2','3','5','7','custom'].includes(p.eachRead)?p.eachRead:'1';eachCustom.value=String(p.eachCustom||10);eachCustom.hidden=eachRead.value!=='custom';readRounds.value=['1','2','3','5','7','custom'].includes(p.readRounds)?p.readRounds:'1';readCustom.value=String(p.readCustom||10);readCustom.hidden=readRounds.value!=='custom';readSpeed.value=['0.75','0.9','1'].includes(String(p.speed))?String(p.speed):'0.9';readRefreshVoices();}
readRefreshSettings();readSynth?.addEventListener('voiceschanged',readRefreshVoices);
window.addEventListener('storage',e=>{if(e.key===readKey&&!reader.open)readRefreshSettings();});
eachRead.onchange=()=>{eachCustom.hidden=eachRead.value!=='custom';readSave({eachRead:eachRead.value});};eachCustom.onchange=()=>readSave({eachCustom:eachCustom.value});readRounds.onchange=()=>{readCustom.hidden=readRounds.value!=='custom';readSave({readRounds:readRounds.value});};readCustom.onchange=()=>readSave({readCustom:readCustom.value});readVoice.onchange=()=>readSave({voice:readVoice.value});readSpeed.onchange=()=>readSave({speed:readSpeed.value});
function readStop(message='Ready'){const wasRunning=readRunning;++readToken;readRunning=false;readUtterance=null;if(wasRunning&&readSynth)readSynth.cancel();reader.querySelectorAll('.hp-read-current').forEach(el=>{el.classList.remove('hp-read-current');el.removeAttribute('aria-current');});readStopButton.disabled=true;readCount.textContent=message;}
function readStart(group){readStop();if(!readSynth||!window.SpeechSynthesisUtterance){readCount.textContent='Audio unavailable in this browser.';return;}
const rounds=Number(readRounds.value==='custom'?readCustom.value:readRounds.value);if(!Number.isInteger(rounds)||rounds<1||rounds>100){readCount.textContent='Close and enter 1–100 repetitions.';return;}
const each=Number(eachRead.value==='custom'?eachCustom.value:eachRead.value);if(!Number.isInteger(each)||each<1||each>100){readCount.textContent='Close and enter 1–100 sentence repetitions.';return;}
const voices=readSynth.getVoices().filter(v=>/^en(?:[-_]|$)/i.test(v.lang));const voice=voices.find(v=>v.voiceURI===readVoice.value)||voices.find(v=>/^en[-_]GB$/i.test(v.lang))||voices.find(v=>v.default)||voices[0];const rate=Number(readSpeed.value)||0.9;
const lines=[...document.getElementById('hp-pro-lines').children];let index=0,round=1,repeat=1;const token=++readToken;readRunning=true;readStopButton.disabled=false;readSynth.cancel();
function next(){if(token!==readToken||!reader.open)return;if(round>rounds){readStop(`Complete · ${group.sentences.length*rounds*each} readings`);return;}
reader.querySelectorAll('.hp-read-current').forEach(el=>{el.classList.remove('hp-read-current');el.removeAttribute('aria-current');});const line=lines[index];line.classList.add('hp-read-current');line.setAttribute('aria-current','true');line.scrollIntoView({block:'center',behavior:'auto'});readCount.textContent=`${index+1}/${lines.length} · Each ${repeat}/${each} · Round ${round}/${rounds}`;
const u=new SpeechSynthesisUtterance(group.sentences[index]);readUtterance=u;u.lang=voice?.lang||'en-GB';if(voice)u.voice=voice;u.rate=rate;u.onend=()=>{if(token!==readToken||!reader.open)return;readUtterance=null;if(++repeat>each){repeat=1;if(++index===lines.length){index=0;round++;}}next();};u.onerror=()=>{if(token===readToken)readStop('Audio interrupted · press Listen to retry');};try{readSynth.speak(u);}catch{if(token===readToken)readStop('Audio unavailable · press Listen to retry');}}
next();}
window.HPProfessionalListeningSettings=()=>({readRounds:readRounds.value,readCustom:readCustom.value,eachRead:eachRead.value,eachCustom:eachCustom.value,voice:readVoice.value,speed:readSpeed.value});readPlay.onclick=()=>readStart(groups[active]);readStopButton.onclick=()=>readStop('Stopped');readStopButton.disabled=true;
reader.addEventListener('close',()=>readStop());reader.addEventListener('cancel',()=>readStop());window.addEventListener('pagehide',()=>readStop());
document.addEventListener('fullscreenchange',()=>{if(ownsFullscreen&&!document.fullscreenElement)readStop('Fullscreen exited · press Listen to resume from start');});
groups.forEach((g,i)=>{const card=make('article','hp-pro-card'),meta=make('div','hp-pro-card-meta');meta.append(make('span','',`GROUP ${String(i+1).padStart(2,'0')}`),make('span','','25 sentences'));const actions=make('div','hp-pro-actions'),read=make('button','','Read All'),cinema=make('button','','▣ Sentence Cinema');read.type=cinema.type='button';read.setAttribute('aria-label',`Read All — Group ${i+1}: ${g.title}`);cinema.setAttribute('aria-label',`Sentence Cinema — Group ${i+1}: ${g.title}`);read.addEventListener('click',()=>openRead(g,i,read));cinema.addEventListener('click',()=>openCinema(g,i,cinema));actions.append(read,cinema);card.append(meta,make('h2','',g.title),actions);grid.append(card);});
document.getElementById('hp-pro-close').onclick=()=>reader.close();document.getElementById('hp-pro-full').onclick=full;reader.addEventListener('close',()=>{document.body.style.overflow=oldOverflow;if(ownsFullscreen&&document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{});ownsFullscreen=false;opener?.focus();});
// The existing global header button opens the most recently selected group on this page only.
window.HPProfessionalCinemaSelection=()=>groups[active].sentences;
})();
