const rug=group(heaven),foal=group(heaven),wings=[],hooves=[];
const shuttle=group(tea,2.42,.349,1.467);
let skyReady=false,skyMode=false,insideMap,outsideMap,startedFlight,unbound=-1,blossoms=[],sown=-100,
 steerX=0,steerY=0,steerTime=-100,steering=false,ponyHead,ponyTail,skyStar;
function flightKey(){
 // A miniature of the flying rug, on the party rug.
 const cushion=alter(new T.BoxGeometry(.82,.066,.52,22,2,9),p=>{p.y+=.079*sin(7*p.x)+.064*cos(11*p.z)});
 mesh(shuttle,cushion,night);
 for(let i of [-1,1])for(let j of [-1,1])oval(shuttle,gilt,i*.41,.079*sin(2.87*i)-.061,j*.26,.042,.077,.043,8);
 star(shuttle,fire,0,.252,0,.194,12,.37);
 merge(shuttle)
}
flightKey();
const rugVS=`
 attribute vec4 dye;
 varying vec3 L,N;
 varying vec4 ink;
 uniform float clock,launch;
 float lift(vec2 p){
  float x=p.x,z=p.y;
  float hem=smoothstep(.56,1.56,abs(z));
  float end=smoothstep(1.36,2.68,abs(x));
  return hem*(.171*sin(x*2.31+2.4*clock+z)+.062*cos(x*3.1-clock))
      +end*(.235+.244*sin(clock*2.+x*2.1+z*1.41))+.49*smoothstep(1.66,2.63,-x)
      +.087*sin(x*1.66+clock*2.15+z*.49);
 }
 void main(){
  ink=dye;L=position;
  vec3 q=L;float h=lift(q.xz);q.y+=h;
  vec2 u=clamp(q.xz/vec2(2.61,1.55),-1.,1.);
  q.xz*=mix(sqrt(1.-.5*u.yx*u.yx),vec2(1.),launch);
  vec3 n=normal;
  n.x-=n.y*(lift(L.xz+vec2(.01,0.))-h)*100.;
  n.z-=n.y*(lift(L.xz+vec2(0.,.01))-h)*100.;
  N=normalize((vec4(normalMatrix*n,0.)*viewMatrix).xyz);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
 }`;
const rugFS=`
 varying vec3 L,N; varying vec4 ink;
 uniform float launch;uniform vec3 seatsSky[6];uniform sampler2D grain;
 float motif(vec2 p,float k){
  float a=atan(p.y,p.x);
  float r=length(p);
  float petal=.6+.24*cos(a*k);
  float vein=.54+.21*cos(2.*a*k);
  return max(max(1.-smoothstep(.024,.102,abs(r-petal)),1.-smoothstep(.04,.22,r)),.67*(1.-smoothstep(.01,.064,abs(r-vein))));
 }
 void main(){
  vec2 p=L.xz;
  vec3 c=ink.rgb;
  float thread=texture2D(grain,p*.46).g-.5;
  float lit=.93+.16*sin(p.x*410.)*sin(p.y*370.)+.52*thread;
  if(ink.a<.5){
   vec2 q=vec2(2.61,1.55)-abs(p);
   float d=min(q.x,q.y);
   vec3 gold=vec3(.75,.364,.103),wine=vec3(.229,.016,.046),indigo=vec3(.019,.033,.103);
   c=indigo;
   if(d<.38){
    float u=q.x<q.y?p.y:p.x;
    if(d<.091||d>.294)c=wine;
    float ring=abs(d-.192);
    float f=motif(vec2(fract(u*4.+.5)-.5,d*4.-.77)*2.3,6.);
    if(ring>.101)f=.57+.37*sin(u*72.);
    if(abs(ring-.106)<.018||abs(ring-.168)<.013)f=1.;
    c=mix(c,gold,f);
   }else{
    vec2 b=p*vec2(.71,1.);
    float a=atan(b.y,b.x);
    float r=length(b)+.096*cos(10.*a)+.025*cos(30.*a);
    if(r<.92)c=wine;
    float f=motif(fract(p*2.13+.5)*2.-1.,5.);
    f=max(f,.42*motif(fract(p*4.26)*2.-1.,4.));
    c=mix(c,gold,.51*f);
    if(abs(r-.91)<.036||abs(r-.806)<.018)c=gold;
    c=mix(c,gold,motif(b*1.12,9.));
   }
  }
  // The nursery oval and its blue and gold star border unfurl into the woven medallion.
  vec2 u=p/vec2(2.61,1.55);
  float border=max(abs(u.x),abs(u.y));
  vec3 original=mix(vec3(.63,.51,.435),vec3(.14,.22,.36),step(.942,border)+step(abs(border-.816),.023));
  c=mix(original,c,smoothstep(.0,.56,launch*1.41-.82*border));
  float ao=1.;
  for(int i=0;i<6;i++){
   vec3 seat=seatsSky[i];
   if(seat.z==0.)continue;
   vec2 b=(p-seat.xy)*vec2(1.63,1.82)*(i>2?1.3:1.);
   ao*=1.-seat.z*.98*exp(-dot(b,b));
   b.y-=.58;b.x=abs(b.x)-.36;
   ao*=1.-seat.z*.84*exp(-7.*dot(b,b));
  }
  vec3 n=normalize(N);
  vec3 light=vec3(.21,.23,.45)+vec3(.57,.76,1.18)*max(0.,dot(n,vec3(-.52,.59,-.56)))+
    vec3(1.26,.68,.32)*max(0.,dot(n,vec3(.79,.48,.36)));
  light+=vec3(.86,.41,.12)/(.51+dot(p-vec2(1.61,.57),p-vec2(1.61,.57)));
  gl_FragColor=vec4(c*light*lit*ao,1.);
 }`;
function clothY(x,z){
 let end=ease((abs(x)-1.36)/1.32),hem=ease((abs(z)-.56));
 return hem*(.171*sin(x*2.31+2.4*time+z)+.062*cos(x*3.1-time))
    +end*(.235+.244*sin(time*2+x*2.1+z*1.41))+.49*ease((-x-1.66)/.97)
    +.087*sin(x*1.66+time*2.15+z*.49)
}
function weave(){
 const cloth=new T.BoxGeometry(5.22,.071,3.1,92,1,48);
 mesh(rug,cloth,night);
 for(let s of [-1,1]){
  for(let i=0;i<71;i++){
   let z=(i-35)*.0435,l=rnd(.17,.34);
   line(rug,i%3?gilt:wood,[[2.58*s,.01,z],[2.68*s,.009,z-.014],[(2.61+l)*s,-l*.31,z+.012*sin(i)]],.017,1,5)
  }
  for(let h of [.018,.096,.35]){
   let x=2.61-h,z=1.55-h;
   line(rug,gilt,[[-x,.036,s*z],[0,.036,s*z],[x,.036,s*z]],.012,1,80);
   line(rug,gilt,[[s*x,.036,-z],[s*x,.036,0],[s*x,.036,z]],.012,1,44)
  }
  for(let j of [-1,1]){
   bead(rug,gilt,2.61*s,0,1.55*j,.074,1);
   for(let i=0;i<17;i++){
    let l=rnd(.32,.448);
    line(rug,i%2?gold:honey,[[2.61*s,.005,1.55*j],[2.73*s,-.036,1.59*j],[(2.61+l)*s,-.19+.066*sin(i*8),1.67*j+.094*cos(i*7)]],.019,1,6)
   }
  }
 }
 for(let j=0;j<28;j++){
  let a=tau*j/28,d=.827/max(abs(cos(a)),abs(sin(a)));
  star(rug,j%2?gilt:0x819fee,2.61*d*cos(a),.039,1.55*d*sin(a),.066,1,.108).rotation.set(-PI/2,0,a)
 }
 joinSky(rug,skyPaint({},rugVS,rugFS));
 skyStar=group(rug,1.63,.14,.58);
 for(let j=0;j<3;j++)piping(skyStar,gilt,0,.042*j,0,.183,.027,8,18);
 for(let j=0;j<5;j++){
  let a=j*tau/5;
  line(skyStar,gilt,[[.17*cos(a),.08,.17*sin(a)],[.139*cos(a),.27,.139*sin(a)],[.11*cos(a),.385,.11*sin(a)]],.011,8,5)
 }
 oval(skyStar,fire,0,.218,0,.087,.134,.086,13,12);
 cyl(skyStar,gold,0,.42,0,.046,.115,.191,8);
 ring(skyStar,gilt,0,.524,0,.066,.012,8);
 joinSky(skyStar);
}
// Elliptical cross sections along a sculpted centreline. Both tips taper to zero.
function lock(g,c,path,depth=1,m=6,k=12){
 const curve=new T.CatmullRomCurve3(path.map(([x,y,z])=>V(x,y,z)));
 const radii=new T.CatmullRomCurve3(path.map((p,i)=>V(i,p[3],0)));
 const count=path.length*4,geo=new T.TubeGeometry(curve,count,1,k);
 const p=geo.attributes.position,n=geo.attributes.normal;
 for(let i=0;i<=count;i++){
  let a=curve.getPointAt(i/count),r=radii.getPoint(curve.getUtoTmapping(i/count)).y;
  for(let j=0;j<=k;j++){
   let f=i*(k+1)+j;
   p.setXYZ(f,a.x+n.getX(f)*r,a.y+n.getY(f)*r,a.z+n.getZ(f)*r*depth)
  }
 }
 geo.computeVertexNormals();return mesh(g,geo,c,0,0,0,m)
}
function makePony(){
 const coat=0xffe8db;
 lock(foal,coat,[[-.712,.04,0,0],[-.61,.037,0,.23],[-.371,.022,0,.31],[.048,0,0,.332],[.316,.046,0,.316],[.451,.208,0,.215],[.546,.477,0,.187],[.604,.669,0,.156],[.62,.756,0,0]],.89,0,26);
 ponyHead=group(foal,.574,.606,0);
 lock(ponyHead,coat,[[-.25,.109,0,0],[-.145,.103,0,.214],[.029,.076,0,.292],[.173,.023,0,.244],[.294,-.112,0,.154],[.411,-.179,0,.138],[.482,-.22,0,0]],.934,0,24);
 oval(ponyHead,0xffb6ad,.409,-.18,0,.102,.109,.146,0,14);
 for(let s of [-1,1]){
  let ear=group(ponyHead,-.072,.288,.144*s);ear.rotation.z=.23;
  lock(ear,coat,[[0,-.052,0,0],[0,.029,0,.086],[.014,.159,0,.062],[.042,.26,0,0]],.77,0);
  oval(ear,0xe99598,.042,.11,.034*s,.041,.108,.032,0,12).rotation.z=-.12;
  oval(ponyHead,0x623948,.462,-.164,.114*s,.023,.029,.013,0,10);
  line(ponyHead,0xb36668,[[.35,-.248,s*.106],[.399,-.264,s*.091],[.469,-.251,s*.063]],.007,0,6);
  const eye=group(ponyHead,.178,.038,.218*s);
  eye.rotation.y=.436*s;
  oval(eye,0x281937,0,0,0,.067,.087,.038,7,16);
  oval(eye,0x4560a1,.009,-.022,s*.023,.046,.055,.024,7,14);
  oval(eye,0x1b1232,.013,.004,s*.034,.038,.06,.021,0,14);
  oval(eye,glow(0xffffff,3),.027,.036,s*.054,.017,.019,.012,13,9);
  line(eye,0x532f39,[[-.095,.077,.019*s],[-.04,.08,.024*s],[0,.082,.018*s],[.062,.039,.015*s]],.009,0,9);
  for(let front of [false,true]){
   let leg=group(foal,front?.241:-.411,-.053,.118*s);
   hooves.push({leg,front,s});
   const path=front?[[0,.14,0,0],[0,.012,0,.157],[.049,-.149,0,.13],[.187,-.28,0,.096],[.148,-.39,0,.082],[.081,-.509,0,.087],[.04,-.565,0,0]]:
    [[0,.149,0,0],[.006,-.015,0,.195],[.015,-.164,0,.158],[-.134,-.288,0,.098],[-.213,-.408,0,.075],[-.247,-.531,0,.089],[-.258,-.585,0,0]];
   lock(leg,coat,path,.88,0,16);
   const end=path.at(-2);
   cyl(leg,0xcd927a,end[0]-.018,end[1]-.012,0,.082,.117,.096,6,15).rotation.z=front?-.54:-.22;
   joinSky(leg,ponyPaint)
  }
  const wing=group(foal,.138,.128,.185*s);wings.push({wing,s});
  oval(wing,coat,-.143,.171,0,.318,.182,.095,6,15).rotation.z=-.71;
  for(let i=0;i<11;i++){
   let a=i%6,b=i>=6,f=a/5;
   let x=-(b?.617:.989)+.183*f,y=(b?.818:1.208)-(b?.64:.91)*f,z=(b?.104:.021)*s;
   let path=[[-.036,.033,z,0],[-.22,.195-f*.16,z,.153], [x*.741,y*.712,z+.07*s,.116-.013*f],[x*.958,y*.921,z+.083*s,.069],[x,y,z+.098*s,0]];
   lock(wing,i%3?0xfff3ea:0xf5ddee,path,.415,6,10)
  }
  joinSky(wing,ponyPaint)
 }
 for(let i=0;i<19;i++){
  const a=-1.16+i*.125;
  oval(foal,i%2?gilt:cream,.466-.104*cos(a),.35-.171*cos(a),.234*sin(a),.032,.034,.032,8,7)
 }
 star(foal,pearl,.467,.18,.194,.088,13,.21);
 ponyTail=group(foal,-.553,.167,0);
 for(let j=0;j<25;j++){
  let f=j/25,z=.13*cos(j*2.4),c=pick([0xd797ee,0xffb8d6,0xcc88cc,0x8f87dd,0xf7b9fb]),r=j<9?.061:.012;
  lock(ponyTail,c,[[.08,0,0,0],[-.098,.042,z*.44,r],[-.37,-.018-f*.129,z,r*1.21],[-.737,-.17-f*.243,z+.052,r*.91],[-1.148+.263*f,.053-.403*f,z,0]],1,6,7);
  lock(foal,c,[[.562,.921,z*.21,0],[.37,.862-.192*f,z*1.51,r],[.158,.633-.157*f,z*1.32,r*1.09],[-.134,.58-.237*f,z*1.71,r*.87],[-.491+.18*f,.61-.21*f,z,0]],1,6,7);
  if(j<10)lock(ponyHead,c,[[-.206,.269,z,0],[.01,.387-f*.13,z,r],[.202,.293,z*1.26,r],[.284,.161+z*.53,z,0]],1,6,8)
 }
 joinSky(ponyHead,ponyPaint);joinSky(ponyTail,ponyPaint);joinSky(foal,ponyPaint)
}
const stardust=[],newFlowers=[];
function prepareFlight(){
 if(skyReady)return;
 prepareParty();skyReady=true;
 const saved=seed;seed=46287;
 firmament();gardenScape();openWindow();weave();makePony();
 for(let j=0;j<3600;j++){
  const x=rnd(-22,22),z=rnd(-25,-13),y=j<1350?.46*x-2+rnd(-2.4,2.4):rnd(-14,5);
  stardust.push([x,y,z,rnd(.007,.024),pick([0xffebcf,0xa3d2ff,0xfffeff,0xc5bafa])])
 }
 for(let j=0;j<3;j++){
  let g=group(rug,(j-1)*.51,.052,1.007);
  g.rotation.x=-.56;
  const bud=floret(g,0,0,0,.157,0xffffff);
  const shape=joinSky(bud),dye=shape.geometry.attributes.dye;
  newFlowers.push({g,dye})
 }
 seed=saved
}
function flightStage(){
 const flying=inFlight();
 if(flying)prepareFlight();
 if(skyMode!==flying){
  skyMode=flying;
  room.visible=skyMoon.visible=windowSet.visible=!flying;
  for(let t of toys)t.root.traverse(o=>{
   if([roomMaterial,eventMaterial,outdoor].includes(o.material))o.material=flying?outdoor:inParty()?eventMaterial:roomMaterial
  });
  heaven.visible=flying;
  if(!flying)scene.environment=insideMap
 }
 if(!flying){
  shuttle.position.y=.285+.08*sin(time*2.76);
  shuttle.rotation.set(.05,-.49,.128*sin(time*2.3));
  return
 }
 clutter.visible=invitation.visible=false;
 for(let g of tiers)g.visible=false;
 for(let {g} of blocks)g.visible=false;
 for(let t of toys){
  t.root.visible=t.awake;t.trim.visible=false;
  for(let b of styles[t.i].parts)b.visible=true
 }
}
function flightView(){
 const near=sceneName==='carpet',aspect=camera.aspect,portrait=aspect<1.08;
 const h=near?max(4.03,6.34/aspect):max(6.19,8.79/aspect);
 let z=near?8.46:11.1,x=near?.103:0,y=near?.544:.523;
 if(portrait)z+=.41*(h-5);
 camera.position.set(x,y+.351*z,z);
 camera.lookAt(x,y,0);camera.fov=360/PI*Math.atan(h*.944/(2*z));
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
}
// Locate islands at different distances in the frustum, never rotating them to face the viewer.
function placeSky(o,x,y,z,w){
 const h=2*z/camera.projectionMatrix.elements[5];
 o.position.set((x-.5)*h*camera.aspect,(.5-y)*h,-z).applyMatrix4(camera.matrixWorld);
 o.scale.setScalar(w*h)
}
function popBook(){
 if(unbound<0){unbound=time;chime(1)}
}
function sow(){
 popBook();
 if(!awake)return;
 let t=toys.filter(t=>t.awake)[blossoms.length%awake];
 const color=clothes[t.i];
 blossoms.push(color);sown=time;chime(t.i);
 skyUniforms.petals.value.copy(C(silk[color]));
 const {dye}=newFlowers[(blossoms.length-1)%3];
 for(let i=0;i<dye.count;i++)if(dye.getW(i)===6)dye.setXYZ(i,...C(silk[color]));
 dye.needsUpdate=true
}
function flightFrame(){
 const near=sceneName==='carpet',a=camera.aspect,slim=ease((1.52-a)/.86);
 const stretch=min(1,a/1.52),breathe=sin(time*1.89),drift=sin(time*.427);
 if(unbound<0&&time-startedFlight>=4.2)popBook();
 const fly=unbound<0?0:ease((time-unbound)/2.85);
 if(fly===1&&!blossoms.length&&awake&&time-startedFlight>=9)sow();
 skyUniforms.launch.value=ease((time-startedFlight)/1.36);
 const garden=skyUniforms.sprout.value=blossoms.length?ease((time-sown)/1.6):0;
 const spring=ease(1-(time-sown)/4);
 for(let [i,{g}] of newFlowers.entries()){
  g.position.y=.101+clothY(g.position.x,g.position.z);
  g.visible=i<blossoms.length;g.scale.setScalar(i===(blossoms.length-1)%3?garden:1)
 }
 const turn=ease(1-(time-steerTime)/3.1);
 rug.position.set((near?-.657:-.648)+.096*drift+steerX*turn,.076*breathe+steerY*turn,0);
 rug.rotation.y=-.384+.062*sin(time*.61);
 skyStar.position.y=.056+clothY(1.63,.58);
 for(let t of toys){
  const anchor=skyUniforms.seatsSky.value[t.i];anchor.z=0;
  if(!t.awake)continue;
  const i=t.i,j=toys.filter(q=>q.awake).indexOf(t);
  const x=(j-(awake-1)/2)*1.116-(near?.396:.254),z=-.157-.059*j;
  const y=.083+clothY(x,z);
  anchor.set(x,z,1);
  partyPose(t,false);t.root.position.copy(rug.localToWorld(V(x,y,z)));
  t.root.rotation.y=.512+.087*sin(time*1.5+i);
  t.root.scale.setScalar([.929,.997,.836][i]);
  styles[i].dress.scale.x=.812;
  t.head.rotation.y=.029+.137*sin(time*1.38+i);
  t.head.rotation.x=-.126-.081*breathe-.128*spring;
  if(i===0)for(let j=0;j<2;j++)t.ears[j].rotation.set(-.72+.13*breathe,.32,1.04-j*.81+.123*sin(time*2.7+j));
  t.arms[1].rotation.z+=.51*spring;
  t.root.updateMatrixWorld();
  if(t.hitPart)t.u.contact.value.copy(t.hitPart.localToWorld(t.hitLocal.clone()));
  for(let [f,n] of t.furs)f.setDrawRange(0,12*Math.ceil(n*(near?.174:.08)))
 }
 vault.position.copy(camera.position);
 placeSky(moonBall,mix(near?.845:.721,.653,slim)+.007*drift,.118,30,(near?.089:.084)*mix(1,.817,slim));
 const layout=[
  [near?.891:.863,near?.47:.374,19,near?.072:.081],
  [.918,.687,15,.103],[.708,.768,25,.048],[.77,.528,32,.031],[.579,.871,23,.044],
  [.468,.847,28,.037],[.116,.636,18,.079],[.069,.366,31,.053],[.789,.977,20,.058]
 ];
 for(let [i,g] of gardens.entries()){
  let [x,y,d,r]=layout[i];
  if(slim){x=mix(x,i===0?.742:i===1?.861:x,slim);y=mix(y,i===0?.309:i===1?.756:y,slim)}
  placeSky(g,x+.009*sin(time*.41+i),y+.008*sin(time*.59+i),d,r*stretch*(1+(i===0?.112*spring:0)));
  g.rotation.y=.29+.066*sin(time*.3+i);
 }
 hills.position.x=drift*1.7;
 sill.visible=!near;
 placeSky(sill,.199,.755+slim*.071,10,.168*stretch);
 sill.rotation.y=-.565;
 const src=folio.localToWorld(V(0,.36,0));
 const dst=V(1.762+.103*drift,1.013+.12*sin(time*3.7)+.114*spring,-.22);
 if(near)dst.set(1.116+.428*ease((a-1.34)/.58),1.021+.077*sin(time*3.7),-.42);
 dst.y+=.731*ease((1.28-a)/.36);
 foal.visible=fly>0;
 foal.position.copy(src).lerp(dst,fly);foal.position.y+=sin(fly*PI)*1.85;foal.position.z-=sin(fly*PI)*1.76;
 foal.scale.setScalar((.15+.712*fly)*(near?.86:1));
 foal.rotation.set(0,-.45,.066*sin(time*3.7)+.47*sin(fly*tau));
 for(let {wing,s} of wings)wing.rotation.x=s*(.67+.596*sin(time*4.13));
 for(let {leg,s,front} of hooves)leg.rotation.z=(front?.19:-.31)+.136*sin(time*3.7+s)+(s===1?.14:-.12);
 ponyHead.rotation.z=.083*sin(time*3.69)+.16*spring;ponyTail.rotation.z=.184*sin(time*3.71);
 if(blossoms.length>=3){
  const twirl=ease((time-sown)/2.33);
  foal.rotation.y+=tau*twirl;
  foal.position.y+=.441*sin(PI*twirl)
 }
 if(!outsideMap){
  insideMap=scene.environment;captureEnvironment();outsideMap=scene.environment
 }
 scene.environment=outsideMap
}
function flightDust(){
 const origin=folio.localToWorld(V(0,.32,0)),dst=foal.position;
 for(let [j,[x,y,z,r,c]] of stardust.entries()){
  let k=.5+.5*sin(time*1.75+j*16);
  emit(x,y,z,r*(.76+.56*k),c,.78+4*k*k,j%61===0)
 }
 const age=time-sown,burst=ease(1-age/3);
 for(let i=0;i<1370;i++){
  const a=(i*.618034+time*.237)%1,p=i*198.4,k=sin(i*13+time*2)**8;
  const gap=(.041+.18*sin(p*13)**6)*(.71+a);
  Q.copy(origin).lerp(dst,a);Q.y+=sin(a*PI)*(i%3===0?1.956:-.51);
  Q.z-=sin(a*PI)*1.54;
  if(!foal.visible){Q.copy(origin);Q.y+=1.54*a;Q.x+=.35*a}
  emit(Q.x+gap*cos(p),Q.y+gap*sin(p),Q.z+gap*sin(p*13),(.003+.009*k)*sin(a*PI),i%13?gilt:jewels[i%12],2.67+7*k,i%16===0)
 }
 if(sill.visible)for(let i=0;i<580;i++){
  let a=(time*.42+i*.618034)%1,b=i*6.87,r=(.07+.41*a)*(.5+.5*sin(b*43));
  emit(origin.x+r*cos(b),origin.y+a*.93,origin.z+r*sin(b),.009*(1-a),i%5?gold:cream,5,i%7===0)
 }
 if(foal.visible)for(let i=0;i<434;i++){
  const a=(i*.618+time*.67)%1,k=sin(time*4+i*13)**6;
  Q.set(-.37-a*1.46,.46-.81*a+.13*sin(i*143),.29*cos(i*4));foal.localToWorld(Q);
  emit(Q.x,Q.y,Q.z,.009*(.55+k),i%13?gilt:jewels[i%12],4.7+6*k,i%17===0)
 }
 for(let i=0;i<620;i++){
  let a=(time*.327+i*.618034)%1,b=i*107.51;
  Q.set(-2.54-a*2,.21+.48*sin(a*6+b)+a*.68,1.5*cos(b));Q.applyMatrix4(rug.matrixWorld);
  emit(Q.x,Q.y,Q.z,(1-a)*(.006+.011*sin(b)**4),jewels[i%12],5,i%11===0)
 }
 if(foal.visible)for(let i=0;i<418;i++){
  let a=(time*.36+i*.618034)%1,b=i*176.473,k=sin(time*3+i)**6;
  Q.copy(dst).lerp(gardens[0].position,a);Q.y+=-.61*sin(PI*a)+burst*1.18*sin(b)*a;
  emit(Q.x+.28*cos(b),Q.y+.19*sin(b),Q.z+.41*sin(b*3),(.004+.016*k)*(.48+.59*burst),i%2?gilt:silk[blossoms.at(-1)??0],2+k*5,i%16===0)
 }
}
function flightTouch(x,y){
 const near=sceneName==='carpet';
 if(!acted){
  acted=true;steering=false;
  const q=folio.localToWorld(V(0,.18,0)).project(camera);
  const p=foal.position.clone().project(camera);
  const closeTo=(v,r)=>Math.hypot((x*2-1-v.x)*camera.aspect,1-y*2-v.y)<r;
  const target=toys.find(t=>t.awake&&ray.intersectObjects(t.parts,false).length);
  if(!near&&closeTo(q,.411*min(1,camera.aspect/1.52))){
   if(unbound<0)popBook();else {goScene('party');chime(0)}
  }else if(!target&&((foal.visible&&closeTo(p,.34))||x>.72||y<.27)){
   sow()
  }else if(near&&!target){
   goScene('sky');chime(0)
  }else{
   if(target){
    const hit=ray.intersectObjects(target.parts,false)[0];
    target.last=time;target.hitPart=hit.object;target.hitLocal=hit.object.worldToLocal(hit.point.clone());
    chime(target.i)
   }
   if(!near)goScene('carpet');
   popBook();steering=true
  }
 }else if(steering){
  steerX=(x-.5)*1.08;steerY=(.5-y)*.934;steerTime=time;
 }
 trail(ray.ray.at(camera.position.z-.37,V()),14)
}
