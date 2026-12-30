import { TAU, rand, smooth } from "../../core/index.js";
import { fire, wind, fill, brush, gleam, shower, flecks, cloud } from "./_kindle.js";

export const meta = {
  name: "Blazing crescent",
  desc: "A gold edge whips across a ragged sheet of flame. A second, finer cut catches it at the end and bursts into a shower of sparks.",
  tags: ["fire","slash","melee","scythe","directional","impact","one-shot"],
  size: [274, 204], origin: [135, 107],
  duration: 2, loop: false, fps: 30, bg: "dark",
  options: { palette: ["#310e29","#6f1434","#b31c2b","#f13517","#ff6715","#ff9c24","#ffd554","#fff2a1","#fffff0"], seed: 37 },
};

const {sin,cos,PI,max,min,floor}=Math;
const STRIKE=.50;

// The edge, the slower mantle and the sheared-off scales all sample the
// same projected swing. R is a radial offset measured in source pixels.
function path(u,r) {
  const a=-3.13+u*4.23, b=-.57;
  const x=(91+r)*cos(a), y=(55+r*.67)*sin(a);
  return [x*cos(b)-y*sin(b),x*sin(b)+y*cos(b)+1];
}
function cut(p,f) {
  const {C,t,s}=f;
  const head=smooth(.205,STRIKE,t), tail=smooth(.54,1.03,t);
  const life=(1-smooth(.51,1.16,t))*min(1,(head-tail)*2.45);
  if(head<=tail || life===0)return;
  const at=(u,r)=>path(u,r);
  const band=(lo,hi,c)=>{
    const A=[],B=[];
    for(let i=0;i<=88;i++){
      const v=i/88,u=tail+(head-tail)*v;
      const peak=sin(PI*v)**.71;
      const wave=wind(u*12+s,t*8)*8+sin(39*u-t*21)*3;
      A.push(at(u,(lo[0]+wave*lo[1])*peak*life));
      B.push(at(u,(hi[0]+wave*hi[1])*peak*life));
    }
    fill(p,A.concat(B.reverse()),c);
  };
  for(let i=0;i<54;i++) {
    const u=.02+i/56;
    if(u>head || u<tail)continue;
    const fade=sin(PI*(u-tail)/(head-tail))**.62;
    const k=fade*life, d=.025+rand(i,s)*.13;
    const h=9+rand(i,s+12)*32+sin(i+t*23)*7;
    const b=[...at(u,-3),...at(u-.012,h*.63*k),...at(max(0,u-d*.64),k*(h-4)),...at(max(0,u-d),k*h)];
    brush(p,b,10*k,C[1],.92);
    brush(p,b,7*k,C[3],.9,.22,.04,.89);
    brush(p,b,4*k,C[4],.72,.28,.11,.65);
    if(i%2===0)p.glow(...at(u,9*k),19,C[3],.21*k);
  }
  band([-23,.37],[16,1.5],C[2]);
  band([-21,.22],[12,1.27],C[3]);
  band([-18,.12],[6,.9],C[4]);
  band([-15,.06],[3,.35],C[5]);
  band([-12,.03],[.5,.04],C[6]);
  band([-6.3,0],[.1,0],C[8]);
  band([-28,.08],[-26,.08],C[5]);
  band([-37,.07],[-35.8,.13],C[3]);
  for(let i=0;i<72;i++){
    const v=i/72,u=tail+(head-tail)*v;
    if(i%3===0)p.glow(...at(u,-6),17,C[5],life*.34);
    if(life>.2&&rand(i,s+1)>.42)p.px(...at(u,18+rand(i,s+9)*13),C[4]);
  }
}
export function draw(p,t,o){
  if(t<=0||t>=2)return;
  const f=fire(o,t), {C,s}=f;
  const [x0,y0]=path(0,0),[x,y]=path(1,0);
  const g=t-STRIKE;
  if(t<.34) {
    const v=sin(PI*t/.34);
    gleam(p,C,x0,y0,27,14,v);
    for(let i=0;i<16;i++){
      const a=i*2.41,b=23*(1-v);
      p.line(x0+b*cos(a),y0+b*sin(a),x0+(b+6*v)*cos(a),y0+(b+6*v)*sin(a),C[5],v);
    }
  }
  cut(p,f);
  if(t>.205 && g<0)gleam(p,C,...path(smooth(.205,STRIKE,t),0),16,13,1);
  if(g>=0 && g<.81) {
    const k=1-g/.81;
    const u=smooth(0,.26,g);
    const A=[x+37,y-76,x+29,y-30,x-37,y+60,x-152,y+39];
    const v0=smooth(.23,.72,g);
    if(v0<u){
      brush(p,A,16*k,C[2],0,.18,v0,u);
      brush(p,A,11*k,C[3],0,.01,v0,u);
      brush(p,A,6*k,C[5],0,-.48,v0,u);
      brush(p,A,3*k,C[7],0,-.96,v0,u);
    }
    for(let i=0;i<18;i++){
      const r=rand(i,s)*TAU, L=(20+rand(i,29)*37)*k;
      const dt=1-k, a=cos(r)*L, b=sin(r)*L*.8;
      const q=[x+a*dt,y+b*dt,x+a*.52,y+b*.51,x+a*.73,y+b*.72,x+a,y+b];
      brush(p,q,3.6*k*k,C[i%2?6:4],1);
    }
    const v=1-smooth(.04,.24,g);
    gleam(p,C,x,y,51,41,v);
    p.glow(x,y,48,C[5],.64*k*k);
    p.glow(x,y,27,C[7],.72*v);
    if(g<.26)p.ring(x,y,4+19*(1-v),max(.3,v*2),C[6],v);
    if(g>.08) {
      const H=1-smooth(.19,.77,g);
      for(let j=0;j<21;j++){
        const a=rand(j,s+28)*1.12-.4,L=rand(j,s+9)*86+50;
        const h=(g-.07)*2.18;
        const X=x-sin(a+PI*.5)*L*h,Y=y+sin(a)*L*h*.53;
        const cold=max(0,H-h*.16);
        if(h<1.18 && cold>.1){
          p.line(X+17*cold,Y-4*cold,X,Y,C[j%2?4:6],cold);
          p.glow(X,Y,6,C[4],.41*cold);
        }
      }
    }
  }
  shower(p,f,g,x,y,34,145,240,78,-.58);
  cloud(p,f,g,x,y,30,12,73,.89);
  for(let i=0;i<35;i++){
    const u=rand(i,s+71);
    const [X,Y]=path(.07+u*.91,rand(i,8)*11);
    flecks(p,f,.42+.34*u+.07*rand(i,7),X,Y,19,33,3+i%3,i*18,1.09);
  }
  for(let i=0;i<16;i++){
    const u=rand(i,s+13), [X,Y]=path(.68+u*.31,-2);
    flecks(p,f,.85+.16*u,X-118*(1-u),Y+36,23,57,5,i*15+103,.94);
  }
}
