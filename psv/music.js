'use strict';
/* Original background music, played live by the browser: no recording or film music is used.
   Drums and brass grow while the visitor scrolls and settle to a low pulse when they stop.
   To use your own licensed track instead, put its path here, e.g. 'assets/bgm.mp3'. */
(()=>{
const TRACK='';
const STEP=60/94/4,VOLUME=.5;   // sixteenth notes at 94 beats a minute
const hz=n=>440*2**((n-69)/12);
/* ---- Instruments ---- */
function band(ctx,out){
  const len=ctx.sampleRate,noise=ctx.createBuffer(1,len,len),d=noise.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
  const master=ctx.createDynamicsCompressor();master.threshold.value=-16;master.ratio.value=5;master.connect(out);
  const calm=ctx.createGain(),full=ctx.createGain();full.gain.value=0;calm.connect(master);full.connect(master);
  const env=(to,t,peak,dur,a=.004)=>{const g=ctx.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+dur);g.connect(to);return g};
  const osc=(type,f,t,dur,to)=>{const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.connect(to);o.start(t);o.stop(t+dur+.02);return o};
  const hiss=(t,dur,peak,type,f,q,to)=>{const s=ctx.createBufferSource(),b=ctx.createBiquadFilter();s.buffer=noise;b.type=type;b.frequency.value=f;b.Q.value=q;s.connect(b);b.connect(env(to,t,peak,dur,.002));s.start(t,Math.random()*.5);s.stop(t+dur+.02)};
  const drum=(t,v,to,f=120,low=42,dur=.42)=>{osc('sine',f,t,dur,env(to,t,v,dur)).frequency.exponentialRampToValueAtTime(low,t+.12)};
  const parai=(t,v,to)=>{osc('triangle',330,t,.13,env(to,t,v*.6,.13)).frequency.exponentialRampToValueAtTime(190,t+.07);hiss(t,.09,v*.8,'bandpass',1900,1.2,to)};
  const clap=(t,v,to)=>[0,.012,.026].forEach(q=>hiss(t+q,.16,v,'bandpass',1300,.8,to));
  const brass=(t,n,dur,v,to)=>{const f=ctx.createBiquadFilter();f.type='lowpass';f.Q.value=2;f.frequency.setValueAtTime(280,t);f.frequency.linearRampToValueAtTime(1500,t+.07);f.frequency.exponentialRampToValueAtTime(380,t+dur);
    f.connect(env(to,t,v,dur,.03));[[0,-7],[0,6],[7,3],[12,-4]].forEach(([k,c])=>{osc('sawtooth',hz(n+k),t,dur,f).detune.value=c})};
  const bass=(t,n,v,to)=>{const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=420;f.connect(env(to,t,v,.24));osc('sawtooth',hz(n),t,.24,f)};
  const pluck=(t,n,v,to)=>{osc('triangle',hz(n),t,.5,env(to,t,v,.5));osc('sine',hz(n)*2,t,.2,env(to,t,v*.35,.2))};
  /* ---- The tune: four bars, sixteen steps each ---- */
  const root=[38,38,41,36],low='x..x..x.x..x..x.',par='x.xx.xx.x.xxx.xx',hook=[[62,,,65,,,64,,62,,,57,,,60,],[62,,,65,,,69,,67,,,65,,,64,],[65,,,69,,,67,,65,,,64,,,60,],[64,,,60,,,57,,60,,61,,62,,,]];
  function step(i,t){
    const bar=(i>>4)%4,s=i%16,phrase=(i>>6)%2,r=root[bar];
    if(s===0||s===10)drum(t,s?.45:.8,calm);
    if(low[s]==='x')bass(t,r,.16,calm);
    const h=hook[bar][s];if(h&&phrase)pluck(t,h,.1,calm);
    if(s%8===0||s===6||s===11)drum(t,.75,full,150,48);
    if(par[s]==='x')parai(t,s%4?.16:.3,full);
    if(s===4||s===12)clap(t,.28,full);
    if(bar===3&&s>11)drum(t,.55,full,210-(s-12)*28,70,.2);
    if(s===0)brass(t,r+12,.55,.12,full);if(s===6)brass(t,r+12,.22,.1,full);if(s===11&&bar%2)brass(t,r+15,.4,.11,full);
    if(h&&phrase)pluck(t,h+12,.08,full);
  }
  return {step,energy:(v,t)=>full.gain.setTargetAtTime(v,t,v>.5?.18:.7)};
}
window.PSVBand={band,STEP};   // used by the sound check
/* ---- Player ---- */
const button=document.getElementById('sound');
let ctx,out,b,audio,on=false,want=true,next=0,i=0,timer,moved=-9,scrolled=scrollY;
try{want=localStorage.getItem('psv-music')!=='off'}catch{}
const show=()=>button.setAttribute('aria-pressed',on);
function tick(){
  if(next<ctx.currentTime)next=ctx.currentTime+.06;
  while(next<ctx.currentTime+.35){b.step(i++,next);next+=STEP}
  b.energy(performance.now()/1000-moved<1.2?.9:.0,ctx.currentTime);
}
async function play(){
  if(on)return;on=true;show();
  if(TRACK){audio=audio||Object.assign(new Audio(TRACK),{loop:true,volume:VOLUME});try{await audio.play()}catch{on=false;show()}return}
  if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();out=ctx.createGain();out.connect(ctx.destination);b=band(ctx,out)}
  await ctx.resume();if(!on)return;
  out.gain.cancelScheduledValues(ctx.currentTime);out.gain.setTargetAtTime(VOLUME,ctx.currentTime,.25);moved=performance.now()/1000;clearInterval(timer);tick();timer=setInterval(tick,100);
}
function stop(){
  on=false;show();if(TRACK){audio&&audio.pause();return}
  if(!ctx)return;clearInterval(timer);out.gain.cancelScheduledValues(ctx.currentTime);out.gain.setTargetAtTime(0,ctx.currentTime,.08);setTimeout(()=>{if(!on)ctx.suspend()},500);
}
button.addEventListener('click',()=>{want=!on;on?stop():play();try{localStorage.setItem('psv-music',want?'on':'off')}catch{}});
addEventListener('scroll',()=>{if(Math.abs(scrollY-scrolled)>3){scrolled=scrollY;moved=performance.now()/1000}},{passive:true});
// Browsers only allow sound after a tap, click or key press, so start on the first one.
const first=e=>{if(e.target.closest&&e.target.closest('#sound'))return;if(want&&!on)play();['pointerup','keydown'].forEach(n=>removeEventListener(n,first))};
['pointerup','keydown'].forEach(n=>addEventListener(n,first));
let resume=false;
document.addEventListener('visibilitychange',()=>{if(document.hidden){resume=on;if(on)stop()}else if(resume)play()});
show();
})();
