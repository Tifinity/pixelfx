import { TAU, hex } from "../../core/index.js";
import { fire, bez, trace, fill, brush, shed, lick, gleam } from "./_kindle.js";

export const meta = {
  name: "Phoenix wings",
  desc: "A sunbird takes a deep wingbeat. A wave of white fire runs from its shoulders to the flight feathers while curling ribbons of plumage lag behind.",
  tags: ["fire","phoenix","wings","summon","bird","loop"],
  size: [208, 182], origin: [104, 96],
  duration: 2, loop: true, fps: 30, bg: "dark",
  options: { palette: ["#240f28","#701338","#b51a39","#e83a24","#ff651f","#ff9d29","#ffd961","#fff3af","#fffff4"], seed: 31 },
};

const {sin,cos,PI,abs,max}=Math;
const lens=v=>Math.pow(sin(v*PI),.7);

// A downstroke opens the primaries. A slower upstroke tucks the wrists,
// then turns the vanes outwards again from the inside to the outside.
function pose(t,side,i) {
  const a=t*TAU+side*.07;
  const q=i/8,b=a-.9+.61*q;
  const power=.5-.5*cos(b+.33*sin(b));
  const fold=max(0,-sin(b))**2;
  const wrist=sin(a-.7),lift=-3*cos(a-.92);
  const reach=69-44*q+26*sin(PI*q)-8*fold*(1-q*.77)+5*sin(q*7);
  const drop=-63+96*q+power*(61-46*q)+4*sin(PI*q);
  const anchor=23-17*q-4*fold,base=-23+25*q+12*wrist;
  const dx=side*4*sin(PI*t-.1);
  const X=side*(anchor+.4*dx),Y=lift+base;
  const tx=side*(reach+dx+1.1*sin(3*a+i*2)),ty=lift+drop+2*sin(2*a-i*.69);
  return [X,Y,X+side*(13+q*3),Y+9+14*q+5*power,tx-side*(6+7*q),ty+20+10*fold-9*power,tx,ty];
}

function wing(p,f,d) {
  const {C,t}=f, a=TAU*t+d*.07, y=-3*cos(a-.92), flash=.5+.5*cos(a-1.2);
  const P=Array.from({length:9},(_,i)=>pose(t,d,i));
  const [x0,y0]=P[0];
  fill(p,[[d*2,y+5],[d*3,y-6],[x0,y0-4],...P.map(b=>bez(b,.46)),[d*8,y+13]],C[1]);
  for(let i=8;i>=0;i--){
    const q=i/8, b=P[i], x=b[6],Y=b[7],w=10-4.6*q;
    const bright=.5+.5*cos(2*a+q*5);
    if(i%2===0) {
      const [u,v]=bez(b,.68);
      lick(p,f,u,v+3,3.3,13+bright*7,9*d,i+12*d+25,.8);
    }
    brush(p,b,w,C[1],.66,d*.22);
    brush(p,b,w*.82,C[2],.61,d*.18,.06,.98);
    brush(p,b,w*.58,C[3],.52,-d*.27,.1,.99);
    brush(p,b,w*.4,C[4],.31,-d*.67,.08,1);
    const wave=.5+.5*cos(a-i*.35);
    brush(p,b,w*.28,C[5],.6,-d*1.05,.07,.78+.22*wave);
    if(i<6)brush(p,b,w*.13,C[6],.8,-d*2.2,.12,.61+.34*wave);
    trace(p,b,C[4],.54+.11*wave,.97,1,6);
    const [bx,by]=bez(b,.54),[ux,uy]=bez(b,.76);
    brush(p,[bx,by,ux,uy,ux+d*3,uy+6,x+d*(4+2*wave),Y+10],2.2,C[3],.7);
    const k=.6+.35*sin(a*4+1.3*i+d*.61);
    lick(p,f,x-2*d,Y+4,2.5+1.7*k,6+k*15,d*(8+3*cos(a*3+i)),70+i+d*10,.79);
    if(i%2===0) lick(p,f,ux,uy,3,12*k,d*8,94+i,.78);
    p.glow(x,Y,8,C[4],.35);
    if(i<4) {
      const [X,L]=bez(b,.32+.35*k);
      trace(p,b,C[7],.28+.35*k,.39+.4*k,.88,5);
      p.glow(X,L,9,C[5],.22);
    }
    if(i<5) p.glow(ux,uy,14,C[4],.16+.11*bright);
  }
  // Scalloped coverts shelter the dim roots of the larger feathers.
  const arc=[d*2,y,d*19,y-22+sin(a-.7)*6,x0-d*9,y0-9,x0+d*9,y0+1];
  for(let i=5;i>=0;i--){
    const k=i/6,[x,Y]=bez(arc,k);
    const end=bez(P[7-i],.38+.12*k);
    const b=[x,Y,x+d*9,Y+2,end[0]-d*6,end[1]-5,end[0],end[1]];
    brush(p,b,8,C[1],.7,d*.2);
    brush(p,b,5.2,C[2],.7,-d*.07);
    brush(p,b,3.5,C[4],.4,-d*.6,0,.82);
    brush(p,b,1.55,C[5],.56,-d*1.2,.08,.69);
  }
  brush(p,arc,8,C[3],.7);
  brush(p,arc,6,C[5],.75,-d*.14);
  brush(p,arc,3.1,C[6],.8,-d*.38);
  brush(p,arc,1.35,C[7],.81,-d*.77,.02,.9);
  for(let i=1;i<5;i++){
    const [x,Y]=bez(arc,i/5);
    lick(p,f,x,Y+2,2.4,7+5*sin(3*a-i),d*6,i+50+d*6,.91);
    p.glow(x,Y,13,C[5],.08+.12*flash);
  }
}

function train(p,f,y) {
  const {C,t}=f,a=t*TAU;
  for(const i of [-2,2,-1,1,0]){
    const k=abs(i),d=i<0?-1:1,b=i*1.13-a,drift=sin(b)*9, curl=cos(b)*13;
    const x=i*(24-k*2)+drift*1.2;
    const h=y+76-k*9+4*cos(a+i), w=5.9-k*1.1;
    const B=[0,y+4,d*(17+cos(a)*8+7*k)+drift*.73,y+27,x-d*(21+9*k)+curl*1.35,h-6,x+d*(9+7*cos(b)),h];
    brush(p,B,w*1.32,C[1],.47,d*.37);
    brush(p,B,w,C[2],.64,d*.1);
    brush(p,B,w*.77,C[3],.44,-d*.2,.09,1);
    brush(p,B,w*.4,C[5],.74,-d*.56,.06,1);
    trace(p,B,C[6],.21,.86);
    const [x1,y1]=bez(B,.54),[x2,y2]=bez(B,.85);
    const F=[x1,y1,x2-6*d,y2-5,x2+d*23,y2+3,x2+d*(16+sin(b)*7),y2-10-6*sin(b)];
    brush(p,F,w*.77,C[3],lens,-.15);
    brush(p,F,w*.48,C[5],lens,-.24);
    trace(p,F,C[6],.22,.84);
    lick(p,f,x2,y2,3,9+5*sin(b),d*7,16+i,.83);
    p.glow(x2,y2,13,C[4],.37);
  }
}
// Hand-pixelled profile. The eye stays dark against a bright cheek.
const FACE=[
  "...232...............",
  "....3542.............",
  "21..256541...........",
  ".342.35665433321.....",
  "..456555667777651....",
  "...123567788888761...",
  "....1456773114566531.",
  "...245567761816644542",
  "..2445666774456552311",
  ".232345567777611232.1",
  "...1355566776551..1..",
  "..134455667761.......",
  "...2345566771........",
  "..12344556771........",
  ".1234455667761.......",
];
export function draw(p,t,o){
  t%=2;
  const f=fire(o,t),{C}=f, a=t*TAU, y=-3*cos(a-.92);
  p.glow(0,y-4,72,C[3],.27);
  const site=(u,v,i)=>bez(pose(v,i%2?1:-1,i%8),.53+.43*u);
  shed(p,f,140,site,.68,false);
  shed(p,f,42,site,.48,true);
  {
    p.ring(0,y-11,41,1,C[4]);
    p.ring(0,y-11,44,.86,C[2]);
    for(let i=0;i<24;i++){
      const r=i*PI/12+PI*t, x=cos(r), Y=sin(r);
      const w=i%3===0?5:1;
      p.line(x*43,y-11+Y*43,x*(44+w),y-11+Y*(44+w),C[i%3===0?5:3]);
      if(w>1) {
        p.line(x*50-Y*2,y-11+Y*50+x*2,x*54,y-11+Y*54,C[4]);
        p.line(x*50+Y*2,y-11+Y*50-x*2,x*54,y-11+Y*54,C[4]);
        p.glow(x*46,y-11+Y*46,8,C[5],.32);
      }
    }
  }
  train(p,f,y);
  wing(p,f,-1);wing(p,f,1);
  const neck=[-1,y+14,-10,y-1,1,y-17,4,y-24];
  brush(p,neck,13,C[1],.04);
  brush(p,neck,11,C[3],.01);
  brush(p,neck,7,C[4],.02,.17);
  brush(p,neck,4.1,C[5],.07,.3);
  for(let i=0;i<3;i++){
    const b=[1,y-21,-11,y-20-i*3,-16,y-22-i*3,-31+i*5,y-25-i*8+3*sin(a-i)];
    brush(p,b,5-i*.75,C[3],.4);
    brush(p,b,2.6-i*.4,C[5+i%2],.6,.3);
    trace(p,b,C[6],.2,.8);
  }
  p.sprite(FACE,[C[0],hex("#270f29"),C[1],C[2],C[3],C[4],C[5],C[6],C[8]],-6,Math.round(y)-32);
  for(const d of [-1,1]){
    brush(p,[d*11,y-8,d*11,y+2,d*5,y+10,0,y+16],3,C[2],.12);
    brush(p,[d*10,y-7,d*9,y+4,d*4,y+7,0,y+12],2,C[6],.11);
  }
  brush(p,[0,y-11,-5,y-5,3,y+4,0,y+9],3,C[7],.09);
  for(const d of [-1,1]) {
    for(let i=0;i<3;i++){
      const Y=y-6+i*4;
      const q=[d*(8-i),Y-3,d*7,Y,d*3,Y+4,0,Y+5];
      brush(p,q,1.6,C[3],.4);
      trace(p,q,C[6],.1,.94,1,5);
    }
  }
  p.glow(0,y,16,C[5],.21);
  gleam(p,C,0,y,6,9,.28+.6*max(0,sin(a-.67)));
}
