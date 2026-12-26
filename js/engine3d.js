/* Mały silnik WebGL w stylu ligne claire: płaskie kolory, tusz na krawędziach. */
'use strict';
const $=i=>document.getElementById(i),TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const cv=$('gl'),gl=cv.getContext('webgl',{antialias:true,alpha:false,preserveDrawingBuffer:true});
const mul=(a,b)=>{const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const T=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1];
const RZ=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]};
const RY=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]};
const SC=(x,y,z)=>[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1];
const I=T(0,0,0);
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const nrm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
const prog=(v,f)=>{const p=gl.createProgram();[[35633,v],[35632,f]].forEach(([t,s])=>{const o=gl.createShader(t);gl.shaderSource(o,'precision highp float;'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,35713))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)});
  ['p','n','q','k'].forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,35718);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return{p,u}};
let P1,P2;
/* atrybut k: kolor + tryb (0 cieniowany, 1 płaski, 2 szyba) */
if(gl){
P1=prog('attribute vec3 p,n,q;attribute vec4 k;uniform mat4 V,M;uniform vec2 R;uniform float H;varying vec3 N,W;varying vec4 K;varying float Z;void main(){vec4 w=M*vec4(p,1.);W=w.xyz;N=mat3(M)*n;K=k;gl_Position=V*w;Z=gl_Position.w;if(H>0.){vec4 d=V*vec4(mat3(M)*q,0.);vec2 s=d.xy*R;gl_Position.xy+=s/max(length(s),1e-5)*H/R*2.*gl_Position.w;}}',
 'uniform vec4 C,G;uniform float U,E;varying vec3 N,W;varying vec4 K;varying float Z;void main(){vec4 b=U>.5?C:K;vec3 c=b.rgb;if(b.a<.5){float d=dot(normalize(N),normalize(vec3(.45,.8,.42)));c*=d>.38?1.:d>-.1?.84:.68;c+=(d<=.38?vec3(.0,.0,.05):vec3(0.));}else if(b.a>1.5){float s=fract((W.x*.8+W.y*1.6+W.z*.5)*.9);c=s>.62&&s<.80||s>.85&&s<.89?mix(c,vec3(1.),.55):c;}gl_FragColor=vec4(mix(c,G.rgb,smoothstep(G.a,E,Z)),1.);}');
P2=prog('attribute vec3 p,n,q;uniform mat4 V,M;uniform vec2 R;uniform float H;varying float Z;void main(){vec4 a=V*M*vec4(p,1.),b=V*M*vec4(n,1.);Z=a.w;vec2 d=(b.xy/b.w-a.xy/a.w)*R;d/=max(length(d),1e-5);gl_Position=q.x>.5?b:a;float h=H*q.z;gl_Position.xy+=vec2(-d.y,d.x)*q.y*h/R*2.*gl_Position.w+(q.x>.5?d:-d)*.4*h/R*2.*gl_Position.w;gl_Position.z-=.0016;}',
 'uniform vec4 C,G;uniform float E;varying float Z;void main(){gl_FragColor=vec4(mix(C.rgb,G.rgb,smoothstep(G.a,E,Z)),1.);}');
}
const buf=d=>{const b=gl.createBuffer();gl.bindBuffer(34962,b);gl.bufferData(34962,new Float32Array(d),35044);return b};
/* trójkąty -> siatka z krawędziami do obrysu */
function cpu(tr,crease=.82){
  const k=v=>v.map(x=>Math.round(x*2e3)).join(),sm={},ed={},v=[];
  tr.forEach(t=>{const c=cross(sub(t[1],t[0]),sub(t[2],t[0]));if(Math.hypot(...c)<1e-9)return;const n=nrm(c);
    t.forEach((p,i)=>{const s=sm[k(p)]||(sm[k(p)]=[]);if(!s.some(o=>dot(o,n)>.99))s.push(n);const q=t[(i+1)%3],a=k(p),b=k(q),e=a<b?a+'|'+b:b+'|'+a;(ed[e]||(ed[e]={p,q,n:[]})).n.push(n)});v.push([t,n])});
  const d=[],l=[];
  v.forEach(([t,n])=>t.forEach(p=>{const s=nrm(sm[k(p)].reduce((a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],[0,0,0]));d.push(...p,...n,...s)}));
  Object.values(ed).forEach(e=>{if(e.n.length<2||dot(e.n[0],e.n[1])<crease)[[0,1],[0,-1],[1,1],[1,1],[0,-1],[1,-1]].forEach(s=>l.push(...e.p,...e.q,...s,1))});
  return{d:new Float32Array(d),l:new Float32Array(l),c:d.length/9,lc:l.length/9};
}
const area=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0);
const ccw=p=>area(p)<0?[...p].reverse():p;
function ears(p){const ix=p.map((_,i)=>i),o=[];const cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);let g=0;
  while(ix.length>3&&g++<2e3){let f=0;for(let i=0;i<ix.length;i++){const a=ix[(i+ix.length-1)%ix.length],b=ix[i],c=ix[(i+1)%ix.length];if(cr(p[a],p[b],p[c])<=1e-9)continue;
    if(ix.some(j=>j!==a&&j!==b&&j!==c&&cr(p[a],p[b],p[j])>=0&&cr(p[b],p[c],p[j])>=0&&cr(p[c],p[a],p[j])>=0))continue;o.push([a,b,c]);ix.splice(i,1);f=1;break}if(!f)ix.splice(0,1)}
  o.push(ix);return o}
const inset=(p,b)=>p.map((q,i)=>{const a=p[(i+p.length-1)%p.length],c=p[(i+1)%p.length];const e=(u,v)=>{const l=Math.hypot(v[0]-u[0],v[1]-u[1])||1;return[-(v[1]-u[1])/l,(v[0]-u[0])/l]};const n=e(a,q),m=e(q,c),d=1+n[0]*m[0]+n[1]*m[1],s=b/Math.max(d,.5);return[q[0]+(n[0]+m[0])*s,q[1]+(n[1]+m[1])*s]});
const up3=g=>{if(gl&&!g.b){g.s=g.s||9;g.b=buf(g.d);g.lb=g.l.length?buf(g.l):null}return g};
const mesh=(t,c)=>up3(cpu(t,c));
/* scala wiele siatek w jedną z kolorem w wierzchołku */
function bake(items,keep){
  let n=0,m=0;items.forEach(o=>{n+=o.g.c;if(o.line!==false)m+=o.g.lc});
  const d=new Float32Array(n*13),l=new Float32Array(m*9);let i=0,j=0;
  items.forEach(o=>{const M=o.m||I,A=o.g.d,P=(a,k)=>[M[0]*a[k]+M[4]*a[k+1]+M[8]*a[k+2],M[1]*a[k]+M[5]*a[k+1]+M[9]*a[k+2],M[2]*a[k]+M[6]*a[k+1]+M[10]*a[k+2]];
    for(let k=0;k<A.length;k+=9){const p=P(A,k);d[i++]=p[0]+M[12];d[i++]=p[1]+M[13];d[i++]=p[2]+M[14];d.set(P(A,k+3),i);i+=3;if(o.hull===false){i+=3}else{d.set(P(A,k+6),i);i+=3}d[i++]=o.k[0];d[i++]=o.k[1];d[i++]=o.k[2];d[i++]=o.k[3]||0}
    if(o.line!==false)for(let k=0,L=o.g.l;k<L.length;k+=9){for(const q of[k,k+3]){const p=P(L,q);l[j++]=p[0]+M[12];l[j++]=p[1]+M[13];l[j++]=p[2]+M[14]}l[j++]=L[k+6];l[j++]=L[k+7];l[j++]=o.w||1}});
  const g={d,l,c:n,lc:m,s:13};up3(g);if(!keep){g.d=g.l=null}return g}
/* wyciągnięcie profilu [x,y] wzdłuż z, z fazą i odkształceniem */
function ext(poly,z0,z1,b0=0,b1=b0,f=q=>q){
  const p=ccw(poly),r=[];if(b0)r.push([inset(p,b0),z0]);r.push([p,z0+b0],[p,z1-b1]);if(b1)r.push([inset(p,b1),z1]);
  const R=r.map(([q,z])=>q.map(a=>f([a[0],a[1],z]))),o=[],n=p.length;
  for(let i=0;i<R.length-1;i++)for(let j=0;j<n;j++){const k=(j+1)%n,a=R[i][j],b=R[i][k],c=R[i+1][k],d=R[i+1][j];o.push([a,b,c],[a,c,d])}
  ears(r[0][0]).forEach(t=>o.push([R[0][t[2]],R[0][t[1]],R[0][t[0]]]));ears(r[r.length-1][0]).forEach(t=>o.push(t.map(i=>R[R.length-1][i])));return o}
const rect=(x0,x1,y0,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
const box=(x0,x1,y0,y1,z0,z1,b=0)=>ext(rect(x0,x1,y0,y1),z0,z1,b);
const circ=(r,n=22,cx=0,cy=0)=>Array.from({length:n},(_,i)=>[cx+r*Math.cos(i/n*TAU),cy+r*Math.sin(i/n*TAU)]);
const mv=(tr,m)=>tr.map(t=>t.map(p=>[0,1,2].map(i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i])));
const cylX=(x0,x1,r,y,z,n=18)=>mv(ext(circ(r,n),x0,x1),mul(T(0,y,z),RY(Math.PI/2)));
const cylY=(y0,y1,r,x,z,n=18)=>ext(circ(r,n),y0,y1).map(t=>t.map(([a,b,c])=>[a+x,c,z-b]));
const mir=tr=>tr.map(t=>[t[2],t[1],t[0]].map(p=>[p[0],p[1],-p[2]]));
const both=tr=>[...tr,...mir(tr)];
const tube=(a,b,r=.022)=>{const d=sub(b,a),l=Math.hypot(...d),z=nrm(d),x=nrm(cross(Math.abs(z[1])>.9?[1,0,0]:[0,1,0],z)),y=cross(z,x);return mv(ext(circ(r,8),0,l),[...x,0,...y,0,...z,0,...a,1])};
const tubes=(pts,r)=>pts.slice(1).flatMap((p,i)=>tube(pts[i],p,r));


const col=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const INK=[...col('#1c1530'),1];
/* wspólne rysowanie: list = [{g,m,k,hull,line,w}] */
function attr(b,s){gl.bindBuffer(34962,b);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,5126,false,s*4,i*12)}if(s===13){gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,4,5126,false,52,36)}else gl.disableVertexAttribArray(3)}
const viewM=(eye,t)=>{const z=nrm(sub(eye,t)),x=nrm(cross([0,1,0],z)),y=cross(z,x);return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]};
const projM=(sx,sy,ox,oy,n,f)=>[sx,0,0,0,0,sy,0,0,-ox,-oy,-(f+n)/(f-n),-1,0,0,-2*f*n/(f-n),0];
function render(list,V,o){
  const res=[cv.width,cv.height],fog=o.fog||[1,1,1,1e6],fe=o.fogEnd||2e6;
  gl.viewport(0,0,...res);gl.clearColor(...o.clear,1);gl.clear(16640);gl.enable(2929);gl.enable(2884);
  const go=P=>{gl.useProgram(P.p);gl.uniformMatrix4fv(P.u.V,false,V);gl.uniform2f(P.u.R,...res);gl.uniform4f(P.u.G,...fog);gl.uniform1f(P.u.E,fe)};
  const M=(P,m)=>gl.uniformMatrix4fv(P.u.M,false,m);
  go(P1);gl.uniform1f(P1.u.H,0);gl.uniform1f(P1.u.U,0);gl.cullFace(1029);
  for(const q of list){attr(q.g.b,q.g.s);if(q.g.s===9)gl.vertexAttrib4f(3,q.k[0],q.k[1],q.k[2],q.k[3]||0);M(P1,q.m||I);if(q.bg)gl.uniform1f(P1.u.E,2e6),gl.uniform4f(P1.u.G,1,1,1,1e6);gl.drawArrays(4,0,q.g.c);if(q.bg)gl.uniform1f(P1.u.E,fe),gl.uniform4f(P1.u.G,...fog)}
  gl.uniform1f(P1.u.U,1);
  if(o.shadow){gl.disable(2884);gl.uniform4f(P1.u.C,...o.shadowCol,1);for(const q of list)if(q.sh){attr(q.g.b,q.g.s);M(P1,mul(o.shadow,q.m||I));gl.drawArrays(4,0,q.g.c)}gl.enable(2884)}
  if(o.lw>0){gl.cullFace(1028);gl.uniform1f(P1.u.H,o.lw*1.7);gl.uniform4f(P1.u.C,...INK);
    for(const q of list)if(q.hull!==false){attr(q.g.b,q.g.s);M(P1,q.m||I);gl.drawArrays(4,0,q.g.c)}
    gl.disable(2884);go(P2);gl.uniform4f(P2.u.C,...INK);
    for(const q of list)if(q.line!==false&&q.g.lb){attr(q.g.lb,9);M(P2,q.m||I);gl.uniform1f(P2.u.H,o.lw*(q.w||1)*.62);gl.drawArrays(4,0,q.g.lc)}}
}
