// Frame-rate-independent helpers shared by the training arena and its tests.
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
export function segmentSphere(a,b,c,r){
 const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,ox=a.x-c.x,oy=a.y-c.y,oz=a.z-c.z;
 const A=x*x+y*y+z*z,C=ox*ox+oy*oy+oz*oz-r*r;if(C<=0)return 0;if(A<1e-10)return Infinity;
 const B=ox*x+oy*y+oz*z,D=B*B-A*C;if(D<0)return Infinity;const t=(-B-Math.sqrt(D))/A;return t>=0&&t<=1?t:Infinity;
}
export function segmentColumn(a,b,o,bottom,top,pad=0){
 const x=b.x-a.x,z=b.z-a.z,ox=a.x-o.x,oz=a.z-o.z,R=o.r+pad,A=x*x+z*z,B=ox*x+oz*z,C=ox*ox+oz*oz-R*R;
 let lo=0,hi=1;if(A<1e-10){if(C>0)return Infinity}else{let D=B*B-A*C;if(D<0)return Infinity;let root=Math.sqrt(D);lo=Math.max(lo,(-B-root)/A);hi=Math.min(hi,(-B+root)/A)}
 let dy=b.y-a.y;if(Math.abs(dy)<1e-9){if(a.y<bottom||a.y>top)return Infinity}else{let t0=(bottom-a.y)/dy,t1=(top-a.y)/dy;lo=Math.max(lo,Math.min(t0,t1));hi=Math.min(hi,Math.max(t0,t1))}
 return lo<=hi?lo:Infinity;
}
export function terrainCrossing(a,b,height,steps=8){
 const test=t=>a.y+(b.y-a.y)*t-height(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t);
 if(test(0)<=0)return 0;let prev=0;for(let i=1;i<=steps;i++){let t=i/steps;if(test(t)<=0){let lo=prev,hi=t;for(let j=0;j<8;j++){let m=(lo+hi)/2;if(test(m)>0)lo=m;else hi=m}return hi}prev=t}return Infinity;
}
export function makePerformanceController(initial=1){
 let level=initial,average=60,low=0,high=0;
 return {sample(fps){average=damp(average,clamp(fps,1,180),.42,1);low=average<46?low+1:0;high=average>57?high+1:0;if(low>=3&&level>0){level--;low=high=0}else if(high>=10&&level<2){level++;low=high=0}return level},get level(){return level},get average(){return average},reset(n=1){level=n;average=60;low=high=0}};
}
