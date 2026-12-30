import { TAU, rand, clamp, hex } from "../../core/index.js";
import { fire, frac, wind, gleam, brush, trace, bez } from "./_kindle.js";

export const meta = {
  name: "Umbra sun",
  desc: "A black sun with a turbulent corona. Hot plasma and smouldering shards whip behind the eclipse and reappear on the near lip of its tilted disc.",
  tags: ["fire","eclipse","solar","corona","aura","gravity","loop"],
  size: [228, 176], origin: [114, 88],
  duration: 2, loop: true, fps: 30, bg: "dark",
  options: { palette: ["#1b0b2b","#4d103a","#941044","#da1640","#ff4224","#ff8329","#ffc248","#ffe994","#fffaf0"], seed: 32 },
};

const {sin,cos,PI,abs,max,floor,hypot}=Math;
const UMBRA=hex("#09081a"), SHADOW=hex("#160b25");

// Inclination makes the back edge pass out of sight behind the umbra.
// Faster orbits belong to the thinner inner filaments.
function disc(p,f,near) {
  const {C,s,t}=f, a=t*PI;
  const tilt=-.27+.075*sin(a);
  const dx=cos(tilt),dy=sin(tilt);
  const at=(r,u,v=0)=>{
    const x=r*cos(u),y=(r*.183+1.6*sin(a+u*2))*sin(u)+v
      +(near ? -11*(sin(u)**6):0);
    return [x*dx-y*dy, x*dy+y*dx];
  };
  // A narrow central stream stays continuous as fragments overtake it.
  for (let j=-2;j<=2;j++){
    let last;
    for(let i=0;i<=116;i++){
      const u=(near?0:PI)+i*PI/116, q=at(58+4*j,u,j*1.3);
      const bright=.5+.5*sin(u*6-8*a+.35*j);
      if(last) p.line(...last,...q,C[j===0?(bright>.66?7:5):abs(j)===1?4:2]);
      if(near && j===0 && i%5===0)p.glow(...q,8,C[4],.14+.12*bright);
      last=q;
    }
  }
  // Plasma is a stack of torn arcs, not a filled ellipse.
  for(let i=0;i<40;i++){
    const d=rand(i,s), speed=d<.28?3:d<.65?2:1;
    const u0=TAU*frac(rand(i,8+s)+t*.5*speed);
    const len=.3+rand(i,s+4)*2, r=50+43*d, rise=3*sin(i+a*speed);
    let prev;
    const n=Math.ceil(len*24);
    for(let j=0;j<=n;j++){
      const v=j/n,u=u0-len*v;
      if((sin(u)>=0)!==near){prev=null;continue;}
      const q=at(r+5*v,u,rise+2*cos(i+u*3));
      const colour=clamp(floor(1.8+(1-d)*2.8+(1-v)*1.9+(i%7===0?.8:0)-(near?0:1.5)),1,7);
      if(prev) p.line(...prev,...q,C[colour]);
      if((j%9)===0 && (near||hypot(...q)>38))p.glow(...q,10,C[3],.1*(1-v));
      prev=q;
    }
  }
  for(let i=0;i<84;i++){
    const h=rand(i,611+s), r=56+h*45, u=TAU*rand(i,s+37)+a*(h<.38?2:1);
    if((sin(u)>=0)!==near)continue;
    const A=at(r,u,6*sin(u*4+i)),B=at(r,u-.15,6*sin(u*4+i));
    const k=rand(i,s+21);
    if(k>.8) {
      p.line(...B,...A,C[3]);p.line((A[0]+B[0])/2,(A[1]+B[1])/2,...A,C[5]);
      if(near||hypot(...A)>39)p.glow(...A,6,C[4],.45);
    }
    p.px(...A,C[k>.93?8:k>.48?5:2]);
  }
}
export function draw(p,t,o) {
  t%=2;
  const f=fire(o,t), {C,s}=f, a=t*PI;
  const R=33+1.3*sin(2*a);
  const spot=(u,r)=>[cos(u)*r,sin(u)*r];
  // Radial light with an empty umbra. Reject the dark inner and outer
  // regions before taking a square root.
  if(p.sn || p.cs!==1 || !Number.isInteger(p.tx) || !Number.isInteger(p.ty)){
    p.glowRing(0,0,R+6,24,C[3],.32);
  }else {
  const mid=R+6, stop=24, outer=(mid+stop)**2, inner=(mid-stop)**2;
  for(let v=-65;v<65;v++)for(let u=-65;u<65;u++){
    const r2=(v+.5)**2+(u+.5)**2;
    if(r2>outer||r2<inner)continue;
    const d=1-abs(Math.sqrt(r2)-mid)/stop;
    p.light(u,v,C[3],.32*d*d);
  }
  }
  disc(p,f,false);
  for(let i=0;i<24;i++) {
    const u=TAU*i/24+a+rand(i,s)*.13;
    const k=.5+.5*sin(3*a+i*8.8);
    const h=9+rand(i,s+9)*21*(.2+.8*k);
    const A=spot(u,R-2),B=spot(u+.14,R+h*.56), D=spot(u+.32,R+h),E=spot(u+.74,R+h*.36);
    const b=[...A,...B,...D,...E];
    brush(p,b,4.18,C[1],.87);
    brush(p,b,2.2,C[3],.85,-.6,.02,.98);
    trace(p,b,C[4],.07,.64+.26*k,1,8);
    const q=bez(b,.44);
    p.glow(...q,12,C[3],.23);
    p.line(...spot(u+.37,R+h+1),...spot(u+.41,R+h+2),C[4]);
  }
  // Two advected bands shear across the rim. The hot rim is interrupted
  // by eclipsing ridges while its long prominence folds back on itself.
  const d0=a+.3;
  p.shade(-54,-54,54,54,(x,y)=>{
    const d=x*x+y*y;
    if(d<26*26)return UMBRA;
    if(d>54*54)return;
    const r=Math.sqrt(d),u=Math.atan2(y,x),l=u/TAU;
    const hot=cos(u-d0),side=sin(5*u-4*a);
    const g=wind(l*64-64*t*.5,r*.24+t*8+s);
    const tide=1.5*side+sin(10*u-4*a);
    const glow=R+.5*hot;
    if(r<glow-1.65)return r<glow-4?UMBRA:SHADOW;
    if(r<glow+.5)return C[hot>.56?8:hot>-.6?6:4];
    const band=r-glow;
    const plume=(5.2+3.1*g+1.6*tide+1.6*hot+2.3*cos(7*u-6*a-band*.27));
    const h=band/plume;
    if(h>1 || plume<.2)return;
    return C[clamp(floor(6.4-4*h+1.5*g+hot),1,8)];
  });
  disc(p,f,true);
  const k=.55+.42*max(0,cos(2*a-.66));
  for(let i=0;i<65;i++){
    const v=frac(t*.5+rand(i,s+61)),u=i*5.17+a+v*.53;
    const rad=R+10+v*21, q=spot(u,rad), w=1-v;
    if(i%7===0) {
      const A=spot(u-.12,rad+1);
      brush(p,[...A,...spot(u-.04,rad),...spot(u-.02,rad),...q],1.7,C[2],.4);
    }
    p.px(...q,C[v<.34?6:v<.7?4:2]);
    if(w>.56)p.glow(...q,5,C[4],.27*w);
  }
  const X=spot(d0,R+1);
  gleam(p,C,...X,32,9,k);
  p.glow(...X,29,C[5],.57);
  gleam(p,C,...spot(d0+PI,R),10,6,.8-k*.51);
}
