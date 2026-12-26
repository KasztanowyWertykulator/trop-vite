/* Auto i garaż na ekranie: z ustawień części składa listę siatek do narysowania. */
'use strict';
const RIDE={s:0,low:-.05,coil:-.07,raid:.055},RAD={s13:.275,a14:.285,t14:.285,a15:.28,r15:.28,m16:.285,sl15:.28,at14:.31};
const kc=(h,f=0)=>[...col(h),f];
/* o.sh cień, o.hull obrys sylwetki, o.line krawędzie, o.w grubość */
const item=(k,c,m,o={})=>{const g=M[k];if(!g)throw Error('brak siatki '+k);return{g,k:kc(c,o.f),m:m||I,sh:o.sh!==0,hull:o.hull!==0,line:o.line!==0,w:o.w||1}};
function bodyParts(b,B,hood,rust){
  const L=[],c=(k,x,o)=>L.push(item(k,x,B,o)),C=b.col,Rf=b.roof==='body'?C:b.roof,K='#3b344c',e=EG[b.eng];
  c('inner','#241c38',{line:0});c('body',C);c('fend',C);c('nose',C);c('door',C,{hull:0,sh:0,w:.7});c('hatch',C,{hull:0,sh:0,w:.7});
  c('cab',C);c('roof',Rf);c('glass',b.tint==='dark'?'#4a4470':'#bfe9f7',{f:2,hull:0,sh:0});c('handle',b.bump==='s'?K:C,{hull:0});c('mirror',b.bump==='s'||b.bump==='steel'?K:C);
  c('lampBez',b.lamp==='black'?'#2a2438':'#dfe6f5',{w:.8});c('lamp',b.lamp==='yel'?'#ffd92e':'#ffffff',{w:.7});c('blink',b.lamp==='black'?'#8f8ba3':'#ffffff',{w:.6});c('turn','#ff8a2b',{w:.6});
  c('grille','#241c38');c('grille2','#cfcfe0',{hull:0,line:0});c('tail',{s:'#e02a3a',clear:'#f1eaf6',smoke:'#54344a'}[b.tail]);
  if(b.bump==='s'||b.bump==='paint')c('plate','#ffffff',{hull:0});
  const Hm=mul(B,mul(T(.92,.985,0),RZ(hood*.95))),hc=b.hoodp==='carbon'?'#2f2a40':C;L.push(item('hood',hc,Hm));if(b.hoodp==='scoop')L.push(item('scoop',C,Hm,{w:.7}));
  if(b.dec==='stripe'){const s=C==='#f4f2fb'?'#ec3b3b':'#ffffff';if(b.hoodp!=='scoop')L.push(item('stripeH',s,Hm,{hull:0,sh:0,w:.6}));c('stripe',Rf===s?'#ec3b3b':s,{hull:0,sh:0,w:.6})}
  if(b.dec==='num')c('num',C==='#f4f2fb'?'#ffc93c':'#ffffff',{hull:0,sh:0});
  if(rust)c('rust','#a4552b',{hull:0,sh:0,w:.7});
  if(hood>.02){c('bay','#4d4468',{sh:0});
    if(isV6(b)){c('batt','#2a2438');c('air','#a5dcf5')}
    else{c('block',b.eng==='elec'?'#2b3fd0':'#a9a9bd');c('head',e.c);c('cap','#e4e4ee');c('batt','#2a2438');
      if(b.eng!=='elec'){b.intake==='cone'?c('cone','#ec3b3b'):c('air',{panel:'#ff7a1a',itb:'#e4e4ee'}[b.intake]||'#4b4360');c('mani',b.mani==='s'?'#8b6a5a':'#e4e4ee',{w:.7});if(b.boost!=='s')L.push(item('cone','#c9d2e6',mul(B,T(.22,-.05,.32)),{w:.8}))}}
    if(b.brace!=='s')c('brace','#ffc93c')}
  if(b.bump==='s')c('bumpS',K);else if(b.bump==='paint')c('bumpS',C);else if(b.bump==='sport'){c('bumpP',C);c('bumpPd','#2a2438')}else c('bumpR','#e4e4ee');
  if(b.fogl!=='s'&&b.bump!=='steel')L.push(item('fog','#fff6c8',mul(B,T(b.bump==='sport'?.03:-.01,0,0)),{w:.6}));
  if(b.skirt!=='s')c('skirt',C);if(b.flare==='on')c('flare',K);if(b.flare==='kit')c('kitF',C);if(isV6(b))c('vent','#2a2438');
  if(b.wing==='lip')c('wingL',Rf);if(b.wing==='big')c('wingB','#2a2438');
  if(b.eng!=='elec'){c('pipe','#a9a9bd',{w:.6});if(b.muff==='side')c('tipD','#e4e4ee');else{c('muffB',b.muff==='s'?'#8f8ba3':'#e4e4ee');if(b.muff==='big')L.push(item('tipD','#e4e4ee',mul(B,mul(T(-1.25,.03,.42),RY(-Math.PI/2)))));c(b.muff==='s'?'tipS':'tipT','#e4e4ee')}}
  c('coil',{s:'#2a2438',low:'#ec3b3b',coil:'#2b3fd0',raid:'#ffc93c'}[b.ride],{w:.6});
  if(b.glow&&b.glow!=='none')c('glow',b.glow,{f:1,line:0,hull:0,sh:0});
  if(b.skid!=='s')c('skid','#e4e4ee');
  if(b.rack!=='s'){c('rack','#2a2438',{w:.6});c('spareT','#3a3150');c('spareR',b.rim);c('jerry','#5c7a3a');if(b.rack==='full')c('sand','#ff7a1a')}
  if(b.aux!=='s'){c('auxF','#2a2438');c('auxFl','#ffe98a',{w:.6});if(b.aux==='four'){c('auxR','#2a2438');c('auxRl','#ffe98a',{w:.6})}}
  if(b.snork!=='s')c('snork','#2a2438');if(b.flap!=='s')c('flap','#ec3b3b');
  return L}
const trackZ=b=>.695+(b.spacer!=='s'?.02:0)+(b.flare==='on'?.02:b.flare==='kit'?.06:0);
function wheelParts(b,m,front){const w=b.whl,L=[],steel=w==='s13'||w==='at14';
  L.push(item(w+'T','#3a3150',m));if(w==='at14')L.push(item('lug','#3a3150',m,{w:.6}));
  L.push(item(w+'R',steel?b.rim:'#2a2438',m,{hull:0,sh:0}));
  if(!steel&&(front?b.brk!=='s':b.brkr!=='s')){L.push(item('disc','#cfcfe0',mul(m,T(0,0,.045)),{hull:0,sh:0}));if(front&&b.brk==='big')L.push(item('cal','#ec3b3b',mul(m,T(0,0,.012)),{hull:0,sh:0}))}
  L.push(item(w+'S',w==='at14'?'#2a2438':b.rim,m,{hull:0,sh:0,w:.8}));return L}
const WPOS=b=>[1.08,-1.08].flatMap(x=>[1,-1].map(s=>[x,trackZ(b)*s,s]));

/* ---- widok garażu ---- */
const cam={y:.75,p:.2,d:4.7,x:0,h:.75},tgt={...cam},an={hood:0,lift:0,ride:0,r:.275,shake:0},goal={hood:0,lift:0};
let dirty=1,mode='menu',user=0,eye=[0,1,5],shown;
function garageList(){
  const b=shown,E={sh:0,hull:0,w:.8},F={...E,f:1},L=[],add=(k,c,m,o)=>L.push(item(k,c,m,o)),see=(ax,s)=>s*(ax==='x'?eye[0]+5*s:eye[2]+4*s)>0;
  add('floor','#8f83c9',I,{sh:0,hull:0,f:1});add('tile','#9f94d6',I,{sh:0,hull:0,line:0,f:1});
  const wall='#ffc93c',dd='#ec6a4a';
  if(see('z',1)){add('wB',wall,I,F);add('dado',dd,I,E);add('sky','#a5dcf5',I,F);add('sun','#fff2a8',I,F);add('hill','#8cc7e8',I,F);add('house','#fbeedd',I,F);add('zinc','#7d8fc4',I,F);add('wins','#2b3fd0',I,F);add('frame','#ffffff',I,E);
    add('shelf','#7a4fd0',I,E);add('bx1','#e8b27a',I,E);add('bx2','#ec3b3b',I,E);add('cans','#16a7a4',I,E);add('tyres','#3a3150');add('tyres2','#cfcfe0',I,E)}
  if(see('z',-1)){add('wF',wall,I,F);add('dadoF',dd,I,E)}
  if(see('x',1)){add('wL','#f5b92e',I,F);add('dadoL',dd,I,E);add('chest','#ec3b3b',I,{sh:0});add('chestD','#ffffff',I,E);add('board','#2b3fd0',I,E);add('tools','#e4e4ee',I,E)}
  if(see('x',-1)){add('wR','#f5b92e',I,F);add('dadoR',dd,I,E)}
  const sk=an.shake>0?Math.sin(an.shake*90)*.012*Math.min(1,an.shake*3):0,Y=an.lift+sk;
  if(mode==='garage'){for(const s of[1,-1])if(eye[2]*s<1.2)add('post'+s,'#2b3fd0');add('arm','#ffc93c',T(0,an.lift+Math.max(-.02,an.ride+an.r-.29),0))}
  L.push(...bodyParts(b,T(0,Y+an.ride+an.r-.275,0),an.hood,(mode!=='menu'||shown===S.b)&&S.w.rust<60));
  for(const[x,z,s]of WPOS(b))L.push(...wheelParts(b,s<0?mul(T(x,Y+an.r,z),RY(Math.PI)):T(x,Y+an.r,z),x>0));
  return L}
/* wolny prostokąt ekranu, w którym ma stać auto */
function free(){const w=innerWidth,h=innerHeight,m=w<=700;
  if(mode!=='garage')return m?{x:0,y:h*.17,w,h:h*.36}:{x:Math.min(420,w*.46),y:0,w:w-Math.min(420,w*.46),h};
  return m?{x:0,y:50,w,h:$('sheet').offsetTop-$('stats').offsetHeight-56}:{x:0,y:40,w:w-Math.min(430,w*.42)-12,h:h-110}}
let resK=1;
function fitCanvas(h){const dpr=Math.min(devicePixelRatio||1,2)*resK,w=innerWidth;h=Math.round(h);cv.style.height=h+'px';const W0=Math.round(w*dpr),H0=Math.round(h*dpr);if(cv.width!==W0||cv.height!==H0){cv.width=W0;cv.height=H0}return dpr}
function drawGarage(){
  const w=innerWidth,small=mode==='garage'&&w<=700,h=small?Math.max(200,$('sheet').offsetTop-$('stats').offsetHeight+3):innerHeight,dpr=fitCanvas(h);
  const f=free(),d=cam.d*Math.max(1,1.35/(f.w/f.h)),cp=Math.cos(cam.p),t=[cam.x,cam.h+an.lift*.9,0];
  eye=[t[0]+d*Math.sin(cam.y)*cp,Math.max(.12,t[1]+d*Math.sin(cam.p)),d*Math.cos(cam.y)*cp];
  const fo=1/Math.tan(.36),V=mul(projM(fo*f.h/w,fo*f.h/h,((f.x+f.w/2)/w)*2-1,1-((f.y+f.h/2)/h)*2,.3,40),viewM(eye,t));
  render(garageList(),V,{clear:[1,.788,.235],lw:(.55+S.lines/100*1.5)*(S.lines>0)*dpr*clamp(f.h/620,.75,1.25),shadow:[1,0,0,0,-.35,0,-.3,0,0,0,1,0,0,.006,0,1],shadowCol:col('#6458a3')})}
function stepGarage(dt){
  const k=calm?1:1-Math.exp(-dt*6);let mv=0;
  if(mode==='menu'&&!calm&&!user){tgt.y+=dt*.12;mv=1}
  for(const i in cam){const d=tgt[i]-cam[i];if(Math.abs(d)>5e-4){cam[i]+=d*k;mv=1}}
  const g={hood:goal.hood,lift:goal.lift,ride:RIDE[shown.ride],r:RAD[shown.whl]};
  for(const i in g){const d=g[i]-an[i];if(Math.abs(d)>2e-4){an[i]+=d*k;mv=1}else an[i]=g[i]}
  if(an.shake>0){an.shake=Math.max(0,an.shake-dt);mv=1}
  if((mv||dirty)&&gl){dirty=0;drawGarage()}}
