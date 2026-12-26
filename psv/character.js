'use strict';
/* The walking character. Every pose is a set of joint angles (radians, 0 = straight down,
   positive = forward), so the character can blend smoothly between any two poses. */
const Character=(()=>{
  const INK='#12302a',SKIN='#a8673f',DARK='#8c5330',WHITE='#fff',GOLD='#d8971c',HAIR='#1d1a18';
  const poses={
    stand:{lean:0,la:.08,lf:.18,ra:-.1,rf:.05,lt:.06,ls:.02,rt:-.07,rs:-.1},
    crouch:{lean:.45,la:-.7,lf:-.4,ra:-.9,rf:-.6,lt:1.05,ls:-.55,rt:.8,rs:-.75},
    air:{lean:.18,la:2.1,lf:2.5,ra:-1.1,rf:-.5,lt:1.15,ls:-.1,rt:-.35,rs:-1.15},
    reach:{lean:.05,la:2.75,lf:2.95,ra:2.35,rf:2.9,lt:.2,ls:.05,rt:-.2,rs:-.25},
    present:{lean:.03,la:1.35,lf:1.65,ra:-.1,rf:.1,lt:.06,ls:.02,rt:-.07,rs:-.1},
    wave:{lean:-.03,la:.08,lf:.2,ra:-2.2,rf:-2.9,lt:.06,ls:.02,rt:-.07,rs:-.1},
    glide:{lean:.05,la:2.8,lf:3.05,ra:2.6,rf:3,lt:.35,ls:-.2,rt:.05,rs:-.5},
    sit:{lean:.08,la:.75,lf:1.45,ra:.6,rf:1.35,lt:1.5,ls:.08,rt:1.42,rs:-.05}
  };
  const mix=(a,b,t)=>{const o={};for(const k in a)o[k]=a[k]+(b[k]-a[k])*t;return o};
  function walk(phase,amp=1){
    const s=Math.sin(phase),c=Math.cos(phase),A=.42*amp;
    const lt=A*s,rt=-A*s;
    return {lean:.09*amp,la:-.6*amp*s,lf:-.6*amp*s+.12+.35*amp,ra:.6*amp*s,rf:.6*amp*s+.12+.35*amp,
      lt,ls:lt-amp*(.12+.95*Math.max(0,c)),rt,rs:rt-amp*(.12+.95*Math.max(0,-c))};
  }
  const n=v=>v.toFixed(2);
  const P=(p,l,a)=>[p[0]+l*Math.sin(a),p[1]+l*Math.cos(a)];
  const limb=(a,b,c,w,col)=>`<path d="M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}L${n(c[0])} ${n(c[1])}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  // Returns markup with the lowest foot on y=0, plus the position of the front hand.
  function draw(p,{tool=''}={}){
    const legs=(t,s)=>{const k=P([0,0],22,t);return [k,P(k,22,s)]};
    const [lk,lf]=legs(p.lt,p.ls),[rk,rf]=legs(p.rt,p.rs);
    const hy=-Math.max(lf[1],rf[1])-3,o=q=>[q[0],q[1]+hy],hip=[0,hy];
    const up=(l,off=0)=>[Math.sin(p.lean)*l+Math.cos(p.lean)*off,hy-Math.cos(p.lean)*l+Math.sin(p.lean)*off];
    const sh=up(28),head=up(43,1.5);
    const arm=(a,f)=>{const e=P(sh,14,a);return [e,P(e,14,f)]};
    const [le,lh]=arm(p.la,p.lf),[re,rh]=arm(p.ra,p.rf);
    const oval=(f,col)=>`<ellipse cx="${n(f[0]+3)}" cy="${n(f[1]+.6)}" rx="6" ry="2.6" fill="${col}"/>`;
    const deg=n(p.lean*57.3),line=`stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"`;
    // Sleeve to the elbow, then the forearm.
    const armOf=(e,h,c)=>limb(e,e,h,4.6,c)+limb(sh,sh,e,8.4,INK)+limb(sh,sh,e,5.2,WHITE);
    // The veshti hangs from the waist to both ankles.
    const K=[o(lk),o(rk)].sort((a,b)=>a[0]-b[0]),F=[o(lf),o(rf)].sort((a,b)=>a[0]-b[0]);
    const q=(v,dx,dy=0)=>`${n(v[0]+dx)} ${n(v[1]+dy)}`;
    const cloth=`<path d="M-7 ${n(hy-3)}L${q(K[0],-5.5)}L${q(F[0],-5,-4)}L${q(F[1],5,-4)}L${q(K[1],5.5)}L7 ${n(hy-3)}Z" fill="${WHITE}" ${line}/><path d="M${q(F[0],-4,-7.5)}L${q(F[1],4,-7.5)}" stroke="${GOLD}" stroke-width="2.6"/><path d="M2 ${n(hy)}L${q(K[1],1)}L${q(F[1],0,-9)}" fill="none" stroke="${INK}" stroke-width="1" opacity=".45"/>`;
    const body=armOf(re,rh,DARK)+oval(o(rf),DARK)+oval(o(lf),SKIN)+cloth+
      `<g transform="translate(0 ${n(hy)}) rotate(${deg})"><path d="M-2.5 -30H3.5V-39H-2.5Z" fill="${SKIN}"/><path d="M-7.5 3Q-9 -14 -7.5 -28Q-4 -33 1 -33Q7 -32 8 -27Q8.5 -12 7.5 3Z" fill="${WHITE}" ${line}/><path d="M-5 -32Q1 -26 3 -14L4 5" fill="none" stroke="${GOLD}" stroke-width="4" stroke-linecap="round"/></g>`+
      `<g transform="translate(${n(head[0])} ${n(head[1])}) rotate(${n(p.lean*30)})"><path d="M-8 1Q-9 -9 0 -9.5Q8 -9.5 8 -2L10 1.4L8 2.4Q8 8.5 2 8.8Q-6 9 -8 1Z" fill="${SKIN}"/><path d="M-8.5 3Q-12 -10 -2 -12.5Q7 -14.5 9.5 -8Q4 -8 1 -5.5Q-4 -5 -4 1Q-6 4 -8.5 3Z" fill="${HAIR}"/><circle cx="5" cy="-1.2" r="1.1" fill="${HAIR}"/><path d="M2.5 4.2Q6 2.4 9 3.8Q8 5.4 5.5 5Q3.6 5 3 7Z" fill="${HAIR}"/></g>`+
      armOf(le,lh,SKIN)+(tool?`<g transform="translate(${n(lh[0])} ${n(lh[1])})">${tool}</g>`:'');
    return body;
  }
  return {poses,mix,walk,draw};
})();
