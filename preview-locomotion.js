// Geometry-independent water locomotion and camera follow policy.
export const WATER_LEVEL=.15;
export function waterState(depth,previous="ground"){
 depth=Math.max(0,depth);
 if(depth<.06)return "ground";
 if(previous==="swim")return depth>.86?"swim":"wade";
 return depth>1.12?"swim":"wade";
}
export function waterSpeed(state,depth){return state==="swim"?2.35:state==="wade"?2.95*(1-.47*Math.min(1,depth/1.12)):2.95}
export function shortAngle(a,b){return Math.atan2(Math.sin(b-a),Math.cos(b-a))}
export function followYaw(yaw,bodyYaw,dt){let error=shortAngle(yaw,bodyYaw+Math.PI);return yaw+Math.max(-1.8*dt,Math.min(1.8*dt,error*(1-Math.exp(-dt*4.2))))}
