'use strict';
/* Shared by students and teacher: outfits, plant portraits, golden blots. */
const WEAR=[['','Nothing',0],['bow','Bow',0],['glasses','Glasses',10],['party','Party hat',20],['flowers','Flowers',35],['headphones','Headphones',55],['cape','Cape',80],['wizard','Wizard hat',110],['crown','Crown',150]];
const wearKit={};
/* every plant has its own head, so outfits are placed from the size of its body and face */
function wearMesh(kind,w){const id=kind+w;if(wearKit[id])return wearKit[id];const B=GEO.b[kind],F=GEO.f[kind].open;B.computeBoundingBox();F.computeBoundingBox();const b=B.boundingBox,f=F.boundingBox,{s,t,c,y,o,m,k}=GE,top=b.max.y,fw=f.max.x-f.min.x,ex=fw*.25,ey=f.min.y+(f.max.y-f.min.y)*.62,z=f.max.z,r=fw*.62,mid=(b.max.y+b.min.y)/2;
 const P={bow:()=>[[s,'#ff5c93',r*.42,top-.07,z*.45,.11,.085,.05,0,0,.5],[s,'#ff5c93',r*.42+.17,top-.15,z*.45,.11,.085,.05,0,0,-.9],[t,'#ffd35c',r*.42+.085,top-.105,z*.45+.03,.045]],
  glasses:()=>[...[-1,1].map(q=>[o,'#33264d',q*ex,ey,z+.015,ex*.82,ex*.82,ex*.7]),[y,'#33264d',0,ey+.01,z+.02,.012,ex*.42,.012,0,0,Math.PI/2]],
  party:()=>[[c,'#ff6fa3',0,top+.17,0,.19,.42,.19],[o,'#ffd35c',0,top-.01,0,.17,.17,.16,Math.PI/2],...[0,1,2,3,4].map(i=>[t,['#ffd35c','#6fe3c4','#fff'][i%3],Math.sin(i*1.3)*.1,top+.02+i*.045,Math.cos(i*1.3)*.1,.025]),[t,'#ffffff',0,top+.4,0,.07]],
  flowers:()=>[0,1,2,3,4,5,6,7,8].flatMap(i=>{const a=i*Math.PI*2/9;return[[s,['#ff8fb4','#ffd35c','#ffffff','#b79cff'][i%4],Math.sin(a)*r*.62,top-.09,Math.cos(a)*r*.55,.075,.06,.075],[t,'#ffb02e',Math.sin(a)*r*.7,top-.06,Math.cos(a)*r*.64,.032]]}),
  headphones:()=>[[m,'#33264d',0,ey,0,r*1.02,Math.max(.1,top-ey+.03),r*.5],...[-1,1].flatMap(q=>[[s,'#4fb8ff',q*r*1.02,ey,.02,.075,.13,.12],[s,'#e2f4ff',q*(r*1.02+.045),ey,.02,.04,.09,.08]])],
  cape:()=>[[s,'#d8325f',0,mid*.86,b.min.z*.8,r*1.12,mid*.82,.07],[s,'#ffd35c',0,ey-fw*.42,z*.9,.05,.05,.03]],
  wizard:()=>[[y,'#5b3fb0',0,top-.05,0,.29,.035,.29],[c,'#6e50cf',0,top+.18,0,.19,.46,.19],[o,'#ffd35c',0,top,0,.16,.16,.2,Math.PI/2],[t,'#ffd35c',.07,top+.16,.12,.04],[t,'#ffd35c',-.05,top+.25,.08,.03]],
  crown:()=>[[y,'#ffce4a',0,top,0,.19,.09,.19],...[0,1,2,3,4,5].flatMap(i=>{const x=Math.sin(i*Math.PI/3)*.17,q=Math.cos(i*Math.PI/3)*.17;return[[c,'#ffdc70',x,top+.1,q,.065,.16,.065],[t,'#ff7cab',x,top+.19,q,.034]]})]};
 return wearKit[id]=bake(P[w](),1)}
function putOn(group,kind,w){if(!w||!GEO.b[kind])return;const q=new THREE.Mesh(wearMesh(kind,w),MAT.gloss);q.castShadow=true;group.add(q);return q}
/* a little picture of a plant in its outfit, drawn once and kept */
/* six more characters to choose from, next to the six plants */
const AVATARS=[...SEEDS.filter(s=>s.k!=='dig').map(s=>[s.k,s.n]),['berry','Strawberry'],['blueberry','Blueberry'],['cactus','Cactus'],['mushroom','Mushroom'],['avocado','Avocado'],['radish','Radish']];
if(GE){const{s,t,c,y,l}=GE,PI=Math.PI,orb=GE.orb,EX=['open','blink','happy','worry','ouch','dizzy'],cast=(id,p,on,yy,o,q=.76)=>{GEO[id]=bake([...p,...GE.face(on,yy,o)],q);GEO.b[id]=bake(p,q);GEO.f[id]=Object.fromEntries(EX.map(e=>[e,bake(GE.face(on,yy,o,e),q)]))};
 const limbs=(a,b,x=.36,h=.34)=>[-1,1].flatMap(k=>[[t,a,k*.13,.05,.08,.095,.055,.12],[t,b,k*x,h,.08,.055,.1,.055,0,0,k*.8]]),ring=(n,f)=>Array.from({length:n},(_,i)=>f(i*PI*2/n,i));
 const heart=deform(26,18,(x,v,z)=>{const w=v>0?1:1-Math.pow(-v,1.7)*.5;return[x*w*.41,v*.4,z*w*.36]}),seeds=[];for(let j=0;j<5;j++)for(let i=0;i<11;i++){const v=-.6+j*.3,r=Math.sqrt(1-v*v)*(v>0?1:1-Math.pow(-v,1.7)*.5),a=(i+j%2/2)*PI*2/11;if(Math.sin(a)>.35&&v>-.35&&v<.5)continue;seeds.push([t,'#ffe07a',Math.cos(a)*r*.41,.49+v*.4,Math.sin(a)*r*.36,.018,.027,.016])}
 cast('berry',[[heart,'#ff4260',0,.49,0],...limbs('#d92c4b','#ff6a80'),...seeds,...ring(6,a=>[l,'#6fcf5c',0,.87,0,.33,1.3,1.2,0,a+.3,-.38]),[y,'#4a9a45',0,.95,0,.03,.14,.03,0,0,-.3]],orb(.41,.4,.36,.49),.5,{iris:'#c3203f',blush:'#ffc0ca',mouth:'open'});
 cast('blueberry',[[s,'#5a8bff',0,.47,0,.42,.4,.38],...limbs('#3a61d6','#7ba4ff',.41),...ring(6,a=>[c,'#3a61d6',Math.cos(a)*.13,.87,Math.sin(a)*.12,.075,.15,.075,Math.sin(a)*.5,0,-Math.cos(a)*.5]),[s,'#2b47a8',0,.85,0,.12,.03,.11]],orb(.42,.4,.38,.47),.46,{iris:'#2f55e0',blush:'#ffb3d2',mouth:'cat'});
 cast('cactus',[[s,'#4cc07a',0,.5,0,.34,.45,.31],...[-1,1].flatMap(k=>[[s,'#4cc07a',k*.36,.44,0,.13,.08,.09],[s,'#5fd48b',k*.45,.54+k*.03,0,.08,.15,.08],[t,'#2f9a5c',k*.13,.05,.08,.1,.055,.12]]),...ring(5,a=>[t,'#ff74b4',Math.cos(a)*.09,.96,Math.sin(a)*.09,.075,.05,.075]),[t,'#ffd84f',0,.99,0,.05],...[[-.2,.76],[.2,.76],[-.27,.3],[.27,.3],[0,.24],[-.14,.17],[.14,.17],[0,.84]].map(([x,v])=>[c,'#f4ffe8',x,v,orb(.34,.45,.31,.5)(x,v)+.015,.013,.06,.013,1.3])],orb(.34,.45,.31,.5),.54,{r:.084,w:.14,iris:'#e0763a',blush:'#ff9db8',mouth:'smile'});
 const cap=deform(30,16,(x,v,z)=>[x*.52,v>0?v*.4:v*.09,z*.48]);
 cast('mushroom',[[s,'#fff0dc',0,.35,0,.31,.34,.29],...limbs('#e8cfae','#fff0dc',.31,.26),[cap,'#7c6cff',0,.58,0],...[[0,.38,.0],[-.3,.2,.27],[.31,.19,.26],[0,.26,.33],[-.36,.19,-.17],[.36,.2,-.16],[0,.25,-.34]].map(([x,v,z])=>[s,'#f3efff',x*.98,.58+v*.93,z*.98,.095,.06,.09])],orb(.31,.34,.29,.35),.34,{r:.08,w:.128,iris:'#6a58f0',mouth:'o'});
 const pear=(a,b,d)=>deform(26,18,(x,v,z)=>{const w=v<0?1:1-v*v*.3;return[x*w*a,v*b,z*w*d]});
 cast('avocado',[[pear(.42,.47,.3),'#3f8a43',0,.5,0],[pear(.36,.41,.3),'#dff09a',0,.5,.05],...limbs('#2f7036','#4fa053',.39),[s,'#b5713f',0,.23,.27,.115,.115,.085],[t,'#dba06a',-.035,.265,.345,.028,.024,.012],[l,'#6fcf5c',0,.95,0,.27,1.3,1.2,0,.5,.5]],(x,v)=>orb(.35,.41,.3,.5)(x,v)+.05,.56,{r:.08,w:.135,iris:'#6a9a2a',mouth:'cat'});
 cast('radish',[[s,'#ff5a9e',0,.5,0,.39,.36,.35],[s,'#fff4f8',0,.36,0,.355,.27,.325],...limbs('#f0dfe8','#ff7fb5',.39),...ring(5,(a,i)=>[l,i%2?'#8fdc78':'#4fae4d',0,.83,0,.42,1.4,1.2,0,a+.4,.95]),[l,'#6fcf5c',0,.84,0,.4,1.4,1.2,0,.2,1.35]],orb(.39,.36,.36,.5),.52,{iris:'#d0306f',blush:'#ff8fae',mouth:'open'})}
const portraits={};let studio=null,backAgain=false;
function portrait(kind,w=''){const id=kind+w;if(portraits[id])return portraits[id];if(!R3)return null;const i=SEEDS.findIndex(s=>s.k===kind);if(!w&&i>=0)return portraits[id]=icons[i];
 if(!studio){studio={scene:new THREE.Scene(),cam:new THREE.PerspectiveCamera(26,1,.1,60)};studio.scene.environment=scene.environment;for(const l of scene.children)if(l.isLight&&!l.isPointLight){const q=l.clone();q.castShadow=false;studio.scene.add(q)}studio.cam.position.set(.45,1.35,3);studio.cam.lookAt(0,.54,0)}
 const g=new THREE.Group();g.rotation.y=.4;g.add(new THREE.Mesh(GEO[kind],MAT.gloss));putOn(g,kind,w);studio.scene.add(g);const near=i<0&&!w;studio.cam.fov=near?20:26;studio.cam.updateProjectionMatrix();R3.setPixelRatio(1);R3.setSize(192,192,false);R3.render(studio.scene,studio.cam);const c=portraits[id]=document.createElement('canvas');c.width=c.height=192;c.getContext('2d').drawImage(board,0,0);studio.scene.remove(g);
 if(!backAgain){backAgain=true;queueMicrotask(()=>{backAgain=false;size()})}return c}
function faceOf(kind,cls='av',w=''){const e=document.createElement('canvas');e.className=cls;e.width=e.height=192;const p=portrait(kind,w);if(p)e.getContext('2d').drawImage(p,0,0);return e}
if(R3)MAT.gold=new THREE.MeshPhysicalMaterial({color:new THREE.Color('#ffb81c').convertSRGBToLinear(),emissive:0xb36a00,emissiveIntensity:.55,roughness:.18,metalness:.35,clearcoat:1,envMapIntensity:1.5});
const make0=make;make=(e,k)=>{const o=make0(e,k);if(k==='plant'&&e.wear)putOn(o.userData.m,e.k,e.wear);return o};
/* ---------- big announcements: waves, warnings, wins ---------- */
/* the sound desk: every sound shares one hall echo and one limiter, so a big moment is loud but never crackles */
let desk=null;const deskOf=()=>{if(desk?.ac===ac)return desk;const D={ac},inp=ac.createGain(),lim=ac.createDynamicsCompressor(),wet=ac.createGain(),hall=ac.createConvolver(),R=ac.sampleRate,ir=ac.createBuffer(2,R*1.7|0,R),ns=ac.createBuffer(1,R*2,R);
 for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**3.2}const n=ns.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1;
 lim.threshold.value=-14;lim.knee.value=8;lim.ratio.value=9;lim.attack.value=.002;lim.release.value=.18;hall.buffer=ir;wet.gain.value=.55;inp.connect(lim);wet.connect(hall).connect(lim);lim.connect(ac.destination);
 const k=new Float32Array(257);for(let i=0;i<257;i++)k[i]=Math.tanh((i/128-1)*2.6);return desk=Object.assign(D,{inp,wet,ns,k})};
out=()=>deskOf().inp;
/* one voice. w: wait, d: length, v: loudness, at: fade-in, f>to: pitch slide, cut>cto: filter slide, e: echo, pan>pto: left to right, grit: edge */
function voice({w=0,d=.4,v=.1,at=.006,f=220,to,type='sine',det=0,cut,cto,q=.8,ft='lowpass',e=.2,pan=0,pto,grit}){const D=deskOf(),t=ac.currentTime+w,g=ac.createGain(),o=type==='noise'?ac.createBufferSource():ac.createOscillator();let x=o;
 if(type==='noise'){o.buffer=D.ns;o.loop=true;o.loopStart=0}else{o.type=type;o.detune.value=det;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d*(d>.6&&to<f?.45:1))}
 if(cut){const b=ac.createBiquadFilter();b.type=ft;b.Q.value=q;b.frequency.setValueAtTime(cut,t);if(cto)b.frequency.exponentialRampToValueAtTime(cto,t+d*.9);x=x.connect(b)}
 if(grit){const s=ac.createWaveShaper();s.curve=D.k;x=x.connect(s)}
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+d);x=x.connect(g);
 if((pan||pto!==undefined)&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.setValueAtTime(pan,t);if(pto!==undefined)p.pan.linearRampToValueAtTime(pto,t+d);x=x.connect(p)}
 x.connect(D.inp);if(e){const s=ac.createGain();s.gain.value=e;x.connect(s).connect(D.wet)}
 o.start(t,type==='noise'?Math.random()*1.5:undefined);o.stop(t+d+.03)}
const thud=(w,v=.5,f=170)=>{voice({w,d:.62,v,f,to:36,at:.003,grit:1,e:.12});voice({w,d:.07,v:v*.5,type:'noise',cut:3200,e:.25});voice({w,d:.38,v:v*.5,type:'noise',cut:700,cto:90,e:.4})},
 crash=(w,v=.13,d=1.5)=>voice({w,d,v,type:'noise',cut:4200,cto:7500,ft:'highpass',e:.5}),
 rise=(w,d,v=.12)=>{voice({w,d,v,at:d*.92,type:'noise',cut:350,cto:6500,ft:'bandpass',q:1.6,e:.4,pan:-.6,pto:.6});voice({w,d,v:v*.45,at:d*.92,type:'sawtooth',f:98,to:392,cut:500,cto:3200,e:.3})},
 sweep=(w,d,v=.3,dir=1)=>voice({w,d,v,at:d*.45,type:'noise',cut:500,cto:3800,ft:'bandpass',q:1.1,e:.3,pan:-.9*dir,pto:.9*dir}),
 brass=(w,d,notes,v=.07)=>notes.forEach((f,i)=>[-7,7].forEach(det=>voice({w:w+i*.008,d,v,at:.03,type:'sawtooth',f,det,cut:3400,cto:700,e:.35,pan:det/16}))),
 bell=(w,f,v=.07,d=.9)=>[[1,1],[2.01,.45],[3.9,.16]].forEach(([m,a])=>voice({w,d:d/Math.sqrt(m),v:v*a,f:f*m,at:.003,e:.6,pan:Math.sin(f)*.5})),
 siren=(w,n,v=.06,hi=880)=>{for(let i=0;i<n;i++){voice({w:w+i*.34,d:.19,v,at:.012,type:'sawtooth',f:hi*.72,to:hi,cut:2600,e:.3,pan:-.3});voice({w:w+i*.34+.17,d:.19,v,at:.012,type:'sawtooth',f:hi,to:hi*.72,cut:2600,e:.3,pan:.3})}},
 roll=(w,d,v=.16)=>{const n=d*17|0;for(let i=0;i<n;i++)voice({w:w+i*d/n,d:.13,v:v*(.3+.7*i/n),type:'noise',cut:2300,cto:900,e:.2,pan:i%2?.25:-.25})};
Object.assign(SND,{
 whoosh:()=>{sweep(0,.62,.42);voice({d:.5,v:.12,at:.3,f:90,to:360,type:'triangle',e:.3});thud(.42,.3,130)},
 /* big entrances: a rush of air, the hit lands with the frame, then horns */
 wave:()=>{sweep(0,.2,.3);thud(.1,.5);thud(.34,.36,150);thud(.5,.42,150);brass(.5,.95,[147,220,294,349],.055);crash(.5,.12)},
 boss:()=>{rise(0,.42,.14);thud(.12,.55,150);thud(.44,.6,120);brass(.44,.55,[73,110,147,175],.075);brass(.98,1.3,[69,104,139,165],.075);thud(.98,.6,110);crash(.98,.13,2)},
 final:()=>{sweep(0,.16,.3);thud(.1,.6,190);siren(.16,3,.05);thud(.78,.45,150);brass(1.12,1.25,[98,147,196,233,294],.06);thud(1.12,.6,130);crash(1.12,.15,1.9)},
 alarm:()=>{thud(.08,.42,180);siren(.1,2,.06,980);brass(.1,.3,[208,220],.045);thud(.76,.3,140)},
 hurry:()=>{thud(.08,.45,190);brass(.08,.38,[196,233,294],.055);for(let i=0;i<6;i++){bell(.5+i*.15,i%2?1480:1976,.045,.14)}rise(.5,.95,.08);thud(1.45,.35,160)},
 c3:()=>{thud(0,.5,150);bell(0,392,.08,.5)},c2:()=>{thud(0,.52,170);bell(0,494,.08,.5)},c1:()=>{thud(0,.55,190);bell(0,587,.09,.5);rise(.12,.86,.12)},
 go:()=>{thud(.02,.62,200);crash(.02,.17,1.7);brass(.02,.26,[262,330,392],.055);brass(.24,1.1,[262,392,523,659],.06);[1047,1319,1568,2093].forEach((f,i)=>bell(.26+i*.06,f,.03,.7))},
 over:()=>{thud(.05,.5,140);[[0,131],[0,196]].forEach(([w,f])=>bell(.05,f,.16,2.2));brass(.3,.3,[392,494],.045);brass(.56,.3,[440,523],.045);brass(.82,1.1,[262,392,523,659],.055);crash(.82,.12,1.6)},
 gold:()=>{sweep(0,.3,.16);thud(.08,.26,130);[1047,1319,1568,2093,2637,3136].forEach((f,i)=>bell(.08+i*.055,f,.05,1));brass(.42,.7,[523,659,784],.03);crash(.42,.05,1.2)},
 lead:()=>{sweep(0,.24,.2);brass(.08,.13,[392],.06);brass(.22,.13,[392],.06);brass(.36,.75,[392,523,659],.055);thud(.36,.38);[1568,2093].forEach((f,i)=>bell(.4+i*.08,f,.04))},
 streak:()=>{[523,659,784,1047,1319].forEach((f,i)=>bell(i*.055,f,.06,.7));thud(.24,.22,140)},
 boom:()=>{rise(0,.16,.14);thud(.14,.65,200);voice({w:.14,d:1.1,v:.3,type:'noise',cut:2600,cto:120,e:.6});crash(.14,.12)},
 hit:()=>{thud(.02,.6,230);voice({w:.02,d:.3,v:.13,type:'square',f:210,to:62,cut:1500,grit:1,e:.3});voice({w:.1,d:.5,v:.09,type:'sawtooth',f:330,to:150,cut:1600,cto:400,e:.4})},
 clang:()=>{thud(.02,.3,200);[523,1244,1865,2960].forEach((f,i)=>voice({w:.02,d:1.1-i*.18,v:.08/(i+1),f,at:.002,type:i?'sine':'triangle',e:.7}));sweep(.1,.35,.14,-1)},
 can:()=>{sweep(0,.6,.3);voice({d:.5,v:.05,f:420,to:980,e:.4})},
 roll:()=>{roll(0,1.05,.17);rise(.1,.95,.07)},
 win:()=>{thud(0,.42);brass(0,.16,[392,523],.05);brass(.17,.16,[392,523],.05);brass(.34,.16,[392,523],.05);brass(.51,.42,[523,659,784],.055);brass(.95,.24,[466,587,698],.05);brass(1.2,1.5,[523,659,784,1047],.055);thud(.51,.35);thud(1.2,.55);crash(1.2,.17,2.1);[1568,2093,2637,3136].forEach((f,i)=>bell(1.24+i*.08,f,.035,1.2))},
 /* the punch under every announcement: air sucked in, a deep drop, metal */
 slam:()=>{rise(0,.11,.1);thud(.1,.7,240);voice({w:.1,d:1.25,v:.42,f:92,to:27,at:.004,grit:1,e:.15});voice({w:.1,d:.7,v:.1,type:'sawtooth',f:220,to:41,cut:2400,cto:160,grit:1,e:.4});crash(.1,.09,1.1)},
 upgrade:()=>{for(let i=0;i<7;i++)voice({w:.1+i*.055,d:.16,v:.05,type:'square',f:196*Math.pow(2,i/6),cut:2600,e:.3,pan:i%2?.3:-.3});sweep(.1,.45,.2);thud(.56,.5,190);brass(.56,.9,[196,294,392,494],.06);voice({w:.56,d:.9,v:.07,type:'sawtooth',f:880,to:110,cut:4200,cto:300,grit:1,e:.5});[1568,2093,2637].forEach((f,i)=>bell(.6+i*.07,f,.045,1))},
 /* the podium */
 curtain:()=>{sweep(0,.7,.4);thud(.62,.6,110);voice({w:.62,d:1.8,v:.14,f:55,type:'triangle',e:.5});rise(.75,.75,.11);brass(1.5,.18,[262,330,392],.05);brass(1.72,.18,[262,330,392],.05);brass(1.94,1.2,[294,392,494,587],.06);sweep(1.5,1.2,.24,-1);crash(1.94,.12,1.8)},
 drums:()=>{roll(0,1.4,.2);for(let i=0;i<4;i++)thud(i*.35,.16+i*.05,95);rise(.2,1.2,.08)},
 bigdrums:()=>{roll(0,2.8,.26);for(let i=0;i<14;i++)thud(2.8*(1-Math.pow(1-i/14,1.5)),.12+i*.022,90+i*4);rise(.5,2.3,.15);siren(1.7,3,.03,1100)},
 land:()=>{thud(.02,.75,210);voice({w:.02,d:1.1,v:.4,f:80,to:26,grit:1,e:.2});crash(.02,.15,1.8);brass(.08,.9,[262,392,523],.06);[1047,1319,1568].forEach((f,i)=>bell(.14+i*.07,f,.05,1))},
 champ:()=>{thud(0,.8,240);voice({d:1.8,v:.45,f:84,to:24,grit:1,e:.3});crash(0,.2,2.6);brass(.05,.18,[392,523,659],.055);brass(.25,.18,[392,523,659],.055);brass(.45,.5,[523,659,784],.06);brass(1,.32,[587,740,880],.055);brass(1.36,2.2,[523,659,784,1047],.065);thud(.45,.4);thud(1.36,.7,160);crash(1.36,.16,2.6);for(let i=0;i<12;i++)bell(1.4+i*.09,[1047,1319,1568,2093][i%4]*(i>7?2:1),.035,1.2)},
 firework:()=>{voice({d:.45,v:.05,f:500,to:1900,at:.3,e:.4,pan:Math.random()*1.4-.7});thud(.46,.32,150);for(let i=0;i<7;i++)voice({w:.5+i*.05+Math.random()*.05,d:.07,v:.06,type:'noise',cut:3500,ft:'highpass',e:.5,pan:Math.random()*2-1})},
 lose:()=>{thud(.04,.45,140);[[0,311],[.26,294],[.52,277]].forEach(([w,f])=>brass(w+.04,.26,[f,f/2],.045));brass(.82,1.1,[262,196,131],.045);thud(.82,.35,110)}});
const shoutBox=document.createElement('div'),edge=document.createElement('div');shoutBox.id='shout';edge.id='edge';shoutBox.hidden=edge.hidden=true;shoutBox.setAttribute('aria-hidden','true');edge.setAttribute('aria-hidden','true');$('hole').append(shoutBox);document.body.append(edge);
const FOE_PIC={};
function foePic(k,ex='open'){const key2=ex==='open'?k:k+ex;if(FOE_PIC[key2]||!R3)return FOE_PIC[key2];portrait(SEEDS[0].k,'bow');const e=k==='gold'?'runner':k==='cap'?'blot':k,g=new THREE.Group(),add=(q,m)=>g.add(new THREE.Mesh(q,m));g.rotation.y=-.35;add(GEO.b[e],k==='gold'?MAT.gold:MAT.ink);add(GEO.f[e][ex],MAT.gloss);if(k==='cap')add(GEO.bottle,MAT.bottle);if(k==='big')add(GEO.crown,MAT.gloss);
 const b=new THREE.Box3().setFromObject(g),c=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3()),cam2=new THREE.PerspectiveCamera(26,1,.1,60),d=Math.max(s.x,s.y)*2.55;cam2.position.set(c.x,c.y+d*.16,c.z+d);cam2.lookAt(c);studio.scene.add(g);R3.setPixelRatio(1);R3.setSize(320,320,false);R3.render(studio.scene,cam2);const o=FOE_PIC[key2]=document.createElement('canvas');o.width=o.height=320;o.getContext('2d').drawImage(board,0,0);studio.scene.remove(g);queueMicrotask(size);return o}
/* drawn ahead of time, so nothing stutters in the middle of a round */
setTimeout(()=>{if(!G)['blot','runner','cap','float','big','gold'].forEach(foePic)},900);
let shoutNow=null,shoutNext=null,shoutT=0;
const shake=p=>{if(calm||!p)return;const k=[...Array(9)].map((_,i)=>{const a=p*(1-i/8);return{transform:`scale(${1+.002*a}) translate(${(i%2?a:-a).toFixed(1)}px,${((i%3-1)*a*.7).toFixed(1)}px)`}});k.push({transform:'none'});board.animate(k,{duration:480,easing:'linear'});document.getElementById('tags')?.animate(k,{duration:480})};
/* k: wave, danger, gold, win, count. p: a more important call takes over from a smaller one */
function shout(o){o={k:'wave',p:1,ms:1900,...o};if(shoutNow&&o.p<shoutNow.p){if(!shoutNext||o.p>=shoutNext.p)shoutNext=o;return}
 clearTimeout(shoutT);shoutNow=o;if(o.k!=='count'){lit(o.k,1);glow=[o.k,now]}shoutBox.hidden=true;shoutBox.replaceChildren();const full=document.body.classList.contains('host')||!G||mode!=='play';/* the whole screen, unless a student is in the middle of a question */shoutBox.className=o.k+(full?' full':'');const mk=(p,c,t)=>{const e=document.createElement('div');e.className=c;if(t)e.textContent=t;p.append(e);return e};
 mk(shoutBox,'dim');mk(shoutBox,'rays');mk(shoutBox,'ring');mk(shoutBox,'ring r2');if(o.k!=='count')mk(shoutBox,'crack');const core=mk(shoutBox,'core');if(o.k!=='count'){mk(core,'aura');mk(core,'wing');mk(core,'wing r')}mk(core,'rim').append(document.createElement('i'));mk(mk(core,'band'),'shine');if(o.k!=='count'){const sp=mk(core,'sparks');if(!calm)for(let i=0;i<12;i++){const e=document.createElement('i');e.style.cssText=`left:${3+i*8.3}%;--y:${-(60+i*37%70)}px;--x:${(i*53%50)-25}px;animation-delay:${.15+i*29%100/90}s`;sp.append(e)}mk(core,'flare')}if(o.top)mk(core,'top',o.top);
 const tx=mk(core,'txt');const big=mk(tx,'huge'),words=String(o.big).toUpperCase().split(' ');let lines=[words.join(' ')];
 if(lines[0].length>(full?6:11)&&words.length>1){let best=99;for(let i=1;i<words.length;i++){const a=words.slice(0,i).join(' '),b=words.slice(i).join(' '),m=Math.max(a.length,b.length);if(m<best){best=m;lines=[a,b]}}}
 let n=0;for(const l of lines){const d=mk(big,'ln');for(const c of l){const s=document.createElement('span');const u=document.createElement('u');s.dataset.c=u.textContent=c===' '?'\u00a0':c;s.append(u);s.style.setProperty('--i',n++);d.append(s)}}
 if(o.sub)mk(tx,'sub',o.sub);const pic=o.pic||o.who&&(o.wear===undefined?foePic(o.who):portrait(o.who,o.wear));if(pic&&shoutBox.parentNode.clientWidth>430){const e=document.createElement('canvas');e.width=pic.width;e.height=pic.height;e.getContext('2d').drawImage(pic,0,0);e.className='who';mk(core,'med').append(document.createElement('i'));core.append(e);core.classList.add('pic')}
 shoutBox.style.setProperty('--n',n);shoutBox.hidden=false;const fit=()=>{if(shoutNow!==o)return;const W=tx.clientWidth,H=shoutBox.clientHeight;let f=o.k==='count'?Math.min(H*.5,innerWidth>2800?760:innerWidth>1600?400:260):Math.min(H*(lines.length>1?.23:.31),(innerWidth>2800?420:innerWidth>1600?215:140)*(full?1.3:1));big.style.fontSize=f+'px';if(o.k==='count')core.style.width=core.style.height=f*1.6+'px';const w=o.k==='count'?0:Math.max(...[...big.children].map(e=>e.scrollWidth));if(w>W)big.style.fontSize=f*W/w+'px';};fit();/* the panels may still be changing places */requestAnimationFrame(fit);setTimeout(fit,320);
 edge.hidden=true;if(o.k==='danger'||o.k==='gold'||o.k==='win'){edge.className=o.k;void edge.offsetWidth;edge.hidden=false}
 if(o.k!=='count')snd('slam');if(o.snd)snd(o.snd);if(o.k!=='count'&&!calm&&typeof rig!=='undefined')rig.kick=o.k==='danger'?.16:.1;setTimeout(()=>{shake(o.k==='count'?8:o.k==='danger'?20:14);if(o.k==='danger')setTimeout(()=>shoutNow===o&&shake(13),620)},calm?0:130);const S=G||DEMO;if(!calm&&R3&&o.k!=='count'&&S.fx){if(G)G.flash=Math.max(G.flash||0,.3);const col={wave:'#9a78e6',danger:'#ff6a4a',gold:'#ffd23c',win:null}[o.k];for(let i=0;i<10;i++)S.fx.push({x:o.k==='wave'?LX+COLS*C-20:LX+Math.random()*COLS*C,z:o.k==='wave'?i%5:Math.random()*4,h:.3,vx:(Math.random()-.5)*230,vz:(Math.random()-.5)*2,vh:2+Math.random()*3,l:.9,c:col||['#ffd23c','#ff5cb4','#52dfc0','#ffffff'][i%4]})}
 shoutT=setTimeout(()=>{shoutBox.classList.add('out');shoutT=setTimeout(hush,calm?0:260)},o.ms)}
function hush(){clearTimeout(shoutT);shoutBox.hidden=edge.hidden=true;shoutNow=null;lit(litBase);const n=shoutNext;shoutNext=null;if(n)shout(n)}
const quiet=()=>{shoutNext=null;hush()};
const WAVES={1:['Here they come!','blot'],2:['Watch out for fast runners!','runner'],3:['Tough and flying blots are coming!','cap'],4:['They are getting faster!','float']};
/* every short call in the game goes through here */
banner=(t,o)=>{const w=/^Wave (\d)$/.exec(t);if(w)return shout({k:'wave',top:'Get ready',big:t,sub:WAVES[w[1]]?.[0],who:WAVES[w[1]]?.[1]||'blot',p:2,ms:2100});
 if(t==='Final wave')return shout({k:'danger',top:'Warning',big:t,sub:'Right answers strike the giant blot!',who:'big',p:3,ms:2600,snd:'final'});
 shout({big:t,...o})};
const CUES=[[/^A golden blot!/,{k:'gold',top:'Quick!',big:'Golden blot',sub:'Stop it for bonus points',who:'gold',p:2,snd:'gold'}],
 [/^The golden blot got away/,{k:'wave',big:'It got away!',sub:'Another golden blot will come',who:'gold',ms:1500}],
 [/^A watering can saved/,{k:'win',top:'Close one!',big:'Lane saved',sub:'That watering can only works once',p:2}],
 [/^Your shield stopped/,{k:'win',big:'Blocked!',sub:'Your shield stopped that blot',p:2,snd:'clang'}],
 [/^Five in a row!/,{k:'gold',top:'5 in a row',big:'Sun blast!',sub:'The sun scorches every blot',p:2,snd:'boom'}],
 [/^Direct hit!/,{k:'gold',big:'Direct hit!',ms:1100,snd:'hit'}]];
const say1=say;say=t=>{say1(t);const c=G&&CUES.find(c=>c[0].test(t));if(c)shout(c[1])};
/* a warning while there is still time to act: a blot near the shed in a lane with no watering can left */
let warnAt=-99;const step1=step;step=dt=>{step1(dt);if(!G)return;if(G.t<warnAt)warnAt=-99;const f=G.foes.find(f=>!f.warned&&!f.gold&&!f.dead&&f.x<LX+C*1.6&&f.x>LX&&G.cans[f.r]?.s);if(f&&G.t-warnAt>9){warnAt=G.t;f.warned=1;redLane=[f.r,now];shout({k:'danger',top:'Danger',big:'Lane '+(f.r+1),sub:'A blot is close to the shed!',who:f.k,p:2,snd:'alarm'})}};
let redLane=null,redMesh=null;const draw1=draw;draw=t=>{if(R3&&lane){if(!redMesh){redMesh=lane.clone();redMesh.material=lane.material.clone();redMesh.material.color.set('#ff2410');redMesh.material.transparent=true;redMesh.position.y+=.012;redMesh.scale.x=COLS;scene.add(redMesh)}const q=redLane&&G?t-redLane[1]:9;redMesh.visible=q<4;if(q<4){redMesh.position.z=redLane[0]-2;redMesh.material.opacity=calm?.6:.6+.22*Math.sin(q*7)}}draw1(t)};
/* the clock, for both screens: 3-2-1 before a round, then the last ten seconds */
let lastTick='';function clockCue(ph,s,at){if(s===null||ph!=='ready'&&ph!=='play')return;const key=ph+at+':'+s;if(key===lastTick)return;lastTick=key;
 if(s>0&&s<=3)shout({k:'count',big:s,ms:640,p:ph==='ready'?4:1,snd:'c'+s});else if(ph==='play'&&s===10)shout({k:'danger',top:'Hurry!',big:'10 seconds',sub:'Every right answer counts',p:3,snd:'hurry'})}

/* ---------- stage lighting and transitions ---------- */
const lights=document.createElement('div'),wiper=document.createElement('div');lights.id='lights';wiper.id='wipe';wiper.hidden=true;lights.setAttribute('aria-hidden','true');wiper.setAttribute('aria-hidden','true');lights.innerHTML='<i></i><i></i><i></i><i></i><b></b>';wiper.innerHTML='<i></i><i></i><i></i>';board.after(lights);document.body.append(wiper);
var litBase='',glow=null;
function lit(k,brief){if(!brief)litBase=k;lights.className=k}
let wipeT;function wipe(k){if(calm)return;clearTimeout(wipeT);wiper.hidden=true;wiper.className=k;void wiper.offsetWidth;wiper.hidden=false;snd('whoosh');shake(6);wipeT=setTimeout(()=>wiper.hidden=true,900)}
/* the garden's own sun dims for a beat, then flares in the colour of the call */
let sun0=null;const mood1=mood;mood=n=>{mood1(n);sun0={c:key.color.clone(),i:key.intensity,h:hemi.intensity}};
const GLOW=typeof THREE==='undefined'?{}:Object.fromEntries(Object.entries({wave:'#a27bff',danger:'#ff3a1c',gold:'#ffc22e',win:'#4dffc0'}).map(([k,v])=>[k,new THREE.Color(v)]));
const draw2=draw;draw=t=>{if(sun0&&R3){const q=glow?t-glow[1]:9;if(q>=0&&q<2.2&&!calm){const a=1-q/2.2;key.color.copy(sun0.c).lerp(GLOW[glow[0]]||sun0.c,.75*a);key.intensity=sun0.i*(q<.16?.3:1+.7*a);hemi.intensity=sun0.h*(q<.16?.4:1)}else{key.color.copy(sun0.c);key.intensity=sun0.i;hemi.intensity=sun0.h;glow=null}}draw2(t)};
/* ---------- the logo: the giant blot is the O, and it looks around ---------- */
function heroPic(k){const o=foeShot(k);const e=document.createElement('canvas');e.width=e.height=o?.width||8;if(o)e.getContext('2d').drawImage(o,0,0);return e}
const SHOTS={};function foeShot(k){if(SHOTS[k]||!R3)return SHOTS[k];portrait(SEEDS[0].k,'bow');const m=new THREE.Mesh(GEO[k],MAT.gloss),b=new THREE.Box3().setFromObject(m),c=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3()),v=new THREE.PerspectiveCamera(26,1,.1,60),d=Math.max(s.x,s.y)*2.5;m.rotation.y=.18;v.position.set(c.x,c.y+d*.14,c.z+d);v.lookAt(c);studio.scene.add(m);R3.setPixelRatio(1);R3.setSize(512,512,false);R3.render(studio.scene,v);const o=SHOTS[k]=document.createElement('canvas');o.width=o.height=512;o.getContext('2d').drawImage(board,0,0);studio.scene.remove(m);queueMicrotask(size);return o}
function logo(){const g=document.createElement('div');g.className='logo';g.setAttribute('role','img');g.setAttribute('aria-label','Blots Live');const w=document.createElement('div');w.className='word';let n=0;
 for(const c of'BLOTS'){const e=document.createElement('span');e.style.setProperty('--i',n++);if(c==='O'){e.className='o';for(const x of['open','blink','happy']){const p=foePic('big',x),q=document.createElement('canvas');q.width=q.height=320;if(p)q.getContext('2d').drawImage(p,0,0);q.className=x;e.append(q)}}else{e.dataset.c=c;const f=document.createElement('u');f.textContent=c;e.append(f)}w.append(e)}
 const l=document.createElement('div');l.className='lv2';l.innerHTML='<i></i><b>LIVE</b>';g.append(w,l);const o=w.querySelector('.o');let k=0;const id=setInterval(()=>{if(k++&&!g.isConnected)return clearInterval(id);if(calm)return;const x=k%4===3?'happy':'blink';o.classList.add(x);setTimeout(()=>o.classList.remove(x),x==='blink'?150:900)},1500);return g}
if(touch)document.body.classList.add('pad');
