import { TAU, rand, smooth, hex } from "../../core/index.js";
import { fire, bez, trace, fill, brush, gleam, shower, flecks, cloud, lick, plume } from "./_kindle.js";

export const meta = {
  name: "Wyrm rush",
  desc: "A horned serpent coils out of a coal, throws back its gold mane, snaps its jaws open and exhales a jet of white fire before shedding its scales.",
  tags: ["fire","dragon","wyrm","summon","rush","breath","directional","one-shot"],
  size: [316, 224], origin: [150, 118],
  duration: 2, loop: false, fps: 30, bg: "dark",
  options: { palette: ["#250f23","#62102c","#aa1c24","#e33214","#ff641a","#ff9721","#ffd053","#fff298","#ffffea"], seed: 40 },
};

const {sin,cos,PI,hypot}=Math;
const PRISM=[hex("#120e21"),hex("#4e1230"),hex("#ffb331"),hex("#45f6ff"),hex("#daffff")];
const HIT=1.1;
const lens=u=>sin(PI*u)**.72;

function crown(p,f,X,Y,angle,sz,opening){
  const {t,C}=f, c=cos(angle)*sz, s=sin(angle)*sz;
  const point=(u,v)=>[X+u*c-v*s,Y+u*s+v*c];
  const tint=(n,...points)=>fill(p,points.map(([u,v])=>point(u,v)),n);
  const line=(n,...points)=>p.polyline(points.map(([u,v])=>point(u,v)),n);
  const stroke=arr=>arr.flatMap(([u,v])=>point(u,v));
  const [ink,plum,gold,iris,white]=PRISM;
  // Far and near branches of the antler fork, each with a gold inner face.
  for(const d of [1,0]){
    const h=sin(8*t+d)*2;
    const b=stroke([[6-d*10,-7],[-14,-29+h],[-23+d*4,-16-d*7],[-42+d*16,-36-5*d+h]]);
    brush(p,b,5.8*sz,C[1],.86);
    brush(p,b,4.4*sz,C[5],.74,.08);
    brush(p,b,1.8*sz,C[7],.84,.82);
    const [x,y]=bez(b,.54);
    const A=[x,y,...stroke([[-20+d*6,-22],[-20+d*5,-31],[-22+d*6,-34+h]])];
    brush(p,A,3.4*sz,C[4],.91);
    trace(p,A,C[7],.08,.87);
  }
  for(let i=0;i<9;i++){
    const u=i/8, w=sin(15*t+i*2.14), h=cos(t*12+i*1.2);
    const b=stroke([[1,-12+u*23],[-12,-8+u*22],[-25-4*w,-14+u*42],[-55+u*24+6*h,-22+u*58+7*w]]);
    brush(p,b,10*sz,C[1],.73);
    brush(p,b,8*sz,C[3],.72,.12);
    brush(p,b,5*sz,C[4],.77,.3);
    brush(p,b,2*sz,C[6],.65,.65,.1,.97);
    const tip=bez(b,.77);
    p.glow(...tip,10*sz,C[3],.33);
  }
  // Lower jaw pivots open, with individually silhouetted teeth.
  const gap=4+opening*10;
  tint(ink,[-8,1],[27,-2],[32,1],[23,8+gap],[1,16],[-9,11]);
  tint(C[1],[0,7],[24,1],[21,5+gap],[12,6+gap]);
  tint(C[3],[5,9],[16,8],[25,5+gap],[15,7+gap]);
  const j=(x,y)=>[x,y+gap*(x+2)/32];
  tint(C[1],[-12,5],[2,9],j(26,3),j(30,5),j(25,10),j(13,12),[-2,14]);
  tint(C[5],[-9,8],[1,10],j(28,5),j(25,8),j(9,11),[0,13]);
  line(C[7],[7,10],j(21,7),j(28,5));
  for(const i of [9,15,21,25])tint(C[7],j(i,7),j(i+2,3),j(i+3,7));
  // Brow, hooked nose, snout, cheek and recessed eye.
  tint(ink,[-21,-14],[-7,-14],[8,-13],[17,-4],[25,-7],[32,-4],[35,0],[32,5],[26,4],[14,4],[1,11],[-11,10],[-4,5],[-19,4]);
  tint(C[3],[-19,-14],[-8,-11],[7,-12],[16,-3],[28,-6],[33,0],[31,3],[20,1],[7,7],[-9,9],[-3,4],[-16,2],[-9,0]);
  tint(C[5],[-12,-11],[6,-11],[14,-4],[25,-5],[30,-5],[33,-1],[24,-2],[11,2],[-6,8],[1,1]);
  tint(C[7],[14,-3],[26,-7],[31,-5],[23,-4],[11,0]);
  tint(ink,[-9,-7],[13,-2],[10,2],[1,3],[-11,0],[-6,-2]);
  tint(iris,[-4,-4],[10,-1],[6,1],[1,1]);
  line(white,[1,-2],[7,0]);
  tint(C[5],[-20,-19],[4,-10],[13,-3],[2,-5],[-12,-9]);
  line(C[7],[-21,-19],[-10,-12],[4,-7],[12,-3]);
  line(C[7],[-16,-2],[-4,1],[-13,5],[-1,4],[-7,9],[6,5]);
  tint(ink,[25,-3],[30,-3],[29,0],[26,0]);
  line(C[6],[28,1],[32,0],[32,3],[25,2],[13,4]);
  for(const i of [10,15,19,25,29]){
    tint(C[7],[i,3],[i+3,2],[i+(i===25?0:1),i===25?10:6]);
  }
  // Flowing feelers follow the jaw a fraction of a beat later.
  for(const d of [-1,1]){
    const b=stroke([[26,0],[29,d*28],[-21,d*8+10*sin(t*9)],[-31,d*32+9*cos(t*9)]]);
    brush(p,b,1.7*sz,C[4],.79);
    trace(p,b,C[6],.1,.94);
  }
  p.glow(...point(3,-1),6*sz,iris,.32);
}
function spine(u,t){
  const phase=TAU*(1.21*u-.28*t+.045);
  const x=-111+156*u;
  const y=19-39*u+32*sin(phase);
  return [x,y];
}
export function draw(p,t,o) {
  if(t<=0||t>=2)return;
  const f=fire(o,t),{C,s}=f;
  const g=t-HIT, h=.26+.74*smooth(.09,1.012,t);
  const tail=smooth(1.08,1.64,t);
  const size=smooth(.035,.32,t)*(1-smooth(1.32,1.575,t));
  const [X,Y]=spine(h,t);
  const open=smooth(.8,1.06,t)*(1-smooth(1.23,1.49,t));
  const angle=.3*cos(6*h)-open*.22;
  const n=58;
  if(h>tail+.01){
    const edges=[[],[]],pts=[];
    for(let i=0;i<=n;i++){
      const v=i/n,u=tail+(h-tail)*v, [x,y]=spine(u,t);
      const next=spine(u+.002,t);
      const dx=next[0]-x,dy=next[1]-y,L=hypot(dx,dy)||1;
      const r=14.6*v**.64*(1+.12*cos(v*9))*size;
      const at=(a,b)=>[x+(dx*a-dy*b)*r/L,y+(dy*a+dx*b)*r/L];
      edges[0].push(at(0,1));edges[1].push(at(0,-1));
      pts.push({x,y,r,at});
      if(i%3===0&&r>2) {
        lick(p,f,x,y-r*.63,r*.47,(15+8*sin(i*3+t*16))*size,-14*size,6+i,.8);
        p.glow(x,y,r*2.1,C[3],.22);
        const b=[...at(0,.21),...at(-1.8,-.3),...at(-.27,-1.2),...at(-1.33,-2.3)];
        brush(p,b,r*.56,C[2],.66);
        brush(p,b,r*.32,C[4],.42);
      }
    }
    fill(p,edges[0].concat(edges[1].reverse()),C[1]);
    for(let i=0;i<=n;i++){
      const {x,y,r,at}=pts[i];
      if(r<.5)continue;
      p.line(...at(0,-.86),...at(0,.84),C[3]);
      if(i%2===0){
        const fin=[...at(0,-.37),...at(0,-1.14),...at(-.92,-1.43),...at(-1.29,-1.92-.3*cos(i+t*16))];
        brush(p,fin,r*.47,C[2],.92);
        trace(p,fin,C[5],.08,.97);
        fill(p,[at(-.75,-.7),at(.24,-.58),at(.43,.3),at(.15,.75),at(-.85,.63),at(-.43,0)],C[2]);
        p.polyline([at(-.88,-.62),at(-.29,0),at(-.76,.56)],C[4]);
        p.line(...at(-.71,.58),...at(-.04,.83),C[6]);
        fill(p,[at(-.91,-.14),at(-.21,.22),at(-.45,.31)],C[6]);
      }
      if(i>0){
        const last=pts[i-1];
        p.line(...last.at(0,.82),...at(0,.82),C[6]);
        p.line(...last.at(0,-.72),...at(0,-.72),C[5]);
      }
    }
  }
  if(size>.04)crown(p,f,X,Y,angle,size,open);
  const u=smooth(1.01,1.12,t)*(1-smooth(1.22,1.55,t));
  if(u>0){
    const A=X+27*size,B=Y+10*size;
    const length=80*u;
    for(let i=0;i<10;i++) {
      const q=sin(i*2.3+t*28), m=i/9-.5;
      const b=[A,B,A+29*u,B+6*q,A+48*u,B+20*m+7*q,A+length*(.92-.3*Math.abs(m)+.1*sin(t*36+i*1.93)),B+32*m+q*8];
      brush(p,b,9*u,C[i%2?3:2],lens);
      brush(p,b,6*u,C[4],lens);
      const [x1,y1]=bez(b,.77+.135*q);
      lick(p,f,x1,y1,4*u,(17+9*q)*u,11*u,i+12,.76);
    }
    const b=[A,B,A+22*u,B-4,A+46*u,B+6,A+length,B+2];
    brush(p,b,11*u,C[5],lens);
    brush(p,b,7*u,C[6],lens);
    brush(p,b,3.7*u,C[8],lens);
    gleam(p,C,A,B,12,10,u);
    p.glow(A+29*u,B,27*u,C[5],.46);
    for(let j=0;j<24;j++) {
      const v=rand(j,s),x=A+v*length,y=B+(rand(j,s+22)-.5)*v*52;
      p.line(x,y,x+6*u,y-1,C[4+j%3],u);
      if(j%2===0)p.glow(x,y,6,C[5],.2*u);
    }
  }
  for(let i=0;i<12;i++){
    const birth=.18+i*.099;
    const [x,y]=spine(i/11,birth);
    flecks(p,f,birth,x,y,24,47,12,i+65,.72);
  }
  const exit=smooth(1.37,1.51,t)*(1-smooth(1.53,1.83,t));
  if(exit>.02){
    for(let i=-3;i<=3;i++){
      const v=sin(11*i+t*25);
      plume(p,f,X+6*i,Y+4,9*exit,(28+11*v)*exit,9*i*exit,21+i,.84);
    }
    gleam(p,C,X,Y-4,24,17,exit);
    p.glow(X,Y,36,C[4],.42*exit);
  }
  cloud(p,f,g+.04,104,-32,35,13,65,.88);
  shower(p,f,g,125,-28,29,110,33,39,-.93);
  flecks(p,f,1.35,42,-21,49,66,49,72,.64);
}
