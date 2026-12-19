/* Hope & Action readings remain sandboxed; story videos and studio run in the parent. */
(()=>{'use strict';const frame=document.getElementById('reading-frame'),status=document.getElementById('reader-status'),launch=document.getElementById('hd-listening'),params=new URLSearchParams(location.search),slug=params.get('story');let lang=params.get('lang')==='ur'?'ur':'en',data=null;
const allowed=['one-empty-line','a-life-a-dream','the-court-within','leadership-in-a-changing-world','human-potential'];launch.hidden=true;
if(!allowed.includes(slug)){status.textContent='Unknown story. Choose a card above.';return;}
let design='Classic';try{let x=localStorage.getItem('hp.hope.studio.design');if(['Classic','Midnight','Editorial','Creative'].includes(x))design=x}catch{}
const court=slug==='the-court-within',leadership=slug==='leadership-in-a-changing-world',potential=slug==='human-potential';let potentialSize=100;if(potential){design='Midnight';try{const d=localStorage.getItem('hp.potential.design');if(['Classic','Midnight','Editorial','Creative'].includes(d))design=d;const z=Number(localStorage.getItem('hp.potential.size')||100);if(Number.isFinite(z))potentialSize=Math.max(80,Math.min(180,z))}catch{}}let leadershipSize=100;if(leadership){design='Midnight';try{const d=localStorage.getItem('hp.leadership.design');if(['Classic','Midnight','Editorial','Creative'].includes(d))design=d;const z=Number(localStorage.getItem('hp.leadership.size')||100);if(Number.isFinite(z))leadershipSize=Math.max(80,Math.min(180,z))}catch{}}let courtSize=100;if(court)try{const d=localStorage.getItem('hp.court.design');if(['Classic','Midnight','Editorial','Creative'].includes(d))design=d;const z=Number(localStorage.getItem('hp.court.size')||100);if(Number.isFinite(z))courtSize=Math.max(80,Math.min(180,z))}catch{};window.HDReadingDesign=design;if(!court&&!leadership&&!potential){const label=document.createElement('label'),select=document.createElement('select');label.className='ha-design-select';label.append('Studio design ');for(const n of ['Classic','Midnight','Editorial','Creative'])select.add(new Option(n,n));select.value=design;label.append(select);launch.insertBefore(label,launch.lastElementChild);select.onchange=()=>{window.HDReadingDesign=select.value;try{localStorage.setItem('hp.hope.studio.design',select.value)}catch{}};}
function apply(l){lang=l;const st=data?.[slug]?.[l];if(!st)return;document.documentElement.lang=l;document.title=st.title+' | Hope & Action';frame.title=st.title;window.HDListening.setStory(st);launch.hidden=false;const pick=document.getElementById('hope-card');if(pick){const url='stories.html?story='+slug+'&lang='+l;pick.value=url;if(pick.value!==url){const collection=document.getElementById('hope-language');collection.value='all';collection.dispatchEvent(new Event('change'));pick.value=url}}}
// One video per published language. Request autoplay with sound; browser policies may require a Play click.
const courtVideos={
 en:{id:'Uu2qncLvbWo',title:'The Court Within | Can You Escape Yourself? | The Power of Human Conscience',read:'Read article →',watch:'Watch video',youtube:'Watch on YouTube ↗',hint:'If autoplay is blocked, press Play inside the video. Sound is on by default.',blocked:'Your browser blocked autoplay with sound. Press Play inside the video.',error:'The embedded video could not start. You can watch it on YouTube or read the article.'},
 ur:{id:'Eh5KhZ5bPaA',title:'ضمیر کی عدالت | کیا آپ خود سے بچ سکتے ہیں؟ | The Court Within | Human Potential',read:'مطالعہ کریں ←',watch:'ویڈیو دیکھیں',youtube:'YouTube پر دیکھیں ↗',hint:'اگر ویڈیو خود نہ چلے تو ویڈیو کے اندر Play دبائیں۔ آواز شروع سے آن رکھی گئی ہے۔',blocked:'براؤزر نے آواز کے ساتھ خودکار پلے روک دیا ہے۔ ویڈیو کے اندر Play دبائیں۔',error:'ویڈیو یہاں نہیں چل سکی۔ یوٹیوب پر دیکھیں یا مضمون پڑھیں۔'}
};
const leadershipVideos={en:{id:'XkfbUUvXav4',title:'Leadership in a Changing World | How We Learn, Grow & Lead in the Age of AI',read:'Read article →',watch:'Watch video',youtube:'Watch on YouTube ↗',hint:'If autoplay is blocked, press Play inside the video. Sound is on by default.',blocked:'Your browser blocked autoplay with sound. Press Play inside the video.',error:'The embedded video could not start. You can watch it on YouTube or read the article.'}};
const potentialVideos={en:{...courtVideos.en,id:'5lBu5JGW9Kw',title:'The Extraordinary Potential of Ordinary People | Hope & Action'},ur:{...courtVideos.ur,id:'jDnDa-ron3k',title:'انسانی صلاحیتیں | Discover Your True Potential | Hope & Action'}};
const storyVideos=court?courtVideos:leadership?leadershipVideos:potential?potentialVideos:{};
let cv=null,cvPlayer=null,cvGeneration=0,cvApiRequested=false;
function clearStoryVideo(){
 if(!cv)return;
 ++cvGeneration;
 if(potential)window.HPPlaybackWake?.set('hope-potential-video',false);
 if(cvPlayer){try{cvPlayer.destroy()}catch{}cvPlayer=null}
 cv.host.replaceChildren();
}
function attachStoryPlayer(generation){
 if(!cv||generation!==cvGeneration||!cv.dialog.open||!window.YT?.Player||cvPlayer)return;
 const iframe=cv.host.querySelector('iframe');if(!iframe)return;
 const message=(type)=>{if(generation===cvGeneration&&cv.dialog.open)cv.status.textContent=storyVideos[lang][type]};
 try{cvPlayer=new window.YT.Player(iframe,{events:{
  onReady:e=>{if(generation!==cvGeneration)return;try{e.target.unMute();if(e.target.getVolume()===0)e.target.setVolume(75);if(leadership||potential)e.target.playVideo()}catch{}},
  onAutoplayBlocked:()=>{message('blocked');if(potential&&generation===cvGeneration&&cv.dialog.open)cv.sound.hidden=false},
  onError:()=>{message('error');if(potential&&generation===cvGeneration)window.HPPlaybackWake?.set('hope-potential-video',false)},
  onStateChange:e=>{if(e.data===1)message('hint');if(potential&&generation===cvGeneration&&cv.dialog.open){window.HPPlaybackWake?.set('hope-potential-video',e.data===1);if(e.data===1)cv.sound.hidden=true}}
 }})}catch{} // Native player still works if the API is unavailable.
}
function requestStoryApi(generation){
 if(window.YT?.Player){attachStoryPlayer(generation);return}
 if(cvApiRequested)return;cvApiRequested=true;
 const previous=window.onYouTubeIframeAPIReady;
 window.onYouTubeIframeAPIReady=()=>{if(typeof previous==='function')try{previous()}catch{};attachStoryPlayer(cvGeneration)};
 const api=document.createElement('script');api.src='https://www.youtube.com/iframe_api';api.async=true;
 api.onerror=()=>{cvApiRequested=false;api.remove()};
 document.head.append(api);
}
function showStoryVideo(l){
 if(!cv||!storyVideos[l])return;
 clearStoryVideo();const generation=cvGeneration,v=storyVideos[l];
 cv.dialog.lang=l;cv.dialog.dir=l==='ur'?'rtl':'ltr';cv.title.textContent=v.title;cv.title.dir=l==='ur'?'rtl':'ltr';
 cv.read.textContent=v.read;cv.watch.textContent=v.watch;cv.link.textContent=v.youtube;
 cv.link.href='https://www.youtube.com/watch?v='+v.id;
 cv.status.textContent=v.hint;
 if(potential){cv.sound.textContent=l==='ur'?'آواز کے ساتھ چلائیں':'Play with sound';cv.sound.hidden=false;window.HDListening.close()}
 cv.dialog.querySelectorAll('[data-video-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.videoLang===l)));
 if(!cv.dialog.open){cv.dialog.hidden=false;cv.dialog.showModal()}
 const iframe=document.createElement('iframe');iframe.title=v.title;
 iframe.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
 iframe.allowFullscreen=true;iframe.referrerPolicy='strict-origin-when-cross-origin';
 const url=new URL('https://www.youtube.com/embed/'+v.id);
 for(const [key,value] of Object.entries({autoplay:'1',mute:'0',playsinline:'1',controls:'1',rel:'0',enablejsapi:'1',origin:location.origin}))url.searchParams.set(key,value);
 iframe.src=url.href;cv.host.append(iframe);requestStoryApi(generation);
}
function readingUrl(l){return 'stories/'+slug+'.html?lang='+l+(court?'&v=8&design='+encodeURIComponent(design)+'&size='+courtSize:leadership?'&v=10&design='+encodeURIComponent(design)+'&size='+leadershipSize:potential?'&v=12&design='+encodeURIComponent(design)+'&size='+potentialSize:'')}
function syncCourtLanguage(l,reload){
 if(l===lang)return;
 history.replaceState(null,'','stories.html?story='+slug+'&lang='+l);
 apply(l);
 if(reload)frame.src=readingUrl(l);
 showStoryVideo(l);
}
if(court||leadership||potential){
 const dialog=document.getElementById('court-video-dialog'),watch=document.createElement('button');
 watch.id='court-watch';watch.type='button';watch.textContent=storyVideos[lang]?.watch||'Watch video';watch.hidden=!storyVideos[lang];
 (launch.querySelector('.hd-ls-actions')||launch).prepend(watch);
 cv={dialog,watch,host:document.getElementById('court-video-host'),title:document.getElementById('court-video-title'),read:document.getElementById('court-video-read'),link:document.getElementById('court-video-youtube'),status:document.getElementById('court-video-status'),sound:document.getElementById('potential-video-sound')};
 if(potential)cv.sound.addEventListener('click',()=>{try{if(cvPlayer){cvPlayer.unMute();if(cvPlayer.getVolume()===0)cvPlayer.setVolume(75);cvPlayer.playVideo()}else{cv.status.textContent=storyVideos[lang].hint;cv.host.querySelector('iframe')?.focus()}}catch{cv.status.textContent=storyVideos[lang].hint}});
 watch.addEventListener('click',()=>showStoryVideo(lang));
 cv.read.addEventListener('click',()=>dialog.close());
 dialog.querySelectorAll('[data-video-lang]').forEach(b=>{if(leadership)b.hidden=true;else b.addEventListener('click',()=>syncCourtLanguage(b.dataset.videoLang,true))});
 dialog.addEventListener('close',()=>{clearStoryVideo();dialog.hidden=true;if(!launch.hidden)watch.focus({preventScroll:true})});
 window.addEventListener('pagehide',()=>{clearStoryVideo();if(dialog.open)dialog.close()});
}
const sceneIds=['window','water','flower'];function clearScenes(){for(const id of sceneIds)window.HPPlaybackWake?.set('hope-court-'+id,false);if(leadership)for(const id of ['window','flower'])window.HPPlaybackWake?.set('hope-leadership-'+id,false);if(potential)for(const id of ['window','bird','light','flower'])window.HPPlaybackWake?.set('hope-potential-'+id,false)}
frame.addEventListener('load',clearScenes);window.addEventListener('pagehide',clearScenes);
window.addEventListener('message',e=>{if(e.source!==frame.contentWindow||!e.data||typeof e.data!=='object')return;if(slug==='the-court-within'&&e.data.story===slug){if(e.data.type==='hp-hope-reading-preference'&&['Classic','Midnight','Editorial','Creative'].includes(e.data.design)&&Number.isFinite(e.data.size)){design=e.data.design;courtSize=Math.max(80,Math.min(180,e.data.size));window.HDReadingDesign=design;try{localStorage.setItem('hp.court.design',design);localStorage.setItem('hp.court.size',String(courtSize))}catch{};return}if(e.data.type==='hp-hope-scenes-clear'){clearScenes();return}if(e.data.type==='hp-hope-scene'&&sceneIds.includes(e.data.id)&&typeof e.data.active==='boolean'){window.HPPlaybackWake?.set('hope-court-'+e.data.id,e.data.active);return}}if(leadership&&e.data.story===slug){if(e.data.type==='hp-hope-reading-preference'&&['Classic','Midnight','Editorial','Creative'].includes(e.data.design)&&Number.isFinite(e.data.size)){design=e.data.design;leadershipSize=Math.max(80,Math.min(180,e.data.size));window.HDReadingDesign=design;try{localStorage.setItem('hp.leadership.design',design);localStorage.setItem('hp.leadership.size',String(leadershipSize))}catch{};return}if(e.data.type==='hp-hope-scenes-clear'){clearScenes();return}if(e.data.type==='hp-hope-scene'&&['window','flower'].includes(e.data.id)&&typeof e.data.active==='boolean'){window.HPPlaybackWake?.set('hope-leadership-'+e.data.id,e.data.active);return}}if(potential&&e.data.story===slug){if(e.data.type==='hp-hope-reading-preference'&&['Classic','Midnight','Editorial','Creative'].includes(e.data.design)&&Number.isFinite(e.data.size)){design=e.data.design;potentialSize=Math.max(80,Math.min(180,e.data.size));window.HDReadingDesign=design;try{localStorage.setItem('hp.potential.design',design);localStorage.setItem('hp.potential.size',String(potentialSize))}catch{};return}if(e.data.type==='hp-hope-scenes-clear'){clearScenes();return}if(e.data.type==='hp-hope-scene'&&['window','bird','light','flower'].includes(e.data.id)&&typeof e.data.active==='boolean'){window.HPPlaybackWake?.set('hope-potential-'+e.data.id,e.data.active);return}}if(e.data.type==='hp-hope-back'){window.HDListening.close();location.href='index.html';return}if(e.data.type==='hp-hope-language'&&e.data.story===slug&&['en','ur'].includes(e.data.lang)){if(court||potential)syncCourtLanguage(e.data.lang,false);else{if(e.data.lang===lang)return;history.replaceState(null,'','stories.html?story='+slug+'&lang='+e.data.lang);apply(e.data.lang);if(leadership&&cv){cv.watch.hidden=!storyVideos[lang];if(storyVideos[lang])showStoryVideo(lang);else if(cv.dialog.open)cv.dialog.close()}}}});
fetch(slug==='the-court-within'?'stories/the-court-within-reading.json?v=8':leadership?'stories/leadership-in-a-changing-world-reading.json?v=10':potential?'stories/human-potential-reading.json?v=12':'stories/reading-data.json?v=1',{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('Reading data is unavailable');return r.json()}).then(x=>{data=x;if(!data[slug]?.[lang]?.lines?.length)throw Error('Missing reading data');apply(lang);frame.src=readingUrl(lang);frame.hidden=false;status.textContent='';if(storyVideos[lang])showStoryVideo(lang)}).catch(e=>{status.textContent=e.message;launch.hidden=true});
})();
