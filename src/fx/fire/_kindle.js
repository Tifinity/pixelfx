// Fire colour is discrete. Only the soot and the light buffer use soft edges.
import { fit, rand, mix, hex, TAU } from "../../core/index.js";
import { smokePuff, ember, spark, sparkAt, noiseFor, looped } from "./_lib.js";

const { sin, cos, floor, abs, sqrt } = Math;
const gust = noiseFor(2);
export const frac = x => x - floor(x);

// Two advected scales of periodic value noise. Interpolate the same lattice for
// every frame, so a piece of flame travels intact before tearing and cooling.
const lattice = Float32Array.from({ length: 1024 }, (_, i) => rand(i, 351) * 2 - 1);
export function wind(x, y) {
  const i = floor(x), j = floor(y), l = i & 63, r = (i + 1) & 63;
  const b = (j & 15) << 6, c = ((j + 1) & 15) << 6;
  let u = x - i, v = y - j;
  u *= u * (3 - 2 * u);
  v *= v * (3 - 2 * v);
  return (lattice[b+l] * (1-u) + lattice[b+r] * u) * (1-v)
       + (lattice[c+l] * (1-u) + lattice[c+r] * u) * v;
}

export function fire(o, t) {
  const C = fit(o.palette, 9), H = C.slice().reverse(), s = o.seed;
  const N = (rate, n = 0, off = 0) => gust(t, rate, s + n, off);
  return { C, H, s, t, N, light: mix(C[5], C[7], 0.32),
    ash: mix(hex("#534858"), C[2], 0.22), sparks: [C[8], C[6], C[4], C[2]] };
}

// Crosswind bends the base less than the tip. Turbulence moves up the column
// at two speeds; negative heat opens gaps and detaches small burning islands.
export function plume(p, f, x, y, w, h, lean, n, heat = 1) {
  if (h < 2 || w < 0.5) return;
  const { C, t, s, N } = f, b = n * 7.7 + s, phase = t * 8 + b;
  const span = w * 1.65 + Math.abs(lean) + 3;
  const sway = w * N(3, n) * 0.55;
  function colour(X, Y) {
    const u = (y - Y) / h;
    if (u < 0 || u > 1.13) return;
    const v = Y * 0.14 + phase, a = X * 0.24 + b;
    const roll = wind(a * 0.52, v * 0.5 + 4 * t);
    const dx = (X - x - u * (lean + sway + w * roll * 0.82)) / w;
    if (abs(dx) > 1.38 - 0.46 * u) return;
    const flame = wind(a + 0.44 * roll, v) * 0.34 + wind(a * 2.3, v * 2) * 0.14;
    const e = 1 - u * 1.14 - abs(dx) * 0.88 + flame * (0.6 + u) + roll * 0.17;
    if (e < 0.055 || u > 0.96 + 0.15 * roll) return;
    return C[1 + Math.min(7, floor(e * heat * 7.8))];
  }
  if (p.sn || p.cs !== 1) {
    p.shade(x - span, y - h * 1.15, x + span, y + 1, colour);
  } else {
    // Tight scanlines around the leaning axis avoid evaluating empty corners.
    for (let sy = Math.ceil(y + p.ty - h * 1.13 - 0.5); sy < y + p.ty; sy++) {
      const Y = sy + 0.5 - p.ty, u = (y - Y) / h;
      const cx = p.tx + p.fx * (x + u * (lean + sway));
      const dx = w * (1.38 + u * 0.36);
      for (let sx = Math.ceil(cx - dx - 0.5); sx < cx + dx; sx++) {
        const c = colour((sx + 0.5 - p.tx) * p.fx, Y);
        if (c) p.put(sx, sy, c);
      }
    }
  }
  p.glow(x + lean * 0.23, y - h * 0.23, w * 2 + h * 0.45, C[4], 0.27 * heat);
}

// Birth sites can move. Sample them at ignition, not at the current frame.
export function shed(p, f, count, site, seconds = 1, smoke = false, seed = 0) {
  const { s, t, ash, sparks } = f;
  looped(t, 2, count, s + 300 + seed, (r, i) => ({
    life: seconds * r.range(0.5, 1), vx: r.range(-14, 14), vy: r.range(16, 41),
    size: smoke ? r.range(2, 5.2) : r.chance(0.12) ? 2 : r.range(0.7, 1.7),
    u: r.next(), a: r.range(0, TAU), i
  }), (q, age) => {
    const at = site(q.u, t - age, q.i);
    if (!at) return;
    const k = 1 - age / q.life;
    const x = at[0] + q.vx * age + 4 * (sin(q.a + age * 4) - sin(q.a));
    const y = at[1] - q.vy * age * (smoke ? 0.68 : 1);
    if (smoke) smokePuff(p, x, y, k, q.size, ash, false, 0.56);
    else ember(p, x, y, k, q.size, sparks, age * 31 + q.a);
  });
}

// Staggered ballistic sparks. Flight, drag and rebound all use the library's
// ground model. A hit in the air may set a lower floor.
export function shower(p, f, age, x, y, count, speed, seed = 0, floorY = 0, bias = 0) {
  if (age < 0 || age > 0.86) return;
  for (let i = 0; i < count; i++) {
    const b = f.s + seed, dt = age - 0.094 * rand(i, b);
    const k = 1 - dt / (0.24 + 0.6 * rand(i, b + 1));
    if (dt <= 0 || k <= 0) continue;
    const a = (rand(i, b + 2) - 0.5) * 2.92 + bias;
    const v = speed * (0.28 + 0.72 * rand(i, b + 3));
    const loc = sparkAt(x, Math.min(y, floorY - 0.5), v * sin(a), -v * cos(a), dt, floorY);
    spark(p, ...loc, k, f.sparks);
  }
}

export function cloud(p, f, age, x, y, radius, count, seed = 0, life = 1) {
  if (age <= 0 || age > life) return;
  for (let i = 0; i < count; i++) {
    const b = f.s + seed, u = (age / life - 0.19 * rand(i, b)) / (0.45 + 0.36 * rand(i, b + 1));
    if (u <= 0 || u >= 1) continue;
    const X = x + (rand(i, b + 2) * 2 - 1) * radius * sqrt(u) + 3 * sin(u * 5 + i);
    const Y = y - (10 + rand(i, b + 3) * 30) * u;
    smokePuff(p, X, Y, 1 - u, 2 + rand(i, b + 4) * 5, f.ash, true, 0.56);
  }
}

// Cubic paths are authored in local pixels. Filling each scanline once keeps
// even the longest, slender curved blades contiguous on the rotated actor grid.
export function bez(b,t) {
  const v=1-t, a=v*v*v, c=3*v*v*t, d=3*v*t*t, e=t*t*t;
  return [a*b[0]+c*b[2]+d*b[4]+e*b[6],a*b[1]+c*b[3]+d*b[5]+e*b[7]];
}
// Reuse the scanline intersections. Project each edge only onto the rows it
// actually crosses, rather than testing every edge at every pixel height.
const rows=[], hits=[];
export function fill(p,pts,c,a=1) {
  if(!c||a<=0||pts.length<3)return;
  let top=Infinity,bottom=-Infinity;
  for(const v of pts){
    if(v[1]<top)top=v[1];
    if(v[1]>bottom)bottom=v[1];
  }
  const start=Math.ceil(top-.5),count=Math.ceil(bottom-.5)-start;
  for(let y=0;y<count;y++)hits[y]=0;
  for(let j=0,i=pts.length-1;j<pts.length;i=j++){
    const A=pts[i],B=pts[j],lo=Math.ceil(Math.min(A[1],B[1])-.5),hi=Math.ceil(Math.max(A[1],B[1])-.5);
    for(let y=lo;y<hi;y++){
      const x=A[0]+(B[0]-A[0])*(y+.5-A[1])/(B[1]-A[1]);
      const row=y-start,xs=rows[row]??(rows[row]=[]);
      let k=hits[row]++;
      while(k&&xs[k-1]>x){xs[k]=xs[k-1];k--;}
      xs[k]=x;
    }
  }
  for(let row=0;row<count;row++) {
    const xs=rows[row],y=row+start;
    for(let n=1;n<hits[row];n+=2){
      const x0=Math.ceil(xs[n-1]-.5),x1=Math.ceil(xs[n]-.5)-1;
      if(x0<=x1)p.line(x0,y,x1,y,c,a);
    }
  }
}
export function trace(p,b,c,begin=0,end=1,alpha=1,steps=12) {
  let prev=bez(b,begin);
  for(let n=1;n<=steps;n++) {
    const pt=bez(b,begin+(end-begin)*n/steps);
    p.line(prev[0],prev[1],pt[0],pt[1],c,alpha);
    prev=pt;
  }
}
// Cut a brush stroke by its tangents. Each band can have its own bias, tip,
// and shoulder. Width is measured across the path, rather than along X or Y.
export function brush(p,b,width,c,shape=0.35,shift=0,from=0,to=1,alpha=1,n=10) {
  if(width<.16 || alpha<=0 || from>=to)return;
  const L=[],R=[];
  for(let i=0;i<=n;i++) {
    const v=i/n,u=from+(to-from)*v,q=1-u;
    const dx=q*q*(b[2]-b[0])+2*u*q*(b[4]-b[2])+u*u*(b[6]-b[4]);
    const dy=q*q*(b[3]-b[1])+2*u*q*(b[5]-b[3])+u*u*(b[7]-b[5]);
    const [x,y]=bez(b,u);
    const w=typeof shape==="function"?shape(v):(1-v)*(shape+(1-shape)*4*v);
    const s=w*width/(sqrt(dx*dx+dy*dy)||1);
    L.push([x-dy*s*(1+shift), y+dx*s*(1+shift)]);
    R.push([x+dy*s*(1-shift), y-dx*s*(1-shift)]);
  }
  fill(p,L.concat(R.reverse()),c,alpha);
}
// A bending tongue of fire. Two travelling pinches split it into a bright
// belly, a hooked tip and a cooling wisp. The slower wave steers the flame.
export function lick(p,f,x,y,w,h,dx,id,power=1) {
  if(w<.45 || h<1.3 || power<.03)return;
  const {C,s,t}=f, u=t*Math.PI, a=id*2.4+s*.76;
  const b=u*(3+id%3)+a, bend=sin(b)*.33, lean=dx+w*bend;
  h*=.94+.12*cos(2*b)+.09*sin(u*7+a*.7);
  const rolls=2.8+h*.13;
  let tipX=x;
  for(let j=0;j<=h;j++){
    const v=j/h, r=1-v, wave=v*rolls-u*6+a;
    const turn=sin(wave)*.65+.27*sin(2*wave-u*3+a);
    const cx=x+v*lean+w*v*(turn+bend+.4*sin(b-v*5));
    const pinch=.32*sin(wave*1.6+.6*cos(b)-u*.4)+.11*sin(v*17-u*13+a);
    const fat=w*(r*(.82+v*1.1)+pinch*(.3+.68*v));
    const Y=y-j;
    if(fat<.25)continue;
    const cut=power*(.87+.13*cos(b-v*9));
    const base=Math.min(5,Math.max(1,floor(1.4+cut*1.6-v*1.6)));
    const l=Math.ceil(cx-fat),rt=floor(cx+fat);
    if(l<=rt)p.line(l,Y,rt,Y,C[base]);
    const inside=fat*(.83-.4*v)-.17*w*v*(1+sin(b-6*v));
    const K=cx+w*(turn*.26-.1)*r;
    const n=Math.min(8,floor(cut*4.4+1.9-v*2.2));
    if(inside>.2 && n>base)p.line(K-inside,Y,K+inside,Y,C[n]);
    const core=inside*(.71-v*.87+.13*sin(b*2-9*v));
    if(core>.35 && power>.55)p.line(K-core,Y,K+core,Y,C[Math.min(8,n+2)]);
    if(core>1.4 && v<.26 && power>.87)p.line(K-.5*core,Y,K+.25*core,Y,C[8]);
    tipX=cx;
  }
  const flake=frac(t*(1.5+id%3*.5)+a);
  if(flake<.69 && h>9){
    const X=tipX+sin(u*4+a)*w*.52, Y=y-h-h*.21*flake;
    p.line(X,Y,X-.7,Y+1.7*(1-flake),C[flake<.24?4:2]);
  }
  p.glow(x+lean*.28,y-h*.28,w*2+h*.35,C[4],.24*power);
}
export function gleam(p,C,x,y,rx,ry,k=1) {
  if(k<.025)return;
  const arm=(a,b)=>p.line(x,y,x+a*k,y+b*k,u=>C[u>.77?3:u>.42?5:7],Math.min(1,2*k));
  arm(rx,0); arm(-rx,0); arm(0,ry); arm(0,-ry);
  if(k>.57){p.rect(x-1,y-1,3,3,C[7]);p.px(x,y,C[8]);}
  p.glow(x,y,Math.min(23,Math.max(rx,ry)+4),C[6],.6*k);
}

// Ground perspective. A ring grows from the contact point while the outward
// moving front outruns newly ejected cinders. Discontinuities follow the
// moving rim, so it vanishes in pieces instead of winking off all at once.
export function ripple(p,f,x,y,r,aspect,age,life,layer=0) {
  if(age<=0||age>=life)return;
  const {C,s}=f,k=age/life,q=1-k,R=r*(1-q**3),squash=R*aspect;
  for(let i=0;i<92;i++) {
    if(layer<0&&i<46 || layer>0&&i>=46)continue;
    const a=TAU*i/92,b=a+TAU/92;
    const n=rand(i,s+16);
    if(k>.35+.65*n)continue;
    const L=x+R*cos(a),Y=y+squash*sin(a);
    p.line(L,Y,x+R*cos(b),y+squash*sin(b),C[1+floor(5*q+n*1.8)]);
    if(q>.55)p.line(L,Y+1,x+R*cos(b),y+squash*sin(b)+1,C[3]);
    if(i%6===0)p.glow(L,Y,6,C[4],.3*q);
  }
}
export function flecks(p,f,t0,x,y,dx,dy,count,id,life=.78) {
  const {s,t,C}=f;
  if(t<t0||t>=t0+life)return;
  for(let i=0;i<count;i++) {
    const a=rand(i,id+s),b=rand(i,id+1+s),z=rand(i,id+2+s);
    const u=((t-t0)/life-.26*z)/(.38+.36*a);
    if(u<=0||u>=1)continue;
    const px=x+(2*b-1)*dx*(.2+u*.8)+4*sin(i+u*3);
    const py=y-(.3+.7*z)*dy*u*(1.57-.57*u);
    const k=1-u, r=(1+k*3)*(i%4===1?.96:.43);
    const g=i+u*7;
    const col=C[1+floor(k*5+a*1.99)];
    if(i%4===1){
      const X=cos(g)*r*.74, Y=sin(g)*r;
      fill(p,[[px-X,py-Y],[px+Y*.54,py-X*.54],[px+X,py+Y],[px-Y*.54,py+X*.54]],col,k*2);
    }
    p.dot(px,py,col,k*2);
    p.glow(px,py,r*1.6+2,C[4],.44*k);
  }
}

// Flakes of obsidian tumble about the centre of mass, hit the ground,
// rebound once and darken. Velocity and contact time share the same gravity.
const slag=[hex("#120f1d"),hex("#35202c"),hex("#65313a")];
export function rubble(p,f,age,x,y,count,spread,speed,id,life=1.17) {
  if(age<=0||age>=life)return;
  const {s,C}=f;
  for(let i=0;i<count;i++) {
    const a=rand(i,id+s), b=rand(i,id+s+1), c=rand(i,id+s+9);
    const t=age-.11*a, k=1-t/(life-.12);
    if(t<=0||k<=0)continue;
    const vel=speed*(.35+.65*b),g=879;
    const fall=2*vel/g, dt=t-fall;
    let Y=y-vel*t+g*.5*t*t;
    if(dt>=0)Y=y+Math.min(0,-vel*.31*dt+g*.5*dt*dt);
    const X=x+(c-.5)*spread*(1.5-Math.exp(-4*t));
    const z=(3.3*a+.9)*Math.min(1,k*3);
    const spin=3*i+(5+a*11)*Math.min(t,fall*1.62);
    const at=(u,v)=>[X+z*(cos(spin)*u-sin(spin)*v),Y+z*(sin(spin)*u+cos(spin)*v)];
    const A=at(1,.45),B=at(.35,-1),D=at(-.65,-.42),E=at(-1,.65);
    fill(p,[A,B,D,E],slag[0]);
    fill(p,[A,B,D],k>.7?C[2]:slag[2]);
    p.line(...B,...D,k>.69?C[5]:k>.41?C[3]:slag[1],k*4);
    if(k>.6)p.glow(...D,z*2,C[3],.31*k);
    if(dt>0&&dt<.17)smokePuff(p,X,y-3,1-dt/.17,2.6,f.ash,false,.55);
  }
}
