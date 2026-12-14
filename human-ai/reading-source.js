/* Human x AI reading source: authored material only, never form input or generated private prompts. */
(()=>{'use strict';
window.__hxReadingSource=function(){
 const main=document.querySelector('main'), source=document.createElement('div');
 source.lang='en';source.inert=true;
 source.style.cssText='position:fixed;left:0;top:0;width:800px;opacity:0;pointer-events:none;z-index:-1;';
 const put=(tag,value)=>{const t=String(value??'').replace(/\s+/gu,' ').trim();if(!t)return;const e=document.createElement(tag);e.textContent=t;source.append(e);};
 const h=t=>put('h3',t),p=t=>put('p',t);
 put('h1','Human × AI — In good company.');
 const exclude='#hp-hope-listening,.hx22-track,.hx22-bottom,.hx-player-shell,.hx-video-actions,.hx-video-status,.hero-actions,.cue,.result,#chat,#answers,#brief,#mission,.stub,nav,footer,button,input,textarea,select,option,label,form,script,style,svg,iframe,canvas,video,audio,[aria-hidden=true]';
 function prose(section){
  const nodes=section.querySelectorAll('h1,h2,h3,h4,h5,h6,p,blockquote,li,summary>b');
  for(const n of nodes){if(n.tagName==='H1'||n.closest(exclude)||n.parentElement.closest('p,blockquote,li'))continue;
   // The page supplies an English translation immediately after the Urdu quotation.
   if(n.closest('[lang=ur]'))continue;
   const clone=n.cloneNode(true);clone.querySelectorAll('br').forEach(b=>b.replaceWith(' '));clone.querySelectorAll('button,svg,script,style').forEach(b=>b.remove());
   put(n.matches('h1,h2,h3,h4,h5,h6')?n.tagName.toLowerCase():n.matches('summary>b')?'h3':'p',clone.textContent);
  }
 }
 for(const section of main.children){
  if(section.id==='hp-hope-listening'||section.matches('nav'))continue;
  prose(section);
  if(section.id==='home'){
   const captions=[...section.querySelectorAll('.hx22-slide:not([aria-hidden=true]) span')].map(e=>e.textContent.trim());
   if(captions.length){h('Human and AI collaboration illustrations');[...new Set(captions)].forEach(p);}
  }
  if(section.id==='question'&&typeof scenes!=='undefined'){
   h('The space ticket — complete interactive dialogue');
   scenes.forEach((row,i)=>{h('Dialogue '+(i+1));p('Naveed: '+row[0]);p('AI: '+row[1]);row.slice(2).forEach(choice=>p('Possible reply: '+choice[0]));});
  }
  if(section.id==='ticket'&&typeof questions!=='undefined'){h('Questions for your journey');questions.forEach(p);}
  if(typeof sets!=='undefined'){
   const map={thinking:[0,'Thinking Lab — all 15 examples','First instinct'],idea:[1,'Idea Generator — all 15 examples','Who should benefit'],solve:[2,'Problem Solving Studio — all 15 examples','What success looks like']};
   if(map[section.id]){const [i,title,label]=map[section.id];h(title);sets[i].forEach((r,j)=>{h((j+1)+'. '+r[0]);p(r[1]);p(label+': '+r[2]);p('Try this angle: '+r[3]);});}
  }
  if(section.id==='idea'){
   h('Creative Studio — 125 bonus combinations');
   const people=['a teacher','a traveller','a new neighbour','a café owner','a grandparent'],tasks=['explain a confusing rule','find a meeting point','teach a new word','share a memory','organise a group'],limits=['without a screen','in sixty seconds','using only pictures','with no shared language','with a single sheet of paper'];
   const audiences=['Students','Travel companions','Local residents','Café guests','Grandchildren'];
   for(let n=0;n<125;n++){const i=n%5,j=(n*3+Math.floor(n/5))%5,k=(n*2+Math.floor(n/25))%5;p('Combination '+(n+1)+'. Help '+people[i]+' '+tasks[j]+' '+limits[k]+'.');p('Audience: '+audiences[i]+' who want to '+tasks[j]+'.');p('Show how to do this '+limits[k]+' and describe a quick test with the intended audience.');}
  }
  if(section.id==='compare'&&typeof decisions!=='undefined'){
   h('All 20 Decision Challenges — with explanations');decisions.forEach((r,i)=>{h((i+1)+'. '+r[0]);p(r[1]);for(let j=0;j<3;j++){p((j===0?'Strongest first move: ':'Alternative: ')+r[2+j*2]);p(r[3+j*2]);}});
  }
  if(section.id==='future'&&typeof skills!=='undefined'){
   h('Eight ready-to-use collaboration prompts');skills.forEach((r,i)=>{h((i+1)+'. '+r[0]);p('Human: '+r[1]);p('AI: '+r[2]);p(r[3]);});
  }
 }
 if(!source.querySelector('h1')){const t=document.createElement('h1');t.textContent='Human × AI — In good company.';source.prepend(t);}
 document.body.append(source);return source;
};
})();
