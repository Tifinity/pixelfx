import { TAU, rand, hex, smooth, clamp } from "../../core/index.js";
import { fire, trace, fill, brush, gleam, shower, flecks, cloud, rubble, ripple, lick } from "./_kindle.js";
import { floorLight } from "./_lib.js";

export const meta = {
  name: "Sunfall blade",
  desc: "A sun-forged greatsword and two satellites plunge into a seal in quick succession. Gilded guards open as two walls of flame race out.",
  tags: ["fire","sword","sun","magic","smite","ground","summon","one-shot"],
  size: [276, 236], origin: [138, 202],
  duration: 2, loop: false, fps: 30, bg: "dark",
  options: { palette: ["#24112a","#631630","#a92829","#e84c16","#ff8316","#ffad30","#ffd961","#fff4ae","#fffff2"], seed: 39 },
};

const {sin,cos,round}=Math;
const HIT=20/30;
const gem=["#230e2b","#7a1732","#cf2031","#ff3730","#ffea90"].map(hex);
function sword(p,f,X,Y,angle,size,fade,spread) {
  if(size<.055||fade>=1)return;
  const {C,t}=f,ct=cos(angle)*size,st=sin(angle)*size;
  const at=(x,y)=>[X+x*ct-y*st,Y+x*st+y*ct];
  const layer=(col,...arr)=>fill(p,arr.map(([x,y])=>at(x,y)),col);
  const L=(col,...arr)=>p.polyline(arr.map(([x,y])=>at(x,y)),col);
  const curve=arr=>arr.flatMap(([x,y])=>at(x,y));
  const len=87*(1-fade);
  // Four faces on either side of the fuller; a travelling reflection
  // descends towards the point as the weapon comes out of suspension.
  for(const d of [-1,1]){
    const M=(c,...a)=>layer(c,...a.map(([x,y])=>[d*x,y]));
    const rim=(c,...a)=>L(c,...a.map(([x,y])=>[d*x,y]));
    M(C[1],[0,1],[14,4],[13,len*.28],[10,len*.81],[0,len]);
    M(C[5],[0,0],[13,4],[12,len*.27],[9,len*.8],[0,len]);
    M(C[7],[0,4],[11,9],[8,len*.77],[0,len]);
    M(C[d<0?6:4],[0,3],[9,7],[5,len*.75],[0,len*.97]);
    M(C[d<0?3:2],[0,8],[6,11],[4,len*.72],[0,len*.91]);
    if(len>19)rim(C[7],[0,len*.96],[d>0?2:3,len*.66],[2,17]);
    rim(C[8],[12,7],[10,len*.44],[7,len*.8],[0,len]);
    for(let i=0;i<3;i++){
      const v=19+i*12;
      if(v+9<len)rim(C[5],[4,v],[0,v+5],[4,v+9]);
    }
    if(len>35) {
      const v=.2+.58*((t*1.8)%1);
      L(C[8],[d*2,len*v+4],[d*10,len*v-5]);
    }
    // The guard opens on impact. Three overlapping feathers catch light
    // on the top edge and protect a dark notch underneath.
    for(let i=2;i>=0;i--){
      const x=(43-8*i)*d, y=-22+13*i-7*spread;
      const b=curve([[d*4,1+i*2],[22*d,4+i*3],[x*.84,y+16], [x,y]]);
      brush(p,b,(9-i)*size,C[1],.65,d*.22);
      brush(p,b,(7.6-i)*size,C[4],.52,d*.19,.01,.98);
      brush(p,b,(5.1-i)*size,C[6],.39,-d*.13,.05,.99);
      brush(p,b,(2.8-i*.6)*size,C[7],.22,-d*.28,.06,.86);
      trace(p,b,C[8],.33,.88,1,7);
      if(i===0)p.glow(...at(x,y),10*size,C[5],.43);
    }
    M(C[1],[0,-18],[11,-6],[9,7],[0,21]);
    M(C[6],[0,-15],[9,-5],[7,6],[0,18]);
    M(C[3],[0,-10],[7,-3],[5,5],[0,14]);
    M(gem[0],[0,-8],[6,0],[0,10]);
    M(gem[d<0?3:2],[0,-6],[4,0],[0,8]);
  }
  L(C[8],[0,-6],[-2,0],[0,3]);
  layer(C[3],[-3,-34],[3,-34],[3,-12],[-3,-12]);
  L(C[6],[-2,-34],[-2,-11]);
  for(let i=0;i<5;i++)L(C[7],[-3,-15-i*4],[3,-17-i*4]);
  layer(C[2],[0,-48],[7,-38],[0,-26],[-7,-38]);
  layer(C[6],[0,-48],[6,-38],[0,-29],[-6,-38]);
  layer(gem[2],[0,-44],[3,-38],[0,-32],[-3,-38]);
  L(C[8],[0,-44],[-2,-38],[0,-37]);
  p.glow(...at(0,0),16*size,C[4],.27);
}

export function draw(p,t,o) {
  if(t<=0||t>=2)return;
  const f=fire(o,t),{C,s}=f;
  const g=t-HIT, drop=smooth(.495,HIT,t);
  const rise=smooth(.035,.32,t),fade=smooth(1.13,1.7,t);
  const body=rise*(1-smooth(1.51,1.69,t));
  const hit=1-smooth(.0,.33,g),power=rise*(1-smooth(.91,1.67,t));
  const Y=round((-128-6*sin(t*4))*(1-drop)-87*drop);
  const X=0;
  floorLight(p,0,0,99,19,C[4],.65*power);
  ripple(p,f,0,0,69,.18,t,.81);
  ripple(p,f,0,0,121,.17,g,.82);
  if(power>.02){
    const r=round(48*power), n=20;
    p.ring(X,Y,r,.85,C[3]);p.ring(X,Y,r*.87,1,C[5]);
    for(let i=0;i<n;i++){
      const a=TAU*i/n+t*.28,d=cos(a),v=sin(a),l=r*(i%2?1.1:1.26);
      p.line(X+r*d,Y+r*v,X+l*d,Y+l*v,C[5]);
      if(i%2===0) p.glow(X+r*d,Y+r*v,8,C[5],.23);
    }
    p.glow(X,Y,62,C[4],.21*power);
  }
  if(t<.62) {
    for(let i=0;i<63;i++){
      const u=clamp((t-rand(i,s)*.26)/.34);
      if(u<=0||u===1)continue;
      const d=(i%2?1:-1), x=(1-u)**2*83*d, y=Y+(rand(i,74)-.5)*86;
      p.line(X+x,y,X+x+d*14*(1-u),y+7*(1-u),C[i%2?6:4]);
      p.glow(X+x,y,7,C[5],.4);
    }
  }
  for(const side of [-1,1]) {
    const lag=side<0?.096:.16;
    const strike=smooth(.49+lag,HIT+lag,t);
    const h=g-lag;
    const size=.57*smooth(.14+lag,.48+lag,t)*(1-smooth(1.26+lag,1.43+lag,t));
    const x=side*(76-strike*9), y=-122+74*strike;
    sword(p,f,x,y,-side*.21,size,smooth(1.13+lag,1.38+lag,t),strike);
    const X0=x+side*10;
    if(h>=0&&h<.62) {
      const punch=1-smooth(0,.28,h);
      gleam(p,C,X0,-4,29,23,punch);
      shower(p,f,h,X0,-2,16,121,74+side,0);
      flecks(p,f,HIT+lag,X0,-8,28,75,18,103+side,.63);
    }
    if(size>.24) {
      const h0=sin((t*6)+side)*6;
      lick(p,f,x+side*11,y+32,4*size,33*size+h0,7*side,24+side,.84);
      p.glow(x,y,28,C[4],size*.41);
    }
  }
  sword(p,f,X,Y,0,body,fade,drop);
  if(body>.12) {
    if(fade>.03)gleam(p,C,0,Y+87*(1-fade),28,8,sin(3.14159*fade));
    gleam(p,C,X,Y-38*body,10,14,.71*body);
    for(const side of [-1,1]){
      const k=body*(1-fade);
      for(let i=0;i<4;i++){
        const len=(18+5*sin(11*t+i+side))*k;
        lick(p,f,side*(12-i),Y+18+12*i,4.2*k,len,11*side,i+4,.91);
      }
    }
  }
  if(g>=0){
    const front=102*(1-(1-clamp(g/.68))**2);
    for(const d of [-1,1]){
      for(let i=0;i<=12;i++) {
        const t0=g-i*.033,k=smooth(0,.12,t0)*(1-smooth(.16,.57,t0));
        if(k<=0)continue;
        const x=d*i*8;
        const h=22+32*rand(i,s+d);
        lick(p,f,x,1,7*k,h*k,d*(12+6*sin(i))*k,i+3,.98);
      }
      p.glow(d*front,-3,28,C[4],.62*power);
      cloud(p,f,g,d*49,-3,51,18,53+d,.96);
    }
    rubble(p,f,g,0,1,23,101,298,71,1.03);
    shower(p,f,g,0,0,62,224,221,2);
    p.glow(0,-6,60,C[6],.81*hit);
    for(let i=0;i<4;i++) {
      const x=(i<2?-1:1)*(6+16*(i%2));
      const v=(1-smooth(.12,.44,g));
      const b=[x,-6,x*2,-18,x*1.65,-51,x*2,-92+28*(i%2)];
      brush(p,b,10*v,C[4],.9,0,0,v);
      brush(p,b,5*v,C[6],.9,0,0,v);
    }
    gleam(p,C,0,-3,112,29,hit);
  }
  for(let i=0;i<8;i++){
    flecks(p,f,1.13+i*.046,0,-15-i*11,46,62,17,91+i,.54);
    if(i<4)for(const d of [-1,1])flecks(p,f,1.16+i*.044,d*68,-16-i*13,21,43,11,180+i*d,.51);
  }
}
