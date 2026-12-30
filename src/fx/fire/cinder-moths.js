import { rand, hex } from "../../core/index.js";
import { fire, brush, fill, trace, frac, gleam } from "./_kindle.js";

export const meta = {
  name: "Cinder moths",
  desc: "A fire moth and two smaller satellites glide on scorched, gilded wings. Sparks from the hindwings sweep into a ribbon of burning scales.",
  tags: ["fire","moths","butterfly","ember","insect","firefly","loop"],
  size: [244, 196], origin: [122, 94],
  duration: 2, loop: true, fps: 30, bg: "dark",
  options: { palette: ["#260e28","#581437","#a12236","#e64425","#ff7524","#ffab31","#ffdd6b","#fff4bf","#fffff8"], seed: 34 },
};

const {sin,cos,PI,floor}=Math;
const V=hex("#210f21");
function pose(t,j){
  const a=t*PI, A=j*2+a, flap=a*(j===0?4:j>0?6:5)+j*2.31;
  let x=7*sin(2*a),y=6*sin(a*2),tilt=.19*cos(a*2)+.065*sin(a),size=1.24;
  if(j!==0) {
    x=j*83*cos(a);y=j*58*sin(a)+4*cos(3*a);
    size=.49+.1*j*sin(a);
    tilt=j*sin(a)*.88-.31*cos(a*2);
  }
  const up=.5+.5*cos(flap+.22*sin(flap));
  return {x,y,tilt,up,size,bank:.12*cos(A*2),flap};
}
function wing(p,f,m,d) {
  const {x,y,size,tilt,flap,up,bank}=m, {C}=f;
  const k=(.48+.52*up**.62)*(1+d*bank), h=sin(flap-.65);
  const ct=cos(tilt)*size,st=sin(tilt)*size;
  const point=(u,v)=>{
    const X=d*u*k, Y=v-(1-up)*u*.33+sin(flap-.4+u*.08)*u*.06;
    return [x+ct*X-st*Y,y+ct*Y+st*X];
  };
  const panel=(c,...arr)=>fill(p,arr.map(v=>point(...v)),c);
  const line=(c,...arr)=>p.polyline(arr.map(v=>point(...v)),c);
  const arc=arr=>arr.flatMap(v=>point(...v));
  const spot=(u,v,r,c)=>p.ellipse(...point(u,v),r*size*k,r*size,c);
  // Lower lobe: swallowtail and a pair of concentric false eyes.
  const tail=arc([[10,8],[31,16],[8+h*5,34],[23+h*9,43+4*cos(flap)]]);
  brush(p,tail,4.7*size,C[2],.63,d*.24);
  brush(p,tail,2.5*size,C[5],.78,-d*.34);
  trace(p,tail,C[7],.2,.89);
  panel(V,[0,0],[26,-5],[29,7],[25,15],[21,16],[19,21],[10,24],[5,20]);
  panel(C[3],[1,1],[23,-2],[27,7],[21,14],[18,19],[10,22],[6,17]);
  panel(C[5],[2,1],[22,1],[25,6],[19,11],[15,18],[9,19]);
  line(C[7],[3,1],[9,18],[15,17],[22,9],[24,4]);
  spot(14,8,6.4,C[1]); spot(14,8,5.1,C[4]);spot(14,8,3.2,V);
  spot(13.4,7.2,1.7,C[7]);
  // Serrated forewing, ink between the veins, pale scales at the leading edge.
  panel(V,[0,1],[6,-15],[14,-24],[28,-28],[44,-34],[42,-21],[37,-16],[39,-14],[34,-6],[30,-5],[30,-1],[23,4],[12,1]);
  panel(C[2],[2,-2],[7,-14],[16,-22],[30,-28],[43,-32],[39,-21],[35,-16],[36,-14],[30,-6],[28,-2],[23,2]);
  panel(C[4],[2,-3],[12,-19],[39,-30],[30,-11],[25,-5],[22,0]);
  panel(C[6],[2,-3],[13,-20],[37,-29],[22,-17],[17,-10]);
  panel(C[7],[1,-1],[8,-14],[21,-21],[12,-13]);
  panel(C[3],[4,-2],[17,-11],[28,-19],[25,-9],[18,-4]);
  line(C[1],[5,0],[20,-9],[26,-16],[39,-28]);
  line(C[3],[3,-1],[10,-14],[27,-23]);
  line(C[5],[1,0],[19,-6],[24,-2],[31,-8]);
  line(C[6],[3,-5],[7,-15],[16,-23],[32,-28],[43,-33]);
  panel(C[1],[17,-11],[21,-20],[28,-20],[29,-14],[23,-9]);
  spot(23,-15,4.1,C[5]);spot(23,-15,3.1,V);spot(22,-16,1.4,C[7]);
  for(const [U,W] of [[36,-22],[32,-15],[29,-9],[26,-5],[7,16],[17,17]]){
    spot(U,W,1.35,C[6]);
  }
  const tip=point(41,-31);
  p.glow(...tip,16*size,C[4],.62);
  for(let n=0;n<3;n++){
    const H=sin(f.t*PI*6+n*3+d);
    const ft=arc([[20+n*6,-7-n*6],[31+n*4,-6-n*8],[26+n*7,-12-n*7],[36+n*5+3*H,-17-n*9+6*H]]);
    brush(p,ft,2.6*size,C[3],.43);
    trace(p,ft,C[5],.12,.88,1,6);
  }
  p.glow(...point(13,-11),16*size,C[5],.3);
  const streak=arc([[9,-17],[19,-28],[41,-22],[46,-42+6*h]]);
  brush(p,streak,size*2.1,C[4],.14);
  trace(p,streak,C[6],.18,.91);
}
function moth(p,f,m){
  const {x,y,tilt,size}=m,{C}=f;
  for(const d of [-1,1])wing(p,f,m,d);
  const dx=sin(tilt)*size,dy=-cos(tilt)*size;
  const Q=(i,w=0)=>[x+i*dx-dy*w,y+i*dy+dx*w];
  for(const d of [-1,1]){
    const b=[...Q(4),...Q(12,2*d),...Q(19,4*d),...Q(18,9*d)];
    trace(p,b,C[5]);p.px(...Q(18,9*d),C[7]);
  }
  for(let i=-13;i<=5;i+=2) {
    p.circle(...Q(i),size*(2.9+i*.07),V);p.circle(...Q(i),size*1.6,i%4===1?C[5]:C[3]);
  }
  p.circle(...Q(3),2.1*size,C[7]);p.line(...Q(-6),...Q(2),C[6]);
  p.glow(...Q(-5),6*size,C[6],.34);
  p.glow(x,y,19*size,C[5],.45);
}
export function draw(p,t,o){
  t%=2;
  const f=fire(o,t),{C,s}=f;
  for(const j of [-1,1,0]){
    const m=pose(t,j);
    if(j!==0) {
      for(let i=0;i<56;i++){
        const r=i/56, q=pose(t-.46*r,j), k=1-r;
        const x=q.x+j*4*sin(t*PI*4+i*.3), y=q.y+6+r*10;
        if(i%2===0)p.glow(x,y,8,C[3],.11*k);
        if(rand(i,4)<k)p.px(x,y,C[floor(k*4)+1]);
      }
    }
    for(let i=0;i<(j===0?68:36);i++) {
      const v=frac(t*.5+rand(i,s+j)), age=v*2;
      if(age>.76)continue;
      const old=pose(t-age,j), d=i%2?1:-1, k=1-age/.76;
      const x=old.x+d*(10+rand(i,s+11)*20)*old.size+4*sin(v*16+i);
      const y=old.y+(16+8*sin(i))*old.size+age*(20+8*sin(i*6));
      const b=.5+.5*sin(age*19+i);
      if(i%6===0)gleam(p,C,x,y,2,5,k*b);else p.px(x,y,C[floor(2+k*(2+3*b))]);
      p.glow(x,y,4,C[4],.32*k);
    }
    moth(p,f,m);
  }
}
