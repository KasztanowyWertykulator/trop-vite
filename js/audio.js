/* Muzyka i odgłosy: wszystko syntezowane na żywo, bez plików. */
'use strict';
let ac,mus,fx,noise,step=0,nextT=0,pl=-1;
const hz=m=>440*2**((m-69)/12);
function audio(){if(ac){ac.resume();return}
 const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();mus=ac.createGain();fx=ac.createGain();fx.gain.value=.5;const c=ac.createDynamicsCompressor();mus.connect(c);fx.connect(c);c.connect(ac.destination);
 noise=ac.createBuffer(1,ac.sampleRate*.4,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;vol();sfxV();nextT=ac.currentTime+.1;setInterval(sched,60)}
const vol=()=>{if(mus)mus.gain.setTargetAtTime(S.st<0?0:S.vol/100*.6,ac.currentTime,.08)};
function osc(ty,m,t,d,g,lp,det=0,at=.01){const o=ac.createOscillator(),e=ac.createGain(),f=ac.createBiquadFilter();o.type=ty;o.frequency.value=hz(m);o.detune.value=det;f.type='lowpass';f.frequency.value=lp;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+at);e.gain.setTargetAtTime(0,t+d*.8,.05);o.connect(f);f.connect(e);e.connect(mus);o.start(t);o.stop(t+d+.4)}
const accd=(m,t,d,g)=>{osc('sawtooth',m,t,d,g,2100,-9,.03);osc('sawtooth',m,t,d,g,2100,9,.03);osc('square',m+12,t,d,g*.22,2600,2,.03)};
function pluck(ms,t,g,d=.12){ms.forEach((m,i)=>osc('triangle',m,t+i*.008,d,g,1800,0,.004))}
function hit(t,g,f,d,dst=mus){const s=ac.createBufferSource(),e=ac.createGain(),b=ac.createBiquadFilter();s.buffer=noise;b.type='highpass';b.frequency.value=f;e.gain.setValueAtTime(g,t);e.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b);b.connect(e);e.connect(dst);s.start(t);s.stop(t+d)}
/* walczyk a-moll: 16 taktów, 6 ósemek na takt, 0 = trzymaj */
const WCH=[[45,[57,60,64]],[45,[57,60,64]],[50,[57,62,65]],[50,[57,62,65]],[40,[56,59,62]],[40,[56,59,62]],[45,[57,60,64]],[45,[57,60,64]],[41,[57,60,65]],[43,[59,62,65]],[48,[55,60,64]],[45,[57,60,64]],[50,[57,62,65]],[40,[56,59,62]],[45,[57,60,64]],[40,[56,59,62]]];
const WME=[[76,0,0,75,76,77],[76,0,72,0,69,0],[74,0,0,73,74,76],[77,0,74,0,69,0],[71,0,74,0,76,0],[80,0,77,0,74,71],[72,0,0,71,72,74],[76,0,0,0,0,-1],[81,0,77,0,72,0],[79,0,77,0,74,0],[76,0,79,0,84,0],[83,81,80,81,76,0],[77,0,76,0,74,0],[71,0,72,0,74,0],[69,0,0,0,72,76],[81,0,-1,0,80,78]];
/* bulwar: leniwy groove 4/4, 16 szesnastek */
const BCH=[[41,[60,64,67,69]],[40,[59,62,67,71]],[45,[60,64,67,71]],[43,[58,62,65,69]]];
const BME=[72,-1,-1,76,-1,-1,79,-1,-1,77,-1,76,-1,-1,74,-1,71,-1,-1,74,-1,-1,-1,-1,79,-1,-1,-1,76,-1,-1,-1,72,-1,-1,71,-1,-1,72,-1,-1,-1,76,-1,-1,-1,-1,-1,74,-1,-1,72,-1,-1,70,-1,-1,-1,69,-1,-1,-1,-1,-1];
function sched(){
 if(document.hidden||S.st<0){nextT=ac.currentTime+.1;return}
 if(pl!==S.st){pl=S.st;step=0}
 if(nextT<ac.currentTime)nextT=ac.currentTime+.05;
 while(nextT<ac.currentTime+.2){const t=nextT;
  if(pl===0){const e=.19,b=Math.floor(step/6)%16,i=step%6,[r,ch]=WCH[b],rep=Math.floor(step/96)%4,sw=i%2?.035:0;
   if(i===0)osc('triangle',r-(b%2&&r>45?5:0),t,.34,.5,600,0,.012);if(i===2||i===4){pluck(ch,t,.075);hit(t,.035,5000,.06)}
   const m=WME[b][i];if(m>0&&rep!==3){let n=1;while(i+n<6&&WME[b][i+n]===0)n++;accd(m-(rep===2?12:0),t+sw,e*n*.92,.06)}
   if(rep===3&&i%2===0)osc('triangle',ch[(i/2+b)%3]+24,t,.22,.13,3000,0,.004);
   nextT+=e}
  else{const e=60/98/4,b=Math.floor(step/16)%4,i=step%16,[r,ch]=BCH[b],lp=700+500*Math.sin(step/64);
   if(i%8===0){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.12);g.gain.setValueAtTime(.55,t);g.gain.exponentialRampToValueAtTime(.001,t+.24);o.connect(g);g.connect(mus);o.start(t);o.stop(t+.3)}
   if(i%8===4)hit(t,.16,1800,.13);if(i%4===2)hit(t,.07,7000,.05);
   if([0,3,6,10,13].includes(i))osc('sawtooth',r-(i===13?0:0)+(i===10?12:0),t,e*1.7,.2,420);
   if(i===2||i===8||i===11)ch.forEach(m=>osc('sawtooth',m,t,e*2,.035,lp,6));
   const m=BME[step%64];if(m>0&&Math.floor(step/64)%2)accd(m,t,e*2.6,.04);
   nextT+=e*(i%2?.9:1.1)}
  step++}}
/* odgłosy warsztatu i jazdy */
const sfxV=()=>{if(fx)fx.gain.value=S.sfx/100};
function tone(f0,f1,t,d,g,ty='square',lp=3000){const o=ac.createOscillator(),e=ac.createGain(),f=ac.createBiquadFilter();o.type=ty;f.type='lowpass';f.frequency.value=lp;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);e.gain.setValueAtTime(g,t);e.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(f);f.connect(e);e.connect(fx);o.start(t);o.stop(t+d+.02)}
/* klucz pneumatyczny: turbinka + seria uderzeń + syk powietrza */
function impact(n=3){if(!ac)return;let t=ac.currentTime+.02;
  for(let k=0;k<n;k++){const d=.24+Math.random()*.16;tone(210,470+Math.random()*80,t,d*.45,.12,'sawtooth',1800);
    for(let i=0;i<d*34;i++){const u=t+d*.3+i/34;hit(u,.42,1500,.022,fx);tone(150,70,u,.02,.3,'square',900);tone(2300+Math.random()*500,1700,u,.018,.07,'triangle',6000)}
    hit(t+d*1.35,.16,4200,.16,fx);t+=d*1.35+.17}
  return t-ac.currentTime}
function clunk(){if(!ac)return;const t=ac.currentTime;hit(t,.5,500,.12,fx);tone(170,60,t,.14,.5,'triangle',700)}
function crash(v){if(!ac)return;const t=ac.currentTime,g=clamp(v/12,.15,.9);hit(t,g,300,.3,fx);tone(120,40,t,.2,g,'triangle',500);hit(t+.04,g*.5,2500,.22,fx)}
function woodSnap(){if(!ac)return;const t=ac.currentTime;[0,.03,.075].forEach(d=>{hit(t+d,.5,900,.07,fx);tone(500,160,t+d,.06,.3,'square',1500)})}
function beep(hi){if(ac)tone(hi?1040:520,hi?1040:520,ac.currentTime,hi?.5:.16,.22,'square',2600)}
/* silnik podczas jazdy */
let eng;
function engineOn(b){if(!ac||eng)return;const o=ac.createOscillator(),o2=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain(),sk=ac.createBufferSource(),sf=ac.createBiquadFilter(),sg=ac.createGain();
  const el=b.eng==='elec';o.type=el?'sine':'sawtooth';o2.type=el?'sine':'square';f.type='lowpass';f.Q.value=2;g.gain.value=0;o.connect(f);o2.connect(f);f.connect(g);g.connect(fx);
  sk.buffer=noise;sk.loop=true;sf.type='bandpass';sf.frequency.value=1500;sf.Q.value=1.4;sg.gain.value=0;sk.connect(sf);sf.connect(sg);sg.connect(fx);o.start();o2.start();sk.start();
  eng={o,o2,f,g,sk,sg,sf,k:isV6(b)?.075:isD(b)?.04:.034,el,loud:({s:.10,twin:.14,big:.17,side:.18})[b.muff]}}
function engineSet(rpm,thr,slip,loose){if(!eng)return;const t=ac.currentTime,h=eng.el?rpm*.12+40:Math.max(24,rpm*eng.k*.55);eng.o.frequency.setTargetAtTime(h,t,.03);eng.o2.frequency.setTargetAtTime(h*(eng.el?1.5:.5),t,.03);eng.f.frequency.setTargetAtTime(260+rpm*.16+thr*700,t,.05);eng.g.gain.setTargetAtTime(eng.loud*(.55+thr*.6)*(eng.el?.35:1),t,.05);eng.sf.frequency.setTargetAtTime(loose?700:1600,t,.05);eng.sg.gain.setTargetAtTime(slip*.3,t,.05)}
function engineOff(){if(!eng)return;const e=eng;eng=null;e.g.gain.setTargetAtTime(0,ac.currentTime,.1);e.sg.gain.setTargetAtTime(0,ac.currentTime,.05);setTimeout(()=>{e.o.stop();e.o2.stop();e.sk.stop()},600)}
/* głos mechanika: francuski głos przeglądarki, jeśli jest */
function say(fr){try{const y=window.speechSynthesis;if(!y||!S.voice)return;const v=y.getVoices().filter(v=>/^fr/i.test(v.lang));if(!v.length)return;y.cancel();const u=new SpeechSynthesisUtterance(fr);u.voice=v[Math.floor(Math.random()*v.length)];u.lang=u.voice.lang;u.rate=1.08;u.pitch=.85;u.volume=Math.min(1,S.sfx/100+.2);y.speak(u)}catch(e){}}
try{window.speechSynthesis&&speechSynthesis.getVoices()}catch(e){}
