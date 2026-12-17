const blocks=[],tiers=[],palette=[blue,rose,0xfbc366,0x6cc5b3,ivory];
for(let i=0;i<8;i++){
 let x=[-1.61,-1.089,-.589,-.11,.436,.914,1.545,-2.06][i],z=[1.105,1.52,1.04,1.627,1.228,.81,1.137,.519][i];
 let g=group(scene,x,.144,z);g.rotation.y=rnd(-.65,.65);
 let c=palette[i%palette.length];
 box(g,c,0,0,0,.29,.29,.29);
 if(i%3===1)crescent(g,cream,0,0,.151,.084,1).rotation.z=-.61;
 else star(g,i%2?gold:cream,0,0,.151,.084,1);
 cyl(g,cream,0,.146,0,.049,.009);
 merge(g);blocks.push({g,x,z,angle:g.rotation.y});
}
function arch(g,x,y,z,w,h,c){
 let s=new T.Shape();
 s.moveTo(-w,0);s.lineTo(-w,h);s.bezierCurveTo(-w,h+w*1.33,w,h+w*1.33,w,h);s.lineTo(w,0);s.closePath();
 cut(g,c,s,x,y,z,.064,.012,5)
}
function tower(g,x,y,z,r,h,color,roof){
 cyl(g,color,x,y+h/2,z,r,h,r*1.051);
 for(let j of [.092,h-.11,h])cyl(g,j===h?gold:honey,x,y+j,z,r*1.147,.079,r*1.089,1);
 for(let j of [-1,0,1]){
  const a=group(g,x,y+h-.59,z);a.rotation.y=j*1.08;
  arch(a,0,0,r,r*.276,.233,pearl)
 }
 cyl(g,roof,x,y+h+1.16*r,z,.024,2.47*r,r*1.28);
 cyl(g,gold,x,y+h+2.58*r,z,.018,.27,.018,5);
 star(g,fire,x,y+h+2.58*r+.092,z,.094,12)
}
for(let j=0;j<3;j++){
 let g=group(scene,0,0,-2.17);tiers.push(g);
 if(!j){
  box(g,honey,0,.49,0,2.81,1.1,.74);
  for(let i of [-1,1])tower(g,i*1.334,0,.001,.327,1.67,ivory,rose);
  for(let i=-5;i<=5;i++)box(g,ivory,i*.236,1.089,0,.165,.213,.716);
 }else if(j===1){
  box(g,ivory,0,1.249,-.21,1.804,1.318,.638);
  for(let i of [-1,1])tower(g,i*.764,.943,.064,.241,1.332,0xffb169,blue);
  arch(g,0,.14,.396,.365,.821,walnut);arch(g,0,.14,.455,.312,.762,fire);
  for(let i=-1;i<=1;i++)arch(g,i*.322,1.409,.111,.094,.206,pearl);
 }else{
  tower(g,0,1.871,-.29,.348,1.121,ivory,night);
  for(let i of [-1,1])tower(g,i*.408,1.829,-.306,.18,.792,rose,0x5284b7);
  star(g,gold,0,1.142,.546,.134,5)
 }
 merge(g);g.visible=false
}
function buildCastle(progress){
 tiers.forEach((tier,i)=>{
  let a=ease(progress*3-i);
  tier.visible=a>0;tier.scale.y=max(.001,a);
  tier.position.y=.068*sin(a*PI)*a;
 });
 blocks.forEach(({g,x,z,angle},i)=>{
  const k=ease(progress*3-Math.floor(i*3/8));
  g.position.set(mix(x,(i-3.5)*.312,k),.144+sin(PI*k)*1.98,mix(z,-1.607,k));
  common.blockShadow.value[i].copy(g.position);g.rotation.set(k*tau,angle*(1-k),sin(PI*k)*1.6)
 });
}
// Solid particles. Starbursts consist of three intersecting elongated octahedra.
const jewels=[0xffbb48,0xffbb48,0xffdc77,0xffad4c,0xffbd44,0xffdd89,0xffecbf,0xff9837,0x68ffff,0xff76b8,0xad88ff,0x80ffd0];

function cloud(count,starred){
 let geo=new T.InstancedBufferGeometry(),ps=[],indices=[];
 for(let j=0;j<(starred?3:1);j++){
  for(let k=0;k<3;k++)for(let d of [-1,1]){
   let v=[0,0,0];v[k]=d*(starred?(k===j?2.55:.41):1);ps.push(...v);
  }
  for(let a of [0,1])for(let b of [2,3])for(let c of [4,5]){
   let start=j*6;indices.push(start+a,start+((a+b+c)%2?b:c),start+((a+b+c)%2?c:b))
  }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(ps,3));geo.setIndex(indices);
 let center=new T.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage);
 let tint=new T.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage);
 geo.setAttribute('center',center);geo.setAttribute('tint',tint);
 const mat=new T.ShaderMaterial({vertexShader:`
 attribute vec4 center;attribute vec4 tint;varying vec3 light;
 void main(){
  light=tint.rgb*(.92+.24*position.x+.16*position.y);
  vec3 tip=position;
  tip.y*=tint.w;
  tip.x+=.147*tip.y*sin(center.x*99.);
  gl_Position=projectionMatrix*viewMatrix*vec4(center.xyz+tip*center.w,1.);
 }`,fragmentShader:'varying vec3 light;void main(){gl_FragColor=vec4(light,1.);}'});
 const o=mesh(scene,geo,mat);o.frustumCulled=false;
 return {geo,center,tint,count:0};
}
const points=cloud(7700,false),flares=cloud(1450,true),dustColor=C(0);
function emit(x,y,z,r,c,intensity,star=false,length=1){
 const q=star?flares:points,j=q.count;
 if(j>=q.center.count||r<=0)return;
 q.center.setXYZW(j,x,y,z,r);
 dustColor.set(c).multiplyScalar(intensity);q.tint.setXYZW(j,dustColor.r,dustColor.g,dustColor.b,length);q.count++;
}
const seeds=Array.from({length:690},()=>[rnd(-4.4,4.4),rand(),rnd(-3.8,1.5),rand(),pick(jewels.slice(0,4))]);
for(let t of toys){
 t.rain=[];
 for(let j=0;j<1670;j++){
  let part=j%3?pick(t.parts):t.parts[0],p=part.geometry.attributes.position,n=part.geometry.attributes.normal;
  let k=Math.floor(p.count*rand()),v=V().fromBufferAttribute(p,k);
  if(v.z<0||v.y<0&&rand()<.58){j--;continue}
  v.addScaledVector(V().fromBufferAttribute(n,k),rnd(.012,.042));
  t.rain.push({part,v,r:rand(),u:rand(),c:pick(jewels)})
 }
}
const Q=V(),trails=[];
function sparkles(now){
 points.count=flares.count=0;
 if(inFlight())flightDust();
 else for(let [x,y,z,u,c] of seeds){
  let sway=now*(u+.13)+y*14;
  emit(x+.21*cos(sway),.11+(y*4.9+now*.087)%4.9,z+.21*sin(sway),(.003+u*.006)*(.76+.24*sin(sway*4)),c,1.1+3.6*(.5+.5*cos(sway*3)),u>.936);
 }
 for(let t of everyone){
  if(inParty()||inFlight()&&!t.root.visible)continue;
  // Later residents only sparkle once they sit on the rug, never while still hidden.
  if(t.i>2&&(inFlight()||!t.root.visible||t.stage<2))continue;
  let a=now-t.last,g=t.u.magic.value,hint=!t.awake?.36+.22*sin(now*2-t.i*2):.07;
  t.root.updateMatrixWorld();
  const r=t.root.position,x=r.x,k=t.i>2?t.root.scale.x:1;
  if(!inFlight())for(let j=0;j<31;j++){
   let f=(now*.52+j/31)%1;
   if(t.i>2)emit(x+.33*sin(f*4+j*458)*k,r.y+(1.39+f*.81)*k,r.z+.12*cos(j),hint*.014*k,jewels[j%4],3.71,j%7===0);
   else emit(x+.33*sin(f*4+j*458),r.y+1.39+f*.81,r.z+.12*cos(j),hint*.014,jewels[j%4],3.71,j%7===0)
  }
  if(!g&&!t.awake)continue;
  if(g>0){
   const q=t.u.contact.value;
   for(let j=0;j<276;j++){
    const height=((j*.61803-now*(.8+.27*cos(j*13)))%1+1)%1,s=.018+.177*height;
    emit(q.x+s*sin(j*123.34),q.y+height*1.562,q.z+.026+s*cos(j*353.2),(.0042+.003*cos(j*137))*g,jewels[j%jewels.length],4.7+3.2*sin(j*.804+now*3),j%15===0);
   }
  }
  for(let j=0;j<(g?1670:59);j++){
   let {part,v,r,u,c}=t.rain[j];
   Q.copy(v).applyMatrix4(part.matrixWorld);
   const phase=(a*(.46+u*.32)+r)%1,fall=max(0,1-phase*1.57);
   let h=fall*fall*(1.28+u);
   if(j%4===1)h=0;
   if(g===0)h=0;
   const flash=pow(.5+.5*sin(now*5+r*193),6);
   let rad=(inFlight()?.77:1)*(.0021+u*u*.005)*(.79+.64*flash)*max(g,t.awake?.56:0);
   const intensity=(1.9+9*flash)*(h>0?1:.73);
   let dx=.061*sin(r*81+now*1.21)*h;
   if(j%3===0&&g>0){
    const hit=t.u.contact.value;
    Q.lerp(hit,.62);
    Q.x+=.089*sin(j*76);Q.z+=.091*cos(j*53);
    Q.y+=.038+.044*sin(j*67)
   }
   emit(Q.x+dx,Q.y+h,Q.z,rad,c,intensity,j%13===0);
   if(h>.04&&j%4===0){
    let length=3.+7.*r;
    emit(Q.x+dx,Q.y+h+rad*.46*length,Q.z,rad*.46,c,intensity*(.18+.25*u),false,length);
   }
  }
 }
 if(inParty())partyDust();
 for(let j=trails.length-1;j>=0;j--){
  let p=trails[j],a=now-p.at;
  if(a>1.3){trails.splice(j,1);continue}
  emit(p.x+p.dx*a,p.y+.32*a-.51*a*a,p.z+p.dz*a,.012*(1-a/1.3),p.c,6,j%3===0)
 }
 roomDust(now);
 for(let q of [points,flares]){
  q.geo.instanceCount=q.count;q.center.needsUpdate=q.tint.needsUpdate=true
 }
}
