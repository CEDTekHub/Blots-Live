'use strict';
/* Shared by students and teacher: a new garden for every round, weapons and looks that grow, the camera, confetti. */
const isHost=document.body.classList.contains('host');

/* ---------- gardens ----------
   Each one recolours the same island, then adds its own scenery, sky, light and weather. */
const greens=(a,b,tuft,top,soil,deep,rock,leaf,more={})=>({'#93d653':a,'#6fbf45':b,'#6db848':tuft,'#58ab3d':top,'#c98a5e':soil,'#a8694a':deep,'#96604a':rock[0],'#a8705a':rock[1],'#875340':rock[2],'#4fb865':leaf[0],'#6bcb74':leaf[1],'#3fa35a':leaf[2],'#5cc26d':leaf[1],'#7ddb80':leaf[3]||leaf[1],...more});
const SCENES={
 warm:{sky:'morning',name:'Sunny morning',light:['#ffdca0',2.05,.22,.92],cloud:'#ffffff',air:null},
 speed:{sky:'beach',name:'Sunset beach',light:['#ffc07a',2.3,.26,.94],cloud:'#ffd9c2',air:null,
  map:greens('#ffe2a0','#f8cf80','#8ccf6a','#f3cd86','#e0a860','#c98a52',['#c99468','#d8a678','#b88258'],['#58c98a','#7fdca0','#3fae78','#a4ecb4'],{'#ffa9b8':'#7fd8e8','#ff8fa5':'#5cc3d8','#8f7be0':'#ff8a5c'})},
 tug:{sky:'snow',name:'Snowy village',light:['#dcebff',1.9,.42,.86],cloud:'#eef5ff',air:['#ffffff',.13,-1],
  map:greens('#f4faff','#d5e6f7','#c4dcf2','#ffffff','#a9c4e0','#7f9cc0',['#8aa4c6','#9db6d4','#7690b4'],['#e6f3ff','#ffffff','#cfe4f7','#ffffff'],{'#b9a68f':'#e8f2fb','#d9c3a0':'#b9cde2','#8f7be0':'#ffffff','#ffa9b8':'#c9744f','#ff8fa5':'#a85a3a'})},
 words:{sky:'candy',name:'Candy land',light:['#ffe0f0',2.1,.34,.92],cloud:'#ffd3ec',air:['#ffe07a',.08,.35],
  map:greens('#ffc4e1','#fff0c2','#ff8ec6','#ff9ed0','#f7d9b0','#b9774f',['#a8643f','#c98256','#8e5233'],['#ff9ad2','#ffc0e4','#b99cff','#ffd9f0'],{'#fff6e2':'#ffffff','#ecd9b5':'#ff7eb8','#ffa9b8':'#d99a62','#ff8fa5':'#b87842','#8f7be0':'#ff6fae','#b9a68f':'#8fe3ff','#7a4526':'#ffffff'})},
 last:{sky:'night',name:'Moonlit night',light:['#9db8ff',1.55,.34,.84],cloud:'#8c9ad8',air:['#d8ff7a',.12,.12],
  map:greens('#3f9a86','#2c7a78','#2f8f7a','#2a7468','#6a5a86','#4c4068',['#544a7c','#665a90','#453c68'],['#2f8a80','#46a896','#256e6c','#63c4ac'],{'#fff6e2':'#c9d4ff','#ecd9b5':'#9aa8e0','#ffa9b8':'#8a7ad0','#ff8fa5':'#7464bc','#8f7be0':'#3c3390'})},
 boss:{sky:'volcano',name:'Volcano',light:['#ff9a6a',2.1,.24,.86],cloud:'#6e3f52',air:['#ff8a2a',.12,.9],
  map:greens('#77505f','#5a3a4c','#ff7a2a','#4a2c3c','#7a3426','#ff6a1f',['#3c2632','#ff5a16','#4c303c'],['#8a3f3a','#a9503f','#6c302f','#c86a44'],{'#fff6e2':'#d8b8a8','#ecd9b5':'#8a5a50','#ffa9b8':'#6c4a5c','#ff8fa5':'#5a3a4c','#8f7be0':'#e2452a','#b9a68f':'#ff8a2a','#d9c3a0':'#4a2c3c','#7a4526':'#2c1a22'})},
 final:{sky:'space',name:'Outer space',light:['#e6d8ff',2.1,.36,.92],cloud:'#6a58c8',air:['#ffffff',.09,.15],
  map:greens('#a58cff','#6f58d8','#ffd35c','#5a45c0','#ffc94a','#3a2c90',['#3f3296','#5a48b8','#ffce5a'],['#5ae0e0','#8cf0ea','#3fb8cc','#b8fff4'],{'#fff6e2':'#ffe9a8','#ecd9b5':'#ffc94a','#ffa9b8':'#e8ecff','#ff8fa5':'#b8c4f0','#8f7be0':'#ff5a9e','#b9a68f':'#8cf0ea','#d9c3a0':'#8a76e8','#7a4526':'#e8ecff'})},
 stage:{sky:'stage',name:'The podium',light:['#fff0cc',1.9,.34,.95],stage:1,air:['#ffe08a',.09,.25]}};
const SCENE_ORDER=['warm','speed','tug','words','last','boss','final'];
let SC='warm',recolour=null;const lin0=lin;lin=c=>lin0(recolour&&recolour[c]||c);

/* scenery: lists of [shape, colour, x, y, z, size, turn] that become one mesh */
function scenery(id){const A=COLS/2,{s,t,c,y,o,l,b,k}=GE,P=[],G=[],PI=Math.PI,ring=(n,f)=>{for(let i=0;i<n;i++)f(i*PI*2/n,i)},face=(x,v,z,r,q)=>GE.face(GE.orb(r,r,r,0),0,{r:.17*r,w:.32*r,my:.2*r,...q}).map(e=>[e[0],e[1],e[2]+x,e[3]+v,e[4]+z,...e.slice(5)]);
 if(id==='speed'){const palm=(x,z,h,lean)=>{for(let i=0;i<7;i++)P.push([y,i%2?'#c98f58':'#b57a45',x+lean*(i/6)**2,.1+i*h/7,z,.1-.006*i,h/6,.1-.006*i,0,0,-lean*.25*i/6]);ring(8,(a,i)=>P.push([l,i%2?'#4fc07c':'#76db92',x+lean,h+.12,z,1.05,1.7,1.6,0,a,i%2?.05:-.25]));ring(3,a=>P.push([t,'#8a5530',x+lean+Math.cos(a)*.1,h,z+Math.sin(a)*.1,.09]))};
  palm(-A+.1,-3.9,2.1,.5);palm(A+1,-3.7,2.5,-.6);palm(A*.25,-4.2,1.7,.35);
  const X=-A-1.25,Z=.9;P.push([y,'#ffffff',X,.6,Z,.03,1.3,.03]);for(let i=0;i<8;i++)P.push([c,i%2?'#ff6f61':'#fff6e2',X+Math.cos(i*PI/4)*.2,1.2,Z+Math.sin(i*PI/4)*.2,.3,.3,.3]);
  P.push([s,'#ff7ab0',X+.1,.12,2.1,.17],[s,'#ffffff',X+.1,.12,2.1,.172,.05,.172],[c,'#ffcf6a',A+1,.12,-1.6,.17,.26,.17],[c,'#ffe2a0',A+1,.12,1.4,.2,.3,.2]);ring(5,a=>P.push([c,'#ff8a5c',A+1.02+Math.cos(a)*.1,.03,.1+Math.sin(a)*.1,.05,.18,.04,PI/2,0,a-PI/2]))}
 if(id==='tug'){const pine=(x,z,q)=>{P.push([y,'#8a5a3a',x,.25*q,z,.1*q,.5*q,.1*q]);for(let i=0;i<4;i++)P.push([c,'#3f9a78',x,(.62+i*.36)*q,z,(.62-i*.13)*q,.55*q,(.62-i*.13)*q],[c,'#ffffff',x,(.72+i*.36)*q,z,(.46-i*.1)*q,.42*q,(.46-i*.1)*q]);G.push([t,'#ffe27a',x,2.1*q,z,.1*q])};
  pine(-A+.2,-4,1.05);pine(-A+2.6,-4.3,.8);pine(A-1.4,-4.1,1.2);pine(A+1.1,-3.9,.9);
  const X=-A-1.3,Z=1.2;P.push([s,'#ffffff',X,.22,Z,.27],[s,'#ffffff',X,.62,Z,.21],[c,'#ff8a3c',X+.05,.62,Z+.24,.035,.2,.035,PI/2,0,0],[t,'#24102c',X-.07,.69,Z+.17,.03],[t,'#24102c',X+.09,.69,Z+.17,.03],[o,'#e8405a',X,.46,Z,.17,.17,.3,PI/2],[y,'#3a3060',X,.83,Z,.2,.03,.2],[y,'#3a3060',X,.94,Z,.13,.22,.13]);
  for(let i=0;i<COLS+2;i++)P.push([s,'#ffffff',-A+i,.6,-2.85,.16,.05,.09]);for(let i=0;i<12;i++)G.push([t,['#ff6a6a','#ffe27a','#7ae0ff'][i%3],-A+.4+i*COLS/12,.5-Math.sin(i%4/3*PI)*.1,-2.72,.045]);P.push([s,'#ffffff',-A-.62,1.62,-3,.5,.07,.42])}
 if(id==='words'){const lolly=(x,z,h,r,q)=>{P.push([y,'#ffffff',x,h/2,z,.045,h,.045],[s,q[0],x,h,z,r,r,r*.3]);for(let i=1;i<4;i++)P.push([o,q[1],x,h,z+r*.12,r*(1.02-i*.26),r*(1.02-i*.26),r*.9]);P.push(...face(x,h,z+r*.16,r*.95,{iris:'#d0408a'}))};
  lolly(-A+.1,-3.9,1.7,.55,['#ff6fae','#ffffff']);lolly(A*.1,-4.1,1.5,.45,['#8a7bff','#fff0a8']);lolly(A+1.05,-3.6,2,.6,['#4fd0c0','#ffffff']);
  const cane=(x,z,h)=>{for(let i=0;i<8;i++)P.push([y,i%2?'#ff4f7a':'#ffffff',x,.07+i*h/8,z,.06,h/8,.06]);for(let i=0;i<6;i++){const a=PI-i*PI/5;P.push([t,i%2?'#ffffff':'#ff4f7a',x+.17+Math.cos(a)*.17,h+Math.sin(a)*.17,z,.07])}};
  cane(-A-1.35,.4,.8);cane(-A-1.35,1.7,.6);cane(A+1,-1.4,.8);for(let i=0;i<9;i++)P.push([t,['#ff6fae','#ffd35c','#6fe3c4','#8a7bff'][i%4],-A+.5+i*COLS/9,.02,2.68,.12,.1,.12])}
 if(id==='last'){const shroom=(x,z,q,col)=>{P.push([y,'#e6e0ff',x,.2*q,z,.09*q,.4*q,.09*q]);G.push([s,col,x,.42*q,z,.27*q,.17*q,.27*q]);ring(4,a=>P.push([t,'#ffffff',x+Math.cos(a)*.16*q,.52*q,z+Math.sin(a)*.16*q,.04*q]))};
  shroom(-A-1.35,.6,1.2,'#5ae0ff');shroom(-A-1.15,1.3,.8,'#ff7ad8');shroom(A+1.05,-1.3,1.1,'#8affc0');shroom(A+1,.9,.8,'#5ae0ff');shroom(-A+2.2,-3.9,2.6,'#b48aff');shroom(A-1.6,-4,3,'#5ae0ff');
  for(let i=0;i<COLS;i++){const x=-A+.5+i,v=1.05-Math.sin((i%3)/2*PI)*.12;G.push([s,['#ffd35c','#ff9a5c','#ff7ab0'][i%3],x,v,-2.95,.12,.15,.12]);P.push([y,'#2c2468',x,v+.16,-2.95,.05,.04,.05])}}
 if(id==='boss'){P.push([c,'#4a2a38',A*.3,.75,-6,3.3,3.6,2.3],[c,'#6a3a44',A*.3-1.1,.3,-5.6,1.5,2,1.2]);G.push([s,'#ffb02e',A*.3,2.28,-6,.62,.16,.44],[c,'#ff5a16',A*.3+.25,1.5,-5.2,.2,1.7,.2,.55,0,.12],[c,'#ff8a2a',A*.3-.35,1.3,-5.05,.15,1.4,.15,.6,0,-.2]);
  for(let i=0;i<9;i++)G.push([b,'#ff7a1f',-A-.1+i*(COLS+.4)/8,-.12,2.74,.7,.08,.06,0,0,(i%2-.5)*.25]);ring(6,(a,i)=>P.push([c,i%2?'#ffd3c0':'#e8a890',i<3?-A-1.35:A+1.05,.2,-1.4+(i%3)*1.2,.12,.6,.12,0,0,i<3?-.25:.25]));for(const x of[-A-1.35,A+1.05])G.push([s,'#ffcf4a',x,.95,2.45,.13,.2,.13],[s,'#ff7a1f',x,.88,2.45,.19,.16,.19])}
 if(id==='final'){P.push([s,'#ff9a6a',-A+.6,2.1,-6,.85],[o,'#ffe0a0',-A+.6,2.1,-6,1.35,1.35,.8,1.25,.25,0],...face(-A+.6,2.1,-5.35,.8,{iris:'#c0502a'}),[s,'#6ad8f0',A-.6,2.6,-6.6,.6],...face(A-.6,2.6,-6.15,.56,{iris:'#2a7ac0'}),[s,'#c79aff',A*.2,1.9,-7,.36]);
  const X=A+1.05,Z=-2.9;P.push([s,'#ffffff',X,.95,Z,.34,.78,.34],[c,'#ff5a7a',X,1.72,Z,.24,.42,.24],[s,'#6ad8f0',X,1.15,Z+.27,.14,.14,.09],[o,'#ffd35c',X,1.15,Z+.3,.15,.15,.2]);ring(3,a=>P.push([l,'#ff5a7a',X+Math.cos(a)*.2,.4,Z+Math.sin(a)*.2,.4,1.6,1,0,-a,-.7]));G.push([c,'#ffb02e',X,.05,Z,.16,-.4,.16]);
  for(let i=0;i<8;i++)G.push([k,i%2?'#ffe27a':'#8cf0ea',-A-1.4+(i%2)*.2,.12+i%3*.1,-1.6+i*.5,.07])}
 return[P,G]}

const beams=[];let air=null,dot=null;
function stageSet(){world=new T.Group();const{s,t,c,y,o,b}=GE,big=new T.CylinderGeometry(1,1,1,72),P=[],G=[],PI=Math.PI;
 P.push([big,'#241458',0,-.45,0,8.6,.5,5.2],[big,'#ffc94a',0,-.2,0,8.62,.05,5.22],[big,'#3a2290',0,-.12,0,6.4,.2,3.9],[big,'#ffc94a',0,-.03,0,6.42,.05,3.92],[big,'#5433c0',0,-.02,0,4.4,.1,2.7],[big,'#ffdc7a',0,.03,0,3.6,.02,2.15],[big,'#6a44dc',0,.035,0,3.45,.03,2.05]);
 P.push([b,'#d8264f',0,-.02,3.1,1.7,.12,3.4],[b,'#ffd35c',-.9,-.01,3.1,.09,.14,3.4],[b,'#ffd35c',.9,-.01,3.1,.09,.14,3.4]);
 for(let i=0;i<34;i++){const x=(i-16.5)*.52,z=-4.4-Math.cos(x*.16)*.8;P.push([y,i%2?'#c01f4e':'#8a1238',x,2.6,z,.3,6.2,.26])}
 for(let i=0;i<17;i++){const x=(i-8)*1.05,z=-4.2-Math.cos(x*.16)*.7;P.push([s,'#e0355f',x,5.35,z+.25,.6,.55,.3],[t,'#ffd35c',x+.52,5.05,z+.4,.11])}
 for(const x of[-5.6,-4.1,4.1,5.6]){const z=Math.abs(x)>5?-1.2:-2.7;P.push([y,'#fff0c8',x,1.4,z,.26,2.9,.26],[y,'#ffc94a',x,.06,z,.4,.22,.4],[y,'#ffc94a',x,2.86,z,.4,.2,.4]);for(let i=0;i<8;i++)P.push([y,'#ffdf98',x+Math.cos(i*PI/4)*.25,1.4,z+Math.sin(i*PI/4)*.25,.04,2.7,.04]);G.push([s,'#fff0a8',x,3.25,z,.3])}
 /* a gold laurel and star over the winners */
 for(let i=0;i<5;i++){const a=PI/2+i*PI*2/5;P.push([c,'#ffd35c',Math.cos(a)*.42,3.95+Math.sin(a)*.42,-3.6,.3,.85,.12,0,0,a-PI/2])}P.push([s,'#ffe48c',0,3.95,-3.58,.36,.36,.16]);
 for(let i=0;i<9;i++)for(const q of[-1,1]){const a=-PI/2+q*(.35+i*.29);P.push([s,i%2?'#ffc23c':'#ffdf80',Math.cos(a)*1.45,3.9+Math.sin(a)*1.35,-3.62,.12,.26,.07,0,0,a+q*.5])}
 for(let i=0;i<44;i++){const a=i*PI*2/44;G.push([t,i%2?'#fff3b8':'#ff9ad2',Math.cos(a)*6.5,.06,Math.sin(a)*3.98,.07])}
 for(let i=0;i<9;i++){const a=PI*.16+i*PI*.68/8;G.push([t,'#fff3b8',Math.cos(a)*8.5,-.14,Math.sin(a)*5.1,.09])}
 for(const[p,m]of[[P,MAT.gloss],[G,MAT.glow]]){const q=new T.Mesh(bake(p,.9),m);q.receiveShadow=true;world.add(q)}
 beams.length=0;const cone=new T.ConeGeometry(1,1,28,1,true);cone.translate(0,-.5,0);['#ff7ac8','#ffe07a','#7ad8ff','#b48aff','#ffe07a','#7affc8'].forEach((q,i)=>{const m=new T.Mesh(cone,new T.MeshBasicMaterial({color:lin(q),transparent:true,opacity:.17,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));m.position.set((i-2.5)*2.2,6.4,-1.5);m.scale.set(.95,8.5,.95);m.userData=i;beams.push(m);world.add(m)});
 scene.add(world)}
const island0=island;island=()=>{const S=SCENES[SC];if(S.stage){if(world){scene.remove(world);world.traverse(o=>o.geometry?.dispose())}stageSet();return}
 beams.length=0;recolour=S.map||null;try{island0()}finally{recolour=null}const[P,G]=scenery(SC);if(P.length){const q=new T.Mesh(bake(P,.85),MAT.gloss);q.castShadow=q.receiveShadow=true;world.add(q)}if(G.length)world.add(new T.Mesh(bake(G,1),MAT.glow))};
const moodW=mood;mood=n=>{moodW(n);const S=SCENES[SC],[c,i,h,e]=S.light;$('stage').dataset.sky=S.sky;key.color.copy(lin0(c));key.intensity=i;hemi.intensity=h;expo=e;R3.toneMappingExposure=e;sun0={c:key.color.clone(),i,h};
 for(const m of clouds)m.visible=!S.stage;for(const g of flies)g.visible=['warm','speed','words'].includes(SC);if(S.cloud&&clouds[0])clouds[0].material.color.copy(lin0(S.cloud));weather(S.air)};
/* snow, embers, fireflies: one cloud of soft dots that drifts up or down */
function weather(a){motes.visible=!a;if(air)air.visible=!!a;if(!a)return;if(!air){const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),q=g.createRadialGradient(16,16,1,16,16,15);q.addColorStop(0,'#fff');q.addColorStop(.45,'#fffd');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,32,32);dot=new T.CanvasTexture(c);const p=new Float32Array(330);for(let i=0;i<330;i+=3){p[i]=(Math.random()-.5)*15;p[i+1]=Math.random()*6;p[i+2]=-5+Math.random()*8.5}const b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(p,3));air=new T.Points(b,new T.PointsMaterial({map:dot,transparent:true,depthWrite:false}));air.frustumCulled=false;scene.add(air)}
 air.visible=true;air.material.color.copy(lin0(a[0]));air.material.size=a[1];air.userData.v=a[2]}

/* ---------- weapons and looks: seven steps, one for each round ---------- */
const ARMS=[null,['Needles','The blots have no armour yet','#ff5cb4'],['Twin needles','Watch out: blots carry shields','#ff8fcb'],['Fire shots','Watch out: blots have horns','#ff8a1f'],['Lightning bolts','Watch out: blots fire ink','#57e0ff'],['Rainbow stars','Watch out: blots wear spikes','#ffd35c'],['Plasma orbs','Watch out: blots have dark wings','#d06bff'],['Golden comets','Watch out: blots are on fire','#ffc22e']];
const VOLLEY=[0,1,2,2,2,2,2,3],POWER_UP=[0,1,1.25,1.45,1.6,1.8,2,2.4];let TIER=1;
const INKS=[0,['#ffffff','#000000'],['#e2c4ff','#14001e'],['#ff8f8f','#30050a'],['#7db0ff','#04203c'],['#ff86d6','#34042a'],['#7c68e0','#1c0840'],['#ff80a8','#4a0818']],TINT=[0,0,['#ffffff','#3a2a00'],['#ffe9dc','#3c1000'],['#e4f4ff','#00283c'],['#fff0fa','#380a34'],['#efe4ff','#240a4c'],['#fff2c8','#4a3000']],TMAT={};
const boxOf=k=>{const B=GEO.b[k],F=GEO.f[k].open;B.computeBoundingBox();F.computeBoundingBox();const b=B.boundingBox,f=F.boundingBox,fw=f.max.x-f.min.x;return{b,f,top:b.max.y,fw,ey:f.min.y+(f.max.y-f.min.y)*.62,z:f.max.z,r:fw*.62,mid:(b.max.y+b.min.y)/2}};
const KIT={};
function gear(kind,n,foe,show){const id=kind+n+(foe?'f':show?'s':'');if(id in KIT)return KIT[id];if(n<2)return KIT[id]=null;const{b,f,top,fw,z,r,mid}=boxOf(kind),{s,t,c,y,o,l,h}=GE,q=ARMS[n][2],P=[],PI=Math.PI,ring=(m,g)=>{for(let i=0;i<m;i++)g(i*PI*2/m,i)};
 if(foe){const x=b.min.x;P.push([s,n>4?'#ffc94a':'#b9c4da',x-.02,.3,.16,.06,.25,.23],[o,n>4?'#ff5a7a':'#6a7694',x-.04,.3,.16,.22,.24,.5,0,PI/2,0],[t,'#ffd35c',x-.08,.3,.16,.06]);
  if(n>2)for(const k of[-1,1])P.push([c,'#fff0d4',k*.27,.74,.02,.075,.34,.075,0,0,-k*.6],[c,'#ff5a3c',k*.37,.86,.02,.035,.14,.035,0,0,-k*.6]);
  if(n>3)P.push([y,'#33264d',-.12,.2,.42,.09,.42,.09,0,0,PI/2],[o,'#ff5a9e',-.34,.2,.42,.09,.09,.16,0,PI/2,0],[s,'#33264d',.1,.2,.42,.13]);
  if(n>4)ring(9,a=>P.push([c,'#dfe6f4',Math.cos(a)*.44,.13,Math.sin(a)*.42,.05,.17,.05,Math.sin(a)*PI/2,0,-Math.cos(a)*PI/2]));
  if(n>5)for(const k of[-1,1])P.push([l,'#3c2470',k*.3,.5,-.2,.62,1.7,1.9,0,k>0?.3:PI-.3,.55],[l,'#7a3ad0',k*.3,.42,-.2,.46,1.7,1.7,0,k>0?.5:PI-.5,.15]);
  if(n>6)for(let i=0;i<5;i++)P.push([c,i%2?'#ffd35c':'#ff6a1f',(i-2)*.1,.92-Math.abs(i-2)*.05,-.08,.075,.34-Math.abs(i-2)*.05,.075,0,0,-(i-2)*.2])}
 else{ring(10,(a,i)=>P.push([s,i%2?q:'#ffffff',Math.cos(a)*r*.86,.06,Math.sin(a)*r*.8,.1,.045,.1]));
  if(n>2&&!show){const gun=(k,v)=>P.push([y,'#3b3170',k*(b.max.x-.02)+.1,v,.2,.085,.42,.085,0,0,PI/2],[o,q,k*(b.max.x-.02)+.31,v,.2,.095,.095,.2,0,PI/2,0],[t,'#ffffff',k*(b.max.x-.02)+.32,v,.2,.05],[s,'#5a4aa8',k*(b.max.x-.02)-.08,v,.2,.12]);gun(1,mid*.62);if(n>5)gun(1,mid*1.15)}
  if(n>3&&!show)for(const k of[-1,1])P.push([s,'#dfe6f4',k*b.max.x*.86,mid*.72,.02,.13,.1,.13],[o,q,k*b.max.x*.86,mid*.72,.02,.12,.12,.2,PI/2]);
  if(n>4)for(const k of[-1,1])P.push([l,n>6?'#fff0b0':'#ffffff',k*.2,mid,-.2,.5,1.5,1.7,0,k>0?.3:PI-.3,.6],[l,q,k*.2,mid*.85,-.2,.4,1.5,1.5,0,k>0?.5:PI-.5,.22]);
  if(n>5)P.push([h,'#ffce4a',0,f.min.y-.05,z*.96,.075,.075,.06]);
  if(n>6)ring(12,(a,i)=>P.push([c,i%2?'#ffd35c':'#ff9a2e',Math.cos(a)*r*1.15,mid*1.08+Math.sin(a)*r*1.15,-.24,.055,i%2?.34:.22,.04,0,0,a-PI/2]))}
 return KIT[id]=bake(P,1)}
/* a hat for each garden; a student's own outfit always wins */
function costume(kind,id){const k=kind+'@'+id;if(k in KIT)return KIT[k];const{top,ey,r}=boxOf(kind),{s,t,c,y,o,b}=GE,PI=Math.PI,P={
 speed:()=>[[y,'#ffe2a4',0,top-.06,0,.36,.03,.34],[s,'#ffd98c',0,top-.04,0,.2,.17,.2],[o,'#ff5a6e',0,top-.02,0,.19,.19,.22,PI/2]],
 tug:()=>[[s,'#ff4f73',0,top-.08,0,.28,.2,.27],[o,'#ffffff',0,top-.1,0,.26,.25,.42,PI/2],[t,'#ffffff',0,top+.15,0,.085]],
 words:()=>[[s,'#ff6fb8',0,top+.07,0,.14],[o,'#ffffff',0,top+.07,0,.13,.13,.2,0,PI/2,0],[c,'#ffd3ea',.2,top+.07,0,.11,.16,.11,0,0,PI/2],[c,'#ffd3ea',-.2,top+.07,0,.11,.16,.11,0,0,-PI/2]],
 last:()=>[[c,'#5a6cf0',.05,top+.14,0,.21,.46,.21,0,0,-.35],[o,'#ffffff',0,top-.05,0,.2,.2,.3,PI/2],[t,'#ffe27a',.2,top+.33,0,.07],[t,'#ffe27a',.02,top+.1,.16,.035]],
 boss:()=>[[s,'#e8402c',0,top-.08,0,.29,.21,.28],[b,'#ffd35c',0,top+.08,0,.06,.2,.4],[o,'#ffb02e',0,top-.11,0,.27,.26,.26,PI/2]],
 final:()=>[[o,'#e8ecff',0,ey,-.02,r*1.2,r*1.15,.5],[y,'#b8c4f0',0,top+.12,0,.02,.3,.02],[t,'#ff5a9e',0,top+.29,0,.07],[s,'#6ad8f0',r*1.15,ey,0,.07,.11,.1],[s,'#6ad8f0',-r*1.15,ey,0,.07,.11,.1]]}[id];return KIT[k]=P?bake(P(),1):null}
/* what flies out of the plants; it all points to the right */
function ammo(n,cold){const id='shot'+n+cold;if(KIT[id])return KIT[id];const{t,c,o,k,h}=GE,PI=Math.PI,R=PI/2,ray=(m,q,d,L)=>Array.from({length:m},(_,i)=>{const a=i*PI*2/m;return[c,q,Math.cos(a)*d,Math.sin(a)*d,0,.045,L,.045,0,0,a-R]});let P={2:[[c,'#ff5cb4',.08,0,0,.085,.26,.085,0,0,-R],[t,'#ffd3ea',-.07,0,0,.075]],
 3:[[t,'#fff3b0',.02,0,0,.13],[c,'#ff9a1f',-.2,0,0,.13,.44,.13,0,0,R],[c,'#ff4a12',-.3,0,-.02,.09,.66,.09,0,0,R]],
 4:[[t,'#f0ffff',0,0,0,.11],...ray(7,'#57e0ff',.15,.22),[o,'#a8f4ff',0,0,0,.17,.17,.16]],
 5:[[t,'#fff8d0',.06,0,0,.1],...ray(5,'#ffd35c',.14,.24).map(e=>[e[0],e[1],e[2]+.06,...e.slice(3)]),...['#ff5a7a','#ffa63d','#ffe15a','#6fd66a','#5ab4ff','#a27bff'].map((q,i)=>[t,q,-.12-i*.09,0,0,.1-i*.011])],
 6:[[t,'#ffe4ff',0,0,0,.14],[o,'#d06bff',0,0,0,.22,.22,.26,1.1],[o,'#7a5cff',0,0,0,.22,.22,.26,-1.1],[t,'#c04dff',-.22,0,0,.08],[t,'#c04dff',-.34,0,0,.05]],
 7:[[t,'#fffbe0',.04,0,0,.17],[c,'#ffd23c',-.28,0,0,.17,.66,.17,0,0,R],[c,'#ff8a1f',-.42,0,-.02,.12,.95,.12,0,0,R],...ray(6,'#ffe98a',.2,.2).map(e=>[e[0],e[1],e[2]+.04,...e.slice(3)])]}[n];
 if(cold)P=P.map((e,i)=>[e[0],/^#f[0-9a-f]f/.test(e[1])&&i===0?'#f0ffff':i%2?'#5fd4ff':'#9dffe8',...e.slice(2)]);return KIT[id]=bake(P,1)}
const makeW=make;make=(e,k)=>{const o=makeW(e,k),m=o.userData.m;o.userData.e=e;if(k==='plant'||k==='foe'){const kind=e.k==='cap'?'blot':e.k,foe=k==='foe',n=e.tier||TIER,add=g=>{if(!g)return;const q=new T.Mesh(g,MAT.gloss);q.castShadow=!touch;m.add(q)};if(!GEO.b[kind])return o;if(!(foe&&e.gold))add(gear(kind,n,foe,!!e.show));if(!e.wear&&!SCENES[SC].stage&&!(foe&&(e.k==='cap'||e.k==='big'||e.gold)))add(costume(kind,SC));
  if(!foe&&n>1)m.children[0].material=TMAT[n]??=(()=>{const q=MAT.gloss.clone();q.color=lin0(TINT[n][0]);q.emissive=lin0(TINT[n][1]);q.emissiveIntensity=.55;q.clearcoat=1;q.envMapIntensity=.42+n*.05;return q})()}
 else if(k==='shot'){const q=m.children[0],n=e.w||1;if(e.lob){q.scale.setScalar(.14+n*.014);if(n>2){q.geometry=ammo(n,false);q.material=MAT.glow;q.scale.setScalar(.9)}}else if(n>1){q.geometry=ammo(n,!!e.m);q.material=MAT.glow;q.rotation.set(0,e.dir<0?Math.PI:0,0);q.scale.setScalar(1);q.castShadow=false}}
 return o};
/* the stage has its own camera: low, close, looking straight at the winners */
const sizeW=size;size=()=>{sizeW();const on=!!SCENES[SC].stage;if(deco)deco.visible=!on;bar3.hidden=on;if(!on||!R3||!board.clientWidth)return;const a=$('hole').getBoundingClientRect(),b=board.getBoundingClientRect(),w=a.width||1,h=a.height||1,to=new T.Vector3(0,2.15,-.4),d=Math.max(5.9/2,8.2/2/(w/h))/Math.tan(cam.fov*Math.PI/360);cam.aspect=w/h;cam.setViewOffset(w,h,b.left-a.left,b.top-a.top,b.width,b.height);base={t:to,p:to.clone().add(new T.Vector3(0,.17,.985).multiplyScalar(d))};draw(now)};
/* on the stage a character falls from the sky, bounces, then dances */
const feelW=feel;feel=(o,hp,t,S,good)=>{feelW(o,hp,t,S,good);const e=o.userData.e;if(!e?.show)return;const m=o.userData.m,q=calm?9:(t-e.show)/.5,h=e.h||0,j=e.i===0?1:.6;o.visible=t>=e.show;o.position.x=e.dx||0;o.position.z=e.dz||0;o.userData.b.visible=false;m.rotation.x=-.1;m.rotation.y=calm?.1:Math.sin(t*1.7+(e.i||0))*.32;let s=1,y=h;if(q<1){y=h+6*(1-q*q);s=1.15}else if(q<2){s=1-.34*Math.sin((q-1)*Math.PI)}else if(!calm){const b=Math.abs(Math.sin((t-e.show)*3.1+(e.i||0)));y=h+b*.3*j;s=.95+b*.1}o.position.y=0;m.position.y=y;const k=1.12*(e.size||1.5);m.scale.set(k/Math.sqrt(s),k*s,k/Math.sqrt(s))};
/* pictures for the announcements: a plant with its new weapon, or the armour the blots now wear */
const PICS={};function kitPic(kind,n,foe){const id=kind+n+(foe?'f':'');if(PICS[id]||!R3||!GEO.b[kind])return PICS[id];portrait(SEEDS[0].k,'bow');const g=new T.Group(),add=(q,m,x=0,y=0,z=0,k=1)=>{const e=new T.Mesh(q,m);e.position.set(x,y,z);e.scale.setScalar(k);g.add(e)};g.rotation.y=foe?-.35:.3;add(GEO.b[kind],foe?MAT.ink:MAT.gloss);add(GEO.f[kind][foe?'open':'happy'],MAT.gloss);const k=gear(kind,n,foe);if(k)add(k,MAT.gloss);if(!foe&&n>1)add(ammo(n,false),MAT.glow,.72,.62,.32,1.15);
 const b=new T.Box3().setFromObject(g),c=b.getCenter(new T.Vector3()),z=b.getSize(new T.Vector3()),v=new T.PerspectiveCamera(26,1,.1,60),d=Math.max(z.x,z.y)*2.5;v.position.set(c.x,c.y+d*.14,c.z+d);v.lookAt(c);studio.scene.add(g);R3.setPixelRatio(1);R3.setSize(320,320,false);R3.render(studio.scene,v);const o=PICS[id]=document.createElement('canvas');o.width=o.height=320;o.getContext('2d').drawImage(board,0,0);studio.scene.remove(g);queueMicrotask(size);return o}
/* the call for a new weapon; it waits its turn behind the round's own title */
function newWeapon(n,pts,kind='thistle'){const a=ARMS[n];if(a)shout({k:'gold',top:'Weapon upgrade',big:a[0],sub:(pts?`Right answers: ${pts} points. `:'')+a[1],pic:kitPic(kind,n),p:2,ms:2300,snd:'upgrade'})}
/* an opening shot: start close to the garden, then pull back */
function swoop(){if(calm||!R3)return;Object.assign(rig.now,{q:2.6,x:COLS*.22,z:-.4,y:.2,tilt:.5,yaw:.35});rig.speed=1.7;look(1);rig.speed=1.7}
function setLook(id,n){n=Math.max(1,Math.min(7,n||1));if(!SCENES[id])id='warm';if(!R3||id===SC&&n===TIER)return;const moved=id!==SC;SC=id;TIER=n;DEMO.cans.forEach(c=>c.s=SCENES[id].stage?2:0);look(1);for(const o of live.values())scene.remove(o);live.clear();const[c,e]=INKS[n];MAT.ink.color=lin0(c);MAT.ink.emissive=lin0(e);MAT.ink.emissiveIntensity=.6;if(moved){built=0;mood(Math.max(0,sky));size()}
 SEEDS.forEach((s,i)=>s.k!=='dig'&&setTimeout(()=>TIER===n&&gear(s.k,n),200+i*60));['blot','runner','float','big'].forEach((k,i)=>setTimeout(()=>TIER===n&&gear(k,n,true),700+i*60))}
/* the next round's weapons are made ahead of time, a little at a time, so the change is smooth */
function readyUp(n,kinds){if(n<2||n>7||readyUp.n===n)return;readyUp.n=n;let i=0;const L=[...kinds.map(k=>()=>GEO.b[k]&&gear(k,n)),...['blot','runner','float','big'].map(k=>()=>gear(k,n,true)),()=>ammo(n,false),()=>ammo(n,true)],go=()=>{if(i<L.length){L[i++]();setTimeout(go,60)}};setTimeout(go,400)}
/* self-paced levels climb through the same seven gardens and weapons */
const levelLook=l=>[SCENE_ORDER[(l-1)%7],Math.min(7,1+Math.floor((l-1)*2/3))];

/* lightning between blots */
const bolts=[];function bolt(x1,r1,x2,r2){if(!R3||calm)return;let b=bolts.find(q=>q.l<=0);if(!b){if(bolts.length>5)return;const P=[];for(let i=0;i<6;i++)P.push([GE.b,'#c8f8ff',(i+.5)/6,(i%2?-.06:.06),0,.2,.05,.05,0,0,i%2?.6:-.6]);b={m:new T.Mesh(KIT.bolt??=bake(P,1),MAT.glow),l:0};bolts.push(b);scene.add(b.m)}
 const a=[wx(x1),wz(r1)],z=[wx(x2),wz(r2)],d=Math.hypot(z[0]-a[0],z[1]-a[1])||.1;b.l=.2;b.m.position.set(a[0],.5,a[1]);b.m.rotation.y=-Math.atan2(z[1]-a[1],z[0]-a[0]);b.m.scale.set(d,1.6,1)}
strike=(s,f)=>{const n=s.w||1,d=20*POWER_UP[n]/VOLLEY[n],near=(w,rows)=>G.foes.filter(q=>q!==f&&!q.dead&&Math.abs(q.r-f.r)<=rows&&Math.abs(q.x-f.x)<w).sort((a,b)=>Math.abs(a.x-f.x)-Math.abs(b.x-f.x));hurt(f,d);if(s.m)f.slow=3;if(n>1&&!touch||n>2)puff(f.x-16,f.r,s.m?'#9dffe8':ARMS[n][2],n>5?3:1);
 if(n===3||n===6)near(90,0).forEach(q=>hurt(q,d*.45));if(n===4||n===7){const q=near(280,1)[0];if(q){bolt(f.x,f.r,q.x,q.r);hurt(q,d*.6)}}if((n===5||n===7)&&!s.through){s.through=1;s.last=f;return}s.x=1e5};
armed=()=>POWER_UP[TIER];
const stepW=step;step=dt=>{stepW(dt);if(!G)return;for(const s of[...G.shots])if(s.w===undefined){s.w=TIER;if(!s.lob)for(let i=1;i<VOLLEY[TIER];i++)G.shots.push({...s,x:s.x-i*36})}
 const hp=1+.2*(TIER-1);for(const f of G.foes){if(!f.met){f.met=1;f.aim=2+Math.random()*3;if(f.k!=='big'&&!f.gold){f.hp*=hp;f.max*=hp}}
  if(TIER>3&&!f.gold&&!f.shared&&f.x<LX+COLS*C&&(f.aim-=dt*(f.slow?.5:1))<=0){const p=G.plants.filter(p=>p.r===f.r&&px(p)<f.x-50&&f.x-px(p)<450)[0];f.aim=6+Math.random()*3;if(p)(G.inks??=[]).push({r:f.r,x:f.x-30})}}
 for(const s of G.inks||[]){s.x-=250*dt;const p=G.plants.find(p=>p.r===s.r&&Math.abs(px(p)-s.x)<30);if(p){p.hp-=16+TIER*2;puff(s.x,s.r,'#7a4fc9',3);if(p.hp<=0)puff(px(p),p.r,'#5c9a3f',8);s.x=-1e4}}if(G.inks){G.inks=G.inks.filter(s=>s.x>0);G.plants=G.plants.filter(p=>p.hp>0)}};
const blobs=[];

/* on the big screen, every right answer makes that student's plant fire */
function classFire(p,all){const foe=DEMO.foes.find(f=>f.r===p.r)||DEMO.foes.find(f=>f.boss||f.tug)||DEMO.foes[0],dir=foe&&foe.x<px(p)?-1:1;if(DEMO.shots.length<14)for(let i=0;i<Math.min(2,VOLLEY[TIER]);i++)DEMO.shots.push({r:p.r,x:px(p)+dir*(30-i*36),w:TIER,dir,demo:1})}
function demoShots(dt){for(const f of DEMO.foes)f.hit=Math.max(0,(f.hit||0)-dt);for(const s of DEMO.shots){s.x+=s.dir*470*dt;const f=DEMO.foes.find(f=>(f.r===s.r||f.boss||f.tug)&&Math.abs(f.x-s.x)<(f.boss?60:28));if(f){f.hit=.16;f.feel=[false,now];for(let i=0;i<5;i++)DEMO.fx.push({x:s.x,z:s.r,h:.6,vx:(Math.random()-.5)*220,vz:(Math.random()-.5)*2,vh:1+Math.random()*2.4,l:.6,c:ARMS[TIER][2]});s.x=-1e5}}DEMO.shots=DEMO.shots.filter(s=>s.x>LX-60&&s.x<LX+COLS*C+60)}
if(isHost)DEMO.shots=[];

/* ---------- the camera ----------
   zoom 1 shows the whole garden. x, y, z move the point it looks at, tilt lowers it, yaw swings it round. */
const rig={now:{q:1,x:0,y:0,z:0,tilt:1,yaw:0},to:{q:1,x:0,y:0,z:0,tilt:1,yaw:0},kick:0,speed:5,moving:false,touched:-99,sway:0};
let full=null,framed=null,clockT=0;
function keepIn(){const g=rig.to,k=1-1/g.q;if(SCENES[SC].stage)return;g.q=Math.max(1,Math.min(5,g.q));g.x=Math.max(-(COLS/2+1)*k,Math.min((COLS/2+1)*k,g.x));g.z=Math.max(-3*k,Math.min(2.7*k,g.z))}
function look(q,x=0,z=0,y=0,more={}){Object.assign(rig.to,{q,x,y,z,tilt:1,yaw:0},more);keepIn();zoomUi()}
const lookAtSpot=(x,r,q)=>look(q,wx(x)+.25,wz(r)-.1,.35,{tilt:.72});
const drawW=draw;draw=t=>{const dt=Math.min(.05,Math.max(0,t-clockT));clockT=t;if(base&&base!==framed)full=base;
 if(full){const n=rig.now,g=rig.to,k=calm?1:1-Math.exp(-dt*rig.speed);let d=0;for(const i in g){d+=Math.abs(g[i]-n[i]);n[i]+=(g[i]-n[i])*k}rig.kick*=Math.exp(-dt*5);const sw=calm?0:rig.sway*Math.sin(t*.35);rig.moving=d>.002||rig.kick>.002||!!sw;
  const q=n.q*(1+rig.kick),v=full.p.clone().sub(full.t),len=v.length()/q;v.y*=n.tilt*(1-.22*(1-1/Math.max(1,n.q)));v.applyAxisAngle(rig.up??=new T.Vector3(0,1,0),n.yaw+sw);v.setLength(len);const c=full.t.clone().add(new T.Vector3(n.x,n.y,n.z));framed=base={p:c.clone().add(v),t:c};if(calm&&cam){cam.position.copy(base.p);cam.lookAt(c)}}
 if(R3&&!calm){if(air?.visible){const p=air.geometry.attributes.position,v=air.userData.v;for(let i=0;i<p.count;i++){let y=p.getY(i)+v*dt*(.7+i%5*.15);if(y<-.6)y=6;if(y>6)y=-.4;p.setY(i,y);p.setX(i,p.getX(i)+Math.sin(t*.8+i)*.0035)}p.needsUpdate=true}
  for(const b of beams){const i=b.userData;b.rotation.set(-.12+Math.cos(t*.6+i)*.1,0,rig.spot!=null?Math.atan2(b.position.x-rig.spot,5.6)*-1+Math.sin(t*2+i)*.015:Math.sin(t*(.7+i*.09)+i*1.9)*.5)}
  for(const b of bolts)if(b.l>0){b.l-=dt;b.m.visible=b.l>0;b.m.scale.y=1+Math.random()*1.4}
  const I=G?.inks||[];while(blobs.length<I.length&&blobs.length<8){const m=new T.Mesh(GE.t,MAT.ink);m.scale.setScalar(.15);scene.add(m);blobs.push(m)}blobs.forEach((m,i)=>{m.visible=!!I[i];if(I[i])m.position.set(wx(I[i].x),.45,wz(I[i].r)+.1)});
  if(isHost)demoShots(dt)}
 drawW(t)};
/* fingers, mouse wheel and buttons */
const bar3=document.createElement('div');bar3.id='zoom';bar3.setAttribute('role','group');bar3.setAttribute('aria-label','Garden camera');
const zb=(n,d,f)=>{const b=document.createElement('button');b.type='button';b.title=n;b.setAttribute('aria-label',n);b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;b.onclick=()=>{rig.touched=performance.now();rig.speed=5;f();snd('tap')};bar3.append(b);return b};
const zIn=zb('Zoom in','<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M7.5 10.5h6M10.5 7.5v6"/>',()=>zoomBy(1.5)),zOut=zb('Zoom out','<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M7.5 10.5h6"/>',()=>zoomBy(1/1.5)),zAll=zb('Whole garden','<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',()=>look(1));
$('hole').append(bar3);
function zoomUi(){zOut.disabled=zAll.disabled=rig.to.q<1.02;zIn.disabled=rig.to.q>4.95}zoomUi();
/* the first step in goes where the action is: the blot nearest the shed, or the last plant */
function zoomBy(k){const g=rig.to;if(g.q<1.02&&k>1){const S=G&&mode==='play'?G:DEMO,f=S.foes.filter(f=>!f.dead&&f.x<LX+COLS*C).sort((a,b)=>a.x-b.x)[0],p=S.plants[S.plants.length-1];if(f||p){const x=f&&p?(f.x*.6+px(p)*.4):f?f.x:px(p),r=(f||p).r;Object.assign(g,{x:wx(x)+.25,z:wz(r)-.1})}}g.y=0;g.tilt=g.q*k>1.02?.8:1;g.yaw=0;g.q*=k;if(g.q<1.02){look(1);return}keepIn();zoomUi()}
const fingers=new Map();let slid=false,gap0=0;
const unit=()=>{const h=$('hole').clientHeight||1;return full?2*full.p.distanceTo(full.t)/rig.to.q*Math.tan(cam.fov*Math.PI/360)/h:.01};
const drag=(dx,dy)=>{const u=unit(),g=rig.to;g.x-=dx*u;g.z-=dy*u*1.3;keepIn();rig.speed=14};
board.addEventListener('pointerdown',e=>{if(!fingers.size)slid=false;fingers.set(e.pointerId,[e.clientX,e.clientY,e.clientX,e.clientY]);if(fingers.size===2){slid=true;const[a,b]=[...fingers.values()];gap0=Math.hypot(a[0]-b[0],a[1]-b[1])}});
board.addEventListener('pointermove',e=>{const f=fingers.get(e.pointerId);if(!f||SCENES[SC].stage)return;const dx=e.clientX-f[0],dy=e.clientY-f[1];if(fingers.size===1){if(rig.to.q<1.02)return;if(!slid&&Math.hypot(e.clientX-f[2],e.clientY-f[3])<9)return;slid=true;try{board.setPointerCapture(e.pointerId)}catch(x){}drag(dx,dy);f[0]=e.clientX;f[1]=e.clientY}
 else{f[0]=e.clientX;f[1]=e.clientY;drag(dx/2,dy/2);const[a,b]=[...fingers.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(gap0>10){rig.to.q*=d/gap0;rig.to.tilt=rig.to.q>1.02?.8:1;keepIn();zoomUi()}gap0=d}rig.touched=performance.now()});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{fingers.delete(e.pointerId);gap0=0});
const tap0=board.onclick;board.onclick=e=>{if(slid){slid=false;return}if(!SCENES[SC].stage)tap0(e)};
board.addEventListener('wheel',e=>{if(SCENES[SC].stage)return;e.preventDefault();rig.touched=performance.now();rig.speed=9;const g=rig.to;if(g.q<1.02&&e.deltaY<0){const c=cell(e);if(c){g.x=c.c-COLS/2+.75;g.z=c.r-2}}g.q*=Math.exp(-e.deltaY*.0022);g.y=0;g.tilt=g.q>1.02?.8:1;keepIn();if(g.q<1.02)look(1);zoomUi()},{passive:false});
board.addEventListener('gesturestart',e=>e.preventDefault());
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.metaKey||e.ctrlKey||e.altKey)return;if(e.key==='+'||e.key==='=')zIn.click();else if(e.key==='-')zOut.click();else if(e.key==='0')zAll.click()});

/* ---------- confetti over the whole screen ---------- */
let paper=null;function confetti(ms=5000,n=150){if(calm)return;if(touch)n=Math.min(n,80);if(!paper){const c=document.createElement('canvas');c.id='paper';c.setAttribute('aria-hidden','true');document.body.append(c);paper={c,p:[],end:0,on:false}}const Q=paper,W=innerWidth,H=innerHeight,k=Math.max(1,H/900),Z=['#ffd23c','#ff5cb4','#52dfc0','#5ab4ff','#a27bff','#ffffff'];
 for(let i=0;i<n;i++){const L=i%3===0,R=i%3===1;Q.p.push({x:L?-10:R?W+10:Math.random()*W,y:L||R?H*.75:-20-Math.random()*H*.5,vx:(L?1:R?-1:0)*(300+Math.random()*700)*k+(Math.random()-.5)*90,vy:L||R?-(500+Math.random()*700)*k:80,a:Math.random()*6,s:(Math.random()-.5)*9,w:(6+Math.random()*7)*k,c:Z[i%6]})}Q.p=Q.p.slice(-320);Q.end=performance.now()+ms;if(Q.on)return;Q.on=true;Q.c.hidden=false;let l=performance.now();const g=Q.c.getContext('2d');
 const go=t=>{const dt=Math.min(.04,(t-l)/1000);l=t;const w=innerWidth,h=innerHeight;if(Q.c.width!==w||Q.c.height!==h){Q.c.width=w;Q.c.height=h}g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);for(const e of Q.p){e.vy+=520*k*dt;if(e.vy>170*k)e.vy=170*k;e.vx*=1-1.3*dt;e.x+=e.vx*dt+Math.sin(e.a)*.8;e.y+=e.vy*dt;e.a+=e.s*dt;g.setTransform(Math.cos(e.a),Math.sin(e.a),-Math.sin(e.a)*Math.cos(e.a*1.7),Math.cos(e.a)*Math.cos(e.a*1.7),e.x,e.y);g.fillStyle=e.c;g.fillRect(-e.w/2,-e.w/3,e.w,e.w*.66);if(e.y>h+30&&t<Q.end){e.y=-20;e.x=Math.random()*w;e.vx=0;e.vy=80}}Q.p=Q.p.filter(e=>e.y<h+40);if(Q.p.length)requestAnimationFrame(go);else{Q.on=false;Q.c.hidden=true}};requestAnimationFrame(go)}
const noPaper=()=>{if(paper){paper.p=[];paper.end=0}};

/* when each place is shown, in ms, so every iPad cheers at the same moment as the big screen */
const FILM=3400,POD={intro:3000,roll:[2900,1500,1500],land:750,hold:[3800,2600,2600]};
const podAt=(place,n)=>{let t=POD.intro;for(let i=Math.min(3,n)-1;i>=0;i--){t+=POD.roll[i]+POD.land;if(i===place-1)return t;t+=POD.hold[i]}return t+500};

if(R3){mood(0);size()}
/* the game's first observer still holds the plain version of size, so this one has the last word */
{const o=new ResizeObserver(()=>size());o.observe(board);o.observe($('hole'))}
