// Swept horizontal capsule solver with height-aware contacts and sliding.
export function createCollisionWorld(height, obstacles, radius=.37, limit=41.6, clearance=null){
 let buckets=new Map();const cell=4,key=(x,z)=>Math.floor(x/cell)+":"+Math.floor(z/cell);
 function rebuild(){buckets=new Map();for(let o of obstacles){let r=o.r+radius+.3;for(let x=Math.floor((o.x-r)/cell);x<=Math.floor((o.x+r)/cell);x++)for(let z=Math.floor((o.z-r)/cell);z<=Math.floor((o.z+r)/cell);z++){let k=x+":"+z;if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(o)}}}
 rebuild();
 function contacts(x,z,y,extra=[],ignore=null,bodyHeight=2.6){let out=[];for(let o of [...(buckets.get(key(x,z))||[]),...extra]){if(o===ignore)continue;let bottom=o.y??height(o.x,o.z),top=bottom+(o.h??2.1);if(y>top+.07||y+bodyHeight<bottom)continue;let dx=x-o.x,dz=z-o.z,r=o.r+radius,d=Math.hypot(dx,dz);if(d<r)out.push({nx:d>.00001?dx/d:1,nz:d>.00001?dz/d:0,depth:r-d})}
 let d=Math.hypot(x,z);if(d>limit)out.push({nx:-x/d,nz:-z/d,depth:d-limit});return out}
 function move(x,z,dx,dz,y,extra=[],ignore=null,bodyHeight=2.6){const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.12));let hit=false;for(let i=0;i<n;i++){let nx=x+dx/n,nz=z+dz/n;let floor=height(nx,nz);if(clearance&&!clearance(nx,nz,Math.max(y,floor),bodyHeight)){hit=true;continue}if(floor-height(x,z)>.56&&y<floor-.08){hit=true;continue}for(let k=0;k<5;k++){const cs=contacts(nx,nz,Math.max(y,floor),extra,ignore,bodyHeight);if(!cs.length)break;hit=true;for(const c of cs){nx+=c.nx*(c.depth+.002);nz+=c.nz*(c.depth+.002)}}if((!clearance||clearance(nx,nz,Math.max(y,height(nx,nz)),bodyHeight))&&contacts(nx,nz,Math.max(y,height(nx,nz)),extra,ignore,bodyHeight).length===0){x=nx;z=nz}}return {x,z,hit}}
 return {move,clear:(x,z,y=height(x,z),bodyHeight=2.6)=>(!clearance||clearance(x,z,y,bodyHeight))&&contacts(x,z,y,[],null,bodyHeight).length===0,rebuild,contacts}
}
