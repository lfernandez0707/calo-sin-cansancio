/* ============ LA BANDA: jazz fusion en directo ============
   Batería, bajo slap, Rhodes, metales y un solista que improvisa: cada vuelta suena distinta. */
const MUS={cur:null,iv:0};
const Banda=(()=>{
 const hz=n=>440*2**((n-69)/12),R=Math.random,elige=a=>a[Math.floor(R()*a.length)];
 
 function mezcla(a){ // bus con compresor, eco y sala
  const o=a.createGain(),c=a.createDynamicsCompressor(),seco=a.createGain(),eco=a.createDelay(1),fb=a.createGain(),fe=a.createBiquadFilter(),sala=a.createConvolver(),gs=a.createGain(),fx=a.createGain();
  c.threshold.value=-16;c.ratio.value=4;c.attack.value=.006;c.release.value=.18;fe.type='lowpass';fe.frequency.value=2600;fb.gain.value=.3;gs.gain.value=.5;
  const b=a.createBuffer(2,a.sampleRate*.8,a.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);for(let i=0;i<d.length;i++)d[i]=(R()*2-1)*(1-i/d.length)**3.2}sala.buffer=b;
  seco.connect(o);fx.connect(eco);eco.connect(fe);fe.connect(fb);fb.connect(eco);fe.connect(o);fx.connect(sala);sala.connect(gs);gs.connect(o);o.connect(c);c.connect(a.destination);
  return{o,seco,fx,eco}}
 function env(a,g,t,at,pico,dec,sus,dur,rel){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(pico,t+at);g.gain.exponentialRampToValueAtTime(Math.max(.0002,pico*sus),t+at+dec);g.gain.setValueAtTime(Math.max(.0002,pico*sus),Math.max(t+at+dec,t+dur));g.gain.exponentialRampToValueAtTime(.0001,Math.max(t+at+dec,t+dur)+rel)}
 const pan=(a,x)=>{if(!a.createStereoPanner)return a.createGain();const p=a.createStereoPanner();p.pan.value=x;return p};
 const golpes={};
 function golpe(a,len,f,tipo,q){ // ruido filtrado (biquad) con caída, calculado a mano
  const sr=a.sampleRate,n=Math.ceil(sr*(len+.02)),b=a.createBuffer(1,n,sr),d=b.getChannelData(0),w=2*Math.PI*f/sr,c=Math.cos(w),al=Math.sin(w)/(2*q),a0=1+al;
  const [b0,b1,b2]=tipo==='highpass'?[(1+c)/2,-(1+c),(1+c)/2]:[al,0,-al];let x1=0,x2=0,y1=0,y2=0;
  for(let i=0;i<n;i++){const x=R()*2-1,y=(b0*x+b1*x1+b2*x2+2*c*y1-(1-al)*y2)/a0;x2=x1;x1=x;y2=y1;y1=y;d[i]=y*Math.exp(-7*i/sr/len)}return b}
 const I={
  bombo(a,m,t,v){const o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(46,t+.09);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.26);o.connect(g).connect(m.seco);o.start(t);o.stop(t+.28)},
  ruido(a,m,t,v,len,f,tipo,q,p,fx){const k=[len,f,tipo,q,a.sampleRate].join(),g=a.createGain(),s=a.createBufferSource();let b=golpes[k];if(!b)b=golpes[k]=golpe(a,len,f,tipo,q);s.buffer=b;s.playbackRate.value=.96+R()*.08;g.gain.value=v;s.connect(g);let d=g;if(p){d=pan(a,p);g.connect(d)}d.connect(m.seco);if(fx)d.connect(m.fx);s.start(t)},
  caja(a,m,t,v){I.ruido(a,m,t,v*.8,.16,2100,'bandpass',.6,.05,v>.3);const o=a.createOscillator(),g=a.createGain();o.type='triangle';o.frequency.setValueAtTime(235,t);o.frequency.exponentialRampToValueAtTime(170,t+.06);g.gain.setValueAtTime(v*.55,t);g.gain.exponentialRampToValueAtTime(.001,t+.11);o.connect(g).connect(m.seco);o.start(t);o.stop(t+.13)},
  char(a,m,t,v,ab){I.ruido(a,m,t,v,ab?.24:.045,8800,'highpass',.7,.28)},
  ride(a,m,t,v){I.ruido(a,m,t,v,.32,6900,'bandpass',2.2,-.32)},
  bajo(a,m,t,n,d,v,slap){const o=a.createOscillator(),s=a.createOscillator(),f=a.createBiquadFilter(),g=a.createGain(),gs=a.createGain();o.type='sawtooth';s.type='sine';o.frequency.value=s.frequency.value=hz(n);gs.gain.value=.8;f.type='lowpass';f.Q.value=slap?7:3;f.frequency.setValueAtTime(slap?2600:1000,t);f.frequency.exponentialRampToValueAtTime(slap?330:260,t+(slap?.09:.16));env(a,g,t,.004,v,.12,.6,d,.05);o.connect(f).connect(g);s.connect(gs).connect(g);g.connect(m.seco);o.start(t);s.start(t);o.stop(t+d+.3);s.stop(t+d+.3);if(slap)I.ruido(a,m,t,v*.22,.02,3200,'bandpass',1)},
  rhodes(a,m,t,ns,d,v){ns.forEach((n,i)=>{const c=a.createOscillator(),mo=a.createOscillator(),mg=a.createGain(),g=a.createGain(),p=pan(a,(i/(ns.length-1||1)-.5)*.7),tt=t+i*.006;c.frequency.value=hz(n);c.detune.value=(i%2?4:-4);mo.frequency.value=hz(n);mg.gain.setValueAtTime(hz(n)*1.5,tt);mg.gain.exponentialRampToValueAtTime(hz(n)*.12,tt+.5);mo.connect(mg).connect(c.frequency);env(a,g,tt,.005,v,.5,.45,d,.18);c.connect(g).connect(p);p.connect(m.seco);p.connect(m.fx);c.start(tt);mo.start(tt);c.stop(tt+d+.8);mo.stop(tt+d+.8)})},
  metal(a,m,t,ns,d,v){const f=a.createBiquadFilter(),g=a.createGain();f.type='lowpass';f.Q.value=1.2;f.frequency.setValueAtTime(700,t);f.frequency.linearRampToValueAtTime(3600,t+.05);f.frequency.exponentialRampToValueAtTime(1500,t+Math.max(.12,d));env(a,g,t,.018,v,.09,.75,d,.07);f.connect(g);g.connect(m.seco);g.connect(m.fx);ns.forEach((n,i)=>(i%2?[6]:[-7]).forEach(de=>{const o=a.createOscillator();o.type='sawtooth';o.detune.value=de+i;o.frequency.setValueAtTime(hz(n)*.975,t);o.frequency.exponentialRampToValueAtTime(hz(n),t+.035);o.connect(f);o.start(t);o.stop(t+d+.3)}))},
  solo(a,m,t,n,d,v,de){const o=a.createOscillator(),o2=a.createOscillator(),f=a.createBiquadFilter(),g=a.createGain(),l=a.createOscillator(),lg=a.createGain(),p=pan(a,.12);o.type='sawtooth';o2.type='square';o2.detune.value=8;f.type='lowpass';f.Q.value=4;f.frequency.setValueAtTime(1100,t);f.frequency.linearRampToValueAtTime(2700,t+.05);f.frequency.exponentialRampToValueAtTime(1300,t+.3);[o,o2].forEach(x=>{x.frequency.setValueAtTime(hz(de||n),t);x.frequency.exponentialRampToValueAtTime(hz(n),t+(de?.045:.001));x.connect(f)});l.frequency.value=5.6;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(d>.3?hz(n)*.011:0,t+Math.min(.5,d));l.connect(lg);lg.connect(o.frequency);lg.connect(o2.frequency);env(a,g,t,.012,v,.1,.75,d,.08);f.connect(g).connect(p);p.connect(m.seco);p.connect(m.fx);[o,o2,l].forEach(x=>{x.start(t);x.stop(t+d+.3)})}
 };
 /* acorde: b = bajo, v = voces del Rhodes, e = escala del solista */
 const A=(b,v,e)=>({b,v,e});
 const dor=r=>[0,2,3,5,7,9,10].map(x=>x+r),mix=r=>[0,2,4,5,7,9,10].map(x=>x+r),lid=r=>[0,2,4,6,7,9,11].map(x=>x+r),alt=r=>[0,1,3,4,6,8,10].map(x=>x+r);
 const T={
  intro:{bpm:122,sw:.08,vol:.62,f:[
   {c:[A(38,[53,57,60,64],dor(2)),A(43,[53,57,59,64],mix(7)),A(36,[52,55,59,62],lid(0)),A(33,[55,58,61,65],alt(9))],tema:1,met:1},
   {c:[A(41,[52,55,57,60],lid(5)),A(40,[50,55,56,60],alt(4)),A(45,[52,55,59,60],dor(9)),A(38,[54,57,60,64],mix(2))],solo:1,met:1},
   {c:[A(46,[53,57,60,62],lid(10)),A(45,[55,58,61,65],alt(9)),A(38,[53,57,60,64],dor(2)),A(43,[53,57,59,64],mix(7))],tema:2,met:1}]},
  ambiente:{bpm:98,sw:.14,vol:.52,f:[
   {c:[A(41,[52,55,57,60],lid(5)),A(40,[50,55,56,60],alt(4)),A(45,[52,55,59,60],dor(9)),A(43,[53,58,62,64],dor(7))],tema:1},
   {c:[A(46,[53,57,60,62],lid(10)),A(45,[55,58,61,65],alt(9)),A(38,[53,57,60,64],dor(2)),A(43,[53,57,59,64],mix(7))],solo:1},
   {c:[A(41,[52,55,57,60],lid(5)),A(43,[53,57,59,64],mix(7)),A(40,[50,55,59,62],dor(4)),A(45,[55,58,61,65],alt(9))],solo:1,met:1}]},
  tension:{bpm:108,sw:.04,vol:.5,f:[
   {c:[A(40,[50,55,56,62],alt(4)),A(40,[50,55,56,62],alt(4)),A(41,[51,55,57,62],mix(5)),A(39,[49,53,55,60],mix(3))],riff:1},
   {c:[A(40,[50,55,56,62],alt(4)),A(43,[53,58,59,64],alt(7)),A(46,[56,61,62,67],alt(10)),A(45,[55,60,61,66],alt(9))],riff:1,met:1}]}
 };
 /* temas escritos: [paso de 16, nota, duración en pasos] por compás */
 const TEMA={
  intro:{1:[[[0,69,2],[3,72,1],[4,74,3],[8,77,2],[11,76,1],[12,74,2]],[[0,71,3],[4,74,1],[6,77,4],[12,76,1],[14,74,2]],[[0,76,5],[6,74,1],[8,71,2],[11,72,1],[12,67,3]],[[2,73,1],[3,76,1],[4,79,3],[8,77,1],[10,76,1],[12,73,3]]],
         2:[[[0,77,2],[2,74,1],[4,70,2],[7,74,4],[12,77,2]],[[0,76,3],[4,73,1],[6,79,5],[12,77,1],[14,76,1]],[[0,77,2],[3,76,1],[4,74,2],[8,69,4],[14,72,1]],[[0,74,1],[2,74,1],[3,77,3],[8,79,2],[11,81,4]]]},
  ambiente:{1:[[[2,72,2],[4,76,5],[11,74,1],[12,72,3]],[[0,71,3],[6,68,2],[8,74,6]],[[2,72,2],[4,71,2],[7,67,5],[14,69,2]],[[0,70,5],[6,74,2],[8,72,6]]]}
 };
 const GROOVE=[{b:[0,3,7,10],c:[4,12],g:[6,9,15]},{b:[0,6,10,13],c:[4,12],g:[7,11]},{b:[0,3,8,11],c:[4,12],g:[2,7,14]}];
 const BAJO=[[[0,0,2,0],[3,12,1,1],[6,0,1,0],[7,10,1,1],[10,0,2,0],[13,7,1,0],[14,12,1,1]],[[0,0,3,0],[4,12,1,1],[7,7,1,0],[8,0,1,0],[11,10,1,1],[12,12,1,1],[14,5,1,0]],[[0,0,1,0],[2,0,1,0],[3,12,1,1],[6,7,2,0],[10,12,1,1],[11,10,1,0],[13,7,1,0]]];
 const FIG=[[0,2,4,6],[0,3,4,7,10],[2,3,4,6,8],[0,1,2,3,6],[0,4,6,7,8,10],[3,4,6,10,11,12]];
 let motivo=[0,1,2,1],ult=74;
 function frase(ac){if(R()<.4)motivo=Array.from({length:4},()=>elige([-2,-1,-1,1,1,2,3]));const esc=[];for(let o=5;o<8;o++)ac.e.forEach(x=>{const n=x%12+12*o;if(n>=64&&n<=88)esc.push(n)});esc.sort((x,y)=>x-y);
  const ch=ac.v.map(x=>x%12);let i=esc.reduce((m,n,k)=>Math.abs(n-ult)<Math.abs(esc[m]-ult)?k:m,0);const pasos=elige(FIG),des=elige([0,0,2,4]);
  return pasos.map((p,k)=>{i+=motivo[k%4];if(i<1)i=2;if(i>esc.length-2)i=esc.length-4;let n=esc[i];if(!(p%4)&&!ch.includes(n%12)){const v=[esc[i-1],esc[i+1]].find(x=>ch.includes(x%12));if(v){n=v;i=esc.indexOf(v)}}const de=ult;ult=n;return[p+des,n,(pasos[k+1]||p+3)-p,de]}).filter(x=>x[0]<16)}
 let E=null;
 function compas(a,m,id,b,t,e){
  const p=T[id],sec=p.f[Math.floor(b/8)%p.f.length],ac=sec.c[b%4],s=60/p.bpm/4,fin=b%8===7,t16=i=>t+(i+(i%2?p.sw*2:0))*s,h=()=>(.85+R()*.3),n=Math.floor(b/8);
  if(b%8===0){e.g=elige(GROOVE);e.l=elige(BAJO);e.ride=!!sec.solo&&R()<.7}
  if(b%8===0&&b)I.ruido(a,m,t,.22,1.3,5200,'highpass',.5,-.2,1);
  e.g.b.forEach(i=>I.bombo(a,m,t16(i),.75*h()));if(!(fin&&id!=='tension'))e.g.c.forEach(i=>I.caja(a,m,t16(i),.5*h()));e.g.g.forEach(i=>I.caja(a,m,t16(i),.09*h()));
  for(let i=0;i<16;i++){if(e.ride){if(i%4===0||i%4===3)I.ride(a,m,t16(i),.1*h())}else I.char(a,m,t16(i),(i%4===2?.13:i%2?.05:.085)*h(),i===14&&R()<.4)}
  if(fin&&id!=='tension')[8,9,10,12,13,14,15].forEach((i,k)=>R()<.85&&I.caja(a,m,t16(i),.2+k*.05));
  e.l.forEach(([i,iv,d,sl])=>I.bajo(a,m,t16(i),ac.b+(iv===10?(ac.e.some(x=>(x-ac.b+120)%12===10)?10:7):iv),d*s*.85,.34*h(),sl));
  (id==='tension'?[[0,1],[3,1],[10,2]]:b%2?[[2,3],[7,2],[11,4]]:[[0,4],[6,2],[11,3]]).forEach(([i,d])=>I.rhodes(a,m,t16(i),ac.v,d*s,.065*h()));
  if(sec.met&&(b%2||id==='intro')){const ns=ac.v.slice(1).map(x=>x+12);(b%4===3?[[0,1],[3,1],[6,1],[10,3]]:[[10,1],[13,2]]).forEach(([i,d])=>I.metal(a,m,t16(i),ns,d*s*.8,.03))}
  if(sec.riff){const r=ac.b+24;[[0,0],[3,3],[4,4],[7,0],[10,10],[11,9],[14,7]].forEach(([i,x])=>I.solo(a,m,t16(i),r+x,s*.6,.022));if(b%4===3)frase(ac).forEach(([i,x,d,de])=>I.solo(a,m,t16(i),x,d*s*.8,.03,de))}
  const te=sec.tema&&TEMA[id]&&TEMA[id][sec.tema];
  if(te)te[b%4].forEach(([i,x,d])=>{const y=x+(n>=p.f.length&&b%8>3&&R()<.12?12:0);I.solo(a,m,t16(i),y,d*s*.9,.05);if(id==='intro')I.metal(a,m,t16(i),[y-12],d*s*.8,.022)});
  if(sec.solo&&(b%4!==3||R()<.6))frase(ac).forEach(([i,x,d,de])=>I.solo(a,m,t16(i),x,d*s*.85,.048,R()<.25?de:0));
  return 16*s}
 function para(){if(!E)return;const x=E;E=null;clearInterval(x.iv);const t=x.a.currentTime;x.m.o.gain.cancelScheduledValues(t);x.m.o.gain.setTargetAtTime(0,t,.12);setTimeout(()=>{try{x.m.o.disconnect()}catch(e){}},900)}
 function toca(id){para();const a=A2();if(!a)return;const m=mezcla(a),x=E={a,m,iv:0,b:0,t:a.currentTime+.08,e:{}};m.eco.delayTime.value=60/T[id].bpm*.75;m.o.gain.value=T[id].vol;
  const f=()=>{if(a.state!=='running'){x.t=a.currentTime+.1;return}if(x.t<a.currentTime)x.t=a.currentTime+.05;while(x.t<a.currentTime+(document.hidden?2.8:.9))x.t+=compas(a,m,id,x.b++,x.t,x.e)};f();x.iv=setInterval(f,200)}

 return{toca,para,I,T,async prueba(id,seg){const a=new OfflineAudioContext(2,44100*seg,44100);const m=mezcla(a);m.eco.delayTime.value=60/T[id].bpm*.75;m.o.gain.value=T[id].vol;let t=.05,b=0;const e={};while(t<seg)t+=compas(a,m,id,b++,t,e);return a.startRendering()}}
})();
function A2(){return A()}

function music(id,otra){if(id&&!Banda.T[id])return;if(id&&id===MUS.cur&&!otra)return;MUS.cur=id||null;Banda.para();if(id&&!S.muted)Banda.toca(id)}
