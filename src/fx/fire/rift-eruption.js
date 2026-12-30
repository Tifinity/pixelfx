import { rand, smooth, hex } from "../../core/index.js";
import { fire, fill, brush, lick, gleam, shower, flecks, cloud, rubble, plume } from "./_kindle.js";
import { floorLight } from "./_lib.js";

export const meta = {
  name: "Rift eruption",
  desc: "A glowing fault splits open. The ground unzips into slanted curtains of flame and rotating basalt spires, then sinks back under a rain of cinders.",
  tags: ["fire","rift","ground","earth","lava","explosion","one-shot"],
  size: [290, 200], origin: [135, 166],
  duration: 2, loop: false, fps: 30, bg: "dark",
  options: { palette: ["#220d22","#56122a","#97172b","#dc2916","#ff5914","#ff9326","#ffca42","#fff091","#ffffe7"], seed: 38 },
};

const {sin,cos,abs,floor}=Math;
const BLACK=hex("#120f21"), STEEL=hex("#49304a"), LIT=hex("#8a3736");
const SIZE=[42,82,57,126,80,94,48];
function shard(p,f,x,y,w,h,lean,heat,id) {
  const {C}=f;
  const A=[x-w,y],B=[x-w*.67+lean*.73,y-h*.73],D=[x+lean,y-h];
  const E=[x+w*.45+lean*.56,y-h*.56],F=[x+w,y],G=[x+lean*.55-w*.19,y-h*.57];
  const M=[x-w*.36,y-2];
  fill(p,[A,B,D,E,F],BLACK);
  fill(p,[B,D,E,G],heat>.22?LIT:STEEL);
  fill(p,[G,M,A,B],STEEL);
  p.polyline([A,B,D],heat>.36?C[4]:LIT);
  p.line(...D,...E,heat>.62?C[6]:C[2]);
  p.line(...G,...B,C[2]);
  p.line(...M,...G,heat>.51?C[1]:BLACK);
  p.line(...B,...G,heat>.45?C[5]:C[2]);
  for(let j=0;j<4;j++){
    const v=rand(id,j)*.56+.12;
    const u=x+lean*v, Y=y-h*v;
    p.line(u-w*.34,Y,u+w*.2,Y-h*.06,heat>.53?C[3]:C[1]);
  }
}
function fault(p,f) {
  const {t,C,s}=f,life=1-smooth(1.35,1.93,t);
  if(life<=0)return;
  let P=[-108,0];
  for(let j=1;j<=38;j++) {
    const a=rand(j,s+1),x=-108+j*5.7,y=-3+rand(j,s)*8+sin(j*2)*2;
    const delay=.019+j*.0089, g=t-delay;
    if(g<0)return;
    const k=1-smooth(.44,1.28,g);
    const B=[x,y], A=[P[0],P[1]+3+3*a],D=[x,y+3+3*a];
    fill(p,[P,A,D,B],C[1],life);
    p.line(...P,...B,C[floor(2+5*k)],life);
    p.line(...A,...D,C[floor(1+3*k)],life);
    if(j%3===2) {
      const d=rand(j,3)>.47?1:-1;
      const pt=[x+d*(4+8*a),y+6];
      p.polyline([B,pt,[x+5*d,y+10],[x+d*(5+12*a),y+11+7*a]],C[floor(1+3*k)],life);
    }
    p.glow(x,y,10,C[3],k*.45);
    P=B;
  }
}
export function draw(p,t,o){
  if(t<=0||t>=2)return;
  const f=fire(o,t),{C,s}=f;
  const heat=smooth(.09,.34,t)*(1-smooth(.81,1.56,t));
  fault(p,f);
  floorLight(p,0,0,118,23,C[3],.6*heat);
  for(let i=0;i<7;i++){
    const x=(i-3)*27+3*sin(i),y=3*cos(i*3);
    const n=i-3;
    const onset=.18+.089*i;
    const g=t-onset;
    if(g<=0)continue;
    const H=SIZE[i];
    const kick=smooth(0,.115,g), k=kick*(1-smooth(.19,.67,g));
    const h=H*k,dx=(13+8*cos(i)+n*2)*k;
    const hot=1-smooth(.04,.39,g);
    cloud(p,f,g,x,y-H*.44,19,8,31+i,1);
    if(h>1.4) {
      for(let u=0;u<3;u++){
        const dx0=x+(u-1)*10;
        const z=(.17+rand(i,u)*.56);
        plume(p,f,dx0+dx*z,y-h*z,8*k,38*k,12*k,i*5+u,.83);
      }
      for(let j=-1;j<=1;j++){
        const x0=x+j*10, tip=x+dx+j*16;
        const h0=h*(1-.35*abs(j)+.075*sin(t*28+j));
        const b=[x0,y,x0-8*k,y-h0*.39,tip-16*k,y-h0*.65,tip,y-h0];
        brush(p,b,26*k,C[1],.9);
        brush(p,b,23*k,C[2],.8,-.07);
        brush(p,b,17*k,C[4],1,-.19);
        brush(p,b,11*k,C[5],1,.1,.03,.77);
        brush(p,b,5*k,C[7],.95,.13,.03,.57);
        lick(p,f,tip-5*k,y-h0*.75,6*k,34*k,9*k,i*8+9+j,.88);
        for(let l=0;l<4;l++) {
          const r=.2+l*.153,v=rand(i,l+10+j);
          const u=x0+dx*r+(l%2?8:-9)*k;
          const Y=y-r*h0;
          lick(p,f,u,Y,(2+v*4)*k,(17+21*v)*k,(8+12*v)*k,17+i*5+j+l,.94);
        }
      }
      p.glow(x,y-h*.28,38*k,C[4],.24);
    }
    shower(p,f,g,x,y-2,16,126,54+i,y,.31);
    if(i===3)gleam(p,C,x,y-22,37,32,hot*k);
  }
  for(let i=0;i<7;i++){
    const n=i-3,x=n*27+3*sin(i),y=3*cos(i*3);
    const onset=.18+.089*i;
    const g=t-onset,H=SIZE[i];
    if(g<=0)continue;
    const k=smooth(0,.16,g)*(1-smooth(.23,.75,g)), h=k*H;
    if(k>.025){
      const d=14+8*sin(i);
      shard(p,f,x+4,y+1,15*k,h*.81,d*k,k,i);
      shard(p,f,x-8,y+4,11*k,h*.38,(d-12)*k,k,i+20);
      plume(p,f,x-5,y+3,7*k,32*k,5,23+i,.81);
      lick(p,f,x+9,y,7*k,h*.41,k*d*.56,i+33,.96);
    }
    rubble(p,f,g,x,y,10,53,356,120+i*7,1.08);
    flecks(p,f,onset+.14,x,y-4,27,104,18,i+24,.94);
    cloud(p,f,g,x,y,21,8,54+i,.92);
  }
}
