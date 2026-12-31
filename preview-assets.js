// Optional CC0 photographic texture pack; local atlas remains the fallback.
import { mkdir,writeFile } from "node:fs/promises";
const root="https://dl.polyhaven.org/file/ph-assets/";
const assets={
 ground:["forrest_ground_01","forrest_ground_01_diff_1k.jpg"],
 groundNormal:["forrest_ground_01","forrest_ground_01_nor_gl_1k.jpg"],
 groundRough:["forrest_ground_01","forrest_ground_01_rough_1k.jpg"],
 leaves:["forest_leaves_02","forest_leaves_02_diffuse_1k.jpg"],
 twig:["pine_tree_01","pine_tree_01_twig_diff_1k.jpg","Models"],
 twigAlpha:["pine_tree_01","pine_tree_01_twig_alpha_1k.jpg","Models"],
 bark:["pine_sapling_small","pine_sapling_small_bark_diff_1k.jpg","Models"]
};
await mkdir("dist/preview-assets",{recursive:true});
const manifest={};
await Promise.all(Object.entries(assets).map(async([id,[dir,name,type="Textures"]])=>{try{const url=root+type+"/jpg/1k/"+dir+"/"+name;let r=await fetch(url,{signal:AbortSignal.timeout(12000),redirect:"follow"});if(!r.ok)throw Error("HTTP "+r.status);let data=new Uint8Array(await r.arrayBuffer());if(data.length>2500000||data[0]!==255||data[1]!==216)throw Error("unexpected format or size");const path="preview-assets/"+id+".jpg";await writeFile("dist/"+path,data);manifest[id]=path;console.log("CC0 texture:",id,data.length)}catch(e){console.log("Using local fallback for",id,e.message)}}));
await writeFile("dist/preview-textures.json",JSON.stringify(manifest));

/* CC0 rigged modular characters and animation clips, Quaternius via The Lost Storm.
   Pin the model revision, never depend on a third-party host during play. */
const pin="4f742d8bff0d194ff65b3e89d01f4a154cb1ee79";
const base="https://raw.githubusercontent.com/marginsystems/the-lost-storm/";
const models={};for(const sex of ["man","woman"]){models[sex+"Head"]="characters/"+sex+".glb";models[sex+"Wear"]="wear/"+sex+"/ranger.glb";models[sex+"Hair"]="wear/"+sex+"/hair.glb"}
for(const clip of ["Idle_Loop","Walk_Loop","Jog_Fwd_Loop","Sprint_Loop","Crouch_Idle_Loop","Leap","Jump_Land","Roll","Sword_Idle","Sword_Attack","Sword_Combo_A","Sword_Combo_B","Sword_Combo_C","Sword_Block","Sword_Lunge","Chop","Throw","Hit_Chest","Death01"])models[clip]="animations/universal/"+clip+".glb";
models.wolf="creatures/wolf.glb";for(const clip of ["Idle","Gallop","Walk","Death","Gallop_Jump"])models["wolf"+clip]="animations/wolf/"+clip+".glb";
const modelManifest={};
await Promise.all(Object.entries(models).map(async([id,path])=>{try{let response=await fetch(base+pin+"/public/models/"+path,{signal:AbortSignal.timeout(18000)});if(!response.ok)throw Error("HTTP "+response.status);const data=Buffer.from(await response.arrayBuffer());if(data.length>8000000||data.toString("ascii",0,4)!=="glTF")throw Error("Not a lightweight GLB");const json=JSON.parse(data.toString("utf8",20,20+data.readUInt32LE(12)));let dest="preview-assets/"+id+".glb";await writeFile("dist/"+dest,data);modelManifest[id]=dest;console.log("CC0 model:",id,data.length,"clips",json.animations?.map(a=>a.name).join(",")||"none")}catch(e){console.log("Model unavailable:",id,e.message)}}));
await writeFile("dist/preview-models.json",JSON.stringify(modelManifest));

/* Import the freely distributed in-place Quaternius packs and keep only the selected
   animation buffer views. The mannequin and unneeded textures are not shipped. */
import {createHash} from "node:crypto";
const packSource="https://raw.githubusercontent.com/NafisRayan/Animate-Rigged-Humanoid-No-Blender/main/";
const packInfo=[
 {folder:"Universal Animation Library[Standard]",file:"UAL1_Standard.glb",sha:"473e59080288428d0b6da826ba19324d07b191f0",select:["Crouch_Fwd_Loop","Crouch_Idle_Loop","Swim_Fwd_Loop","Swim_Idle_Loop","Jump_Start","Jump_Loop","Jump_Land","Walk_Loop","Jog_Fwd_Loop","Sprint_Loop","Idle_Loop"]},
 {folder:"Universal Animation Library 2[Standard]",file:"UAL2_Standard.glb",sha:"9a30163d96d890e8849a7956e2d6a61df0276049",select:["Sword_Regular_A","Sword_Regular_B","Sword_Regular_C","Sword_Regular_A_Rec","Sword_Regular_B_Rec","Sword_Heavy_Combo","ClimbUp_1m","Slide_Start","Slide_Loop","Slide_Exit","LayToIdle"]}
];
function clipBundle(bytes,select){const jl=bytes.readUInt32LE(12),j=JSON.parse(bytes.toString("utf8",20,20+jl)),bin=bytes.subarray(28+jl),animations=j.animations.filter(a=>select.includes(a.name));if(!animations.length)throw Error("No selected clips");const accessorIds=new Set();for(const a of animations)for(const s of a.samplers){accessorIds.add(s.input);accessorIds.add(s.output)}
 const viewMap=new Map(),accMap=new Map(),views=[],accessors=[],chunks=[];let offset=0;function view(id){if(viewMap.has(id))return viewMap.get(id);let old=j.bufferViews[id];if(old.extensions)throw Error("Compressed source views not supported");let b=bin.subarray(old.byteOffset||0,(old.byteOffset||0)+old.byteLength);let i=views.length;views.push({...old,buffer:0,byteOffset:offset});chunks.push(b);offset+=b.length;let pad=(4-offset%4)%4;if(pad){chunks.push(Buffer.alloc(pad));offset+=pad}viewMap.set(id,i);return i}
 for(let id of accessorIds){let old=j.accessors[id];if(old.sparse)throw Error("Sparse animation accessor");accMap.set(id,accessors.length);accessors.push({...old,bufferView:view(old.bufferView)})}
 for(let a of animations)for(let s of a.samplers){s.input=accMap.get(s.input);s.output=accMap.get(s.output)}
 const nodes=j.nodes.map(n=>{let {mesh,skin,camera,extensions,...rest}=n;return rest});let doc={asset:{version:"2.0",generator:"Arena animation bundle"},scene:j.scene||0,scenes:j.scenes,nodes,animations,accessors,bufferViews:views,buffers:[{byteLength:offset}]};let json=Buffer.from(JSON.stringify(doc));let padding=(4-json.length%4)%4;json=Buffer.concat([json,Buffer.alloc(padding,32)]);let header=Buffer.alloc(20),bh=Buffer.alloc(8);header.write("glTF");header.writeUInt32LE(2,4);header.writeUInt32LE(20+json.length+8+offset,8);header.writeUInt32LE(json.length,12);header.writeUInt32LE(0x4e4f534a,16);bh.writeUInt32LE(offset,0);bh.writeUInt32LE(0x004e4942,4);return {data:Buffer.concat([header,json,bh,...chunks]),names:animations.map(a=>a.name)}}
await Promise.all(packInfo.map(async (p,i)=>{try{const path=[p.folder,p.folder,"Unreal-Godot",p.file].map(encodeURIComponent).join("/");const response=await fetch(packSource+path,{signal:AbortSignal.timeout(25000)});if(!response.ok)throw Error("HTTP "+response.status);const bytes=Buffer.from(await response.arrayBuffer());if(bytes.length>12000000||bytes.toString("ascii",0,4)!=="glTF")throw Error("Invalid pack");const hash=createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");if(hash!==p.sha)throw Error("Unexpected source version");let result=clipBundle(bytes,p.select),dest="preview-assets/motion"+(i+1)+".glb";await writeFile("dist/"+dest,result.data);modelManifest["motion"+(i+1)]=dest;console.log("Motion pack:",result.names.join(","),result.data.length)}catch(e){console.log("Motion pack fallback:",e.message)}}));
await writeFile("dist/preview-models.json",JSON.stringify(modelManifest));
