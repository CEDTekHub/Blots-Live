'use strict';
/* Shared by students and teacher: listening questions, questions on a picture, and three more gardens. */

/* ---------- questions with a sound:  snd:ID What did she buy? | milk | tea     Spell: apple | snd:ID ---------- */
const SPOT=/^(pic:\w+) (?:Tap: (.+)|Put the labels on the picture)$/,PICQ='Put the labels on the picture';
/* the answer as people read it: "door", not "door = 40 30" */
const niceA=(q,a)=>SPOT.test(q)?a.split(';').map(p=>p.split('=')[0].trim()).join(', '):a,niceQ=q=>q.replace(/^pic:\w+\s*/,'(picture) ').replace(/^snd:\w+\s*/,'(sound) ').trim();
const clips=new Map();let clipFrom=async id=>{const s=pics[id];if(!s)throw 0;const b=atob(s.slice(s.indexOf(',')+1)),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer},clipNow=null;
async function playClip(id,b){try{ac??=new(window.AudioContext||webkitAudioContext)();if(ac.state!=='running')ac.resume();if(!clips.has(id))clips.set(id,await ac.decodeAudioData(await clipFrom(id)));clipNow?.stop();const s=ac.createBufferSource();s.buffer=clips.get(id);s.connect(ac.destination);document.querySelectorAll('.play.on').forEach(x=>x.classList.remove('on'));const mark=on=>document.querySelectorAll('.play[data-id="'+id+'"]').forEach(x=>x.classList.toggle('on',on));clipNow=s;mark(true);s.onended=()=>{if(clipNow===s){clipNow=null;mark(false)}};s.start()}catch(e){clips.delete(id);if(b)b.lastChild.textContent='Try again'}}
function playBtn(id){const b=document.createElement('button');b.type='button';b.className='play';b.dataset.id=id;b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 8.500a5 5 0 0 1 0 7M18.600 5.800a9 9 0 0 1 0 12.400"/></svg><i></i><i></i><i></i><i></i><i></i><span>Listen</span>';b.onclick=e=>{e.preventDefault();e.stopPropagation();playClip(id,b)};if(clipNow&&clips.get(id)===clipNow.buffer)b.classList.add('on');return b}
const putG=putQ;putQ=(el,t)=>{const m=/^snd:(\w+)\s*([^]*)/.exec(t);el.classList.toggle('heard',!!m);if(!m){putG(el,t);const im=el.querySelector('img'),w=()=>el.classList.toggle('wide',!!im&&im.isConnected&&im.naturalWidth>im.naturalHeight*2);if(im&&!(im.complete&&im.naturalWidth))im.onload=w;w();return}el.classList.remove('pic','both');el.replaceChildren(playBtn(m[1]),m[2])};

/* ---------- questions on a picture:  Tap: pic:ID | door = 40 30; window = 70 20     Label: the same ---------- */
const pinsOf=a=>a.split(';').map(p=>{const m=/^\s*(.+?)\s*=\s*([\d.]+)\s+([\d.]+)\s*$/.exec(p);return m&&+m[2]<=100&&+m[3]<=100?{n:m[1],x:+m[2],y:+m[3],raw:p.trim().replace(/\s+/g,' ')}:null});
const parseG=parse;parse=text=>{const mineItems=[],wrong=[];const rest=text.split('\n').map((l,i)=>{const m=/^\s*(tap|label)\s*:\s*(pic:\w+)\s*\|\s*(.+)/i.exec(l);if(!m){if(/^\s*(tap|label)\s*:/i.test(l)){wrong.push(i+1);return''}return l}const f=m[3].split('|').map(s=>s.replace(/\s+/g,' ').trim()),y=f.slice(1).find(x=>/^why:/i.test(x))?.slice(4).trim(),p=pinsOf(f[0]);if(p.some(x=>!x)||p.length>8||!uniq(p.map(x=>x.n))||/^l/i.test(m[1])&&p.length<2){wrong.push(i+1);return''}
  if(/^l/i.test(m[1]))mineItems.push({t:'l',q:m[2]+' '+PICQ,a:f[0],w:[],y});else for(const x of p)mineItems.push({t:'p',q:m[2]+' Tap: '+x.n,a:x.raw,w:[],y,all:p});return''}).join('\n'),r=parseG(rest);return{items:[...r.items,...mineItems],bad:[...r.bad,...wrong]}};
KINDS.p='kspot';KINDS.l='klabel';
/* a picture with numbered places on it */
function shotOf(id,pins,f){const box=document.createElement('div'),im=document.createElement('img');box.className='shot';im.src=pics[id]||'';im.alt='Question picture';im.draggable=false;box.append(im);pins.forEach((p,i)=>{const e=document.createElement(f?'button':'span');if(f){e.type='button';e.onclick=ev=>{ev.stopPropagation();f(i)}}e.className='pin '+(p.c||'')+(p.t?' named':'');e.textContent=p.t||(p.blank?'':i+1);e.style.left=p.x+'%';e.style.top=p.y+'%';if(p.off)e.disabled=true;box.append(e)});return box}
const drawKindG=drawKind;drawKind=q=>{if(q.t!=='p'&&q.t!=='l')return drawKindG(q);const over=q.done!==null,off=over||paused,id=SPOT.exec(q.q)[1].slice(4),out=[];$('kind').hidden=false;$('choices').className='build '+KINDS[q.t];
 if(q.t==='p'){const goal=pinsOf(q.a)[0],all=q.all||[goal],hint=(q.lock||0)>0&&!over;$('q').textContent='Tap: '+goal.n;$('kind').textContent=hint?'It is one of these places':'Tap the right part of the picture';
  const pick=(x,y,im)=>{if(q.done!==null||paused)return;const r=im.getBoundingClientRect(),d=p=>Math.hypot((p.x-x)/100*r.width,(p.y-y)/100*r.height),near=[...all].sort((a,b)=>d(a)-d(b))[0];q.at=[x,y];judge(near.n===goal.n&&d(goal)<Math.max(40,Math.min(r.width,r.height)*(all.length>1?.24:.17))?q.a:'✗')};
  const pins=over?[{...goal,c:'good',t:goal.n},...(q.done!==q.a&&q.at?[{x:q.at[0],y:q.at[1],c:'bad',blank:1}]:[])]:hint?all.map(p=>({...p,blank:1,c:'dot',off})):[],box=shotOf(id,pins,hint?i=>pick(all[i].x,all[i].y,im):null),im=box.firstChild;im.onclick=e=>{const r=im.getBoundingClientRect();pick((e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100,im)};if(!off)im.classList.add('tap');out.push(box)}
 else{if(!q.st){const P=pinsOf(q.a);q.st={P,L:mix(P.map(p=>p.n)),at:new Map(),held:new Set(),sel:null}}const s=q.st;while(!over&&s.held.size<Math.min(2,q.lock||0,s.P.length-2)){const p=s.P[s.held.size];s.held.add(p.n);s.at.set(p.n,s.held.size-1)}const free=s.L.filter(n=>!s.at.has(n));if(!free.includes(s.sel))s.sel=free[0];$('q').textContent=over||!free.length?PICQ:'Where is: '+s.sel+'?';$('kind').textContent=over||!free.length?'Check your labels':'Tap its place on the picture';
  const who=i=>[...s.at].find(x=>x[1]===i)?.[0],again=()=>{snd('tap');if(G?.q===q&&q.done===null)drawQ()};out.push(shotOf(id,s.P.map((p,i)=>{const n=who(i);return{...p,t:over?p.n:n,c:over?n===p.n?'good':'bad':n?'set':'',off:off||s.held.has(n)}}),i=>{const n=who(i);if(n)s.at.delete(n);if(s.sel&&n!==s.sel)s.at.set(s.sel,i);s.sel=null;again()}));
  if(!over){const t=document.createElement('div'),r=document.createElement('div'),go=document.createElement('button');t.className='tiles';for(const n of free){const b=document.createElement('button');b.type='button';b.textContent=n;b.disabled=off;if(n===s.sel)b.className='sel';b.onclick=()=>{s.sel=n;again()};t.append(b)}r.className='row';go.type='button';go.className='go';go.textContent='Check';go.disabled=off||free.length>0;go.onclick=()=>judge(s.P.every((p,i)=>s.at.get(p.n)===i)?q.a:'✗');r.append(go);out.push(free.length?t:r)}}
 $('fb').textContent=!over?'':q.done===q.a?`Right! +${q.gain} sunlight`:(q.t==='p'?'It is here. ':'These are the right labels. ')+(q.y||"You'll see this one again.");$('choices').replaceChildren(...out);hud()};
const drawG=drawQ;drawQ=()=>{drawG();const q=G?.q;if(q&&/^snd:/.test(q.q)){$('kind').textContent=q.t==='s'?'Listen, then spell the word':q.t==='o'?'Listen, then put the words in order':'Listen first';$('kind').hidden=false}};

/* ---------- three more gardens, for the three new rounds ---------- */
Object.assign(SCENES,{
 isle:{sky:'isle',name:'Treasure island',light:['#ffe6b0',2.2,.3,.93],cloud:'#fff4e0',air:['#fff2a0',.08,.2],
  map:greens('#7fd67a','#f3d58a','#3fae78','#e8c070','#b9804a','#8a5a38',['#8f6a50','#a98062','#74533e'],['#2fa87a','#54c994','#1f8a68','#8ce0b0'],{'#ffa9b8':'#c98f58','#ff8fa5':'#a8703e','#8f7be0':'#2f8f6a','#fff6e2':'#e0b878','#ecd9b5':'#b98a50'})},
 track:{sky:'track',name:'Sports stadium',light:['#ffffff',2.15,.36,.93],cloud:'#ffffff',air:['#ffe27a',.09,-.6],
  map:greens('#58c46a','#45ad5c','#ffffff','#e0643c','#c8502c','#a03a22',['#6a7694','#8390ae','#525c78'],['#4a8cff','#ff5a7a','#ffc94a','#ffffff'],{'#fff6e2':'#ffffff','#ecd9b5':'#4a8cff','#ffa9b8':'#ffffff','#ff8fa5':'#e8405a','#8f7be0':'#ff5a7a'})},
 haunt:{sky:'haunt',name:'Haunted garden',light:['#c8a4ff',1.7,.34,.86],cloud:'#6a4f9a',air:['#b8ff8a',.13,.3],
  map:greens('#5c7a5a','#46604f','#8a5cc8','#3c5048','#5a4468','#40304e',['#4a3c5c','#5c4c72','#3a2e4a'],['#4a3a6a','#64508a','#382a54','#8a6cc0'],{'#fff6e2':'#a898c0','#ecd9b5':'#7a6a98','#ffa9b8':'#5a4878','#ff8fa5':'#46386a','#8f7be0':'#ff8a2a'})}});
const LOOKS={map:'isle',relay:'track',spy:'haunt'},setLookG=setLook;setLook=(id,n)=>setLookG(LOOKS[id]||id,n);
const sceneryG=scenery;scenery=id=>{if(!['isle','track','haunt'].includes(id))return sceneryG(id);const A=COLS/2,{s,t,c,y,o,l,b,k,m}=GE,PI=Math.PI,P=[],G=[],ring=(n,f)=>{for(let i=0;i<n;i++)f(i*PI*2/n,i)};
 if(id==='isle'){const[p]=sceneryG('speed');P.push(...p.filter(e=>e[0]!==c||e[1]!=='#ff6f61'));
  const X=-A-1.3,Z=2;P.push([b,'#8a4f2a',X,.2,Z,.62,.34,.44],[y,'#a8653a',X,.42,Z-.05,.22,.62,.26,0,0,PI/2],[b,'#ffc94a',X,.3,Z+.23,.12,.16,.04],[b,'#ffc94a',X-.24,.26,Z,.05,.46,.47],[b,'#ffc94a',X+.24,.26,Z,.05,.46,.47]);ring(9,(a,i)=>G.push([k,i%3?'#ffd35c':'#ff7ab0',X+Math.cos(a)*.42,.05,Z+Math.sin(a)*.34,.06]));
  /* a ship on the horizon */P.push([b,'#7a4526',A*.35,.5,-6.500,2.600,.5,.8],[y,'#a8653a',A*.35,1.900,-6.500,.05,2.600,.05],[b,'#fff6e2',A*.35-.05,2,-6.400,1.500,1.300,.05],[b,'#e8405a',A*.35,3.200,-6.400,.5,.26,.04],[s,'#ffffff',A*.35-.05,2.050,-6.340,.26,.28,.05])}
 if(id==='track'){const cols=['#ff5a7a','#ffc94a','#4a8cff','#52dfc0','#b48aff'];for(let r=0;r<3;r++){P.push([b,r%2?'#7f8db0':'#a9b6d4',0,.2+r*.42,-4-r*.6,COLS+3,.42,.6]);for(let i=0;i<COLS*2+3;i++){const x=-A-1.1+i*.52+(r%2)*.2;P.push([t,cols[(i*3+r)%5],x,.56+r*.42,-4-r*.6,.17,.2,.17],[t,['#ffd9b8','#c98f68','#ffe6cc'][(i+r)%3],x,.82+r*.42,-4-r*.6,.12])}}
  for(const x of[-A-1.2,A+1.05]){P.push([y,'#dfe6f4',x,1.5,-2.6,.06,3,.06],[b,'#6a7694',x,3,-2.6,.9,.5,.14]);for(let i=0;i<6;i++)G.push([t,'#fffbe0',x-.3+(i%3)*.3,2.88+(i>2?.24:0),-2.5,.1])}
  for(let i=0;i<8;i++)P.push([c,cols[i%5],-A+.4+i*COLS/8,.16,2.72,.13,.3,.13]);P.push([y,'#ffc94a',-A-1.3,.28,1.6,.2,.5,.2],[s,'#ffd35c',-A-1.3,.7,1.6,.3,.3,.3],[o,'#ffc94a',-A-1.3,.72,1.6,.4,.2,.3])}
 if(id==='haunt'){const tree=(x,z,h)=>{for(let i=0;i<5;i++)P.push([y,'#4a3658',x+Math.sin(i*.9)*.1,.1+i*h/5,z,.14-.018*i,h/4.500,.14-.018*i]);ring(5,(a,i)=>P.push([y,'#4a3658',x+Math.cos(a)*.3,h*(.8+i%2*.15),z+Math.sin(a)*.16,.035,.75,.035,0,0,-Math.cos(a)*.9]));G.push([t,'#ffd35c',x-.07,h*.55,z+.13,.045],[t,'#ffd35c',x+.09,h*.55,z+.13,.045])};
  tree(-A+.2,-3.9,2.3);tree(A-.8,-4.1,2.7);tree(A+1.1,-3.5,1.900);const pump=(x,z,q)=>{ring(7,a=>P.push([s,'#ff8a2a',x+Math.cos(a)*.13*q,.2*q,z+Math.sin(a)*.13*q,.15*q,.2*q,.15*q]));P.push([y,'#4f7a3a',x,.44*q,z,.035*q,.14*q,.035*q]);G.push([c,'#ffe27a',x-.09*q,.25*q,z+.26*q,.05*q,.07*q,.03],[c,'#ffe27a',x+.09*q,.25*q,z+.26*q,.05*q,.07*q,.03],[s,'#ffe27a',x,.12*q,z+.26*q,.11*q,.035*q,.03])};
  pump(-A-1.3,.9,1.2);pump(-A-1.1,1.8,.8);pump(A+1.05,-1.3,1.1);pump(A+1,1.9,.8);
  const boo=(x,h,z,q)=>{G.push([s,'#f0eaff',x,h,z,.3*q,.36*q,.24*q]);for(let i=0;i<4;i++)G.push([t,'#f0eaff',x-.2*q+i*.135*q,h-.3*q,z,.09*q,.12*q,.12*q]);P.push([t,'#24102c',x-.09*q,h+.05*q,z+.22*q,.045*q,.06*q,.04],[t,'#24102c',x+.09*q,h+.05*q,z+.22*q,.045*q,.06*q,.04])};boo(-A*.35,1.900,-4,1.1);boo(A*.3,2.300,-4.600,1.300);
  for(let i=0;i<COLS;i++){const x=-A+.5+i;G.push([s,i%2?'#ff8a2a':'#a6ff7a',x,1.02-Math.sin((i%3)/2*PI)*.1,-2.95,.09,.11,.09])}}
 return[P,G]};
/* sounds for the new rounds */
Object.assign(SND,{
 vote:()=>{sweep(0,.3,.16);[523,659,784].forEach((f,i)=>bell(.08+i*.09,f,.06,.7));thud(.35,.35)},
 chest:()=>{roll(0,.5,.12);thud(.52,.55,170);brass(.52,.9,[392,494,587,784],.055);for(let i=0;i<10;i++)bell(.6+i*.07,[1047,1319,1568,2093][i%4],.035,.8)},
 baton:()=>{sweep(0,.16,.16);thud(.12,.4,200);brass(.14,.3,[523,784],.05);bell(.18,1568,.05,.6)},
 secret:()=>{voice({d:.9,v:.09,type:'sawtooth',f:110,to:82,cut:700,cto:200,e:.4});[311,370,466].forEach((f,i)=>bell(.25+i*.2,f,.05,1));thud(.05,.4,90)},
 clue:()=>{bell(0,988,.05,.5);bell(.14,1319,.05,.8);thud(.02,.25)},
 drain:()=>{voice({d:.5,v:.12,type:'sawtooth',f:420,to:90,cut:1500,cto:200,e:.4});thud(.12,.45,110)},
 unmask:()=>{roll(0,.9,.12);thud(.95,.7,200);crash(.95,.12,1.600);brass(.95,1.200,[311,392,466,622],.06)},
 grow:()=>{[523,659,784,1047].forEach((f,i)=>bell(i*.05,f,.045,.6));voice({d:.2,v:.05,f:300,to:760,e:.3})},
 film:()=>{sweep(0,.3,.2);thud(.2,.6,170);brass(.22,.7,[294,370,440],.05)}});

/* pictures of a path, for iPads and the TV */
const PATHPIC={forest:'<circle cx="24" cy="26" r="15" fill="#4fd07a"/><circle cx="42" cy="22" r="17" fill="#2fae62"/><circle cx="56" cy="30" r="13" fill="#6fe08c"/><path d="M22 36h5v18h-5zM40 34h6v20h-6zM54 38h5v16h-5z" fill="#9a6238"/>',cave:'<path d="M6 56C6 26 20 8 40 8s34 18 34 48z" fill="#8a7bb8"/><path d="M22 56c0-18 8-28 18-28s18 10 18 28z" fill="#1c1238"/><circle cx="34" cy="44" r="3" fill="#ffe27a"/><circle cx="46" cy="44" r="3" fill="#ffe27a"/>',river:'<path d="M50 4C20 16 60 26 34 36S14 50 20 60h44c-8-10 14-14 8-26S44 18 62 4z" fill="#3fb4ff"/><path d="M44 16c-6 4 10 8 0 14M34 44c-6 4 4 6 0 12" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>',bridge:'<path d="M4 26c24 14 48 14 72 0v8c-24 14-48 14-72 0z" fill="#c98a4a"/><path d="M8 12v44M72 12v44" stroke="#8a5a30" stroke-width="6" stroke-linecap="round"/><path d="M8 14c22 12 42 12 64 0" stroke="#ffd98c" stroke-width="3" fill="none"/>'};
const pathPic=k=>`<svg viewBox="0 0 80 62" aria-hidden="true">${PATHPIC[k]}</svg>`;
/* the next line belongs to a student */
const byLine=(set,q)=>set?.by?.[q.q+'|'+q.a];
/* a busy or older computer: after shadows and blur are off, make the 3D picture a little less sharp, and sharp again once it runs well */
const DIM=[1,.8,.65];let dim=0,pace0=[],paceMs=0,calm3=0,tries=0;
/* phones have few pixels, so they stay sharper than a TV or an iPad */
const sharp=()=>Math.max(touch?.8:.65,(tier&&touch&&board.clientWidth<600&&!easy?1.5:tier?1:Math.min(touch?1.5:2,devicePixelRatio||1))*DIM[dim]);
const sizeD=size;size=()=>{sizeD();if(R3)R3.setPixelRatio(sharp())};
/* every two seconds, by the typical frame, so one hiccup changes nothing. Low Power Mode holds iPhones and iPads at 30 frames a second (33 ms): that is not a slow device */
tune=ms=>{if(ms>1500||document.hidden){pace0=[];paceMs=0;return}pace0.push(ms);paceMs+=ms;if(paceMs<2000||pace0.length<6)return;
 const a=pace0.sort((x,y)=>x-y)[pace0.length>>1];pace0=[];paceMs=0;
 if(R3&&Math.abs(R3.getPixelRatio()-sharp())>.01)size();
 if(a>38){calm3=0;if(tier<2){tier++;if(tier===2){key.castShadow=false;document.body.classList.add('lite')}size()}else if(dim<2){dim++;size()}}
 else if(a<19&&dim&&tries<2){if(++calm3>=6){tries++;calm3=0;dim--;size()}}else calm3=0};
