/* Interfejs: zapis gry, garaż, zakupy, naprawy, menu, tabela wyników i sterowanie. */
'use strict';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const fresh=()=>({b:{...BASE},own:[],cash:60000,vol:55,sfx:70,lines:50,st:0,voice:true,nick:'',w:Object.fromEntries(SERVICE.map(s=>[s[0],s[4]])),t:{}});
const mend=d=>{const o={...fresh(),...d};o.b={...BASE,...o.b};for(const k in o.b){const s=SLOT[k];if(!s)delete o.b[k];else if(s.o&&!s.o.some(x=>x[0]===o.b[k]))o.b[k]=BASE[k]}o.w={...fresh().w,...o.w};o.t=o.t||{};o.own=o.own||[];return o};
let S=fresh();const KEY='trop-vite-1';
try{const d=JSON.parse(localStorage.getItem(KEY));if(d)S=mend(d)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
shown=S.b;
let cat=0,sel=null,busy=0,btab='city';
const fmt=n=>Math.round(n).toLocaleString('pl-PL')+' F';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let tt;const toast=s=>{$('toast').textContent=s;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,2600)};
const view=c=>{[tgt.y,tgt.p,tgt.d,tgt.x,tgt.h]=c.cam;while(cam.y-tgt.y>Math.PI)cam.y-=TAU;while(tgt.y-cam.y>Math.PI)cam.y+=TAU;goal.hood=c.hood||0;goal.lift=c.lift||0};
const OVER=['tracks','board','settings','nick','result','paused'];
function go(m){
  if(busy)return;
  if(OVER.includes(m)){OVER.forEach(o=>{if(o!==m)$(o).hidden=true});$(m).hidden=false;
    if(m==='tracks')drawTracks();if(m==='board')drawBoard();if(m==='settings')drawSet();if(m==='nick'){$('nickI').value=S.nick;$('nickI').focus()}
    if(m==='tracks'&&mode==='race'){endRace();base('menu')}return}
  OVER.forEach(o=>$(o).hidden=true);if(mode==='race')endRace();base(m)}
function base(m){mode=m;resK=1;$('menu').hidden=m!=='menu';$('garage').hidden=m!=='garage';$('race').hidden=m!=='race';user=0;dirty=1;sel=null;shown=S.b;
  if(m==='menu'){Object.assign(tgt,{y:.75,p:.2,d:4.7,x:0,h:.72});goal.hood=goal.lift=0;$('who').textContent='Kierowca: '+(S.nick||'wpisz nick');document.querySelectorAll('[data-kit]').forEach(b=>b.setAttribute('aria-pressed',false))}
  if(m==='garage'){view(CATS[cat]);tabs();parts();stats()}}

/* ---- garaż ---- */
function tabs(){$('tabs').innerHTML=CATS.map((c,i)=>`<button role="tab" aria-selected="${i===cat}" data-i="${i}">${c.n}</button>`).join('');const t=$('tabs'),b=t.children[cat];t.scrollLeft=b.offsetLeft-(t.clientWidth-b.offsetWidth)/2}
$('tabs').onclick=e=>{const b=e.target.closest('button');if(!b||busy)return;cat=+b.dataset.i;sel=null;shown=S.b;view(CATS[cat]);tabs();parts();stats();$('parts').scrollTop=0};
const cost=(s,id)=>{if(s.sw)return S.b[s.id]===id?0:s.id==='rim'?300:id==='none'?0:s.id==='glow'?700:s.id==='roof'?500:1200;const p=s.o.find(o=>o[0]===id)[3];return S.own.includes(s.id+id)?0:p};
const GR=['Małe i miejskie','Szesnastozaworowe i sportowe','Diesle i prąd'];
function parts(keep){
  const y=$('parts').scrollTop,c=CATS[cat];$('cash').textContent=fmt(S.cash);
  if(c.id==='state'){const all=SERVICE.reduce((s,q)=>s+fixCost(q,1),0),avg=Math.round(SERVICE.reduce((s,q)=>s+S.w[q[0]],0)/SERVICE.length);
    $('parts').innerHTML=`<section><h3>Stan ogólny: ${avg}%</h3><button class="opt ${sel&&sel.all?'sel':''}" data-all="1" ${all?'':'disabled'}><b>Wymień wszystko, co ma poniżej 90%</b><span>Same nowe części</span><i>${fmt(all)}</i></button></section>`+[...new Set(SERVICE.map(q=>q[5]))].map(g=>`<section><h3>${g}</h3>`+SERVICE.filter(q=>q[5]===g).map(q=>{const v=Math.round(S.w[q[0]]);return`<button class="opt svc ${sel&&sel.svc===q[0]?'sel':''}" data-svc="${q[0]}"><b>${q[1]}</b><i>${v}%</i><span>${v<60?q[2]:v<90?'Jeszcze pojeździ':'Jak nowe'}</span><div class="bar ${v<40?'low':v<70?'mid':''}"><u style="width:${v}%"></u></div></button>`}).join('')+'</section>').join('')}
  else $('parts').innerHTML=c.slots.map(s=>{
    const cls=id=>(S.b[s.id]===id?'on ':'')+(sel&&sel.s===s&&sel.id===id?'sel':''),btn=([id,n,d,p])=>{const pr=cost(s,id),e=s.id==='eng'?EG[id]:null;return`<button class="opt ${cls(id)}" data-s="${s.id}" data-o="${id}"><b>${n}</b>${e?`<span>${e.p} KM, ${e.nm} Nm. ${d}</span>`:d?`<span>${d}</span>`:''}<i>${S.b[s.id]===id?'Założone':pr?fmt(pr):'Masz to'}</i></button>`};
    return`<section><h3>${s.n}</h3>`+(s.sw?'<div class="sw">'+s.sw.map(k=>`<button class="${cls(k)}" data-s="${s.id}" data-o="${k}" aria-label="${k==='body'?'Pod kolor nadwozia':k==='none'?'Bez podświetlenia':'Kolor '+k}" style="background:${k==='body'?`linear-gradient(135deg,${shown.col} 50%,#fff 50%)`:k==='none'?'linear-gradient(45deg,#fff 46%,#ec3b3b 46% 54%,#fff 54%)':k}"></button>`).join('')+'</div>'
      :s.id==='eng'?GR.map((g,i)=>`<h3 style="margin-top:${i?16:0}px;font-size:16px">${g}</h3>`+s.o.filter(o=>EG[o[0]].grp===i).sort((a,b)=>EG[a[0]].p-EG[b[0]].p).map(btn).join('')).join(''):s.o.map(btn).join(''))+'</section>'}).join('');
  $('parts').scrollTop=keep?y:0;buy()}
const fixCost=(q,neu)=>{const v=S.w[q[0]];return neu?(v>=90?0:q[3]):(v>=80?0:Math.round(q[3]*.4/10)*10)};
function buy(){const B=$('buy');B.hidden=!sel;if(!sel)return;
  if(sel.all){const p=SERVICE.reduce((s,q)=>s+fixCost(q,1),0);B.innerHTML=`<p>Komplet nowych części eksploatacyjnych</p><div><button class="hot" data-do="all">Zamontuj za ${fmt(p)}</button></div>`;return}
  if(sel.svc){const q=SERVICE.find(x=>x[0]===sel.svc),a=fixCost(q,0),b=fixCost(q,1);B.innerHTML=`<p>${q[1]}: teraz ${Math.round(S.w[q[0]])}%</p><div>${a||S.w[q[0]]<80?`<button data-do="fix">Napraw do 80%<br>${fmt(a)}</button>`:''}${b?`<button class="hot" data-do="new">Zamontuj nowe<br>${fmt(b)}</button>`:'<p>Nie ma czego naprawiać.</p>'}</div>`;return}
  const on=S.b[sel.s.id]===sel.id,p=cost(sel.s,sel.id),n=sel.s.sw?sel.s.n:sel.s.o.find(o=>o[0]===sel.id)[1];
  B.innerHTML=`<p>${on?'Masz to teraz w aucie: ':'Podgląd: '}${n}</p>${on?'':`<div><button class="hot" data-do="fit">Zamontuj${p?' za '+fmt(p):''}</button></div>`}`}
$('parts').onclick=e=>{const b=e.target.closest('button');if(!b||busy)return;
  if(b.dataset.all)sel={all:1};else if(b.dataset.svc)sel={svc:b.dataset.svc};else{const s=SLOT[b.dataset.s];sel={s,id:b.dataset.o};shown={...S.b,[s.id]:sel.id};dirty=1}
  parts(1);stats()};
const block=(s,id)=>{const big=['a15','r15','m16','sl15'];if(s.id==='brk'&&id==='big'&&!big.includes(S.b.whl))return'Te zaciski wymagają felg od 15 cali. Najpierw zmień koła.';if(s.id==='whl'&&!big.includes(id)&&S.b.brk==='big')return'Te felgi nie przejdą przez duże zaciski. Najpierw zmień hamulce.';return''};
$('buy').onclick=e=>{const b=e.target.closest('[data-do]');if(!b||busy)return;const d=b.dataset.do;let p=0,fn,n=3;
  if(d==='all'){p=SERVICE.reduce((s,q)=>s+fixCost(q,1),0);fn=()=>SERVICE.forEach(q=>{if(S.w[q[0]]<90)S.w[q[0]]=100});n=5}
  else if(d==='fix'||d==='new'){const q=SERVICE.find(x=>x[0]===sel.svc);p=fixCost(q,d==='new');fn=()=>S.w[q[0]]=d==='new'?100:80;n=d==='new'?3:2}
  else{const{s,id}=sel,m=block(s,id);if(m){toast(m);return}p=cost(s,id);fn=()=>{S.b[s.id]=id;if(s.o&&p)S.own.push(s.id+id);if(s.id==='col')S.w.lack=100};n=s.id==='whl'?4:3}
  if(p>S.cash){toast('Brakuje '+fmt(p-S.cash)+'. Zarobisz je na wyścigach.');return}
  mount(p,fn,n)};
const NOISE=['BRRRT!','TRRRAK!','DZYŃ!','KLANG!','WRRRT!'],any=a=>a[Math.floor(Math.random()*a.length)];
let mt;function talk(l){const[f,p]=l;$('mechF').textContent=f;$('mechP').textContent=p;$('mech').hidden=false;say(f.replace('’',"'"));clearTimeout(mt);mt=setTimeout(()=>$('mech').hidden=true,2300)}
function mount(p,fn,n){busy=1;$('buy').querySelectorAll('button').forEach(b=>b.disabled=true);talk(any(LINES));
  setTimeout(()=>{const d=Math.max(.9,impact(n)||0);an.shake=d;let k=0;const t=setInterval(()=>{$('boom').hidden=false;$('boomT').textContent=any(NOISE);if(++k>=n){clearInterval(t)}},d*1000/n);
    setTimeout(()=>{S.cash-=p;fn();clunk();$('boom').hidden=true;busy=0;sel=null;shown=S.b;dirty=1;save();if(mode==='garage'){parts(1);stats()}if(Math.random()<.6)talk(any(DONE))},d*1000+150)},550)}
function stats(){const c=calc(S.b,S.w),v=shown===S.b?c:calc(shown,S.w),k=x=>x.toFixed(1).replace('.',','),l=[['p','Moc',v.p+' KM',1],['n','Moment',v.n+' Nm',1],['a','0–100',k(v.a)+' s',-1],['br','Hamulce',k(v.br),1],['g','Asfalt',k(v.g),1],['t','Teren',k(v.t),1]];
  $('stats').innerHTML=l.map(([q,n,t,s])=>`<div class="${(v[q]-c[q])*s>.04?'up':(v[q]-c[q])*s<-.04?'down':''}">${n}<b>${t}</b></div>`).join('')}

/* ---- trasy i wyniki ---- */
function drawTracks(){$('tlist').innerHTML=TRACKS.map(t=>{const b=(S.t[t.id]||[])[0];return`<button data-t="${t.id}"><canvas width="440" height="260" style="background:${t.col.g[0]}"></canvas><div><b>${t.n}</b><span>${t.sub}, ${Math.round(route(t).L/10)*10} m</span><span>${t.info}</span><span><strong>${b?'Twój rekord '+fmtT(b.t):'Jeszcze bez rekordu'}</strong></span></div></button>`}).join('');
  $('tlist').querySelectorAll('canvas').forEach((c,i)=>{const g=c.getContext('2d');mapPath(g,TRACKS[i],440,260)})}
$('tlist').onclick=e=>{const b=e.target.closest('button');if(b)launch(b.dataset.t)};
function launch(id){audio();OVER.forEach(o=>$(o).hidden=true);toast('Rozstawiam trasę');setTimeout(()=>{$('toast').hidden=true;$('count').textContent='';base('race');startRace(id)},60)}
const rows=(id,hl)=>{const l=[...(S.t[id]||[]).map(r=>({...r,me:1})),...parTimes(TR[id])].sort((a,b)=>a.t-b.t).slice(0,10);return l.map((r,i)=>`<tr class="${hl&&r.at===hl?'me':''}"><td>${i+1}</td><td>${esc(r.n)}</td><td>${r.p} KM</td><td>${fmtT(r.t)}</td></tr>`).join('')};
function drawBoard(){$('btabs').innerHTML=TRACKS.map(t=>`<button data-t="${t.id}" aria-pressed="${t.id===btab}">${t.sub.replace('Francuskie ','').replace('Francuska ','').replace('Francuski ','').replace(/^./,c=>c.toUpperCase())}</button>`).join('');$('brows').innerHTML=rows(btab)}
$('btabs').onclick=e=>{const b=e.target.closest('button');if(b){btab=b.dataset.t;drawBoard()}};
function finish(){const R=race,pos=1+R.cars.filter(c=>c.done).length,prize=[9000,6000,4000,2500][pos-1],at=Date.now(),rec=(S.t[R.id]||[])[0],best=!rec||R.time<rec.t;
  S.t[R.id]=[...(S.t[R.id]||[]),{n:S.nick||'Bez nicku',t:Math.round(R.time*100)/100,p:R.st.p,at}].sort((a,b)=>a.t-b.t).slice(0,20);
  const bonus=best&&rec?2000:0;S.cash+=prize+bonus;btab=R.id;
  const loose=SURF[R.t.surf].loose?1.6:1,d=Math.min(18,R.dmg),pw=R.st.p/90;
  const wear={belt:1.2*pw,plugs:1.6,oil:3.2*pw,gask:.9*pw,cool:(S.b.rad==='alu'?.8:1.6)*pw+(S.b.skid==='on'||S.b.bump==='steel'?0:d*.25),clutch:1.8*pw,gear:1.2*pw,cvj:1.4*loose,damp:1.8*loose+d*.2,bush:2*loose+d*.25,beam:1.4*loose,pads:3.4,discs:1.4,tyre:3.6*(S.b.whl==='sl15'?1.6:1),exh:1.4*loose,rust:.5+d*.3,lack:1+d*.9};
  for(const k in wear)S.w[k]=Math.max(3,S.w[k]-wear[k]);save();beep(1);
  const low=SERVICE.filter(q=>S.w[q[0]]<30).map(q=>q[1].toLowerCase());
  setTimeout(()=>{if(race!==R)return;$('rh').textContent=pos===1?'Wygrana!':pos+'. miejsce';$('rsum').textContent=`Czas ${fmtT(R.time)}. Nagroda ${fmt(prize)}${bonus?' i '+fmt(bonus)+' za rekord':''}.`;$('rrows').innerHTML=rows(R.id,at);$('rwear').textContent=(d>8?'Auto mocno oberwało. ':d>3?'Kilka nowych wgniotek. ':'Auto wróciło prawie bez rysy. ')+(low.length?'Do pilnej wymiany: '+low.slice(0,3).join(', ')+'.':'');go('result')},1500)}
$('again').onclick=()=>launch(race?race.id:btab);
const setPause=p=>{if(!race||race.state==='done')return;race.pause=p;$('paused').hidden=!p;if(p){engineSet(900,0,0);$('resume').focus()}};
$('pause').onclick=()=>setPause(true);$('resume').onclick=()=>setPause(false);$('restart').onclick=()=>launch(race.id);
$('reset2').onclick=()=>{if(race&&race.state==='run')respawn()};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&race&&race.state==='run')setPause(true)});

/* ---- ustawienia i nick ---- */
function drawSet(){$('vol').value=S.vol;$('sfx').value=S.sfx;$('lines').value=S.lines;$('voice').textContent=S.voice?'Mechanik mówi na głos':'Mechanik tylko w dymku';$('stations').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.st===S.st))}
$('stations').onclick=e=>{const b=e.target.closest('button');if(b){S.st=+b.dataset.st;vol();drawSet();save()}};
$('vol').oninput=e=>{S.vol=+e.target.value;vol();save()};$('sfx').oninput=e=>{S.sfx=+e.target.value;sfxV();save()};$('sfx').onchange=()=>ac&&impact(1);
$('lines').oninput=e=>{S.lines=+e.target.value;dirty=1;save()};
$('voice').onclick=()=>{S.voice=!S.voice;drawSet();save();if(S.voice)talk(any(LINES))};
$('reset').onclick=()=>{S={...fresh(),vol:S.vol,sfx:S.sfx,lines:S.lines,st:S.st,voice:S.voice,nick:S.nick,t:S.t};shown=S.b;save();$('settings').hidden=true;if(mode!=='race')base(mode);toast('Zużyte auto czeka w garażu. Rekordy zostały.')};
$('nick').querySelector('form').onsubmit=e=>{e.preventDefault();const v=$('nickI').value.trim().replace(/\s+/g,' ');if(!v)return;S.nick=v;save();audio();$('nick').hidden=true;$('who').textContent='Kierowca: '+v};
$('radio').onclick=()=>{S.st=S.st===0?1:S.st===1?-1:0;vol();save();toast(['Radio wyłączone','Gra: Walczyk','Gra: Bulwar nocą'][S.st+1])};
document.addEventListener('click',e=>{audio();const g=e.target.closest('[data-go]'),x=e.target.closest('[data-x]'),k=e.target.closest('[data-kit]');if(g)go(g.dataset.go);if(x)$(x.dataset.x).hidden=true;
  if(k){shown={...BASE,...KITS[k.dataset.kit]};dirty=1;document.querySelectorAll('[data-kit]').forEach(b=>b.setAttribute('aria-pressed',b===k))}});

/* ---- sterowanie ---- */
const KEYS={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'g',KeyW:'g',ArrowDown:'b',KeyS:'b',Space:'h'};
addEventListener('keydown',e=>{if(e.key==='Escape'){if(mode==='race'&&race)setPause(!race.pause);else OVER.forEach(o=>{if(o!=='nick'||S.nick)$(o).hidden=true})}
  if(mode!=='race'||!race||race.pause||!$('result').hidden)return;if(KEYS[e.code]){input[KEYS[e.code]]=1;e.preventDefault()}if(e.code==='KeyR'&&race.state==='run')respawn()});
addEventListener('keyup',e=>{if(KEYS[e.code])input[KEYS[e.code]]=0});
addEventListener('blur',()=>Object.keys(input).forEach(k=>input[k]=0));
document.querySelectorAll('[data-in]').forEach(b=>{const k=b.dataset.in,set=v=>e=>{e.preventDefault();input[k]=v;b.classList.toggle('dn',!!v)};b.addEventListener('pointerdown',e=>{try{b.setPointerCapture(e.pointerId)}catch(q){}set(1)(e)});['pointerup','pointercancel','lostpointercapture'].forEach(n=>b.addEventListener(n,set(0)));b.addEventListener('contextmenu',e=>e.preventDefault())});
const ptr=new Map();let pinch=0;const zoom=f=>{tgt.d=clamp(tgt.d*f,2,7)};
cv.addEventListener('pointerdown',e=>{if(mode==='race')return;ptr.set(e.pointerId,[e.clientX,e.clientY]);cv.setPointerCapture(e.pointerId);user=1});
cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom(pinch/d);pinch=d;return}tgt.y-=dx*.008;tgt.p=clamp(tgt.p+dy*.006,-.12,1.2)});
const upP=e=>{ptr.delete(e.pointerId);pinch=0};cv.addEventListener('pointerup',upP);cv.addEventListener('pointercancel',upP);
cv.addEventListener('wheel',e=>{e.preventDefault();if(mode!=='race')zoom(1+Math.sign(e.deltaY)*.08)},{passive:false});
addEventListener('resize',()=>dirty=1);
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();toast('Grafika 3D się zatrzymała. Odśwież stronę.')});

let lastT=0,frozen=false;
function tick(now){const dt=Math.min(.05,(now-lastT)/1e3||.016);lastT=now;if(!frozen){if(mode==='race')stepRace(dt);else stepGarage(dt)}requestAnimationFrame(tick)}
const start=d=>{if(d&&d.S)S=mend(d.S);if(d&&d.cat)cat=d.cat;if(!gl){toast('Ta gra potrzebuje WebGL. Włącz akcelerację grafiki w przeglądarce.');return}base(d&&d.mode==='garage'?'garage':'menu');if(!S.nick)go('nick');requestAnimationFrame(tick)};
const hot=window.claude&&window.claude.hot;if(hot&&hot.snapshot)hot.snapshot(()=>({S,cat,mode}));
hot&&hot.ready?hot.ready(start):start(hot&&hot.data);
