# Puts the garden game into this app. Run it again after changing the game itself.
import pathlib
here=pathlib.Path(__file__).parent; s=(here.parent/'index.html').read_text()
def sub(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b)
sub("""function putQ(el,t){el.classList.toggle('pic',isPic(t));if(/^pic:/.test(t)){const i=document.createElement('img');i.src=pics[t.slice(4)]||'';i.alt='Question picture';el.replaceChildren(i)}else el.textContent=t}""",
"""function putQ(el,t){const m=/^pic:(\\w+)\\s*([^]*)/.exec(t);el.classList.toggle('pic',isPic(t)&&!m?.[2]);el.classList.toggle('both',!!m?.[2]);if(m){const i=document.createElement('img');i.src=pics[m[1]]||'';i.alt='Question picture';el.replaceChildren(i,m[2])}else el.textContent=t}""")
sub("const isPic=t=>/^pic:/.test(t)||","const isPic=t=>/^pic:\\w+$/.test(t)||")
sub('<link href="https://fonts.googleapis.com/css2?family=Unbounded:wght@500;600&family=Outfit:wght@400;500;600&display=swap" rel="stylesheet">','<link href="/vendor/fonts.css" rel="stylesheet">')
sub('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','/vendor/three.min.js')
sub("f.hit?MAT.hit:f.slow","f.hit?MAT.hit:f.gold?MAT.gold:f.stage===3&&MAT.rage?MAT.rage:f.slow")
# whole sentences or events in order: Steps: get up > go to school | hint
sub("const sp=/^\\s*(spell|order)\\s*:","const st=/^\\s*steps\\s*:\\s*(.+)/i.exec(l);if(st){const f=st[1].split(/\\||\\t/).map(s=>s.trim()).filter(Boolean),a=f[0]?.split(/\\s*[>→]\\s*/).filter(Boolean)||[],y=f.slice(1).find(x=>/^why:/i.test(x)),c=f.slice(1).find(x=>x!==y);if(a.length<3||a.length>6)bad.push(i+1);else items.push({t:'o',q:c||'Put these in order',a:a.join(' → ').replace(/\\s+/g,' '),w:[],y:y?.slice(4).trim()});return}const sp=/^\\s*(spell|order)\\s*:")
sub("t==='o'?q.a.split(' ')","t==='o'?q.a.split(q.a.includes(' → ')?' → ':' ')")
sub("join(q.t==='o'?' ':'')","join(q.t==='o'?q.a.includes(' → ')?' → ':' ':'')")
sub("'Tap the words below'","q.a.includes(' → ')?'Tap them in order':'Tap the words below'")
sub("q.t==='o'?(q.q==='Put the words in order'?'':","q.t==='o'?(/^Put /.test(q.q)?'':")
sub("(q.t==='o'?'words':'letters')","(q.t==='o'?q.a.includes(' → ')?'steps':'words':'letters')")
sub("if(/^(spell|order)\\s*:/i.test(l)){end()","if(/^(spell|order|steps|match|gap|mistake|sort|tap|label)\\s*:/i.test(l)){end()")
sub("const tag=/^(spell|order)","const tag=/^(spell|order|steps|match|gap|mistake|sort|tap|label)")
sub("/^s/i.test(tag[0])?'Spelling':'Word order'","({spell:'Spelling',steps:'In order',order:'Word order',match:'Match',gap:'Fill the gap',mistake:'Find the mistake',sort:'Sort',tap:'Tap the picture',label:'Label the picture'})[tag[1].toLowerCase()]")
sub("<code>Order: She goes to school every day.</code>","<code>Order: She goes to school every day.</code><br>For a conversation or a daily routine:<br><code>Steps: get up &gt; have breakfast &gt; go to school</code><br>To match pairs, fill a gap, find a mistake or sort words:<br><code>Match: hot = cold; big = small; up = down</code><br><code>Gap: She ___ to school. | goes | go | going</code><br><code>Mistake: She go to school. | go &gt; goes</code><br><code>Sort: Fruit: apple, pear; Animals: cat, dog</code><br>For listening, press Record a sound. To tap or label parts of a picture, press Mark a picture.")
sub("o.connect(g).connect(ac.destination)","o.connect(g).connect(out())")
sub("s.connect(f).connect(g).connect(ac.destination)","s.connect(f).connect(g).connect(out())")
sub("let sound=0,musicAt=0","var out=()=>ac.destination;let sound=0,musicAt=0")
sub('hp=p.hp/SEEDS.find(s=>s.k===p.k).hp','hp=p.hp/(SEEDS.find(s=>s.k===p.k)?.hp||p.hp)')
# pictures and sounds are kept by public/studio.js, which has more room than localStorage
sub("const same=(a,b)=>","var keepPics=()=>store('blots-pics',pics);const same=(a,b)=>")
sub("if(!used.includes('pic:'+k))","if(!used.includes('pic:'+k)&&!used.includes('snd:'+k))")
sub("store('blots-sets',mine)&&store('blots-pics',pics)","store('blots-sets',mine)&&keepPics()")
# gardens, weapons and the camera live in public/world.js; these are the places it takes hold of
sub("const lin=c=>","let lin=c=>")
sub("&&Math.abs(f.x-s.x)<26)","&&f!==s.last&&Math.abs(f.x-s.x)<26)")
sub("if(f){hurt(f,20);if(s.m)f.slow=3;s.x=1e5}}","if(f)strike(s,f)}")
sub("d<95)hurt(f,45)","d<95)hurt(f,45*armed())")
sub("d<70)hurt(f,20)","d<70)hurt(f,20*armed())")
sub("function step(dt){","let armed=()=>1,strike=(s,f)=>{hurt(f,20);if(s.m)f.slow=3;s.x=1e5};\nfunction step(dt){")
sub("if(tag){q.textContent=f[0].slice(tag[0].length)","if(tag){putQ(q,f[0].slice(tag[0].length))")
(here/'public'/'index.html').write_text(s)
