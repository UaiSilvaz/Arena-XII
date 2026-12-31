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
