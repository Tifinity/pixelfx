#!/usr/bin/env node
// Two lossless sheets per effect. PixelFX's straight-alpha colours go to the
// ordinary sprite. Light is packed separately for Godot's additive material.
// node tools/export-fire-ten.mjs ../pixelfx-godot/godot/demo/fire_ten/atlas
import {resolve,join} from "node:path";
import {mkdirSync,writeFileSync} from "node:fs";
import {canvas,loadEffect,renderFrames} from "./lib/fxlib.mjs";

const output=resolve(process.argv[2] || "records/fire-remaster/atlas");
if(process.argv.length>3)throw Error("Expected one output folder for the full ten-clip library.");
const ids=["phoenix-wings","umbra-sun","kitsune-fire","cinder-moths","magma-font","inferno-lotus","blazing-crescent","rift-eruption","sunfall-blade","wyrm-rush"];
const names=["凤凰振翼","日蚀流火","九尾狐火","烬光飞蛾","熔岩喷泉","红莲绽放","烈焰弧斩","地裂喷发","坠日炎剑","炎龙突袭"];
const poses=[6,7,9,1,11,27,16,20,26,34];
const ground=new Set(["magma-font","inferno-lotus","rift-eruption","sunfall-blade"]);
const manifest=[];
mkdirSync(output,{recursive:true});
for(const [idx,id] of ids.entries()){
  const fx=await loadEffect("fire/"+id);
  const {meta}=fx;
  const {w,h,frames,fps}=renderFrames(fx,{actor:false,bg:"none",
    options:{actor:{x:0,y:0,mask:{w:1,h:1,data:[0]}}}});
  const cols=Math.ceil(Math.sqrt(frames.length*h/w)), rows=Math.ceil(frames.length/cols);
  const light=canvas(cols*w,rows*h,[0,0,0,0]), raw=canvas(cols*w,rows*h,[0,0,0,0]);
  const colorData=new Uint32Array(raw.data.buffer), lightData=new Uint32Array(light.data.buffer);
  const energy=[];
  for(const [k,frame] of frames.entries()){
    const x=(k%cols)*w, y=Math.floor(k/cols)*h;
    let strength=0;
    for(let v=0;v<h;v++) {
      const offset=x+(y+v)*w*cols;
      colorData.set(frame.raw.subarray(w*v,w*(v+1)),offset);
      for(let u=0;u<w;u++) {
        const l=frame.light[v*w+u]&0xffffff;
        if(l)lightData[offset+u]=l|0xff000000;
        const c=frame.raw[v*w+u];
        strength+=((c&255)+((c>>>8)&255)+((c>>>16)&255))*(c>>>24)/255+
          ((l&255)+((l>>>8)&255)+((l>>>16)&255))*.66;
      }
    }
    energy.push(strength);
  }
  if(!meta.loop && energy.at(-1)!==0)throw Error(id+": non-empty final frame");
  const peak=Math.max(...energy);
  if(!(peak>0))throw Error(id+": no frames");
  const info={id,label:names[idx],title:meta.name,fps,loop:meta.loop,count:frames.length,
    w,h,cols,rows,pivot:meta.origin,seed:meta.options.seed,palette:meta.options.palette,
    ground:ground.has(id),poster:poses[idx],energy:energy.map(x=>Math.round(1000*x/peak)/1000)};
  writeFileSync(join(output,id+".png"),raw.png());
  writeFileSync(join(output,id+"-light.png"),light.png());
  manifest.push(info);
  console.log(id,frames.length,cols*w,rows*h);
}
writeFileSync(join(output,"library.json"),JSON.stringify(manifest,null,2)+"\n");
