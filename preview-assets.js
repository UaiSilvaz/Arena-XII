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
