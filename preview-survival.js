// Abstract game-only injury and treatment state. No medical simulation.
export function createSurvival(){
 let wounds=[],nextId=1,treatment=null,fear=0;
 return {
  add(kind){if(!["arrow","cut","bite"].includes(kind))return;let w={id:nextId++,kind,rate:kind==="arrow"?.65:kind==="cut"?.45:.32};if(wounds.length>=5){let existing=wounds.find(v=>v.kind===kind);if(existing)existing.rate=Math.min(1.2,existing.rate+.16);return}wounds.push(w);treatment=null},
  tick(dt,{threat=0,hp=100,moving=false,holding=false,interrupted=false}={}){fear+=(Math.min(100,threat*70+(100-hp)*.40+wounds.length*6)-fear)*(1-Math.exp(-dt*(threat>.2?2.5:.55)));let loss=wounds.reduce((s,w)=>s+w.rate,0)*dt;let event=null;if(interrupted||moving||!holding)treatment=null;else if(wounds.length){let wound=wounds.find(w=>w.kind==="arrow")||wounds[0];if(!treatment)treatment={id:wound.id,kind:wound.kind,progress:0};treatment.progress+=dt/(wound.kind==="arrow"?2.2:3.0);if(treatment.progress>=1){if(wound.kind==="arrow"){wound.kind="cut";wound.rate=.42;event="arrow_removed"}else{wounds=wounds.filter(w=>w.id!==wound.id);event="bandaged"}treatment=null}}return {loss,event}},
  reset(){wounds=[];treatment=null;fear=0},
  get wounds(){return wounds.map(w=>({...w}))},get arrowCount(){return wounds.filter(w=>w.kind==="arrow").length},get bleed(){return wounds.reduce((s,w)=>s+w.rate,0)},get fear(){return fear},get treatment(){return treatment?{...treatment}:null}
 }
}
export function concealment(distance,posture,speed){if(distance>1)return 0;return Math.max(0,Math.min(1,(1-distance*.4)*(posture==="prone"?1:posture==="crouch"?.82:.20)*(speed>3?.30:1)))}
