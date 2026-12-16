/* Hope & Action: a single catalogue, synchronized language and card navigation. */
(()=>{'use strict';const host=document.getElementById('hope-picks'),stories=window.HP_HOPE_STORIES;if(!host||!Array.isArray(stories))return;
const grid=document.getElementById('stories'),reader=document.body.hasAttribute('data-hope-reader'),lang=document.createElement('select'),card=document.createElement('select');lang.id='hope-language';card.id='hope-card';
function option(s,v,t){const o=document.createElement('option');o.value=v;o.textContent=t;s.append(o)}
function label(t,s){const l=document.createElement('label'),x=document.createElement('span');x.textContent=t;l.append(x,s);return l}
const bar=document.createElement('div');bar.className='hope-pickers';bar.append(label('Collection',lang),label('Card',card));host.append(bar);
option(lang,'all',`All cards (${stories.length})`);for(const [v,t] of [['en','English'],['ur','Urdu']]){const n=stories.filter(s=>s.lang===v).length;if(n)option(lang,v,`${t} (${n})`)}
const current=()=>reader?location.pathname.split('/').pop()+location.search+location.hash:'';
function update(){const list=stories.filter(s=>lang.value==='all'||s.lang===lang.value);card.replaceChildren();option(card,'','All cards · choose a story');for(const s of list)option(card,s.href,`${String(stories.indexOf(s)+1).padStart(2,'0')} · ${s.title}`);card.value=list.some(s=>s.href===current())?current():'';if(grid){const shown=new Set(list.map(s=>s.href));for(const a of grid.querySelectorAll('.ha-card'))a.hidden=!shown.has(a.getAttribute('href'));const status=document.getElementById('hope-count');if(status)status.textContent=`${list.length} of ${stories.length} readings`;}}
lang.onchange=update;card.onchange=()=>{if(card.value)location.href=card.value;else if(reader)location.href='index.html'};window.addEventListener('hashchange',update);update();
})();
