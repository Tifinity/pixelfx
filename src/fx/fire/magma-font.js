import { rand, hex, clamp } from "../../core/index.js";
import { fire, frac, wind, plume, fill, brush, lick, shower } from "./_kindle.js";
import { smokePuff, floorLight } from "./_lib.js";

export const meta = {
  name: "Magma font",
  desc: "A basalt caldera heaves in two pulses. Heavy ropes of lava tear into cooling bombs and kick smaller splashes back up where they land.",
  tags: ["fire","magma","lava","geyser","volcano","earth","loop"],
  size: [224, 178], origin: [112, 148],
  duration: 2, loop: true, fps: 30, bg: "dark",
  options: { palette: ["#2a1123","#671733","#b12126","#e33615","#fc5911","#ff9722","#ffcd42","#fff28a","#ffffe3"], seed: 35 },
};

const {sin,cos,abs,PI,sqrt,floor,max,min}=Math;
const basalt=["#100e20","#24172b","#3c2232","#713137","#ac4125"].map(hex);
function rock(p,f,x,y,w,h,heat){
  const {C}=f,[coal,shade,stone,russet]=basalt;
  const cut=rand(floor(x))*w*.58;
  const top=[x-w*.8+cut,y-h],ridge=[x+cut,y-h*.86],bottom=[x+w,y];
  const side=[x-w,y-h*.56],facet=[x+w*.8,y-h*.53];
  fill(p,[[x-w*1.1,y],side,top,ridge,facet,bottom],coal);
  fill(p,[side,top,ridge,facet,[x-w*.45+cut,y-h*.39]],heat>.6?russet:stone);
  fill(p,[side,[x-w*.45+cut,y-h*.39],[x-w*.35,y],[x-w*1.1,y]],shade);
  p.line(...top,...ridge,heat>.55?C[4]:C[2]);
  if(x<0)p.line(...ridge,...facet,C[2]);else p.line(...side,...top,C[3]);
}
// Hot material stretches in the direction of travel. As it cools, the
// unbroken skin on top fractures into islands over the molten underside.
function droplet(p,f,x,y,r,dx,dy,k,id) {
  if(r<.62 || k<.06)return;
  const {C,t}=f;
  const theta=Math.atan2(dy,dx), c=cos(theta),s=sin(theta);
  const len=r*(1+.56*min(1,Math.hypot(dx,dy)/190)),w=r*.84;
  if(r<1.9){
    p.line(x,y,x-dx*.014,y-dy*.014,C[floor(2.5+3*k)]);
    p.px(x,y,C[floor(4+k*4)]);
  }else{
    const span=len+1;
    p.shade(x-span,y-span,x+span,y+span,(u,v)=>{
      const X=(u-x)*c+(v-y)*s, Y=(v-y)*c-(u-x)*s;
      const b=wind(X*.34+id,Y*.4+t*8);
      const d=X*X/(len*len)+Y*Y/(w*w);
      if(d>1+.14*b)return;
      if(k<.75 && b>.46*k-.12 && v<y+r*.4)return basalt[d>.64?2:0];
      const H=clamp(floor(2.4+k*4-2.9*d-(v-y)/r+1.6*b),1,8);
      return C[d>.84?2:H];
    });
  }
  p.glow(x,y,r*2.8+1,C[3],.25+.24*k);
}
function bed(p,f,near,level){
  const {C,s,t}=f;
  if(!near){
    floorLight(p,0,-5,101,25,C[3],.7);
    for(let i=0;i<13;i++){
      const x=(i-6)*10;
      rock(p,f,x,-3,10+rand(i)*7,10+rand(i,s)*17,level);
    }
    p.ellipse(0,-4,72,14,C[1]);
    p.shade(-72,-19,72,11,(x,y)=>{
      const d=sqrt((x/72)**2+((y+4)/14)**2);
      if(d>1)return;
      const a=wind(x*.063,y*.37+t*8+8*d);
      const b=wind(x*.21+15,y*.77+t*8);
      if(a+.22*b>.66 && d>.46)return basalt[2];
      const h=5.7-d*4+2*a+1.8*b+level;
      return C[clamp(floor(h)+(d>.89?2:0),1,7)];
    });
  }
  for(let i=0;i<17;i++){
    const x=(i-8)*9, y=(near?10:-9)*sqrt(max(0,1-(x/80)**2));
    if(near && abs(x)<27)continue;
    rock(p,f,x,y+4,6+6*rand(i,31),6+rand(i,11)*11,level+.25*sin(i));
  }
}
export function draw(p,t,o){
  t%=2;
  const f=fire(o,t),{s,C}=f;
  const a=PI*t, pressure=.5+.5*cos(a*2-1.24);
  const level=pressure**3*(.88+.12*cos(a));
  for(let i=0;i<30;i++){
    const u=frac(t*.5+rand(i,s)), k=1-u;
    const x=(rand(i,s+3)-.5)*(68+u*41)+8*sin(i+a);
    smokePuff(p,x,-28-93*u,k,4+6*rand(i,s+4),hex("#58364b"),true,.41);
  }
  bed(p,f,false,level);
  for(let j=0;j<7;j++){
    const x=(j-3)*8;
    plume(p,f,x,-6,10,(21+level*35)*(1-abs(x)/49),x*.61,j+10,.85);
  }
  // Every secondary droplet returns to a specific point in the pool.
  for(let i=0;i<96;i++){
    const b=rand(i,s), onset=(i%2)+.04+.31*b;
    const u=2*frac((t-onset)*.5), w=rand(i,s+1);
    const side=i%4>1?1:-1;
    const h=(i%2?.84:1)*(22+rand(i,s+2)*80);
    const dist=side*(11+w*52), start=side*w*10;
    const life=2*sqrt(h/466), v=u/life, floorY=-4+6*sin(i*12);
    if(v>=1){
      const age=u-life;
      if(i%4===0)shower(p,f,age,dist,floorY-1,6,66,i,floorY);
      if(age<.16 && i%3===0)lick(p,f,dist,floorY,3.8,15-76*age,7*side,i,.78);
      continue;
    }
    const x=start+(dist-start)*v, y=floorY-4*h*v*(1-v);
    const r=(i<19?3.4+3*w:1+1.8*w);
    const dx=(dist-start)/life,dy=(8*v-4)*h/life;
    if(i<24 && v>.18 && v<.85){
      const trail=[x,y,x-dx*.024,y-dy*.024,x-dx*.052,y-dy*.052+1,x-dx*.095,y-dy*.095+4];
      brush(p,trail,r*.75,C[v>.62?2:4],.91);
    }
    droplet(p,f,x,y,r,dx,dy,1-.61*v,i);
  }
  // A fast plug rises through the slower outer material. Pulses detach
  // from the lip; the stem tapers from the bottom after the pressure drops.
  for(let i=-3;i<=3;i++){
    const u=frac(t-i*.022+.015), side=i<0?-1:1;
    if(u>.76)continue;
    const strength=sin(u/.76*PI)**.88*(1-.157*abs(i));
    const H=(68+18*cos(i*3.1))*(.93+.07*sin(a))*strength;
    if(H<2)continue;
    const dx=i*10.6+9*sin(a*2+i*2.4)+3*sin(a*3);
    const w=(11+2*cos(i))*strength;
    const ctr=v=>i*5*(1-v)+dx*v*v+sin(v*6-u*11+i)*3*v;
    for(let row=0;row<H;row++) {
      const v=row/H, cx=ctr(v),y=-4-row;
      const wave=wind(i*11+v*3,t*8-row*.054)+.45*sin(13*v-u*24);
      const fat=w*(1.15-v*.6+wave*.46)+(i===0?2.1:0);
      if(fat<.6)continue;
      for(let x=floor(cx-fat);x<=cx+fat;x++){
        const d=(x-cx)/fat;
        const g=wind(x*.17+i,t*8-row*.117);
        const heat=1.1-abs(d+wave*.13)-v*.36+g*.29+wave*.12;
        if(heat<-.12)continue;
        p.px(x,y,C[clamp(floor(2.5+5.5*heat),1,8)]);
      }
    }
    const tx=ctr(1);
    droplet(p,f,tx,-H-2,7.8*strength,side*24,36,1-u*.6,i+22);
    for(let j=0;j<4;j++){
      const v=frac(t*3+j*.25+i*.13);
      const x=tx+(side*14+4*sin(i+j))*v;
      droplet(p,f,x,-H-3-19*v*(1-v)*4,(1-v)*4.8*strength+1,28*side,128*(v-.5),1-v*.83,i+j*11);
    }
    p.glow(i*7,-H*.3,25,C[4],.22*strength);
    p.glow(tx,-H,16,C[4],.18*strength);
  }
  for(let i=0;i<9;i++){
    const k=.5+.5*sin(i*8+4*a);
    lick(p,f,(i-4)*6,-3,3+k*3,9+12*k+16*level,(i-4)*3,i,.83);
  }
  bed(p,f,true,level);
  for(let i=0;i<50;i++){
    const age=frac(t+rand(i,s+139)), q=rand(i,s+171);
    const x=(q-.5)*(48+age*77)+4*sin(i+age*7);
    const y=-3-age*(25+64*rand(i,s+21));
    if(age<.87) {
      p.line(x,y,x+.4,y+2*(1-age),C[floor(6.8-age*5)]);
      p.glow(x,y,4,C[5],.33*(1-age));
    }
  }
  floorLight(p,0,1,62,14,C[5],.4+.3*level);
}
