/* Wyścig: fizyka zręcznościowa, rywale, kamera, minimapka i prędkościomierz. */
'use strict';
let race=null;
const input={l:0,r:0,g:0,b:0,h:0};
const GRAV=13;
const carMesh=b=>{const ws=wheelParts(b,I,true);return{body:bake(bodyParts(b,T(0,-RAD[b.whl]+RAD[b.whl],0),0,false)),wh:bake(ws),b,r:RAD[b.whl],lift:RIDE[b.ride]+RAD[b.whl]-.275}};
const freeCar=c=>{for(const g of[c.body,c.wh]){gl.deleteBuffer(g.b);gl.deleteBuffer(g.lb)}};
/* tempo na trasie dla zadanej mocy: używane przez rywali i czasy wzorcowe */
function pace(t,pow,g,skill){
  const P=route(t).P,su=SURF[t.surf],mu=(su.loose?su.mu*1.02:su.mu*(.8+.045*g)),v=P.map(p=>Math.min(62,Math.sqrt(mu*9.8*1.2/Math.max(1e-4,Math.abs(p.c)*(1.02)))*skill));
  for(let i=P.length-2;i>=0;i--)v[i]=Math.min(v[i],Math.sqrt(v[i+1]**2+2*mu*9.8*.75*DS));
  let time=0,u=0;const o=[],tm=[];for(let i=0;i<P.length;i++){const a=Math.min(mu*9.8*.62,pow*735*1.45/(900*Math.max(u,4)))-u*u*.0006-.1;u=Math.min(v[i],Math.sqrt(Math.max(1,u*u+2*a*DS)));o.push(u);time+=DS/Math.max(u,2);tm.push(time)}
  return{v:o,time,tm}}
const parTimes=t=>[['Odile',48],['Gaston',60],['Mireille',80],['Thierry',115],['Baptiste',165]].map(([n,p],i)=>{const q=pace(t,p,3.5+i*.9,.86+i*.02);let T=q.time*.985+.4;/* szybsi znają skróty */[0,1,1,2,3][i]&&route(t).cuts.slice(0,[0,1,1,2,3][i]).forEach(C=>{const a=C[0].s,b=C[C.length-1].s,f=s=>q.tm[Math.min(q.tm.length-1,Math.floor(s/DS))];T-=Math.max(0,f(b)-f(a)-C.L/(13.5+i*1.1))});return{n,t:T,p,bot:1}});

function startRace(id){
  const w=buildWorld(id),t=TR[id],st=calc(S.b,S.w),R=route(t);
  if(race)endRace();
  const me=carMesh(S.b);
  const pool=RIVALS.map((r,i)=>{const pw=clamp(st.p*[.86,.97,1.06][i],50,300);return{...carMesh({...r.b,eng:S.b.eng==='elec'?'e8':r.b.eng}),n:r.n,p:pw,pc:pace(t,pw,clamp(st.g*[.85,.95,1][i],3,9),[.86,.9,.94][i]).v,s:0,v:0,lane:[-2.2,2.2,-2.2][i]*(t.w/9),lt:0,ln:0,y:0,vy:0,spin:0,yaw:0,pitch:0,roll:0,x:0,z:0,done:0,cuts:R.cuts.map((c,k)=>Math.random()<[.4,.5,.6][i])}});
  race={id,w,t,R,st,cars:pool,state:'count',cd:3.6,time:0,prog:0,dmg:0,hits:0,air:0,puffs:[],deb:[],off:0,cy:0,shake:0,acc:0,
    me:{...me,x:0,y:0,z:0,vx:0,vy:0,vz:0,yaw:0,st:0,gr:1,pitch:0,roll:0,spin:0,gear:1,rpm:900,vf:0,slip:0}};
  const M0=race.me,place=(c,s,o)=>{const p=R.P[Math.round(s/DS)],q=sideAt(p,o);c.x=q.x;c.z=q.z;c.yaw=p.y;c.y=w.H(c.x,c.z)+w.lift;c.s=s};
  place(M0,3,2.1*(t.w/9));pool.forEach((c,i)=>{place(c,[9,3,9][i]-[0,0,0][i],c.lane=i===2?2.1*t.w/9:-2.1*t.w/9);c.lt=c.lane});
  race.prog=3;race.cy=M0.yaw;mode='race';user=0;Object.keys(input).forEach(k=>input[k]=0);
  initMap();engineOn(S.b);hud();return race}
const sideAt=(p,o)=>({x:p.x+Math.sin(p.y)*o,z:p.z+Math.cos(p.y)*o});
function endRace(){if(!race)return;engineOff();freeCar(race.me);race.cars.forEach(freeCar);race=null}

/* wysokość podłoża razem z rampami */
function ground(x,z){const w=race.w;let h=w.H(x,z)+w.lift;for(const r of w.ramps){const dx=x-r.x,dz=z-r.z,u=dx*r.c-dz*r.s,v=dx*r.s+dz*r.c;if(u>=0&&u<=r.L&&Math.abs(v)<r.w/2)h=Math.max(h,h+r.h*u/r.L)}return h}
function locate(x,z,s){let b=null,bd=1e9;for(const p of race.R.all){if(Math.abs(p.s-s)>75)continue;const d=Math.hypot(p.x-x,p.z-z)-p.w/2-(p.m?.6:0);if(d<bd){bd=d;b=p}}return{p:b,d:bd}}
function surfAt(x,z,L){for(const q of race.w.zones){const dx=x-q.x,dz=z-q.z,c=Math.cos(q.y),s=Math.sin(q.y),u=(dx*c-dz*s)/q.hx,v=(dx*s+dz*c)/q.hz;if(u*u+v*v<1)return'water'}
  if(race.t.sea&&race.w.H(x,z)<-.3)return'water';return L.p&&L.d<=.7?L.p.su:race.t.ground}
function respawn(){const R=race,m=R.me,p=R.R.P.reduce((a,b)=>Math.abs(b.s-R.prog)<Math.abs(a.s-R.prog)?b:a);m.x=p.x;m.z=p.z;m.yaw=p.y;m.vx=m.vy=m.vz=0;m.y=ground(p.x,p.z);R.off=0;R.cy=m.yaw;R.time+=1;toast('Powrót na trasę, sekunda kary')}

function simStep(dt){
  const R=race,m=R.me,st=R.st,run=R.state==='run',fx0=Math.cos(m.yaw),fz=-Math.sin(m.yaw),rx=Math.sin(m.yaw),rz=Math.cos(m.yaw);
  const thr=run?input.g:0,brk=run?input.b:R.state==='done'?.7:0,hb=run?input.h:0,want=run?input.r-input.l:0;
  m.st+=clamp(want-m.st,-dt*(Math.abs(want)<.1?7:4.5),dt*(Math.abs(want)<.1?7:4.5));
  let vf=m.vx*fx0+m.vz*fz,vr=m.vx*rx+m.vz*rz;
  const L=locate(m.x,m.z,R.prog),su=surfAt(m.x,m.z,L),s=SURF[su];m.su=su;
  if(L.p){if(L.d<6&&L.p.s>R.prog)R.prog=L.p.s;R.lost=L.d>16}
  const mu=s.loose?s.mu*(.8+.05*st.t):s.mu*(.8+.045*st.g),drag=s.drag*(su==='water'?1.1-.05*st.t:1.3-.1*st.t);
  if(m.gr){
    const pw=st.p*735*1.45*(1+st.ac/100),vmax=Math.min(st.box==='short'?52:62,20+Math.sqrt(st.p)*3.1);
    let a=0;
    if(thr)a+=Math.min(mu*9.8*(st.rwd?.8:.64),pw/(st.m*Math.max(Math.abs(vf),4)))*thr*(vf>vmax?0:1);
    if(brk){if(vf>.6)a-=mu*9.8*(.55+.05*st.br)*brk;else if(run)a-=vf>-9?4*brk:0}
    a-=vf*Math.abs(vf)*.0006+Math.sign(vf)*Math.min(Math.abs(vf)*4,.25)+vf*Math.max(0,drag);
    if(hb)a-=Math.sign(vf)*Math.min(Math.abs(vf)*3,mu*4.5);
    vf+=a*dt;
    const lat=mu*9.8*(hb?.42:1.35)*dt,dv=clamp(vr,-lat,lat);vr-=dv;vf+=Math.abs(dv)*.22*Math.sign(vf);m.slip=clamp(Math.abs(vr)/6+(hb&&Math.abs(vf)>4?.4:0)+(brk&&vf>9?.12:0),0,1);
    const av=Math.abs(vf),yr=m.st*Math.min(av/5.2,mu*9.8*(hb?1.9:1.22)/Math.max(av,1))*Math.sign(vf||1);m.yaw-=yr*dt;m.lat=yr*vf;
  }else m.slip=0;
  m.vf=vf;
  const f2=[Math.cos(m.yaw),-Math.sin(m.yaw)];/* poślizg: prędkość zostaje w świecie, kierunek kół się zmienia */
  m.vx=fx0*vf+rx*vr;m.vz=fz*vf+rz*vr;
  const ox=m.x,oz=m.z;m.x+=m.vx*dt;m.z+=m.vz*dt;
  let g=ground(m.x,m.z);
  if(m.gr&&g-m.y>.5){m.x=ox;m.z=oz;m.vx*=-.25;m.vz*=-.25;bump(6);g=ground(ox,oz)}
  m.vy-=GRAV*dt;const ny=m.y+m.vy*dt;
  if(ny<=g){const im=m.vy;if(!m.gr&&im<-5){R.shake=.3;crash(-im*.7);puff(m.x,g,m.z,4);R.dmg+=Math.max(0,-im-7)*.25}m.vy=clamp((g-m.y)/dt,-9,9);m.y=g;m.gr=1;R.air=0}
  else{m.y=ny;m.gr=ny-g<.1?1:0;if(!m.gr)R.air+=dt}
  collide(m);
  /* nachylenie nadwozia */
  const e=1.1,h1=ground(m.x+f2[0]*e,m.z+f2[1]*e),h2=ground(m.x-f2[0]*e,m.z-f2[1]*e),r1=ground(m.x-f2[1]*.7,m.z+f2[0]*.7),r2=ground(m.x+f2[1]*.7,m.z-f2[0]*.7),k=1-Math.exp(-dt*(m.gr?14:2));
  m.pitch+=((m.gr?Math.atan2(h1-h2,2*e)+(brk&&vf>3?-.03:0)+(thr&&vf<20?.018:0):-.12)-m.pitch)*k;m.roll+=((m.gr?Math.atan2(r1-r2,1.4)+clamp((m.lat||0)*.006,-.08,.08):0)-m.roll)*k;
  m.spin-=vf*dt/m.r;
  /* skrzynia tylko dla ucha i zegara */
  const n=st.box==='dog'?6:5,top=20+Math.sqrt(st.p)*3.1,sp=Math.abs(vf)/top*n,el=S.b.eng==='elec';m.gear=vf<-.5?'R':el?'D':clamp(Math.floor(sp*.92)+1,1,n);
  const fr=el?Math.abs(vf)/top:m.gear==='R'?.4:clamp(sp*.92-(m.gear-1),0,1),tr=900+(st.max-900)*(m.gear===1&&!el?fr:el?fr:.45+.55*fr);m.rpm+=((R.state==='count'&&input.g?st.max*.6:tr)-m.rpm)*Math.min(1,dt*12);
  if(m.gr&&(s.loose&&Math.abs(vf)>7||m.slip>.5)&&Math.random()<dt*14)puff(m.x-f2[0]*1.4+(Math.random()-.5),m.y,m.z-f2[1]*1.4,1);
  if(st.smoke&&thr&&Math.random()<dt*7)puff(m.x-f2[0]*1.9,m.y+.3,m.z-f2[1]*1.9,1,1);
  /* rywale */
  for(const c of R.cars){
    if(run||c.done||R.state==='done'){const i=clamp(Math.floor(c.s/DS),0,R.R.P.length-2),K=R.R.cuts.find((C,k)=>c.cuts[k]&&c.s>=C[0].s&&c.s<C[C.length-1].s-3),kr=K?(K[K.length-1].s-K[0].s)/K.L:1,rb=1+clamp((R.prog-c.s)/500,-.09,.09),tv=(c.s>R.w.fin+15?0:(K?Math.min(17,9+c.p*.06):c.pc[i])*rb);c.v+=clamp(tv-c.v,-12*dt,7*dt);c.K=K;c.s=Math.min(c.s+c.v*dt*kr,R.R.L-4);if(!c.done&&c.s>=R.w.fin)c.done=R.time;
      c.lt-=dt;if(c.lt<0){c.lt=2+Math.random()*3;c.ln=(Math.random()-.5)*(R.t.w-3.2)}c.lane+=clamp(c.ln-c.lane,-1.1*dt,1.1*dt)}
    const K=c.K,PP=K||R.R.P,uu=K?(c.s-K[0].s)/(K[K.length-1].s-K[0].s)*(K.length-1):c.s/DS,i=clamp(Math.floor(uu),0,PP.length-2),p=PP[i],q=PP[i+1],u=uu-i;if(K)c.lane=clamp(c.lane,-1.3,1.3);const a=sideAt(p,c.lane),b=sideAt(q,c.lane);c.x=lerp(a.x,b.x,u);c.z=lerp(a.z,b.z,u);let dy=lerp(p.y,q.y,u)-c.yaw;while(dy>Math.PI)dy-=TAU;while(dy<-Math.PI)dy+=TAU;if(K)for(const o of R.w.brk)if(!o.hit&&Math.hypot(o.x-c.x,o.z-c.z)<1.6+o.r*.5&&c.y<o.y0+1){o.hit=1;if(Math.hypot(m.x-c.x,m.z-c.z)<60){woodSnap();puff(o.x,o.y0+.4,o.z,2)}}c.yaw+=dy*Math.min(1,dt*9);
    const gg=ground(c.x,c.z);c.vy-=GRAV*dt;const yy=c.y+c.vy*dt;if(yy<=gg){c.vy=clamp((gg-c.y)/dt,-6,6);c.y=gg}else c.y=yy;
    c.pitch+=(Math.atan2(ground(c.x+Math.cos(c.yaw),c.z-Math.sin(c.yaw))-gg,1)-c.pitch)*Math.min(1,dt*9);c.roll=clamp(p.c*c.v*c.v*-.004,-.06,.06);c.spin-=c.v*dt/c.r;c.tu=p.c;
    const dx=m.x-c.x,dz=m.z-c.z,d=Math.hypot(dx,dz);if(d<2.1&&Math.abs(m.y-c.y)<1.3&&d>.01){const nx=dx/d,nz=dz/d,pu=2.1-d;m.x+=nx*pu*.7;m.z+=nz*pu*.7;const cs=[Math.cos(c.yaw)*c.v,-Math.sin(c.yaw)*c.v],rv=(m.vx-cs[0])*nx+(m.vz-cs[1])*nz;if(rv<0){m.vx-=rv*nx*.9;m.vz-=rv*nz*.9;c.v=Math.max(0,c.v+rv*(nx*Math.cos(c.yaw)-nz*Math.sin(c.yaw))*.4);if(rv<-2)bump(-rv*.6)}c.lane-=(nx*Math.sin(c.yaw)+nz*Math.cos(c.yaw))*pu*.5}}
  R.off=run&&R.lost?R.off+dt:0;if(R.off>2.2)respawn();
  if(run){R.time+=dt;if(R.prog>=R.w.fin&&L.p){R.state='done';finish()}}
}
function bump(v){if(v<1)return;const now=performance.now();if(now-(race.lb||0)>120){race.lb=now;crash(v)}race.shake=Math.max(race.shake,clamp(v/30,.05,.4));race.dmg+=Math.max(0,v-3)*.22*(S.b.cage==='on'?.6:1);race.hits++}
function collide(m){
  const w=race.w,f=[Math.cos(m.yaw),-Math.sin(m.yaw)];
  for(const k of[.95,-.95]){const r=.82;let x=m.x+f[0]*k,z=m.z+f[1]*k;
    for(const o of w.cols.get(w.cell(x,z))||[]){if(m.y>o.top-.1)continue;let nx,nz,d;
      if(o.r){nx=x-o.x;nz=z-o.z;d=Math.hypot(nx,nz)||.01;if(d>r+o.r)continue;nx/=d;nz/=d;d=r+o.r-d}
      else{const dx=x-o.x,dz=z-o.z,u=dx*o.c-dz*o.sn,v=dx*o.sn+dz*o.c;let cu=clamp(u,-o.hx,o.hx),cv2=clamp(v,-o.hz,o.hz),du=u-cu,dv=v-cv2,dd=Math.hypot(du,dv);if(dd>r)continue;
        if(dd<1e-4){const a=o.hx-Math.abs(u),b=o.hz-Math.abs(v);if(a<b){du=Math.sign(u)||1;dv=0;d=a+r}else{du=0;dv=Math.sign(v)||1;d=b+r}}else{du/=dd;dv/=dd;d=r-dd}
        nx=du*o.c+dv*o.sn;nz=-du*o.sn+dv*o.c}
      m.x+=nx*d;m.z+=nz*d;x+=nx*d;z+=nz*d;const vn=m.vx*nx+m.vz*nz;
      if(vn<0){m.vx-=nx*vn*1.25;m.vz-=nz*vn*1.25;m.yaw+=clamp((f[1]*k*nx-f[0]*k*nz)*-vn*.018,-.09,.09);bump(-vn)}}}
  for(const o of w.brk){if(o.hit)continue;const dx=o.x-m.x,dz=o.z-m.z;if(dx*dx+dz*dz>16||m.y>o.y0+1.3)continue;const u=dx*f[0]+dz*f[1],v=dx*-f[1]+dz*f[0];if(Math.abs(u)<1.7+Math.min(o.r,.6)&&Math.abs(v)<.8+o.r*.75){smash(o,m)}}
}
function smash(o,m){o.hit=1;const sp=Math.hypot(m.vx,m.vz),h=o.kind==='hay'||o.kind==='barrel'?.86:.94;m.vx*=h;m.vz*=h;woodSnap();race.shake=Math.max(race.shake,.1);race.dmg+=.12;const c=[...col(o.c),0];
  for(let i=0;i<7;i++)race.deb.push({x:o.x+(Math.random()-.5)*o.r*1.6,y:o.y0+.4+Math.random()*.7,z:o.z+(Math.random()-.5)*o.r*1.6,vx:m.vx*(.5+Math.random()*.6)+(Math.random()-.5)*5,vy:2+Math.random()*4.5+sp*.08,vz:m.vz*(.5+Math.random()*.6)+(Math.random()-.5)*5,a:Math.random()*6,b:Math.random()*6,wa:(Math.random()-.5)*14,l:2.4,k:i%3?c:[1,1,1,0],s:[.3+Math.random()*.5,.09,.12+Math.random()*.2]});
  if(race.deb.length>60)race.deb.splice(0,race.deb.length-60);puff(o.x,o.y0+.3,o.z,2)}
function puff(x,y,z,n,dark){for(let i=0;i<n;i++)race.puffs.push({x:x+(Math.random()-.5)*n*.4,y:y+.15,z:z+(Math.random()-.5)*n*.4,l:.7,r:dark?.08+Math.random()*.08:.16+Math.random()*.2,k:dark?[.45,.42,.5,1]:race.t.id==='raid'?[.93,.72,.5,1]:race.t.id==='beach'?[1,.93,.75,1]:[1,1,1,1]});if(race.puffs.length>26)race.puffs.splice(0,race.puffs.length-26)}

let slow=0;
function stepRace(dt){
  const R=race;if(!R||R.pause)return;
  slow=dt>.034?slow+1:Math.max(0,slow-.5);if(slow>50&&resK>.55){resK-=.15;slow=0}
  if(R.state==='count'){const a=Math.ceil(R.cd-.6);R.cd-=dt;const b=Math.ceil(R.cd-.6);if(b!==a){beep(b<=0);$('count').textContent=b>0?b:'Partez !'}if(R.cd<=.6)R.state='run'}
  if(R.cd>-1&&R.state==='run'){R.cd-=dt;if(R.cd<-.5)$('count').textContent=''}
  R.acc=Math.min(R.acc+dt,.1);while(R.acc>=1/60){simStep(1/60);R.acc-=1/60;if(race!==R)return}
  for(const p of R.puffs){p.l-=dt;p.y+=dt*.8;p.r+=dt*.6}R.puffs=R.puffs.filter(p=>p.l>0);
  for(const d of R.deb){d.l-=dt;d.vy-=GRAV*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;d.a+=d.wa*dt;const g=R.w.H(d.x,d.z)+.15;if(d.y<g){d.y=g;d.vy*=-.35;d.vx*=.6;d.vz*=.6;d.wa*=.5}}R.deb=R.deb.filter(d=>d.l>0);
  R.shake=Math.max(0,R.shake-dt);
  const m=R.me;let dy=m.yaw-R.cy;while(dy>Math.PI){R.cy+=TAU;dy-=TAU}while(dy<-Math.PI){R.cy-=TAU;dy+=TAU}R.cy+=dy*(1-Math.exp(-dt*5));
  engineSet(m.rpm,input.g,m.gr?m.slip:0,SURF[m.su||'asphalt'].loose);
  drawRace();hud()}
const RX=a=>{const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]};
function drawRace(){
  const R=race,m=R.me,w=innerWidth,h=innerHeight,dpr=fitCanvas(h),tall=h>w,D=tall?7.6:6.2,sh=calm?0:R.shake,up=tall?3:2.45,f=[Math.cos(R.cy),-Math.sin(R.cy)];
  const e=[m.x-f[0]*D+(Math.random()-.5)*sh,m.y+up+(Math.random()-.5)*sh,m.z-f[1]*D];e[1]=Math.max(e[1],ground(e[0],e[2])+.7);
  const sp=clamp(Math.abs(m.vf)/50,0,1),fo=1/Math.tan((tall?.62:.5)+sp*.09),asp=w/h,base=Math.max(1,1);
  const V=mul(projM(fo/asp*(tall?.72:1),fo*(tall?.72:1),0,tall?.12:-.05,.3,950),viewM(e,[m.x+f[0]*4,m.y+.9,m.z+f[1]*4]));
  const L=[{g:R.w.sky,m:T(e[0],0,e[2]),k:[1,1,1,1],hull:false,line:false,bg:1},...R.w.ground.map(g=>({...g,k:[1,1,1,1]}))],vis=(x,z,r)=>{const dx=x-e[0],dz=z-e[2],d=dx*f[0]+dz*f[1];return d>-r&&Math.hypot(dx,dz)<340+r};
  for(const c of R.w.chunks)if(vis(c.x,c.z,55)){const d=Math.hypot(c.x-e[0],c.z-e[2]);L.push({g:c.g,hull:d<120,line:d<250,w:1})}
  for(const o of R.w.brk)if(!o.hit&&vis(o.x,o.z,4)){const d=Math.hypot(o.x-e[0],o.z-e[2]);if(d<170)L.push({g:o.g,m:o.m,hull:d<70,line:d<90,w:.8})}
  const car=(c,st)=>{const B=mul(T(c.x,c.y,c.z),RY(c.yaw)),gy=ground(c.x,c.z);
    L.push({g:M.blob,m:mul(T(c.x-.2,gy+.05,c.z-.2),mul(RY(c.yaw),RZ(c.y-gy<.3?c.pitch:0))),k:[...col(R.t.col.shadow||'#5d5590'),1],hull:false,line:false});
    L.push({g:c.body,m:mul(B,mul(mul(RZ(c.pitch),RX(c.roll)),T(0,c.lift,0))),w:.8});
    for(const[x,z,s]of WPOS(c.b)){let q=mul(mul(B,RZ(c.pitch)),T(x,c.r,z));if(x>0)q=mul(q,RY(-st*.42));if(s<0)q=mul(q,RY(Math.PI));q=mul(q,RZ(s<0?-c.spin:c.spin));L.push({g:c.wh,m:q,w:.7})}};
  car(m,m.st);for(const c of R.cars)if(vis(c.x,c.z,3))car(c,clamp((c.tu||0)*9,-1,1));
  for(const p of R.puffs){const s=p.r*Math.min(1,p.l*2.2);L.push({g:M.puff,m:mul(T(p.x,p.y,p.z),SC(s,s,s)),k:p.k,line:false})}
  for(const d of R.deb)L.push({g:M.plank,m:mul(T(d.x,d.y,d.z),mul(RY(d.b),mul(RZ(d.a),SC(...d.s)))),k:d.k,w:.6});
  render(L,V,{clear:col(R.t.sky),fog:[...col(R.t.sky),170],fogEnd:480,lw:(.5+S.lines/100*1.3)*(S.lines>0)*dpr*clamp(h/760,.7,1.15)})}

/* ---- minimapka i prędkościomierz ---- */
let mapBg,mapF;
function mapPath(c,t,W,Hh){const R=route(t),[a,b,d,e]=R.bb,pad=26,k=Math.min((W-2*pad)/(d-a),(Hh-2*pad)/(e-b)),ox=(W-(d-a)*k)/2-a*k,oy=(Hh-(e-b)*k)/2-b*k,F=(x,z)=>[x*k+ox,z*k+oy],ln=(P,w,s,dash)=>{c.beginPath();P.forEach((p,i)=>{const q=F(p.x,p.z);i?c.lineTo(...q):c.moveTo(...q)});c.lineWidth=w;c.strokeStyle=s;c.setLineDash(dash||[]);c.stroke()};
  c.lineJoin=c.lineCap='round';const u=1.7;R.cuts.forEach(C=>ln(C,3*u,'#ec3b3b',[4*u,5*u]));ln(R.P,8*u,'#1c1530');ln(R.P,4*u,'#ffffff');
  const s=F(R.P[0].x,R.P[0].z),f=F(R.P[R.P.length-14].x,R.P[R.P.length-14].z);c.setLineDash([]);[[s,'#2b3fd0'],[f,'#1c1530']].forEach(([q,k])=>{c.fillStyle=k;c.strokeStyle='#fff';c.lineWidth=2*u;c.beginPath();c.arc(...q,5*u,0,TAU);c.fill();c.stroke()});return F}
function initMap(){const c=$('map');c.width=440;c.height=220;mapBg=document.createElement('canvas');mapBg.width=440;mapBg.height=220;mapF=mapPath(mapBg.getContext('2d'),race.t,440,220)}
const fmtT=t=>Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0').replace('.',',');
function hud(){const R=race;if(!R)return;const m=R.me,c=$('map').getContext('2d');c.clearRect(0,0,440,220);c.drawImage(mapBg,0,0);
  const dot=(x,z,k,r)=>{const q=mapF(x,z);c.fillStyle=k;c.strokeStyle='#1c1530';c.lineWidth=4;c.beginPath();c.arc(...q,r,0,TAU);c.fill();c.stroke()};R.cars.forEach(k=>dot(k.x,k.z,k.b.col,8));
  const q=mapF(m.x,m.z);c.save();c.translate(...q);c.rotate(-m.yaw);c.fillStyle='#ec3b3b';c.strokeStyle='#1c1530';c.lineWidth=4;c.beginPath();c.moveTo(17,0);c.lineTo(-11,11);c.lineTo(-6,0);c.lineTo(-11,-11);c.closePath();c.fill();c.stroke();c.restore();
  R.pos=1+R.cars.filter(k=>k.s>R.prog).length;$('rt').textContent=fmtT(R.time);$('rp').textContent=R.pos+' / '+(R.cars.length+1);
  const d=$('dial'),g=d.getContext('2d'),Z=280,kmh=Math.abs(m.vf)*3.6,A=v=>(135+v/220*270)*Math.PI/180;if(d.width!==Z)d.width=d.height=Z;g.clearRect(0,0,Z,Z);g.translate(140,140);
  g.fillStyle='#fff';g.strokeStyle='#1c1530';g.lineWidth=8;g.beginPath();g.arc(0,0,132,0,TAU);g.fill();g.stroke();
  const rp=clamp(m.rpm/R.st.max,0,1);g.lineCap='butt';g.lineWidth=13;g.strokeStyle='#e6def5';g.beginPath();g.arc(0,0,118,A(0),A(220));g.stroke();g.strokeStyle=rp>.94?'#ec3b3b':'#ffc93c';g.beginPath();g.arc(0,0,118,A(0),A(220*rp));g.stroke();
  g.strokeStyle=g.fillStyle='#1c1530';g.font='700 21px Grandstander,sans-serif';g.textAlign='center';g.textBaseline='middle';for(let v=0;v<=220;v+=20){const a=A(v),l=v%40===0;g.lineWidth=l?5:3;g.beginPath();g.moveTo(Math.cos(a)*108,Math.sin(a)*108);g.lineTo(Math.cos(a)*(l?94:99),Math.sin(a)*(l?94:99));g.stroke();if(l)g.fillText(v,Math.cos(a)*74,Math.sin(a)*74)}
  g.save();g.rotate(A(Math.min(kmh,224)));g.fillStyle='#ec3b3b';g.lineWidth=4;g.beginPath();g.moveTo(98,0);g.lineTo(-20,8);g.lineTo(-20,-8);g.closePath();g.fill();g.stroke();g.restore();g.fillStyle='#1c1530';g.beginPath();g.arc(0,0,13,0,TAU);g.fill();
  g.font='900 46px Grandstander,sans-serif';g.fillText(Math.round(kmh),0,64);g.font='700 20px Grandstander,sans-serif';g.fillText('km/h',0,95);g.fillStyle='#2b3fd0';g.font='900 30px Grandstander,sans-serif';g.fillText(m.gear,0,-42);g.setTransform(1,0,0,1,0,0)}
