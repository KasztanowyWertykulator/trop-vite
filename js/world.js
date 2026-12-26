/* Trasy: przebieg drogi, skróty, teren i dekoracje. Nową trasę dodasz, dopisując wpis w TRACKS. */
'use strict';
const SURF={asphalt:{mu:1,drag:0},cobble:{mu:.93,drag:0},dirt:{mu:.72,drag:.02,loose:1},sand:{mu:.62,drag:.07,loose:1},grass:{mu:.6,drag:.13,loose:1},water:{mu:.45,drag:.55,loose:1}};
/* main: odcinki [długość w m, skręt w stopniach, + w prawo]. cuts: skrót od końca odcinka a do początku b; f: [ułamek długości, rodzaj] */
const TRACKS=[
{id:'city',n:'Faubourg',sub:'Francuskie miasto',info:'Bruk, kamienice i zaułki pełne skrzynek z winem',seed:7,w:9,surf:'cobble',ground:'asphalt',
 sky:'#bfe6f7',col:{road:'#a9a5bd',road2:'#9f9bb5',g:['#d8cfe0','#d0c6da'],cut:'#c4a98e'},
 H:(x,z)=>1.1*Math.sin(x*.012)*Math.cos(z*.014),
 main:[[110,0],[22,90],[55,0],[22,-90],[70,0],[22,-90],[55,0],[22,90],[60,0],[40,-60],[60,0],[22,-90],[45,0],[22,90],[80,0],[22,90],[45,0],[22,-90],[70,0],[50,80],[60,0],[18,60],[80,0],[40,-120],[80,0],[18,60],[125,0]],
 cuts:[{a:0,b:8,f:[[.08,'fence'],[.2,'crates'],[.36,'ramp'],[.47,'wagon'],[.8,'cafe'],[.93,'fence']]},{a:10,b:18,f:[[.07,'fence'],[.25,'cafe'],[.45,'crates'],[.62,'ramp'],[.72,'wagon'],[.92,'fence']]},{a:20,b:26,f:[[.08,'fence'],[.3,'ramp'],[.42,'wagon'],[.7,'crates'],[.92,'fence']]}]},
{id:'village',n:'Les Lavandes',sub:'Francuska wieś',info:'Lawenda, kamienne domy i stodoła na przelot',seed:21,w:7,surf:'asphalt',ground:'grass',
 sky:'#c9ecf5',col:{road:'#8f8ba8',road2:'#8f8ba8',g:['#b9cf6a','#a8c25c','#d9c768'],cut:'#d8a872'},
 H:(x,z)=>3*Math.sin(x*.011+1)*Math.cos(z*.012)+1*Math.sin(z*.028),
 main:[[120,0],[60,50],[70,0],[50,-70],[60,0],[30,-70],[60,0],[50,140],[60,0],[30,-70],[80,0],[70,60],[60,0],[24,90],[70,0],[24,-90],[90,0],[24,-90],[70,0],[24,90],[90,0],[60,-50],[60,0],[24,65],[75,0],[45,-130],[75,0],[24,65],[135,0]],
 cuts:[{a:4,b:10,f:[[.1,'fence'],[.45,'hay'],[.9,'fence']]},{a:12,b:20,f:[[.08,'fence'],[.3,'barn'],[.52,'ramp'],[.62,'creek'],[.93,'fence']]},{a:22,b:28,f:[[.1,'fence'],[.28,'hay'],[.45,'ramp'],[.56,'logs'],[.9,'fence']]}]},
{id:'raid',n:'Terre Rouge',sub:'Francuski offroad',info:'Szuter, błoto i zwalone pnie na wygasłych wulkanach',seed:33,w:8,surf:'dirt',ground:'grass',
 sky:'#fbe3b8',col:{road:'#d98a55',road2:'#cf7f4b',g:['#c98f4e','#b9a24e','#a59a48'],cut:'#b96a3f'},
 H:(x,z)=>4.6*Math.sin(x*.016)*Math.cos(z*.017)+.9*Math.sin(x*.055+z*.04)+.22*Math.sin(x*.15)*Math.sin(z*.13),
 main:[[100,0],[50,-60],[60,0],[26,70],[70,0],[50,-140],[70,0],[26,70],[70,0],[60,80],[50,0],[22,-90],[60,0],[22,90],[80,0],[22,90],[60,0],[22,-90],[70,0],[45,-45],[60,0],[24,-65],[70,0],[44,130],[70,0],[24,-65],[130,0]],
 cuts:[{a:2,b:8,f:[[.1,'logs1'],[.35,'ramp'],[.47,'logs'],[.75,'creek']]},{a:10,b:18,f:[[.1,'fence'],[.3,'creek'],[.5,'ramp'],[.6,'logs'],[.92,'fence']]},{a:20,b:26,f:[[.12,'fence'],[.42,'ramp'],[.52,'logs'],[.8,'hay']]}]},
{id:'beach',n:'Côte Dorée',sub:'Francuska plaża',info:'Promenada, parasole i skoki przez mokry piach',seed:52,w:9,surf:'asphalt',ground:'sand',sea:1,
 sky:'#aee6f2',col:{road:'#a7a3bd',road2:'#a7a3bd',g:['#f6dc9a','#f1d38b'],cut:'#e6c07a'},
 H:null,
 main:[[120,0],[22,90],[50,0],[22,-90],[90,0],[22,-90],[50,0],[22,90],[80,0],[40,40],[40,-40],[60,0],[20,60],[70,0],[40,-120],[70,0],[20,60],[70,0],[40,-40],[40,40],[60,0],[22,90],[45,0],[22,-90],[80,0],[22,-90],[45,0],[22,90],[135,0]],
 cuts:[{a:0,b:8,f:[[.07,'rail'],[.3,'parasol'],[.5,'ramp'],[.6,'creek'],[.85,'parasol'],[.95,'rail']]},{a:11,b:17,f:[[.08,'rail'],[.4,'ramp'],[.52,'boat'],[.92,'rail']]},{a:20,b:28,f:[[.07,'rail'],[.25,'parasol'],[.48,'ramp'],[.58,'boat'],[.8,'parasol'],[.94,'rail']]}]}];
const TR=Object.fromEntries(TRACKS.map(t=>[t.id,t]));

/* ---- geometria trasy (lekka, używana też do miniatur) ---- */
const DS=3;
function route(t){
  if(t.R)return t.R;
  const P=[],ends=[];let x=0,z=0,y=0,s=0;const push=(c=0)=>P.push({x,z,y,s,w:t.w,su:t.surf,c,m:1});push();
  t.main.forEach(([L,A])=>{const n=Math.max(2,Math.round(L/DS)),d=L/n,a=-A*Math.PI/180/n;for(let i=0;i<n;i++){y+=a/2;x+=Math.cos(y)*d;z-=Math.sin(y)*d;y+=a/2;s+=d;push(a/d)}ends.push(P.length-1)});
  const cuts=t.cuts.map((c,ci)=>{const p=P[ends[c.a]],q=P[ends[c.b-1]],D0=Math.hypot(q.x-p.x,q.z-p.z),n=Math.round(D0/DS),o=[];
    for(let i=0;i<=n;i++){const u=i/n,h1=2*u**3-3*u*u+1,h2=u**3-2*u*u+u,h3=1-h1,h4=u**3-u*u;o.push({x:h1*p.x+h2*D0*Math.cos(p.y)+h3*q.x+h4*D0*Math.cos(q.y),z:h1*p.z-h2*D0*Math.sin(p.y)+h3*q.z-h4*D0*Math.sin(q.y),s:lerp(p.s,q.s,u),w:6.4,su:t.id==='beach'?'sand':t.id==='city'?'cobble':'dirt',c:0,m:0,cut:ci})}
    o.forEach((a,i)=>{const b=o[Math.min(i+1,n)],e=o[Math.max(0,i-1)];a.y=Math.atan2(-(b.z-e.z),b.x-e.x)});o.L=D0;return o});
  const all=[...P,...cuts.flat()],bb=all.reduce((b,p)=>[Math.min(b[0],p.x),Math.min(b[1],p.z),Math.max(b[2],p.x),Math.max(b[3],p.z)],[1e9,1e9,-1e9,-1e9]);
  return t.R={P,cuts,all,bb,L:s}}

/* ---- dekoracje: każda to lista [trójkąty, kolor, opcje] ---- */
const cone=(r,y0,y1,x=0,z=0,n=9)=>{const c=circ(r,n);return c.flatMap(([a,b],i)=>{const[d,e]=c[(i+1)%n];return[[[x+a,y0,z-b],[x+d,y0,z-e],[x,y1,z]],[[x+d,y0,z-e],[x+a,y0,z-b],[x,y0,z]]]})};
const ball=(r,x,y,z,sy=1)=>ICO.map(t=>t.map(p=>[p[0]*r+x,p[1]*r*sy+y,p[2]*r+z]));
const qz=(x0,x1,y0,y1,z)=>[[[x0,y0,z],[x1,y0,z],[x1,y1,z]],[[x0,y0,z],[x1,y1,z],[x0,y1,z]]];
const FL={f:1,line:false,hull:false},NL={line:false};
let rnd;const mkR=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pick=a=>a[Math.floor(rnd()*a.length)],rr=(a,b)=>a+(b-a)*rnd();
const PROP={
  block(w,d,o){const fl=o.fl,h=3.4+fl*2.7,c=o.c,L=[[box(-w/2,w/2,-3,h,-d/2,d/2),c],[ext([[-w/2-.25,h],[w/2+.25,h],[w/2-.9,h+2.4],[-w/2+.9,h+2.4]],-d/2-.25,d/2+.25),o.roof]];
    const g=[],s=[],n=Math.max(2,Math.round(w/3)),st=w/n;for(const sd of[1,-1])for(let f=0;f<fl;f++)for(let i=0;i<n;i++){const x=-w/2+st*(i+.5),y=3.9+f*2.7,q=(a,b,e,k,z)=>{const t=qz(a,b,e,k,z);return sd>0?t:t.map(r=>r.map(p=>[-p[0],p[1],-p[2]]))};g.push(...q(x-.45,x+.45,y,y+1.6,d/2+.04));s.push(...q(x-.85,x-.47,y,y+1.6,d/2+.05),...q(x+.47,x+.85,y,y+1.6,d/2+.05))}
    L.push([g,'#5d6bb0',FL],[s,o.sh,FL]);
    L.push([qz(-w/2+.5,w/2-.5,.2,2.5,d/2+.04),'#39406e',FL],[ext([[0,3],[0,3.15],[1.3,2.55],[1.3,2.4]],-w/2+.4,w/2-.4).map(t=>t.map(p=>[p[2],p[1],d/2+p[0]]).reverse()),o.aw],[box(w/2-2.2,w/2-1.5,h+1.8,h+3.6,-.5,.5),'#d9694a'],[box(-w/2-.1,w/2+.1,3.2,3.4,-d/2-.12,d/2+.12),'#ffffff']);return L},
  house(w,d,o){const h=3.1,L=[[box(-w/2,w/2,-3,h,-d/2,d/2),o.c],[ext([[-d/2-.5,h-.2],[d/2+.5,h-.2],[0,h+2.6]],-w/2-.4,w/2+.4).map(t=>t.map(p=>[p[2],p[1],-p[0]])),'#dd7447'],[box(w*.25,w*.25+.8,h+.8,h+3,-1.2,-.4),o.c]];
    L.push([[...qz(-w*.36,-w*.36+1,1,2.3,d/2+.04),...qz(w*.2,w*.2+1,1,2.3,d/2+.04)],'#5d6bb0',FL],[[...qz(-w*.36-.45,-w*.36-.03,1,2.3,d/2+.05),...qz(-w*.36+1.03,-w*.36+1.45,1,2.3,d/2+.05),...qz(w*.2-.45,w*.2-.03,1,2.3,d/2+.05),...qz(w*.2+1.03,w*.2+1.45,1,2.3,d/2+.05)],o.sh,FL],[qz(-.6,.5,0,2.2,d/2+.04),o.sh,FL]);return L},
  church(){return[[box(-3,3,-3,6,-7,5),'#f1e2c4'],[ext([[-3.4,5.8],[3.4,5.8],[0,9.4]],-7.3,5.3),'#7d8fc4'],[box(-1.8,1.8,-3,11,5,8.6),'#f1e2c4'],[cone(2.7,11,17,0,6.8,4),'#7d8fc4'],[qz(-.8,.8,0,2.8,8.64),'#8b4a3a',FL],[ext(circ(.7,14,0,8.6),8.6,8.66),'#ffffff']]},
  barn(){return[[box(-5.2,-4.6,-3,4.4,-6,6),'#a8593f'],[box(4.6,5.2,-3,4.4,-6,6),'#a8593f'],[ext([[-5.9,4.2],[5.9,4.2],[0,7.6]],-6.5,6.5),'#7a4fd0'],[box(-4.7,4.7,3.8,4.3,-6.1,-5.8),'#ffffff']]},
  tree(o){const r=o.r||1.7;return[[cylY(-1,2.4,.2,0,0,7),'#8a5a44'],[ball(r,0,2.6+r*.7,0,1.05),o.c],[ball(r*.62,r*.7,2.3+r*.5,.3),o.c]]},
  cypress(){return[[cylY(-1,.8,.16,0,0,6),'#8a5a44'],[ball(.8,0,3.4,0,3.6),'#3f7d5b']]},
  pine(){return[[cylY(-1,1.6,.2,0,0,6),'#8a5a44'],[cone(1.9,1.2,4,0,0),'#3f8060'],[cone(1.4,2.9,5.6,0,0),'#3f8060'],[cone(.95,4.6,7,0,0),'#3f8060']]},
  palm(){const L=[[mv(cylY(-1,5.2,.17,0,0,7),[1,0,0,0,.1,1,0,0,0,0,1,0,0,0,0,1]),'#b98a5a']],f=[];for(let i=0;i<7;i++)f.push(...mv(ext([[0,0],[1.1,.35],[2.3,-.5],[1.1,.2]],-.22,.22),mul(T(.5,5.1,0),RY(i/7*TAU))));L.push([f,'#3f9a68']);return L},
  lamp(){return[[cylY(-1,4,.07,0,0,6),'#2a3a5c'],[box(-.2,.2,4,4.5,-.2,.2),'#fff2a8'],[cone(.36,4.5,4.9,0,0,4),'#2a3a5c']]},
  cafe(){return[[cylY(0,.72,.05,0,0,6),'#2a2438'],[cylY(.72,.78,.55,0,0,12),'#ffffff'],[cylY(.78,2.1,.03,0,0,5),'#2a2438'],[cone(1.35,2.05,2.65,0,0,8),'#ec3b3b'],[[...box(.75,1.1,.4,.46,-.2,.2),...box(1.06,1.12,0,.95,-.2,.2),...box(-1.1,-.75,.4,.46,-.2,.2),...box(-1.12,-1.06,0,.95,-.2,.2)],'#2b3fd0']]},
  crates(){return[[[...box(-.95,-.05,0,.6,-.35,.35),...box(.05,.95,0,.6,-.35,.35),...box(-.45,.45,.6,1.2,-.35,.35)],'#e0a562'],[[...ball(.12,-.2,1.25,0),...ball(.12,.05,1.25,.1),...ball(.12,.22,1.25,-.1)],'#7a2f5f',NL]]},
  fence(w=3.2){return[[[...box(-w/2,w/2,.35,.5,-.04,.04),...box(-w/2,w/2,.8,.95,-.04,.04)],'#ffffff'],[[-w/2+.1,-w/6,w/6,w/2-.1].flatMap(x=>box(x-.07,x+.07,-.4,1.2,-.06,.06)),'#ec3b3b']]},
  rail(w=3.2){return[[[...box(-w/2,w/2,.85,1,-.08,.08)],'#ffffff'],[[0,1,2,3,4].flatMap(i=>cylY(-.3,.85,.07,-w/2+.2+i*(w-.4)/4,0,6)),'#ffffff']]},
  parasol(){const c=pick(['#ec3b3b','#2b3fd0','#ffc93c']);return[[cylY(0,2.1,.04,0,0,5),'#ffffff'],[cone(1.5,1.9,2.5,0,0,8),c],[[...box(-.35,.35,.25,.35,.5,2),...box(-.35,.35,.35,.8,.45,.55)],'#ffffff']]},
  hay(){return[[mv(ext(circ(.75,14),-.6,.6),T(0,.75,0)),'#e8bf4e']]},
  barrel(){return[[cylY(0,1.05,.4,0,0,12),'#a8593f'],[[...cylY(.25,.35,.42,0,0,12),...cylY(.7,.8,.42,0,0,12)],'#2a2438',NL]]},
  wagon(){return[[box(-1.9,1.9,.45,.65,-.9,.9),'#a8593f'],[[-1.35,-.45,.45,1.35].flatMap(x=>mv(ext(circ(.36,10),-.7,.7),T(x,.98,0))),'#c98a52'],[[-1.2,1.2].flatMap(x=>[.92,-.98].flatMap(z=>mv(ext(circ(.42,12),0,.08),T(x,.42,z)))),'#2a2438']]},
  logs(){return[[[[-.45,.4],[.45,.4],[0,1.05]].flatMap(([a,y])=>mv(cylX(-2.1,2.1,.38,0,0,9),mul(T(0,y,a),I))),'#a8693f']]},
  log1(){return[[cylX(-1.7,1.7,.26,.22,0,8),'#a8693f']]},
  boat(){return[[ext([[-2.1,.75],[-1.6,0],[1.4,0],[2.3,.85]],-.6,.6,.15),'#2b3fd0'],[box(-2,2.1,.75,.85,-.62,.62),'#ffffff']]},
  hut(){const c=pick(['#ec3b3b','#2b3fd0','#16a7a4','#ffc93c']);return[[box(-1.1,1.1,-1,2.2,-1.1,1.1),'#ffffff'],[[-.9,-.3,.3,.9].flatMap(x=>qz(x-.15,x+.15,0,2.2,1.13)),c,FL],[ext([[-1.35,2.1],[1.35,2.1],[0,3.2]],-1.3,1.3),c]]},
  rock(){const r=rr(.7,1.7);return[[ball(r,0,r*.3,0,rr(.6,.95)).map(t=>t.map(p=>[p[0]*(1+.18*Math.sin(p[1]*5)),p[1],p[2]*(1+.18*Math.cos(p[0]*4))])),pick(['#8f86a8','#a08fa0'])]]},
  wall(){return[[box(-4,4,-1.5,.85,-.28,.28),'#d8c8ae'],[box(-4.1,4.1,.85,1,-.36,.36),'#c2ae94']]},
  lav(){return[[[-2,-.7,.7,2].flatMap(z=>box(-6,6,-.6,.5,z-.32,z+.32,.12)),'#8d63d8',{w:.35}]]},
  vine(){return[[[-1.6,1.6].flatMap(z=>box(-6,6,.35,1.15,z-.25,z+.25,.1)),'#5f9a4c',{w:.35}],[[-1.6,1.6].flatMap(z=>[-5,0,5].flatMap(x=>box(x-.06,x+.06,-1,1.3,z-.06,z+.06))),'#8a5a44',NL]]},
  chev(){return[[[...box(-1.2,1.2,.5,1.3,-.05,.05)],'#ffffff'],[[-.75,0,.75].flatMap(x=>[[[x-.25,.6,.07],[x+.05,.6,.07],[x+.3,.9,.07]],[[x-.25,.6,.07],[x+.3,.9,.07],[x,.9,.07]],[[x,.9,.07],[x+.3,.9,.07],[x+.05,1.2,.07]],[[x,.9,.07],[x+.05,1.2,.07],[x-.25,1.2,.07]]]),'#ec3b3b',FL],[[...box(-1,-.9,-.5,.5,-.05,.05),...box(.9,1,-.5,.5,-.05,.05)],'#2a2438']]},
  gate(w,fin){const L=[[[...box(-.2,.2,-1,5.4,-w/2-.9,-w/2-.5),...box(-.2,.2,-1,5.4,w/2+.5,w/2+.9)],fin?'#2a2438':'#2b3fd0'],[box(-.15,.15,4,5.2,-w/2-.5,w/2+.5),fin?'#ffffff':'#ec3b3b']];
    if(fin){const n=Math.round((w+1)/.6),k=[];for(let i=0;i<n;i++)for(let j=0;j<2;j++)if((i+j)&1)for(const s of[1,-1]){const z=-w/2-.5+i*(w+1)/n,e=(w+1)/n,y=4+j*.6,x=s*.17;const a=[x,y,z],b=[x,y,z+e],c=[x,y+.6,z+e],d=[x,y+.6,z];k.push(...(s>0?[[a,c,b],[a,d,c]]:[[a,b,c],[a,c,d]]))}L.push([k,'#2a2438',FL])}return L},
  light(){return[[cylY(-2,14,1.7,0,0,14),'#ffffff'],[[...cylY(4,7,1.76,0,0,14),...cylY(10,12,1.76,0,0,14)],'#ec3b3b'],[cylY(14,16,1.1,0,0,10),'#fff2a8'],[cone(1.6,16,17.6,0,0,10),'#ec3b3b']]},
  sail(){return[[ext([[-2,.5],[-1.5,-.4],[1.5,-.4],[2.2,.5]],-.6,.6),'#ffffff'],[ext([[.1,.7],[1.7,.9],[.1,5]],-.03,.03),pick(['#ec3b3b','#ffffff','#ffc93c'])],[ext([[-.1,.9],[-.1,4.4],[-1.4,.9]],-.03,.03),'#ffffff']]},
  dove(){return[]}
};

let W0=null;/* zbudowany świat */
function buildWorld(id){
  if(W0&&W0.id===id){W0.brk.forEach(o=>o.hit=0);return W0}
  if(W0)W0.meshes.forEach(g=>{gl.deleteBuffer(g.b);gl.deleteBuffer(g.lb)});
  const t=TR[id],R=route(t);rnd=mkR(t.seed);
  let H=t.H,seaZ=0;
  if(t.sea){seaZ=R.bb[1]-34;H=(x,z)=>{const u=clamp((seaZ+26-z)/30,0,1.6);return 1.6+.35*Math.sin(x*.02)*Math.cos(z*.03)-2.6*u*u*(3-2*Math.min(u,1))/1}}
  const w={id,t,R,H,cols:new Map(),brk:[],ramps:[],zones:[],meshes:[],chunks:[],lift:.12};
  const ch=new Map(),CS=70,cpuC=new Map();
  const put=(parts,m,x,z)=>{const k=Math.floor(x/CS)+','+Math.floor(z/CS);if(!ch.has(k))ch.set(k,[]);const c=ch.get(k);parts.forEach(p=>c.push({g:p.g,m,k:p.k,line:p.line,hull:p.hull,w:p.w}))};
  const prep=L=>L.filter(p=>p[0].length).map(([tr,c,o={}])=>({g:cpu(tr),k:kc(c,o.f),line:o.line,hull:o.hull,w:o.w}));
  const cached=(k,...a)=>{const q=k+a.join();if(!cpuC.has(q))cpuC.set(q,prep(PROP[k](...a)));return cpuC.get(q)};
  const cell=(x,z)=>Math.floor(x/16)+','+Math.floor(z/16);
  const solid=(o)=>{o.c=Math.cos(o.y||0);o.sn=Math.sin(o.y||0);o.top=o.y0+o.h;const r=o.r||Math.hypot(o.hx,o.hz),r2=r+3;for(let a=Math.floor((o.x-r2)/16);a<=Math.floor((o.x+r2)/16);a++)for(let b=Math.floor((o.z-r2)/16);b<=Math.floor((o.z+r2)/16);b++){const k=a+','+b;if(!w.cols.has(k))w.cols.set(k,[]);w.cols.get(k).push(o)}};
  w.cell=cell;
  /* zajętość: prostokąty ustawionych obiektów */
  const used=[];const corners=(x,z,hx,hz,y)=>{const c=Math.cos(y),s=Math.sin(y);return[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,b])=>[x+a*hx*c+b*hz*s,z-a*hx*s+b*hz*c])};
  const sat=(A,B)=>{for(const P of[A,B])for(let i=0;i<2;i++){const nx=P[i+1][0]-P[i][0],nz=P[i+1][1]-P[i][1],f=Q=>{let a=1e9,b=-1e9;Q.forEach(q=>{const d=q[0]*nx+q[1]*nz;a=Math.min(a,d);b=Math.max(b,d)});return[a,b]},[a,b]=f(A),[c,d]=f(B);if(b<c||d<a)return false}return true};
  const fits=(x,z,hx,hz,y,gap,mark=1)=>{const c=Math.cos(y),s=Math.sin(y),r=Math.hypot(hx,hz);
    for(const p of R.all){const dx=p.x-x,dz=p.z-z;if(dx*dx+dz*dz>(r+p.w+6)**2)continue;const u=Math.max(0,Math.abs(dx*c-dz*s)-hx),v=Math.max(0,Math.abs(dx*s+dz*c)-hz);if(Math.hypot(u,v)<p.w/2+gap)return false}
    const C=corners(x,z,hx,hz,y);for(const u of used)if(Math.hypot(u.x-x,u.z-z)<u.r+r&&sat(C,u.C))return false;
    if(mark)used.push({x,z,r,C});return true};
  const at=(p,off,al=0)=>({x:p.x+Math.sin(p.y)*off+Math.cos(p.y)*al,z:p.z+Math.cos(p.y)*off-Math.sin(p.y)*al});
  const pose=(x,z,y,dy=0)=>mul(T(x,H(x,z)+dy,z),RY(y));
  const every=(P,step,fn)=>{let n=0;for(const p of P)if(p.s-(P[0].s)>=n){n+=step;fn(p)}};
  const breakable=(kind,x,z,y,r,c,...a)=>{const g=cached(kind,...a);const o={x,z,y,r,y0:H(x,z),m:pose(x,z,y,.05),kind,c,hit:0};if(!w['b_'+kind+a]){w['b_'+kind+a]=bake(g.map(q=>({...q,m:I})));w.meshes.push(w['b_'+kind+a])}o.g=w['b_'+kind+a];w.brk.push(o)};
  const big=(kind,x,z,y,hx,hz,h,parts,gap=1.2)=>{if(!fits(x,z,hx,hz,y,gap))return false;put(parts,pose(x,z,y),x,z);if(h)solid({x,z,hx,hz,y,h,y0:H(x,z)});return true};
  const near=(x,z,g)=>R.all.some(p=>Math.hypot(p.x-x,p.z-z)<p.w/2+g);
  /* --- rzeczy na skrótach --- */
  R.cuts.forEach((C,ci)=>t.cuts[ci].f.forEach(([u,k])=>{const p=C[Math.round(u*(C.length-1))],y=p.y,ac=y+Math.PI/2;
    if(k==='fence'||k==='rail')[-3.3,0,3.3].forEach(o=>{const q=at(p,o);breakable(k,q.x,q.z,ac,1.7,k==='rail'?'#ffffff':'#ec3b3b')});
    if(k==='crates')[-2.2,0,2.2].forEach((o,i)=>{const q=at(p,o,i%2*1.2);breakable('crates',q.x,q.z,ac,1,'#e0a562')});
    if(k==='cafe'||k==='parasol')[-2.3,1.9].forEach((o,i)=>{const q=at(p,o,i*4);breakable(k,q.x,q.z,y,1,k==='cafe'?'#ec3b3b':'#ffc93c')});
    if(k==='hay')[-2.2,0,2.2].forEach(o=>{const q=at(p,o);breakable('hay',q.x,q.z,y,.95,'#e8bf4e')});
    if(k==='logs1'){const q=at(p,0);breakable('log1',q.x,q.z,ac,1.7,'#a8693f')}
    if(k==='wagon'||k==='logs'||k==='boat'){const q=at(p,ci%2?.9:-.9);put(cached(k),pose(q.x,q.z,k==='boat'?ac+.25:ac),q.x,q.z);solid({x:q.x,z:q.z,hx:2,hz:.9,y:ac,h:1.05,y0:H(q.x,q.z)});used.push({x:q.x,z:q.z,r:3,C:corners(q.x,q.z,2.5,2,ac)})}
    if(k==='barn'){const q=at(p,0);put(cached('barn'),pose(q.x,q.z,ac),q.x,q.z);for(const s of[-4.9,4.9]){const e=at(p,s);solid({x:e.x,z:e.z,hx:6,hz:.35,y,h:4.5,y0:H(e.x,e.z)})}used.push({x:q.x,z:q.z,r:9,C:corners(q.x,q.z,7,7,y)});[-1.8,1.8].forEach(o=>{const e=at(p,o,1);breakable('hay',e.x,e.z,y,.95,'#e8bf4e')})}
    if(k==='creek'){w.zones.push({x:p.x,z:p.z,y,hx:3.2,hz:8,su:'water'})}
    if(k==='ramp'){const L=8,hh=1.65,ww=4.6,q=at(p,0,-L/2);w.ramps.push({x:q.x,z:q.z,y,c:Math.cos(y),s:Math.sin(y),L,h:hh,w:ww});const b0=H(q.x,q.z),e=at(p,0,L/2),b1=H(e.x,e.z),pr=[[0,-1],[L,-1+b1-b0],[L,hh+b1-b0+w.lift],[0,w.lift]];
      put(prep([[ext(pr,-ww/2,ww/2),'#e0a562'],[[.25,.5,.75].flatMap(f=>ext([[L*f-.12,(hh+b1-b0)*f+w.lift],[L*f+.12,(hh+b1-b0)*f+w.lift+.05],[L*f+.12,(hh+b1-b0)*f+w.lift+.07],[L*f-.12,(hh+b1-b0)*f+w.lift+.03]],-ww/2,ww/2)),'#ec3b3b',NL]]),mul(T(q.x,b0,q.z),RY(y)),q.x,q.z)}
  }));
  /* --- otoczenie --- */
  const main=R.P,sides=(p,o,s)=>{const q=at(p,s*o);return{...q,y:s>0?p.y+Math.PI:p.y}};
  if(id==='city'){
    const cs=['#fbeedd','#f4dcc0','#ffd9c9','#e9e3f5','#fff3d6'],rf=['#7d8fc4','#6d7fb6','#8a7fb8'],aw=['#ec3b3b','#2b3fd0','#16a7a4','#ffc93c'],sh=['#ffffff','#16a7a4','#2b3fd0','#d9694a'];
    const line=(P,gap,fl0)=>[1,-1].forEach(s=>P.forEach((p,i)=>{if(i%2)return;const ww=rr(9,14),d=9,q=sides(p,p.w/2+gap+d/2,s);if(fits(q.x,q.z,ww/2,d/2,q.y,gap-.4,0))big('b',q.x,q.z,q.y,ww/2,d/2,30,prep(PROP.block(ww,d,{fl:fl0+Math.floor(rnd()*3),c:pick(cs),roof:pick(rf),aw:pick(aw),sh:pick(sh)})),gap-.4)}));
    line(main,3.4,2);R.cuts.forEach(C=>line(C,1.1,1));
    every(main,24,p=>{const s=rnd()<.5?1:-1,q=at(p,s*(p.w/2+1.3));if(!near(q.x,q.z,.9))breakable('lamp',q.x,q.z,0,.35,'#2a3a5c')});
    every(main,37,p=>{const s=rnd()<.5?1:-1,q=at(p,s*(p.w/2+2));if(!near(q.x,q.z,1.4))breakable('cafe',q.x,q.z,p.y,1,'#ec3b3b')});
    every(main,46,p=>{const s=rnd()<.5?1:-1,q=at(p,s*(p.w/2+2.1));if(!near(q.x,q.z,1.6)&&fits(q.x,q.z,.5,.5,0,1.5)){put(prep(PROP.tree({c:'#5fa85c',r:1.5})),pose(q.x,q.z,0),q.x,q.z);solid({x:q.x,z:q.z,r:.3,h:3,y0:H(q.x,q.z)})}});
  }
  if(id==='village'){
    const cs=['#f1dfc0','#ead2ac','#f7e8d0'],sh=['#7fb0dd','#8d63d8','#4f9a8a'];
    {const p=main[main.length-28];for(const s of[1,-1]){const q=sides(p,17,s);if(big('church',q.x,q.z,q.y,3.6,9,14,cached('church'),3))break}}
    every(main,22,p=>{const u=p.s/R.L,vil=u<.1||u>.86||(u>.42&&u<.52);[1,-1].forEach(s=>{if(vil&&rnd()<.9){const ww=rr(8,11),q=sides(p,p.w/2+7.5,s);big('house',q.x,q.z,q.y,ww/2,3.6,5.5,prep(PROP.house(ww,6.6,{c:pick(cs),sh:pick(sh)})),2.4)}
      else if(rnd()<.35){const q=sides(p,p.w/2+2.2,s);big('wall',q.x,q.z,q.y,4,.4,1,cached('wall'),1.4)}})});
    every(main,13,p=>[1,-1].forEach(s=>{const k=rnd(),q=sides(p,p.w/2+rr(9,34),s);if(k<.42)big('lav',q.x,q.z,q.y,6,2.6,0,cached('lav'),2.5);else if(k<.6)big('vine',q.x,q.z,q.y,6,2.2,0,cached('vine'),3);else if(k<.8){if(fits(q.x,q.z,1,1,0,2)){put(prep(PROP.tree({c:pick(['#6aa84f','#7fb356']),r:rr(1.5,2.4)})),pose(q.x,q.z,rnd()*6),q.x,q.z);solid({x:q.x,z:q.z,r:.35,h:3,y0:H(q.x,q.z)})}}}));
    R.cuts.forEach(C=>every(C,12.2*(C[C.length-1].s-C[0].s)/C.L,p=>[1,-1].forEach(s=>[0,1].forEach(j=>{const q=sides(p,6.6+j*5.6,s);big('lav',q.x,q.z,q.y,6,2.4,0,cached('lav'),.7)}))));
    every(main,30,p=>{const s=p.s%60<30?1:-1,q=at(p,s*(p.w/2+3));if(fits(q.x,q.z,.7,.7,0,1.8)){put(cached('cypress'),pose(q.x,q.z,0),q.x,q.z);solid({x:q.x,z:q.z,r:.4,h:6,y0:H(q.x,q.z)})}});
    every(main,70,p=>{const q=at(p,(rnd()<.5?1:-1)*(p.w/2+2.2));if(!near(q.x,q.z,1.2))breakable('hay',q.x,q.z,rnd()*3,.95,'#e8bf4e')});
  }
  if(id==='raid'){
    every(main,6,p=>[1,-1].forEach(s=>{const k=rnd(),q=at(p,s*(p.w/2+rr(2.2,26)));if(k<.5){if(fits(q.x,q.z,.8,.8,0,1.8)){put(cached('pine'),pose(q.x,q.z,rnd()*6),q.x,q.z);solid({x:q.x,z:q.z,r:.35,h:6,y0:H(q.x,q.z)})}}else if(k<.78){if(fits(q.x,q.z,1.3,1.3,0,1.6)){put(prep(PROP.rock()),pose(q.x,q.z,rnd()*6),q.x,q.z);solid({x:q.x,z:q.z,r:1.2,h:1.4,y0:H(q.x,q.z)})}}}));
    every(main,95,p=>{if(p.s>60&&p.s<R.L-60&&Math.abs(p.c)<.002)w.zones.push({x:p.x,z:p.z,y:p.y,hx:3,hz:p.w*.32,su:'water'})});
    every(main,60,p=>{const q=at(p,(rnd()<.5?1:-1)*(p.w/2+1));if(!near(q.x,q.z,.6))breakable('barrel',q.x,q.z,0,.55,'#a8593f')});
  }
  if(id==='beach'){
    const cs=['#ffffff','#ffe9d6','#ffd9e2','#e4f4f6'];
    main.forEach((p,i)=>{if(i%3)return;const q0=at(p,p.w/2+13);const ww=rr(11,16),q={...at(p,p.w/2+12.5),y:p.y+Math.PI};if(Math.abs(Math.cos(p.y))>.8&&rnd()<.55)big('hotel',q.x,q.z,q.y,ww/2,5,30,prep(PROP.block(ww,10,{fl:2+Math.floor(rnd()*3),c:pick(cs),roof:'#d9694a',aw:pick(['#2b3fd0','#ec3b3b']),sh:pick(['#7fb0dd','#ffffff'])})),6)});
    every(main,17,p=>[1,-1].forEach(s=>{const q=at(p,s*(p.w/2+2.2));if(rnd()<.6&&fits(q.x,q.z,.6,.6,0,1.6)){put(cached('palm'),pose(q.x,q.z,rnd()*6),q.x,q.z);solid({x:q.x,z:q.z,r:.3,h:5,y0:H(q.x,q.z)})}}));
    for(let x=R.bb[0];x<R.bb[2];x+=3.4){const z=seaZ+30+4*Math.sin(x*.02);if(Math.sin(x*.06)>.1)big('hut',x,z,0,1.3,1.3,3,prep(PROP.hut()),3)}
    for(let i=0;i<90;i++){const x=rr(R.bb[0],R.bb[2]),z=seaZ+rr(8,28);if(!near(x,z,2)&&fits(x,z,1.4,1.6,0,1))breakable('parasol',x,z,0,1,'#ffc93c')}
    R.cuts.forEach(C=>C.forEach((p,i)=>{if(i%4===2){const s=i%8===2?1:-1,q=at(p,s*rr(4.6,9));if(!near(q.x,q.z,1)&&fits(q.x,q.z,1.2,1.2,0,.6))breakable('parasol',q.x,q.z,0,1,'#ffc93c')}}));
    for(let i=0;i<16;i++){const x=rr(R.bb[0]-60,R.bb[2]+60),z=seaZ-rr(25,150);put(prep(PROP.sail()),mul(T(x,-.1,z),RY(rnd()*6)),x,z)}
    put(cached('light'),pose(R.bb[2]+30,seaZ+18,0),R.bb[2]+30,seaZ+18);
  }
  /* tablice na ostrych zakrętach */
  let la=-99;main.forEach((p,i)=>{if(Math.abs(p.c)>.045&&p.s-la>14){la=p.s;const s=p.c>0?1:-1,q=at(p,s*(p.w/2+1.1));if(!near(q.x,q.z,.7))breakable('chev',q.x,q.z,s>0?p.y+Math.PI:p.y,1.2,'#ffffff')}});
  const fin=main[main.length-14];w.fin=fin.s;put(prep(PROP.gate(t.w,1)),pose(fin.x,fin.z,fin.y),fin.x,fin.z);const st=main[6];put(prep(PROP.gate(t.w,0)),pose(st.x,st.z,st.y),st.x,st.z);
  for(const p of[fin,st])for(const s of[1,-1]){const q=at(p,s*(t.w/2+.7));solid({x:q.x,z:q.z,r:.35,h:6,y0:H(q.x,q.z)})}
  /* --- teren --- */
  const flat=(tr,c)=>({tr,c}),gT=[];const CELL=id==='raid'?6:8,mg=130,bb=R.bb,tones=t.col.g.map(col),pos=[],kk=[];
  const nz=(x,z)=>Math.sin(x*.05+Math.sin(z*.043)*2)+Math.sin(z*.061+Math.sin(x*.037)*2);
  for(let x=bb[0]-mg;x<bb[2]+mg;x+=CELL)for(let z=t.sea?seaZ-40:bb[1]-mg;z<bb[3]+mg;z+=CELL){const a=[x,H(x,z),z],b=[x+CELL,H(x+CELL,z),z],c=[x+CELL,H(x+CELL,z+CELL),z+CELL],d=[x,H(x,z+CELL),z+CELL],v=nz(x,z),k=tones[v>.7?Math.min(2,tones.length-1):v>-.5?0:1];pos.push(a,c,b,a,d,c);kk.push(k)}
  const g0=new Float32Array(pos.length*13);pos.forEach((p,i)=>{const o=i*13,k=kk[Math.floor(i/6)];g0[o]=p[0];g0[o+1]=p[1];g0[o+2]=p[2];g0[o+4]=1;g0[o+9]=k[0];g0[o+10]=k[1];g0[o+11]=k[2];g0[o+12]=1});
  const ribs=[];const quad=(a,b,c,d,k)=>{for(const p of[a,c,b,a,d,c])ribs.push(p[0],p[1],p[2],0,1,0,0,0,0,k[0],k[1],k[2],1)};
  const rib=(P,o0,o1,y,k,k2,dash)=>{for(let i=0;i<P.length-1;i++){if(dash&&i%4>1)continue;const p=P[i],q=P[i+1],n=o1-o0>3?3:1;for(let j=0;j<n;j++){const a=lerp(o0,o1,j/n),b=lerp(o0,o1,(j+1)/n),v=(r,o)=>{const e=at(r,o);return[e.x,H(e.x,e.z)+y,e.z]};quad(v(p,a),v(q,a),v(q,b),v(p,b),k2&&(i>>1)&1?k2:k)}}};
  const hw=t.w/2,ink=col('#1c1530'),wh=[1,1,1];
  if(id==='city'){rib(main,-hw-3,hw+3,.05,col('#ece4f2'))}
  if(id==='beach')rib(main,-hw-2,hw+2,.05,col('#ffeccb'));
  R.cuts.forEach(C=>{rib(C,-3.2,3.2,.085,col(t.col.cut));rib(C,-3.3,-3.16,.09,ink);rib(C,3.16,3.3,.09,ink)});
  rib(main,-hw,hw,.12,col(t.col.road),col(t.col.road2));rib(main,-hw-.1,-hw+.08,.135,ink);rib(main,hw-.08,hw+.1,.135,ink);
  if(t.surf==='asphalt')rib(main,-.09,.09,.135,wh,null,1);
  for(const z of w.zones){const L=[],c=Math.cos(z.y),s=Math.sin(z.y);for(let i=0;i<14;i++){const f=a=>{const u=z.hx*Math.cos(a)*(1+.1*Math.sin(a*3)),v=z.hz*Math.sin(a)*(1+.08*Math.cos(a*4)),x=z.x+u*c+v*s,zz=z.z-u*s+v*c;return[x,H(x,zz)+.16,zz]};const a=f(i/14*TAU),b=f((i+1)/14*TAU),o=[z.x,H(z.x,z.z)+.16,z.z];quad(o,a,b,o,col(id==='raid'?'#8a5f3e':'#7fcbe6'))}}
  if(t.sea){const X0=bb[0]-500,X1=bb[2]+500,q=(z0,z1,y,k)=>quad([X0,y,z0],[X1,y,z0],[X1,y,z1],[X0,y,z1],k);q(seaZ-900,seaZ+30,-.35,col('#4fb9d9'));q(seaZ-2,seaZ+30,-.3,col('#7fd3e6'))}
  const raw=(d)=>{const g=up3({d,l:new Float32Array(0),c:d.length/13,lc:0,s:13});g.d=null;w.meshes.push(g);return g};
  w.ground=[{g:raw(g0),hull:false,line:false},{g:raw(new Float32Array(ribs)),hull:false,line:false}];
  /* --- horyzont --- */
  {const L=[],c1=col({city:'#a9b4dd',village:'#9fc6c9',raid:'#d9956a',beach:'#9fd0d8'}[id]),N=48,tr=[];for(let i=0;i<N;i++){const h=a=>18+16*Math.abs(Math.sin(a*3+t.seed))+9*Math.sin(a*11),a=i/N*TAU,b=(i+1)/N*TAU;if(t.sea&&Math.sin(a)>-.05)continue;const p=(q,y)=>[420*Math.cos(q),y,-420*Math.sin(q)];tr.push([p(b,-40),p(a,-40),p(a,h(a))],[p(b,-40),p(a,h(a)),p(b,h(b))])}
   L.push({g:cpu(tr),k:[...c1,1],line:false});for(let i=0;i<9;i++){const a=i*.7+t.seed,y=95+30*Math.sin(i*3);[[0,0,16],[15,-3,11],[-15,-3,12]].forEach(([dx,dy,r])=>L.push({g:cpu(ball(r,420*Math.cos(a)-dx*Math.sin(a),y+dy,420*Math.sin(a)+dx*Math.cos(a),.55)),k:[1,1,1,1],line:false}))}
   L.push({g:cpu(ball(17,-250,150,330)),k:[...col('#fff2a8'),1],line:false});w.sky=bake(L);w.meshes.push(w.sky)}
  for(const[k,items]of ch){const[a,b]=k.split(',').map(Number);const g=bake(items);w.meshes.push(g);w.chunks.push({g,x:(a+.5)*CS,z:(b+.5)*CS})}
  return W0=w}
