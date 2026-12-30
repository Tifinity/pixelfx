import { TAU, rand, smooth } from "../../core/index.js";
import { fire, bez, trace, brush, lick, gleam, ripple, flecks } from "./_kindle.js";
import { floorLight } from "./_lib.js";

export const meta = {
  name: "Inferno lotus",
  desc: "A closed ember opens into three ranks of scarlet petals. Gold filaments unfold, then the burning rims curl back and scatter rose-coloured ash.",
  tags: ["fire","lotus","blossom","magic","flower","bloom","one-shot"],
  size: [248, 196], origin: [124, 163],
  duration: 2, loop: false, fps: 30, bg: "dark",
  options: { palette: ["#370e2a","#701039","#b71246","#ec1746","#ff4242","#ff7536","#ffb74a","#ffeb91","#fffbe2"], seed: 36 },
};

const {sin,cos,PI,abs,max}=Math;
const leaf=u=>sin(PI*u)**.76*(.56+u*.96);

// row 0 opens away from the viewer; row 2 folds towards them. The tip
// does not simply grow in place: it rolls down and out as the sepal opens.
function petal(p,f,row,i,total) {
  const {t,s,C}=f;
  const z=i/(total*.5),q=abs(z), side=i<0?-1:1;
  const wait=.05+row*.095+q*.061+.05*rand(i,s+row);
  const emerge=smooth(wait,wait+.42,t);
  const unfold=smooth(.27+wait,.62+wait,t);
  const burn=smooth(1.07+.076*row+.06*q,1.55+rand(i,s+row)*.15,t);
  if(emerge<.03 || burn>=1)return;
  const r=(1-burn)**.68, yaw=z*(.3+unfold*(.91+row*.09));
  const H=[104,82,59][row]*emerge*r;
  const width=[19.6,19,16][row]*(1-q*.2)*emerge*r;
  const baseY=-12+row*3.5, x=i*(2.4+25*burn), y=baseY-90*burn;
  const X=x+H*yaw*.7+side*q*5*sin(6*t+i);
  const Y=y-H*(1-.42*abs(yaw)-.155*row*unfold)+sin(6*t+i)*3-9*q*(1-unfold);
  const b=[x,y,x+z*28*r,y-H*.34,X-z*22*r,Y+H*(.26+.05*row),X,Y];
  const dark=row===0?0:1;
  brush(p,b,width,C[dark],leaf);
  brush(p,b,width*.92,C[dark+1],leaf,-.04*side,.03,.99);
  brush(p,b,width*.75,C[dark+2],leaf,-.2*side,.06,.98);
  brush(p,b,width*.48,C[dark+3],leaf,-.32*side,.04,.9);
  brush(p,b,width*.28,C[dark+4],leaf,-.16*side,0,.74);
  brush(p,b,width*.16,C[dark+5],leaf,.26*side,.05,.63);
  brush(p,b,width*.07,C[dark+6],leaf,.26*side,.07,.51);
  trace(p,b,C[5],.38,.87);
  const l=bez(b,.44),m=bez(b,.74);
  for(const d of [-1,1]){
    const A=[...l,l[0]+d*width*.8,l[1]-H*.28,m[0]+d*width*.52,m[1],X,Y];
    brush(p,A,1.65*r,C[4],.73);
    trace(p,A,C[5],.35,.87);
  }
  const heat=.5+.5*sin(15*t+2.6*i+row);
  if(emerge>.53) {
    lick(p,f,X,Y+5,4.6*r,16*r*(.34+heat),5*side,i+row*11+22,.79);
    p.glow(X,Y,17*r,C[4],.22+.16*heat);
    const [tx,ty]=bez(b,.72);
    lick(p,f,tx+side*width*.56,ty+2,3.1*r,(18-8*heat)*r,side*6,41+i+row*6,.78);
    for(let z=0;z<3;z++){
      const a=(t*1.66+z*.32+.275*(i+4))%1;
      const [px,py]=bez(b,.38+a*.57);
      const radius=sin(a*PI)*r;
      p.circle(px+radius*width*.21,py,1.2*radius,C[6]);
      p.glow(px,py,7*radius,C[5],.42*radius);
    }
  }
  p.glow(x,y-H*.27,31*r,C[4],.15);
}

export function draw(p,t,o) {
  if(t<=0 || t>=2)return;
  const f=fire(o,t),{s,C}=f;
  const rise=smooth(.01,.46,t), k=rise*(1-smooth(1.08,1.64,t));
  const hot=max(0,1-abs(t-.733)/.21);
  floorLight(p,0,-4,113,27,C[3],k*.67);
  ripple(p,f,0,-1,72,.16,t,.82,-1);
  ripple(p,f,0,0,105,.17,t-.61,.9,-1);
  for(let i=0;i<44;i++){
    const a=rand(i,s)*TAU, v=(t-.08*rand(i,s+1))/.51;
    if(v<0||v>=1)continue;
    const u=1-v, R=82*u*u;
    const x=R*cos(a+v),y=-5+.21*R*sin(a+v)-13*v;
    p.line(x,y,x+u*12*cos(a+v),y+u*3*sin(a+v),C[4],v*2);
    p.glow(x,y,9,C[5],.34*v);
  }
  const count=[6,5,4];
  for(let row=0;row<3;row++){
    if(row===2 && k>.05){
      for(let i=-6;i<=6;i++){
        const h=(33+8*cos(i*2)+hot*14)*k;
        const X=i*4.6*k,Y=-15-h+abs(i)*2.3;
        const b=[0,-12,X*.31,-22,X,Y+9,X,Y];
        trace(p,b,C[6]);
        p.circle(X,Y,1.2+hot,C[7]);p.glow(X,Y,9,C[5],.5);
      }
    }
    for(let i=0;i<=count[row];i++) {
      const j=i===count[row] && count[row]%2===0?0:(1-2*(i%2))*(count[row]*.5-Math.floor(i/2));
      petal(p,f,row,j,count[row]);
    }
  }
  if(k>.01){
    for(let n=0;n<9;n++){
      const a=n*TAU/9+t*.67,xx=cos(a)*k*39, yy=sin(a)*k*5;
      brush(p,[0,-8,xx*.4,-4,xx*.8,-9,xx,yy-12],3*k,C[n%2?3:4],leaf);
    }
    p.glow(0,-22,54,C[4],k*.47);
    p.glow(0,-26,19,C[6],k*.53);
    gleam(p,C,0,-26,39,25,k*(.22+.78*hot));
  }
  ripple(p,f,0,-2,82,.16,t-.82,.78,1);
  ripple(p,f,0,-1,72,.16,t,.82,1);
  ripple(p,f,0,0,105,.17,t-.61,.9,1);
  flecks(p,f,.52,0,-5,82,118,53,304,1.23);
  for(let i=-3;i<=3;i++){
    flecks(p,f,1.06+abs(i)*.045,i*17,-21+abs(i)*3,34,112-abs(i)*7,21,i*57,.79);
  }
}
