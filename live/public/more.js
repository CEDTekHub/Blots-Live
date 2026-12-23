'use strict';
/* Shared by students and teacher: four more kinds of question, the class super attack, surprises, the boss's three stages, cheers, simple graphics. */

/* ---------- questions: match, fill the gap, find the mistake, sort ----------
   Match: hot = cold; big = small     Gap: She ___ to school. | goes | go
   Mistake: She go to school. | go > goes     Sort: Fruit: apple, pear; Animals: cat, dog */
const tidy=t=>t.replace(/\s+/g,' ').trim(),bare=t=>t.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,''),isGap=q=>!q.t&&/_{2,}/.test(q.q);
const pairsOf=a=>a.split(';').map(p=>p.split('=').map(tidy)),groupsOf=a=>a.split(';').map(g=>{const i=g.indexOf(':');return[tidy(g.slice(0,Math.max(0,i))),g.slice(i+1).split(',').map(tidy).filter(Boolean)]}),uniq=a=>new Set(a).size===a.length;
const parseM=parse;parse=text=>{const mineItems=[],wrong=[];const rest=text.split('\n').map((l,i)=>{const m=/^\s*(match|gap|mistake|sort)\s*:\s*(.+)/i.exec(l);if(!m)return l;const kind=m[1].toLowerCase(),f=m[2].split(/\||\t/).map(tidy).filter(Boolean),y=f.slice(1).find(x=>/^why:/i.test(x)),more=f.slice(1).filter(x=>x!==y),no=()=>{wrong.push(i+1);return''},add=o=>{mineItems.push({w:[],y:y?.slice(4).trim(),...o});return''};
  if(!f[0])return no();if(kind==='gap')return /_{2,}/.test(f[0])&&more.length?f.join('|'):no();
  if(kind==='match'){const p=pairsOf(f[0]);return p.length>1&&p.length<7&&p.every(x=>x.length===2&&x[0]&&x[1])&&uniq(p.map(x=>x[0]))&&uniq(p.map(x=>x[1]))?add({t:'m',q:more[0]||'Match the pairs',a:f[0]}):no()}
  if(kind==='sort'){const g=groupsOf(f[0]),w=g.flatMap(x=>x[1]);return g.length>1&&g.length<4&&g.every(x=>x[0]&&x[1].length)&&w.length>2&&w.length<10&&uniq(w)?add({t:'c',q:more[0]||'Sort the words',a:f[0]}):no()}
  const[a,b]=(more[0]||'').split(/\s*[>→]\s*/);return a&&b&&f[0].split(' ').filter(x=>bare(x)===a).length===1?add({t:'x',q:f[0],a:a+' → '+b}):no()}).join('\n'),r=parseM(rest);return{items:[...r.items,...mineItems],bad:[...r.bad,...wrong]}};
const KINDS={m:'kmatch',c:'ksort',x:'kfind'},KSAY={m:'Tap a word, then its partner',c:'Which group does it belong to?',x:'Tap the word that is wrong'};
/* how a question looks while someone works on it; the first few steps are filled in for students who get help */
function shape(q){if(!q.st){if(q.t==='m'){const p=pairsOf(q.a);q.st={p,L:mix(p.map(x=>x[0])),R:mix(p.map(x=>x[1])),to:new Map(),sel:null,held:new Set()}}else if(q.t==='c'){const g=groupsOf(q.a);q.st={g,W:mix(g.flatMap(x=>x[1])),at:new Map(),held:new Set()}}else q.st={W:q.q.split(' '),bad:q.a.split(' → ')[0],off:new Set()}}
 const s=q.st,n=Math.min(2,q.lock||0);if(q.done!==null)return s;if(q.t==='m')while(s.held.size<Math.min(n,s.p.length-2)){const[a,b]=s.p[s.held.size];s.held.add(a);s.to.set(a,b)}else if(q.t==='c')while(s.held.size<Math.min(n,s.W.length-2)){const w=s.W[s.held.size];s.held.add(w);s.at.set(w,s.g.findIndex(x=>x[1].includes(w)))}else if(s.off.size<n*2){const free=mix(s.W.map((w,i)=>i).filter(i=>bare(s.W[i])!==s.bad&&!s.off.has(i)));while(s.off.size<n*2&&free.length>1)s.off.add(free.pop())}return s}
function drawKind(q){const s=shape(q),over=q.done!==null,off=over||paused,el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e},b=(t,f,c,dis)=>{const e=el('button',c,t);e.type='button';e.disabled=off||!!dis;e.onclick=()=>{f();snd('tap');if(G?.q===q&&q.done===null)drawQ()};return e};
 const check=(ready,right,clear)=>{const r=el('div','row'),go=el('button','go','Check');go.type='button';go.disabled=off||!ready;go.onclick=()=>judge(right()?q.a:'✗');r.append(go,b('Clear',clear));return r};let out0;
 if(q.t==='m'){const goal=new Map(s.p),order=[...s.to.keys()],box=el('div','duo'),side=(L,left)=>{const c=el('div');for(const w of L){const l=left?w:[...s.to].find(x=>x[1]===w)?.[0],n=l===undefined?-1:order.indexOf(l),held=l!==undefined&&s.held.has(l),e=b(w,()=>{if(n>=0){s.to.delete(l);s.sel=[left,w];return}if(s.sel&&s.sel[0]!==left){s.to.set(left?w:s.sel[1],left?s.sel[1]:w);s.sel=null}else s.sel=s.sel?.[1]===w&&s.sel[0]===left?null:[left,w]},(s.sel?.[0]===left&&s.sel[1]===w?'sel ':'')+(n>=0?over?goal.get(l)===s.to.get(l)?'right':'wrong':'on':''),held);if(n>=0){e.style.setProperty('--h',n*62+190);e.prepend(el('i','',n+1))}c.append(e)}return c};box.append(side(s.L,true),side(s.R,false));out0=[box,check(s.to.size===s.p.length,()=>s.p.every(([x,y])=>s.to.get(x)===y),()=>{for(const k of order)if(!s.held.has(k))s.to.delete(k);s.sel=null})]}
 else if(q.t==='c'){const now1=s.W.find(w=>!s.at.has(w)),card=el('div','card0',over?'':now1??'All sorted!'),gs=el('div','groups');s.g.forEach(([name,has],i)=>{const g=el('div','grp');g.append(b(name,()=>now1!==undefined&&s.at.set(now1,i),'gn',now1===undefined));const c=el('div','in0');for(const w of s.W)if(s.at.get(w)===i)c.append(b(w,()=>s.at.delete(w),over?has.includes(w)?'right':'wrong':'',s.held.has(w)));g.append(c);gs.append(g)});out0=[...over?[]:[card],gs,check(now1===undefined,()=>s.g.every(([,has],i)=>has.every(w=>s.at.get(w)===i)),()=>{for(const w of s.W)if(!s.held.has(w))s.at.delete(w)})]}
 else{const line=el('div','sent');s.W.forEach((w,i)=>{const bad=bare(w)===s.bad,e=b(w,()=>{q.pick=i;judge(bad?q.a:w)},over?bad?'right':q.pick===i?'wrong':'':'',s.off.has(i));if(over&&bad){e.replaceChildren(el('s','',s.bad),el('b','',q.a.split(' → ')[1]))}line.append(e)});out0=[line]}
 putQ($('q'),q.t==='x'?'Find the mistake':q.q);$('kind').textContent=KSAY[q.t];$('kind').hidden=false;$('choices').className='build '+KINDS[q.t];$('fb').textContent=!over?'':q.done===q.a?`Right! +${q.gain} sunlight`:(q.t==='x'?`Change ${q.a.replace(' → ',' to ')}.`:'The answer is '+q.a+'.')+' '+(q.y||"You'll see this one again.");$('choices').replaceChildren(...out0);hud()}
const drawM=drawQ;drawQ=()=>{const q=G?.q;if(q&&KINDS[q.t])return drawKind(q);drawM();if(!q||!isGap(q))return;/* the chosen word drops into the gap */
 const old=$('q').querySelector('img'),parts=q.q.replace(/^pic:\w+\s*/,'').split(/_{2,}/),n=parts.length-1,many=q.a.split(/\s*,\s*/),line=document.createElement('span');line.className='gapline';
 /* the picture stays on top; "c__t__" with the answer "u, e" fills each gap with its own part */
 let word=document.createElement('span');const add=x=>{word.className='gapword';word.append(x);line.append(word)},cut=()=>{word=document.createElement('span')};
 /* a gap inside a word is short, and the word never breaks over two lines */
 parts.forEach((t,i)=>{t.split(/(\s+)/).forEach(s=>{if(/^\s+$/.test(s)){line.append(' ');cut()}else if(s)add(s)});if(i<n){const g=document.createElement('span'),inside=/\p{L}$/u.test(t)||/^\p{L}/u.test(parts[i+1]);g.className='gap'+(q.done===null?'':' full')+(inside?' in':'');g.textContent=q.done===null?'\u00a0':many.length===n?many[i]:i?'…':q.a;add(g)}});$('q').replaceChildren(...(old?[old,line]:[line]));if($('kind').hidden){$('kind').textContent='Fill the gap';$('kind').hidden=false}};
SETS.english=['English mix',`Match: hot = cold; big = small; up = down; fast = slow | Match the opposites
Match: go = went; eat = ate; see = saw; buy = bought | Match each verb with its past form
Match: happy = glad; big = large; start = begin; quick = fast | Match the words that mean the same
Match: child = children; mouse = mice; foot = feet; man = men | Match one with more than one
Match: doctor = hospital; teacher = school; farmer = farm; chef = kitchen | Match each person with a place
Match: morning = breakfast; noon = lunch; evening = dinner | Match the time with the meal
Match: good = better; bad = worse; far = farther; many = more | Match each word with its comparing form
Match: dog = bark; cat = meow; cow = moo; duck = quack | Match the animal with its sound
Gap: She ___ to school every day. | goes | go | going | Why: Use goes with she, he and it.
Gap: They ___ playing football now. | are | is | am | Why: They needs are.
Gap: I have ___ apple in my bag. | an | a | two | Why: Use an before a vowel sound.
Gap: We ___ a film last night. | watched | watch | watching | Why: Last night is in the past.
Gap: My birthday is ___ May. | in | on | at | Why: Use in with months.
Gap: The class starts ___ nine o'clock. | at | in | on | Why: Use at with clock times.
Gap: This bag is ___ than that one. | heavier | heavy | heaviest | Why: Use -er and than to compare two things.
Gap: There ___ some milk in the fridge. | is | are | be | Why: You can't count milk, so use is.
Gap: He can ___ very well. | swim | swims | swimming | Why: After can, use the base verb.
Gap: Whose book is this? It is ___. | mine | my | me | Why: Mine stands alone, without a noun.
Mistake: She go to school every day. | go > goes | Why: Use goes with she, he and it.
Mistake: I has two brothers. | has > have | Why: I needs have.
Mistake: We was at home yesterday. | was > were | Why: We needs were.
Mistake: He don't like fish. | don't > doesn't | Why: He needs doesn't.
Mistake: There are three cat on the roof. | cat > cats | Why: Three is more than one.
Mistake: She is taller then me. | then > than | Why: Use than to compare.
Mistake: Yesterday I eat a big pizza. | eat > ate | Why: Yesterday is in the past.
Mistake: This is a interesting book. | a > an | Why: Use an before a vowel sound.
Mistake: They are listen to music. | listen > listening | Why: After are, use the -ing form.
Mistake: My mother can cooks well. | cooks > cook | Why: After can, use the base verb.
Sort: Fruit: apple, banana, grape; Vegetables: carrot, onion, potato | Fruit or vegetable?
Sort: Verbs: run, eat, write; Nouns: table, river, school | Verb or noun?
Sort: a: dog, book, chair; an: apple, egg, orange | Which word goes before it?
Sort: Past: went, saw, ate; Now: go, see, eat | Past or now?
Sort: Adjectives: happy, tall, noisy; Verbs: jump, sing, read | Adjective or verb?
Sort: One: child, foot, man; More than one: children, feet, men | One or more than one?
Sort: Hot: sun, fire, soup; Cold: snow, ice cream, winter | Hot or cold?
Sort: in: May, summer, 2010; on: Monday, my birthday; at: noon, six o'clock | in, on or at?`];
sets(store('blots-pref')?.set==='english'?'english':$('set').value);

/* ---------- sounds ---------- */
Object.assign(SND,{
 super:()=>{rise(0,.5,.13);thud(.5,.7,230);voice({w:.5,d:1.6,v:.4,f:88,to:25,grit:1,e:.3});brass(.5,.2,[262,330,392],.055);brass(.72,.2,[330,392,523],.055);brass(.94,1.2,[392,523,659,784],.06);for(let i=0;i<6;i++)thud(.7+i*.13,.26,130+i*12);crash(.5,.15,2)},
 meteor:()=>{for(let i=0;i<4;i++)voice({w:i*.22,d:.42,v:.07,f:1500-i*120,to:190,e:.4,pan:i%2?.5:-.5});thud(.4,.5,170);thud(.75,.45,150);voice({w:.4,d:1.2,v:.2,type:'noise',cut:1800,cto:120,e:.5})},
 dark:()=>{voice({d:1.1,v:.12,type:'sawtooth',f:330,to:38,cut:1800,cto:160,e:.5});thud(.8,.6,95);brass(.9,1,[73,78,110],.05)},
 rush:()=>{thud(.06,.4,170);for(let i=0;i<14;i++)bell(.1+i*.06,[1047,1319,1568,2093,2637][i%5],.035,.6);brass(.4,.8,[392,494,587,784],.05)},
 double:()=>{thud(.04,.45,190);brass(.04,.16,[392,523],.055);brass(.24,.16,[392,523],.055);brass(.44,.8,[523,659,784],.06);bell(.46,2093,.05,1);bell(.56,2637,.05,1)},
 split:()=>{voice({d:.5,v:.12,type:'sawtooth',f:180,to:520,cut:2200,grit:1,e:.3});thud(.42,.6,210);voice({w:.42,d:.6,v:.16,type:'noise',cut:5200,cto:600,e:.5});thud(.6,.5,150);brass(.62,.9,[98,117,147],.06)},
 rage:()=>{rise(0,.35,.1);thud(.35,.7,180);voice({w:.35,d:1.3,v:.16,type:'sawtooth',f:62,to:104,cut:900,cto:260,grit:1,e:.4});siren(.5,3,.035,900);thud(.8,.5,140);thud(1.1,.5,140)},
 again:()=>{sweep(0,.25,.18);[659,784,988,1319].forEach((f,i)=>bell(.1+i*.1,f,.06,.9));brass(.5,.8,[330,415,494],.045);thud(.5,.35)},
 reveal:()=>{roll(0,.45,.12);thud(.48,.45,170);brass(.48,.9,[392,523,659],.055);[1568,2093].forEach((f,i)=>bell(.5+i*.08,f,.045,1))},
 cheer:()=>{voice({d:.14,v:.05,f:520,to:980,e:.3});bell(.08,1568,.03,.4)}});

/* ---------- the super attack: one meter for the whole class ---------- */
const meter=document.createElement('div');meter.id='meter';meter.hidden=true;meter.setAttribute('role','img');meter.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 1.5 4 14h6.2L9 22.5 20 9.4h-6.8z"/></svg><i><b></b></i>';$('hole').append(meter);
function meterSet(v){const on=!!v?.sup&&(v.phase==='play'||v.phase==='paused');meter.hidden=!on;if(!on)return;const k=v.sup.n/v.sup.max;meter.querySelector('b').style.height=k*100+'%';meter.classList.toggle('near',k>=.75);meter.setAttribute('aria-label',`Class super attack: ${v.sup.n} of ${v.sup.max} right answers`)}
const superCall=()=>shout({k:'gold',top:'The whole class did it',big:'Super attack!',sub:'+100 points each',who:SEEDS[0].k,wear:'',p:4,ms:2200,snd:'super'});
/* rocks that fall from the sky, on any screen */
const rocks=[];function rain(x,r,hit){if(!R3||calm)return hit?.();let k=rocks.find(q=>q.t>=1);if(!k){if(rocks.length>(touch?5:9))return hit?.();k={m:new T.Mesh(ammo(7,false),MAT.glow)};k.m.rotation.z=-1.25;k.m.scale.setScalar(1.7);scene.add(k.m);rocks.push(k)}Object.assign(k,{t:0,x,r,hit,g:G});k.m.visible=true}
const burst=(S,x,r,c)=>{for(let i=0;i<(touch||easy?5:12);i++)S.fx.push({x,z:r,h:.3,vx:(Math.random()-.5)*300,vz:(Math.random()-.5)*2.6,vh:1.5+Math.random()*3,l:.8,c:i%3?c:'#fff2b0'})};
let rockT=0;const drawR=draw;draw=t=>{const dt=Math.min(.05,Math.max(0,t-rockT));rockT=t;for(const k of rocks)if(k.t<1){k.t+=dt/.55;const u=1-Math.min(1,k.t);k.m.position.set(wx(k.x)-1.9*u,.25+5.6*u,wz(k.r));if(k.t>=1){k.m.visible=false;if(k.g===G){burst(G||DEMO,k.x,k.r,'#ff8a1f');rig.kick=Math.max(rig.kick,.035);k.hit?.()}}}if(easy&&air)air.visible=false;drawR(t)};

/* ---------- surprises ---------- */
const EVENTS={meteor:{k:'danger',big:'Meteor shower!',sub:'Meteors smash the blots',snd:'meteor',name:'Meteor shower'},dark:{k:'wave',big:'Lights out!',sub:'Each right answer: 50 extra points',snd:'dark',name:'Lights out, +50'},gold:{k:'gold',big:'Gold rush!',sub:'Golden blots everywhere',snd:'rush',name:'Gold rush'},double:{k:'gold',big:'Double points!',sub:'For the next 20 seconds',snd:'double',name:'Double points'}};
const evp=document.createElement('div');evp.id='evp';evp.hidden=true;evp.innerHTML='<b></b><span class="num"></span>';const gloom=document.createElement('div');gloom.id='gloom';gloom.setAttribute('aria-hidden','true');board.after(gloom);$('hole').append(evp);let evEnd=0,evHeld=false;
function eventSet(v,old){const e=v.phase==='play'||v.phase==='paused'?v.event:null;document.body.classList.toggle('ev-dark',e?.k==='dark');document.body.classList.toggle('ev-double',e?.k==='double');evp.hidden=!e;if(!e)return;const d=EVENTS[e.k];evp.className=e.k;evp.firstChild.textContent=d.name;evEnd=performance.now()+e.left;evHeld=v.phase==='paused';evTick();if(old&&old.at===v.at&&old.phase!=='ready'&&old.event?.k!==e.k)shout({top:'Surprise!',...d,name:undefined,who:e.k==='gold'?'gold':undefined,p:4,ms:2300})}
const evTick=()=>{if(!evp.hidden&&!evHeld)evp.lastChild.textContent=Math.max(0,Math.ceil((evEnd-performance.now())/1000))};setInterval(evTick,250);

/* ---------- the class boss changes as it weakens ---------- */
const STAGES=[null,{name:'Shield',big:'Shield up!',sub:'Right answers crack it',snd:'clang'},{name:'Two halves',big:'It split in two!',sub:'Now come word puzzles',snd:'split'},{name:'Rage',big:'It’s furious!',sub:'Answer within 8 seconds to hit twice',snd:'rage'}];
const stageCall=(n,maths)=>shout({k:'danger',top:'Class boss',big:STAGES[n].big,sub:n===2&&maths?'The questions get harder':STAGES[n].sub,who:'big',p:4,ms:2500,snd:STAGES[n].snd});
const bossSpots=n=>n===2?[{r:1,at:-.02},{r:3,at:.03}]:[{r:2,at:0}];
const makeM=make;make=(e,k)=>{const o=makeM(e,k),m=o.userData.m;if(k==='foe'&&e.stage&&R3){const B=boxOf('big');if(e.stage===1){const s=new T.Mesh(KIT.dome??=new T.SphereGeometry(1,28,18),MAT.dome??=new T.MeshPhysicalMaterial({color:lin0('#7fdcff'),emissive:lin0('#1f86d8'),emissiveIntensity:.35,transparent:true,opacity:.2,roughness:.05,depthWrite:false}));s.scale.set(B.r*2,B.top*.68,B.r*1.9);s.position.y=B.top*.5;m.add(s);const h=new T.Mesh(KIT.hoops??=bake([0,1,2].map(i=>[GE.o,'#d8f6ff',0,0,0,1,1,.3,i?Math.PI/2:0,i>1?1:0,i>1?.8:0]),1),MAT.glow);h.scale.set(B.r*2,B.top*.68,B.r*1.9);h.position.y=B.top*.5;m.add(h);e.hoops=h}
  if(e.stage===3)m.children[0].material=MAT.rage??=(()=>{const q=MAT.ink.clone();q.color=lin0('#ff5a3c');q.emissive=lin0('#7a0a00');q.emissiveIntensity=.9;return q})()}
 if(easy)o.traverse(x=>plain0(x.material));return o};
const feelM=feel;feel=(o,hp,t,S,good)=>{feelM(o,hp,t,S,good);const e=o.userData.e;if(!e?.stage||e.show)return;const m=o.userData.m;if(e.grow)m.scale.multiplyScalar(e.grow);if(calm)return;if(e.hoops)e.hoops.rotation.y=t*1.3;if(e.stage===3){m.position.x=Math.sin(t*31)*.035;m.rotation.z=Math.sin(t*23)*.05}};

/* ---------- cheers ---------- */
const CHEER={heart:['Heart','<path fill="#ff4f86" d="M12 21C5 15.6 2 12 2 8.2 2 5 4.4 3 7 3c2 0 3.900 1.100 5 3 1.100-1.900 3-3 5-3 2.600 0 5 2 5 5.200 0 3.800-3 7.400-10 12.800z"/>'],star:['Star','<path fill="#ffce3a" d="m12 1.800 3.100 6.500 7.100.900-5.200 4.900 1.300 7.100L12 17.800l-6.300 3.400L7 14.100 1.800 9.200l7.100-.9z"/>'],clap:['Well done','<path fill="#4fd48a" d="M8 10.500 12.200 2c1.800 0 2.900 1.300 2.600 3L14 9h5.400c1.700 0 2.900 1.500 2.500 3.100l-1.600 7A2.500 2.500 0 0 1 17.900 21H8z"/><rect x="2" y="10" width="4.500" height="11" rx="1.500" fill="#2f9d62"/>'],laugh:['Ha ha','<circle cx="12" cy="12" r="10.400" fill="#ffd34a"/><path d="M6 9.800c.8-1.400 2.600-1.400 3.400 0M14.600 9.800c.8-1.400 2.600-1.400 3.400 0" fill="none" stroke="#5a3000" stroke-width="1.800" stroke-linecap="round"/><path fill="#7a1f2a" d="M6 13h12c-.4 3.800-2.800 6-6 6s-5.600-2.200-6-6z"/>'],wow:['Wow','<circle cx="12" cy="12" r="10.400" fill="#7fc4ff"/><circle cx="8.200" cy="9.600" r="1.700" fill="#14305a"/><circle cx="15.800" cy="9.600" r="1.700" fill="#14305a"/><ellipse cx="12" cy="16" rx="2.600" ry="3.300" fill="#14305a"/>'],fire:['On fire','<path fill="#ff6a2a" d="M12.600 1.500c.6 4-5.900 6.600-5.900 12.600A6.300 6.300 0 0 0 12.300 22c4 0 6.500-3 6.500-6.700 0-3-1.500-4.700-2.500-6.300-.3 1.700-1 2.600-2 3 .5-4-.3-7.600-1.700-10.500z"/><path fill="#ffd34a" d="M12.500 21c-2 0-3.300-1.400-3.300-3.200 0-2 1.700-2.900 2.500-4.900 2 1.300 4 3 4 5.200 0 1.700-1.300 2.900-3.200 2.900z"/>']};
const cheerPic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${CHEER[k][1]}</svg>`;

/* ---------- simple graphics for slower iPads ---------- */
var easy=null;function plain0(m){for(const x of[].concat(m||[]))if(x.clearcoat){x.userData.coat=x.clearcoat;x.clearcoat=0;x.needsUpdate=true}}
function smooth(on){if(!R3||!!on===!!easy)return;if(on){easy={tier,shadow:key.castShadow,lite:document.body.classList.contains('lite')};tier=2;key.castShadow=false;document.body.classList.add('lite','easy');scene.traverse(o=>plain0(o.material))}
 else{const was=easy;easy=null;tier=was.tier;key.castShadow=was.shadow;document.body.classList.toggle('lite',was.lite);document.body.classList.remove('easy');const back=m=>{for(const x of[].concat(m||[]))if(x.userData?.coat){x.clearcoat=x.userData.coat;delete x.userData.coat;x.needsUpdate=true}};scene.traverse(o=>back(o.material));Object.values(MAT).forEach(back);Object.values(TMAT).forEach(back);if(air)air.visible=true}size()}
const confettiM=confetti;confetti=(ms,n=150)=>confettiM(ms,easy?Math.min(n,24):n);
