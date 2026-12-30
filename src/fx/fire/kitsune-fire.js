import { hex } from "../../core/index.js";
import { fire, bez, trace, fill, brush, shed, lick, gleam, frac } from "./_kindle.js";

export const meta = {
  name: "Kitsune fire",
  desc: "Nine cobalt fox fires curl around a floating porcelain mask. Its knotted cords swing in countertime and gold eyes wake beneath vermilion brushwork.",
  tags: ["fire","fox","spirit","mask","tails","cold","flame","loop"],
  size: [222, 192], origin: [111, 121],
  duration: 2, loop: true, fps: 30, bg: "dark",
  options: { palette: ["#160e34","#30216c","#4836af","#3564ed","#16a4ff","#22dcff","#7cfff5","#cfffe5","#fffff9"], seed: 33 },
};

const {sin,cos,PI,abs,round}=Math;
const DYE=["#1c102a","#38304c","#8d7e9e","#d5cddd","#fff6db","#a6193a","#ec4125","#ffac36","#ffea96","#fffef4"].map(hex);
const crown=u=>sin(u*PI)**.7;
function mask(p,f,y){
  const a=f.t*PI;
  const [ink,edge,grey,pearl,ivory,red,vermilion,gold,cream,white]=DYE;
  const lift=round(y);
  for(const d of [-1,1]){
    const X=x=>d*x;
    const Y=z=>lift+z;
    const path=arr=>arr.map(([x,z])=>[X(x),Y(z)]);
    const panel=(c,...v)=>fill(p,path(v),c);
    const pen=(c,...v)=>p.polyline(path(v),c);
    // Silk cords, temple bells and red silk tassels have successively more drag.
    const x=d*(31+3*sin(a*2-d)),Y0=y+12+cos(2*a-d);
    const b=[d*14,y-3,d*38,y-28,d*36,y-6,x,Y0];
    brush(p,b,2.6,ink,.75); brush(p,b,1.65,red,.82);
    trace(p,b,gold,.2,.86);
    const tip=x+d*3*sin(a*2+.6*d-1.5);
    for(let i=-1;i<=1;i++) {
      const X1=tip+i*3;
      brush(p,[x,Y0+4,x,Y0+11,X1,Y0+12,X1+3*sin(a*2+i),Y0+23-abs(i)*3],2.1,i===0?vermilion:red,.56);
    }
    p.circle(x,Y0,4.5,ink);p.circle(x,Y0,3.5,gold);p.circle(x-1,Y0-1,1.8,cream);
    p.line(x-3,Y0+1,x+3,Y0+1,red);p.line(x,Y0+1,x,Y0+3,ink);
    p.rect(x-2,Y0+5,5,2,gold);
    p.glow(x,Y0,7,gold,.23);
    // Crown, ear, temple, cheek and muzzle. A dark socket stays visible
    // between the red brow and the moving sliver of the amber iris.
    panel(ink,[-1,-20],[10,-17],[23,-31],[25,-29],[24,-11],[21,-4],[23,3],[17,12],[6,19],[0,20]);
    panel(grey,[-1,-18],[10,-15],[23,-28],[22,-10],[19,-3],[21,3],[15,11],[5,17],[0,18]);
    panel(d<0?white:ivory,[0,-18],[11,-14],[22,-26],[20,-12],[18,-5],[20,3],[14,8],[6,14],[0,16]);
    panel(red,[13,-13],[21,-22],[19,-11],[16,-8]);
    panel(vermilion,[15,-13],[20,-20],[17,-11]);
    panel(pearl,[4,4],[19,0],[16,6],[8,11],[3,11]);
    panel(ivory,[0,0],[5,2],[7,8],[12,8],[6,15],[0,16]);
    panel(red,[3,-2],[8,-9],[16,-7],[19,-10],[16,-5],[8,-5]);
    pen(vermilion,[5,-5],[9,-11],[11,-10]);
    panel(ink,[2,2],[9,-4],[15,-3],[18,-5],[13,2],[9,4],[4,4]);
    pen(red,[3,2],[9,-3],[15,-3]);
    if(cos(a)>.98) { pen(gold,[5,2],[9,1],[13,-1]); }
    else {
      panel(gold,[5,2],[9,-1],[14,-2],[11,2],[8,3]);
      p.line(d*9,Y(0),d*9,Y(2),white);
      p.glow(d*9,Y(1),6,gold,.44);
    }
    panel(vermilion,[9,5],[20,-1],[18,4],[12,7]);
    pen(red,[8,9],[14,7],[17,5]);
    pen(edge,[0,12],[4,13],[8,11]);
    panel(red,[0,-7],[3,-15],[6,-16],[5,-11]);
    pen(gold,[0,-1],[3,-6],[7,-8]);
    pen(pearl,[2,2],[4,6],[3,9]);
    p.px(d*14,Y(4),gold);
  }
  fill(p,[[0,y-17],[2.5,y-10],[0,y-4],[-2.5,y-10]],DYE[6]);
  p.line(0,y-13,0,y-8,DYE[8]);
  fill(p,[[-4,y+8],[-2,y+7],[3,y+7],[4,y+8],[0,y+11]],DYE[0]);
  p.line(0,y+9,0,y+12,DYE[1]);
  p.px(-1,y+8,DYE[4]);
}

function tendril(t,i){
  const a=PI*t, k=abs(i), d=i<0?-1:1;
  const swing=sin(a*2+i*.85), sway=cos(a+i*.85);
  const z=i*.525+.058*swing+.16*sin(a);
  const radius=75+6*cos(a*2+i*1.2)-k*.55;
  const at=(angle,r)=>[sin(angle)*r,3*sin(2*a)-cos(angle)*r];
  const tip=at(z,radius);
  const u=at(z+.23*d-.38*cos(a),28);
  const v=at(z-.31*d+.25*sway+.16*cos(a),58);
  return [d*k,8+3*sin(2*a),...u,...v,...tip];
}
export function draw(p,t,o){
  t%=2;
  const f=fire(o,t), {C}=f, a=PI*t, y=3*sin(2*a);
  const site=(u,v,i)=>bez(tendril(v,(i%9)-4),.32+.66*u);
  shed(p,f,140,site,.73);
  p.glow(0,y-5,75,C[2],.4);
  for(const i of [0,-1,1,-2,2,-3,3,-4,4]){
    const b=tendril(t,i),d=i<0?-1:1, n=abs(i), k=sin(4*a+i*1.8), w=13.4-n*.42+1.45*k;
    const [x,Y]=bez(b,.95),[u,v]=bez(b,.65);
    brush(p,b,w*1.24,C[0],.23);
    brush(p,b,w*1.09,C[1],.23);
    brush(p,b,w*.92,C[2],.23,.13*d,.03,.96);
    brush(p,b,w*.75,C[3],.14,.28*d,.23,1);
    brush(p,b,w*.6,C[4],crown,.49*d,.34,.98);
    brush(p,b,w*.45,C[5],crown,.51*d,.52,1);
    brush(p,b,w*.23,C[7],crown,.57*d,.63,1);
    trace(p,b,C[3],.33,.61);
    const sweep=[u,v,x+d*5,Y+17,x-d*(9+3*k),Y-5,x+8*d,Y-12-4*k];
    brush(p,sweep,5,C[3],.4);brush(p,sweep,3,C[5],.38,-d*.52);
    trace(p,sweep,C[6],.23,.92);
    lick(p,f,x,Y+4,4.4,14+4*k,d*6,9+i,.85);
    p.glow(x,Y,22,C[5],.4);
    const q=frac(t+i*.34),D=3*sin(i+a*2);
    const flick=bez(b,.44+q*.44);
    const s1=[flick[0],flick[1],flick[0]+11*d,flick[1]-8,flick[0]+6*d+D,flick[1]-14,flick[0]+(7+D)*d,flick[1]-18];
    if(q<.89){
      brush(p,s1,2.8*sin(q*PI),C[4],crown);
      trace(p,s1,C[6],.05+.74*q,.25+.64*q);
    }
    const twinkle=.5+.5*cos(a*4+i*4.7);
    if(twinkle>.74)gleam(p,C,x+d*6,Y-10,3,5,(twinkle-.74)*3.7);
    p.glow(u,v,20,C[4],.19);
    trace(p,b,C[5],.19+.22*(k+1),.31+.22*(k+1),1,6);
  }
  mask(p,f,y);
}
