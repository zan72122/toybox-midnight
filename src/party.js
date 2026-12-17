// The two sets share the room, the articulated toys, the dust pool and the castle.
const tea=group(),vanity=group(),invitation=group(),festoon=group();
for(const g of [tea,vanity,invitation,festoon])g.visible=false;
const silk=[0xf69ca9,0x85bde6,0xbf98df,0x82d7c0],sash=[0xc8546d,0x486cae,0x9352ac,0x358681];
const porcelain=0xffeed7,gilt=0xffbe65,shell=0xffe4ce;
const seats=[[-2.04,.23,.62,.56],[.18,.32,-.55,-.23],[1.15,.235,.95,-.64]];
const clothes=[0,1,2],customized=[false,false,false],cups=[],styles=[],rail=[];
let guest=0,served=0,festival=-1,stir=-100,changedAt=-100,entered=0,partyReady=false;
let partyMode=false,mirrorWall,pot,mirror,lens,returnCup,emptyDress,home;
const inParty=()=>sceneName==='party'||sceneName==='dressup';
function turned(g,c,x,y,z,profile,m,segments=32,deform){
 const geo=new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),segments);
 if(deform)alter(geo,(p,i)=>deform(p,tau*Math.floor(i/profile.length)/segments,i%profile.length));
 return mesh(g,geo,c,x,y,z,m)
}
function piping(g,c,x,y,z,r,w,m=8,k=36){
 const o=ring(g,c,x,y,z,r,w,m,k);o.rotation.x=PI/2;return o
}
function bead(g,c,x,y,z,r,m=7){return oval(g,c,x,y,z,r,r,r,m,r<.028?6:8)}
function floret(g,x,y,z,r,c){
 let b=group(g,x,y,z);
 for(let i=0;i<5;i++){
  let a=i*tau/5;
  oval(b,c,sin(a)*r*.56,cos(a)*r*.56,0,r*.31,r*.5,r*.25,6,7).rotation.z=-a
 }
 bead(b,gilt,0,0,r*.21,r*.31,8);return b
}
function knot(g,x,y,z,r,c){
 let b=group(g,x,y,z);b.scale.setScalar(r);
 for(let s of [-1,1]){
  let wing=alter(new T.SphereGeometry(1,18,12),p=>{
   p.y*=.46*(1+.55*s*p.x);p.z*=.243*(1-.38*cos(p.y*12));p.x*=.59
  });
  mesh(b,wing,c,s*.55,0,0,6).rotation.z=s*.21;
  let tail=alter(new T.BoxGeometry(.354,1.43,.066,6,18,1),p=>{
   p.z+=.092*sin(p.y*6)+.082*cos(p.x*12);p.x+=s*.091*cos(p.y*4);
   p.y-=.232*abs(p.x)
  });
  mesh(b,tail,c,s*.47,-.63,-.134,6).rotation.z=s*.467
 }
 oval(b,c,0,0,.112,.245,.324,.251,6,14);
 bead(b,shell,0,.025,.327,.132);return b
}
function bouquet(g,x,y,z,s){
 let h=group(g,x,y,z);h.scale.setScalar(s);
 turned(h,0x9cc8ce,0,0,0,[[0,0],[.1,0],[.118,.1],[.074,.19],[.086,.22],[0,.22]],7);
 piping(h,gilt,0,.22,0,.085,.008);
 for(let i=0;i<19;i++){
  let a=i*2.4,d=sqrt(i/19)*.17,u=d*sin(a),v=d*cos(a),w=.57-d*.94+.042*cos(i*3);
  line(h,0x54866e,[[0,.18,0],[.39*u,.31,.39*v],[u,w,v]],.006,0,4);
  oval(h,0x679c7a,u,w-.092,v,.028,.079,.015,2,7).rotation.z=-u*6;
  floret(h,u,w,v,.047,[0xfaafba,porcelain,0xafa3ff][i%3]).rotation.x=-.64
 }
}
function cushion(g,x,z,r,h,c){
 let b=group(g,x,0,z);
 turned(b,c,0,0,0,[[0,0],[.74*r,0],[.91*r,.08*h],[r,.37*h],[r,.54*h],[.97*r,.76*h],[.89*r,.92*h],[.65*r,h],[0,h]],6,96,
  (p,a)=>{let k=1+.012*cos(32*a);p.x*=k;p.z*=k});
 piping(b,gilt,0,h*.51,0,r,.009,8,80);
 piping(b,shell,0,h*.92,0,r*.892,.008,6,72);
 for(let j=0;j<20;j++){
  let a=j*PI/10;
  bead(b,j%2?shell:gilt,r*.978*sin(a),h*.68,r*.978*cos(a),.015,8)
 }
 return b
}
// Raised sprigs, petals and fine gold fillets on the porcelain.
function posy(g,r,y,s){
 for(let j=-1;j<=1;j++){
  let a=.51*j;
  const sprig=group(g,r*sin(a),y+.011*abs(j),r*cos(a));sprig.rotation.y=a;
  floret(sprig,0,0,0,s*(j?.74:1),j?0x829ad9:0xe16e80);
  for(let v of [-1,1])oval(sprig,0x62a183,v*s*.63,-.79*s,-.005,s*.237,s*.61,s*.23,6,7).rotation.z=v*.93
 }
}
function saucer(g,r){
 turned(g,porcelain,0,0,0,[[0,0],[r*.56,0],[r,.038],[r,.052],[r*.56,.021],[0,.021]],7);
 piping(g,gilt,0,.05,0,r,.006)
}
function teacup(g,x,y,z,side=1){
 let b=group(g,x,y,z);
 turned(b,porcelain,0,0,0,[[0,0],[.083,0],[.085,.014],[.066,.026],[.101,.046],[.132,.093],[.15,.186],[.158,.207],[.146,.207],[.12,.101],[.085,.057],[0,.047]],7);
 piping(b,gilt,0,.206,0,.155,.007);piping(b,gilt,0,.005,0,.081,.006);
 line(b,porcelain,[[.129*side,.165,0],[.205*side,.194,0],[.221*side,.146,0],[.175*side,.087,0],[.109*side,.069,0]],.018,7);
 bead(b,gilt,.193*side,.193,0,.016,8);posy(b,.138,.119,.035);
 cyl(b,0xb0511d,0,.168,0,.14,.012,.136,7);
 merge(b);return b
}
teacup(invitation,0,.027,0);
saucer(invitation,.236);
star(invitation,fire,0,.327,0,.069,12);
function teaSet(){
 const desk=group(tea,-.43,0,.65);
 for(let s of [-1,1])for(let z of [-1,1]){
  turned(desk,ivory,.74*s,.006,z*.52,[[0,0],[.065,0],[.076,.042],[.044,.11],[.08,.18],[.054,.26],[.087,.43],[.12,.54],[0,.54]],1,16);
  piping(desk,gilt,.74*s,.18,z*.52,.078,.012)
 }
 cyl(desk,honey,0,.548,0,1.13,.133,1.087,1,64).scale.z=.8;
 const drape=(p,a,i)=>{
  const fold=sin(27*a+.52*sin(9*a)),drop=.5+.5*cos(8*a);
  const k=i<2||i>7?1+.048*fold:1+.009*fold;
  p.x*=k;p.z*=k*.8;
  if(i<2||i>7)p.y-=.13*drop+.021*cos(54*a);
 };
 turned(desk,0xffdbbe,0,0,0,[[1.171,.39],[1.188,.389],[1.17,.53],[1.149,.613],[1.09,.646],[0,.646],[0,.62],[1.113,.59],[1.171,.39]],9,216,drape);
 for(let j=0;j<2;j++){
  let path=[];
  for(let i=0;i<=216;i++){
   let a=tau*i/216,p=V(1.194*sin(a),.395+j*.032,1.194*cos(a));drape(p,a,0);path.push(p.toArray())
  }
  line(desk,j?gilt:shell,path,j?.005:.014,j?8:6,260)
 }
 for(let i=0;i<23;i++){
  let a=(i-11)*.133,p=V(1.196*sin(a),.475,1.196*cos(a));drape(p,a,0);
  star(desk,i%2?gilt:0xcc8394,...p,.043,8).rotation.y=a
 }
 const top=.647;
 pot=group(tea,-.56,top,.62);
 turned(pot,porcelain,0,0,0,[[0,0],[.14,0],[.151,.023],[.126,.044],[.19,.087],[.224,.153],[.23,.234],[.201,.319],[.15,.394],[.152,.438],[.176,.46],[.161,.47],[0,.47]],7,48);
 turned(pot,porcelain,0,0,0,[[0,.463],[.16,.468],[.139,.505],[.07,.547],[0,.55]],7);
 for(let [y,r] of [[.016,.147],[.461,.172],[.542,.053]])piping(pot,gilt,0,y,0,r,.012);
 star(pot,gilt,0,.596,0,.056,8,.51);
 line(pot,porcelain,[[-.133,.408,0],[-.284,.456,0],[-.346,.397,0],[-.31,.251,0],[-.184,.137,0]],.033,7,24);
 let spout=new T.TubeGeometry(new T.CatmullRomCurve3([V(.154,.168,0),V(.28,.225,0),V(.341,.38,0),V(.421,.446,0)]),24,.097,18);
 alter(spout,(p,i)=>p.addScaledVector(V().fromBufferAttribute(spout.attributes.normal,i),-.062*spout.attributes.uv.getX(i)));
 mesh(pot,spout,porcelain,0,0,0,7);
 piping(pot,gilt,.42,.447,0,.039,.009).rotation.x=PI/2;
 pot.children.at(-1).rotation.y=.76;
 posy(pot,.23,.231,.071);merge(pot);
 for(let [x,z,s] of [[-.78,.19,-1],[.47,-.435,1],[.777,.273,1]]){
  let plate=group(desk,x,top,z);saucer(plate,.231);
  let cup=teacup(tea,x-.43,top+.025,z+.65,s);
  cups.push(cup)
 }
 const cakes=group(desk,-.167,top,.578);saucer(cakes,.291);
 for(let i=0;i<6;i++){
  let x=i===5?0:.168*sin(i*tau/5),z=i===5?0:.168*cos(i*tau/5);
  let cake=group(cakes,x,.095,z);cake.rotation.y=i;
  if(i%2){
   for(let s of [-1,1])oval(cake,silk[i%4],0,s*.027,0,.094,.036,.094,6,12);
   cyl(cake,shell,0,0,0,.09,.028,.09,7)
  }else star(cake,0xffb452,0,-.026,0,.09,1,.45).rotation.x=PI/2
 }
 bouquet(desk,-.782,top,-.32,.91);
 const lamp=group(desk,.39,top,.581);
 for(let y of [.029,.286]){
  cyl(lamp,gilt,0,y,0,.122,.036,.136,8,8);piping(lamp,gilt,0,y,0,.127,.012)
 }
 for(let j=0;j<6;j++)line(lamp,gilt,[[.113*sin(j*PI/3),.02,.113*cos(j*PI/3)],[.145*sin(j*PI/3),.142,.145*cos(j*PI/3)],[.109*sin(j*PI/3),.29,.109*cos(j*PI/3)]],.009,8,8);
 star(lamp,fire,0,.167,0,.114,12,.64);bead(lamp,gilt,0,.343,0,.047,8);
 merge(desk);
 for(let [i,[x,h,z]] of seats.entries()){
  let b=cushion(tea,x,z,i===1?.66:.741,h,[0x678dbe,0xdb898f,0xbb83bf][i]);
  merge(b)
 }
}

// A continuous, fluted skirt with a returned hem and sewn scalloped trim.
function gown(g,index,hung=false){
 const c=silk[index],belt=sash[index],n=hung?12:19;
 function cloth(a,u){
  let front=ease((cos(a)-.18)/.646),r=.326+(.434+.074*sin(u*PI))*u;
  if(!hung)r-=.159*u*front;
  else r*=1-(index===1?.163:index===2?.083:0)*u;
  let fold=cos(n*a+.35*sin(7*a)+u*.53);
  r*=1+(.035+.054*u)*fold+.019*cos(2*n*a);
  let y=.485-.407*u+.028*u*cos(n*a)+.013*sin(2*n*a)*u;
  if(hung)y-=(.724-.096*index)*u;
  else y+=.335*front*pow(u,1.24)-.017*sin(a*3)*u-.012*u*cos(5*a)-.035*(1-front)*u;
  return V(r*sin(a),y,r*cos(a)*(hung?.56:.91))
 }
 const steps=hung?96:152;
 let profile=Array.from({length:13},(_,i)=>[1,i]);
 turned(g,c,0,0,0,[...profile,[1,13],[1,14],[1,15]],6,steps,(p,a,i)=>{
  i=15-i;let q=cloth(a,min(i/12,1));
  if(i===13){q.y-=.011;q.x*=.984;q.z*=.984}
  if(i===14)q.set(0,.354,0);
  if(i===15)q.set(0,.485,0);
  p.copy(q)
 });
 const hems=hung&&index===2?[1,.87,.58,.36]:[1,.88];
 for(let [j,level] of hems.entries()){
  let path=[];
  for(let i=0;i<=steps;i++){
   let a=i*tau/steps,p=cloth(a,j?level-.048*sin(n*a):1);
   p.x*=1.012;p.z*=1.012;path.push(p.toArray())
  }
  line(g,j===1?gilt:shell,path,j===1?.006:.014,j===1?8:6,steps);
  if(!hung&&j===0){
   for(let i=0;i<n*4;i++){
    let a=tau*i/(n*4),p=cloth(a,1);
    bead(g,shell,p.x,p.y-.012,p.z,.016)
   }
  }
 }
 for(let i=0;i<n;i++){
  let a=i*tau/n;
  for(let j=0;j<4;j++){
   let p=cloth(a,.31+.166*j);p.x*=1.019;p.z*=1.019;
   bead(g,j%2?gilt:shell,...p,j===3?.015:.009,j%2?8:7)
  }
  if(i%2===0){
   let p=cloth(a,.69);
   floret(g,p.x*1.014,p.y,p.z*1.014,.037,shell).rotation.set(-.49,a,.1,'YXZ')
  }
 }
 const top=hung?1.078:.74;
 const bodice=turned(g,c,0,0,0,[[0,.459],[.362,.456],[.357,.535],[.349,top-.064],[.29,top],[.246,top+.015],[.244,top-.041],[0,top-.068]],6,40);
 bodice.scale.z=hung?.56:.91;
 for(let [y,r,t,col] of [[.49,.349,.045,belt],[.454,.365,.009,gilt],[top,.286,.018,shell]]){
  piping(g,col,0,y,0,r,t,6).scale.y=hung?.56:.91
 }
 for(let s of [-1,1]){
  for(let i=0;i<9;i++){
   let a=i*.124,r=.355;
   bead(g,shell,s*r*sin(a),mix(top-.146,top,i/9),r*cos(a)*(hung?.56:.91),.018)
  }
  if(hung){
   oval(g,c,s*.365,.942,0,.146,index===2?.246:.173,.187,6).rotation.z=s*.27;
   if(index===1){
    line(g,shell,[[.234*s,1.085,.137],[.165*s,.906,.189],[0,.739,.206]],.032,6);
    star(g,gilt,0,.738,.222,.085,8);
   }else if(!index)floret(g,s*.301,.917,.185,.089,shell);
  }
 }
 knot(g,0,.498,hung?.224:.36,.112,belt);
 if(!hung)knot(g,-.33,.469,-.093,.145,c).rotation.y=-1.23
}
function wardrobe(){
 const base=group(tea,2.16,0,-.38);
 box(base,honey,0,.163,0,2.15,.112,.65,.044);
 for(let s of [-1,1]){
  box(base,wood,s*1.034,.067,0,.189,.13,.81,.051);
  cyl(base,honey,s*1.034,1.342,0,.054,2.412,.061);
  for(let y of [.26,.39,2.313,2.49])bead(base,gilt,s*1.034,y,0,.071,8);
  knot(base,s*1.034,2.284,.091,.127,s===1?silk[1]:silk[0])
 }
 cyl(base,honey,0,2.329,0,.046,2.12).rotation.z=PI/2;
 for(let i=0;i<3;i++){
  const x=(i-1)*.647;
  line(base,gilt,[[x+.058,2.29,.012],[x+.045,2.39,0],[x-.052,2.38,.01],[x-.054,2.296,.02],[x,2.236,.032],[x,2.17,.03]],.012,8);
  line(base,honey,[[x-.293,1.964,.021],[x,2.17,.024],[x+.293,1.964,.021]],.046);
  let b=group(tea,2.16+x,1.325,-.291+i*.041);b.scale.set(.69,.715,.72);b.rotation.y=-.49;
  gown(b,i,true);merge(b);rail.push(b);
  let hat=group(base,x,2.432,.036);hat.rotation.set(.196,-.25,i===0?.218:-.085);
  let straw=i===0?0xfac47e:silk[i];
  if(i===2){
   turned(hat,gilt,0,0,0,[[.182,0],[.225,.264],[.201,.264],[.164,0],[.182,0]],8,56,(p,a,j)=>{
    if(j===1||j===2)p.y+=.068*Math.cos(7*a*2)
   });
   for(let n=0;n<14;n++)bead(hat,shell,.216*sin(n*PI/7),.332,.216*cos(n*PI/7),.023);
   piping(hat,gilt,0,0,0,.201,.024)
  }else{
  oval(hat,straw,0,0,0,.353-i*.079,.045,.323,6);
  oval(hat,straw,0,.082,0,.224,.173,.216,6);
  piping(hat,sash[i],0,.084,0,.214,.033,6);
  knot(hat,.033,.083,.235,.088,silk[i]);
  }
  for(let s of [-1,1]){
   let shoe=group(base,x+s*.119,.254,.057);shoe.rotation.y=s*.21;
   oval(shoe,silk[i],0,.046,0,.097,.078,.184,6,12);
   oval(shoe,sash[i],0,.103,-.049,.062,.032,.102,6,12);
   knot(shoe,0,.116,.086,.044,silk[i])
  }
 }
 merge(base)
}
function accoutrements(t){
 let dress=group(t.body),ribbon=group(t.head,-.313,t.i===2?.232:.244,.175);
 gown(dress,t.i);
 knot(ribbon,0,0,0,.119,silk[t.i]).rotation.z=.264;
 for(let j=0;j<2;j++){
  let path=[];
  for(let i=0;i<=10;i++){
   let f=i/10;
   path.push([-.03-f*(.27+j*.092)+.051*sin(f*9),-.67*f+j*.132*f,-.041+sin(f*6)*.054])
  }
  let geo=new T.BoxGeometry(.062,.64,.016,5,36,1),curve=new T.CatmullRomCurve3(path.map(a=>V(...a)));
  alter(geo,p=>{
   let f=sat(.5-p.y/.64),q=curve.getPoint(f),a=f*6+j;
   p.set(q.x+p.x*cos(a),q.y-.009*sin(p.x*80),q.z+p.z+p.x*sin(a))
  });
  mesh(ribbon,geo,silk[t.i],0,0,0,6);
  star(ribbon,gilt,...path.at(-1),.035,8)
 }
 const parts=[dress,ribbon];
 for(let arm of t.arms){
  let jewels=group(arm);
  oval(jewels,silk[t.i],0,-.04,0,.156,.132,.164,6,16);
  for(let j=0;j<19;j++){
   let a=j*tau/19;bead(jewels,shell,.135*sin(a),-.213,.135*cos(a),.024)
  }
  parts.push(jewels)
 }
 for(let b of parts){
  merge(b);
  const dye=b.children.at(-1).geometry.attributes.dye;
  b.tints=[silk[t.i],sash[t.i]].map(hex=>{
   let c=C(hex),list=[];
   for(let i=0;i<dye.count;i++)if(abs(dye.getX(i)-c.r)+abs(dye.getY(i)-c.g)+abs(dye.getZ(i)-c.b)<.0001)list.push(i);
   return list
  });
  b.dye=dye
 }
 styles.push({parts,dress,ribbon,color:t.i})
}
function tintGown(i){
 let style=styles[i],color=clothes[i];
 if(style.color===color)return;
 for(let b of style.parts){
  for(let j=0;j<2;j++){
   let c=C((j?sash:silk)[color]);
   for(let k of b.tints[j])b.dye.setXYZ(k,c.r,c.g,c.b)
  }
  b.dye.needsUpdate=true
 }
 style.color=color
}

const reflection=target(true),virtualEye=new T.PerspectiveCamera();
reflection.setSize(304,400);
function dressingTable(){
 const stool2=cushion(vanity,-1.24,-.79,.398,.435,0x8a7aaf);merge(stool2);
 let stool=cushion(vanity,-.32,.24,.767,.344,0xe9a08e);merge(stool);
 const stand=group(vanity,.98,0,-.36);
 box(stand,honey,0,.195,0,1.394,.361,1.076,.062);
 box(stand,ivory,0,.39,0,1.46,.083,1.15,.041);
 box(stand,wood,0,.211,.537,1.282,.241,.089);
 for(let s of [-1,1])bead(stand,gilt,.411*s,.21,.592,.05,8);
 const jar=group(stand,.206,.432,.274);
 turned(jar,0xca89aa,0,0,0,[[0,0],[.109,0],[.141,.121],[.103,.178],[.052,.182],[.057,.234],[0,.234]],7,10);
 bead(jar,gilt,0,.264,0,.049,8);knot(jar,0,.204,.062,.061,silk[0]);
 for(let i=0;i<40;i++){
  let a=i*tau/40;
  bead(stand,shell,.228+.283*sin(a),.456-.32*max(0,cos(a))**3,.412+.227*cos(a),.027)
 }
 bouquet(stand,.484,.432,-.22,1.3);
 merge(stand);
 returnCup=teacup(vanity,.626,.453,.041,-1);
 saucer(group(vanity,.626,.431,.041),.19);
 mirror=group(vanity,.79,1.368,-.61);mirror.rotation.y=-.52;
 const frame=group(mirror);
 let back=cyl(frame,wood,0,0,-.065,.728,.097,.72,1,80);back.rotation.x=PI/2;back.scale.z=1.326;
 for(let [r,w,c] of [[.701,.056,gilt],[.657,.013,shell],[.637,.009,gilt],[.747,.011,gilt]]){
  ring(frame,c,0,0,.001,r,w,8,96).scale.y=1.326
 }
 for(let i=0;i<72;i++){
  let a=i*tau/72,x=.709*sin(a),y=.94*cos(a);
  if(i%6===0)floret(frame,x,y,.062,.081,i%12?gilt:shell).rotation.z=-a;
  else bead(frame,i%2?shell:gilt,x,y,.053,i%2?.021:.034,8)
 }
 knot(frame,0,.957,.096,.193,gilt);merge(frame);
 // The silvered face belongs to an opaque glass solid. Its off-axis view
 // is recomputed from the live room and the actual articulated toys.
 let glassGeo=new T.CylinderGeometry(.639,.641,.033,96).rotateX(PI/2).scale(1,1.326,1);
 lens=mesh(mirror,glassGeo,new T.ShaderMaterial({
  uniforms:{reflection:val(reflection.texture)},
  vertexShader:`varying vec2 q;void main(){
   q=position.xy/vec2(1.278,1.694628);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:`uniform sampler2D reflection;varying vec2 q;
  void main(){
   vec3 c=texture2D(reflection,vec2(.5-q.x,.5+q.y)).rgb;
   gl_FragColor=vec4(c*.83+vec3(.073,.053,.076)+.136*pow(length(q)*2.,6.),1.);
  }`}),0,0,-.0165);
 const side=mirrorWall=group(vanity,-3.3,0,0);side.rotation.y=PI/2;
 box(side,0x736d92,0,1.91,0,9,4,.137);
 for(let j=0;j<18;j++){
  let x=j*.27-3;
  star(side,fire,x,2.1+.58*sin(x*3),.12,.045,12)
 }
 merge(side);
 emptyDress=group(vanity,-.32,1.006,.24);emptyDress.scale.setScalar(.844);gown(emptyDress,0,true);merge(emptyDress)
}
function reflectRoom(){
 const eye=mirror.worldToLocal(camera.position.clone()),d=eye.z,k=1/d;
 virtualEye.position.copy(mirror.localToWorld(V(eye.x,eye.y,-d)));
 virtualEye.quaternion.copy(mirror.quaternion);virtualEye.rotateY(PI);
 virtualEye.projectionMatrix.makePerspective((eye.x-.639)*k,(eye.x+.639)*k,(.847314-eye.y)*k,(-.847314-eye.y)*k,1,30);
 virtualEye.projectionMatrixInverse.copy(virtualEye.projectionMatrix).invert();
 // Only the guest, dust and the opposite wall are inside this reflected alcove.
 const skip=scene.children.filter(g=>g.visible&&g!==toys[guest].root&&g!==vanity&&g.geometry?.isInstancedBufferGeometry!==true);
 skip.push(...vanity.children.filter(g=>g.visible&&g!==mirrorWall));
 for(let g of skip)g.visible=false;
 for(let t of toys)for(let [f,n] of t.furs)f.setDrawRange(0,12*Math.ceil(n*.021));
 renderer.setRenderTarget(reflection);renderer.render(scene,virtualEye);
 for(let g of skip)g.visible=true;
}
function prepareParty(){
 if(partyReady)return;
 partyReady=true;
 teaSet();wardrobe();dressingTable();
 for(let t of toys)accoutrements(t);
 for(let j=0;j<2;j++){
  let path=[];
  for(let i=0;i<=18;i++){
   let a=i/18,x=-4.75+4.75*(a+j),y=3.801-.934*sin(a*PI);
   path.push([x,y,-2.88]);star(festoon,fire,x,y-.05,-2.88,i%2?.034:.075,12).rotation.z=x
  }
  line(festoon,honey,path,.008)
 }
 box(festoon,0x7c87a0,0,.62,-4.16,18,1.3,.24);
 box(festoon,0x7c87a0,0,10.61,-4.16,18,7.1,.24);
 for(let i=0;i<46;i++){
  let x=rnd(-5,5),y=rnd(4.5,7.7);
  star(festoon,i%5?0xbda4a1:gilt,x,y,-3.99,rnd(.039,.108),5)
 }
 merge(festoon);
 home=group(tea,-2.32,0,1.628);home.rotation.y=.47;
 book(home,0,.083,0,.85,.117,.587,night);
 crescent(home,gilt,-.043,.154,0,.172,8).rotation.set(-PI/2,0,-.67);
 star(home,pearl,.045,.156,-.022,.076,12).rotation.x=-PI/2;
 merge(home);
}

function setStage(){
 const active=inParty(),close=sceneName==='dressup';
 if(active)prepareParty();
 if(active!==partyMode){
  partyMode=active;
  scene.traverse(o=>{
   if(o.material===roomMaterial||o.material===eventMaterial)o.material=active?eventMaterial:roomMaterial;
  });
  room.renderOrder=active?2:0;windowSet.renderOrder=active?3:0;
 }
 tea.visible=active&&!close;vanity.visible=close;festoon.visible=active;
 invitation.visible=!active&&awake>0&&zoom<.16;
 invitation.position.set(0,.055+.043*sin(time*2.6),1.933);
 invitation.rotation.y=.214*sin(time*2);
 clutter.visible=!active;
 windowSet.position.set(active?(close?-2.59:-4.37):0,active?-1.236:0,0);
 windowSet.scale.setScalar(active?.843:1);
 skyMoon.position.set(...(active?[close?-2.22:-4.83,close?3.79:3.186,-7.4]:[1.42,5.26,-8]));
 if(active)windowSet.position.z=-.635;
 common.eventView.value=active?close?2:1:0;
 common.localGrid.value=grids[+close];
 for(let g of tiers){
  g.scale.x=g.scale.z=active?.68:1;g.position.x=active?-1.31:0;
  if(active)g.scale.y*=.68;
  if(close)g.visible=false
 }
 for(let {g} of blocks)g.visible=!active;
 for(let t of toys){
  t.root.visible=!active||t.awake;
  if(t.trim)t.trim.visible=!active;
  if(!active){
   t.root.position.set((t.i-1)*1.17,0,0);t.root.rotation.y=0;
   t.root.scale.setScalar([.99,1.09,.88][t.i]);
  }
  if(partyReady&&!inFlight())styles[t.i].dress.scale.x=1;
  if(partyReady)for(let b of styles[t.i].parts)b.visible=active
 }
}
function partyView(){
 const near=sceneName==='dressup',aspect=camera.aspect;
 const height=near?max(2.72,2.36/aspect):max(3.79,6.85/aspect);
 let z=near?4.1:6.9,x=near?0:.012,y=near?1.061:1.128;
 let pitch=near?.114:.144;
 if(!near&&aspect<1.25)pitch+=.29*ease((1.25-aspect)/.79);
 camera.position.set(x,y+z*Math.tan(pitch),z);
 camera.lookAt(x,y,0);camera.fov=360/PI*Math.atan(height*cos(pitch)/(2*z));
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
}
function partyPose(t,near){
 if(!t.awake)return;
 const i=t.i,b=styles[i],main=near&&i===guest,other=near&&!main;
 const k=toys.filter(q=>q.awake&&q.i!==guest).indexOf(t);
 const [x,y,z,angle]=main?[-.32,.345,.24,.51]:other?(k?[-1.24,.436,-.79,.67]:[.89,.003,.411,-.55]):seats[i];
 const scale=main?1:other?.523:[1.037,1.08,.953][i];
 const age=time-changedAt,joy=i===guest?ease(1-age/2.2):0;
 const wave=time-stir,cheers=near?0:ease(wave/.72)*ease((3.7-wave)/1.26);
 let breath=sin(time*2.5+i),sway=sin(time*1.6+i);
 t.root.position.set(x,y,z);t.root.rotation.y=angle+.063*sway+joy*.243*sin(age*5);
 t.root.scale.setScalar(scale);
 t.body.position.y=.014*breath+.053*joy*abs(sin(age*6));
 t.body.rotation.set(.017*breath,0,.032*sway);
 t.head.rotation.set(-.103+.057*breath-.145*cheers,(main?.187:-.096)+.113*sin(time*1.15+i),.096*sin(time*1.97+i));
 if(t.trunk)t.trunk.rotation.z=-.71-.234*sin(time*2);
 for(let j=0;j<2;j++){
  let s=j*2-1;
  if(i===0)t.ears[j].rotation.set(.017+.074*sway,s*.182,-s*(2.54+.069*breath+.091*sin(time*3+j)));
  t.legs[j].position.y=.205;t.feet[j].position.set(.235*s,.153,.421);
  t.feet[j].rotation.x=-.38;
  t.arms[j].rotation.set(-.81-.73*cheers-.12*breath-(j&&main?.51:0),0,s*(.619+.159*sway+joy*.54))
 }
 b.dress.rotation.y=.032*breath+joy*.14*sin(age*6);
 b.ribbon.rotation.z=.065*sway-.166;
 tintGown(i);
 t.u.magic.value=max(t.u.magic.value,ease(1-age/3.4)*Number(i===guest));
 if(i===guest&&age<3.4){t.u.age.value=age;t.u.contact.value.copy(t.head.localToWorld(V(-.206,.193,.236)));
  if(t.brushed&&time-t.brushed.at<2.53)t.u.contact.value.copy(t.brushed.part.localToWorld(t.brushed.point.clone()))
 }
}
function serve(){
 stir=time;served++;festival=festival<0?time:festival;
 common.soak.value.set(-.56,.871,.62,0);chime(served%3);
 if(awake){
  for(let t of toys)if(t.awake&&!customized[t.i])clothes[t.i]=(clothes[t.i]+1)%silk.length
 }
}
function selectDress(i,color){
 guest=i;customized[i]=true;clothes[i]=color;changedAt=time;chime(i);
 common.soak.value.set(-.32,.834,.566,0)
}
function partyFrame(){
 const near=sceneName==='dressup';
 if(!toys[guest].awake)guest=toys.find(t=>t.awake)?.i??0;
 if(festival<0&&time-entered>=11){
  serve();if(near&&awake)selectDress(guest,clothes[guest])
 }
 emptyDress.visible=!awake;emptyDress.rotation.y=.34*sin(time*1.53);
 for(let t of toys)if(t.awake){
  partyPose(t,near);t.root.updateMatrixWorld()
 }
 const seat=common.seated.value;
 if(near)seat.set(+(awake>0),+(awake>1),+(awake>2));
 else seat.set(...toys.map(t=>+t.awake));
 const a=time-stir,jump=ease(a/.8)*ease((3.63-a)/.86);
 const u=time-festival,show=festival<0?0:ease(u/1.38)*ease((6-u)/2.3);
 pot.position.y=.647+jump*.297;pot.rotation.z=-jump*.47;
 common.soak.value.w=time-max(stir,changedAt);
 for(let [i,cup] of cups.entries()){
  const h=ease((a-.23*i)/1.24)*ease((4.74-a)/1.3);
  cup.position.y=.672+h*(.284+.062*sin(time*4+i));
  cup.rotation.z=.18*h*sin(time*4+i)
 }
 for(let [i,b] of rail.entries())b.rotation.z=.045*sin(time*2+i)+.156*show*sin(time*4+i);
 common.shine.value=jump;

}
function partyDust(){
 let near=sceneName==='dressup',age=time-stir;
 let burst=ease(1-age/6),turn=time*1.82;
 if(!near){
  let spot=pot.localToWorld(V(.42,.47,0));
  const vent=pot.localToWorld(V(0,.637,0));
  for(let j=0;j<1040;j++){
   let f=(time*.38+j*.618034)%1,ang=f*12-turn+.41*sin(j*117),r=(.012+.174*f)*(.88+.42*sin(76*j));
   let x=vent.x+r*sin(ang)-.066*f,z=vent.z+r*cos(ang);
   emit(x,vent.y+.022+f*(1.04+burst*.77),z,(.003+.005*sin(j)**2)*sin(f*PI),j%3?0xffd48c:0xfff7ef,1.02+3.1*pow(sin(j*43+turn),8),j%29===0)
  }
  if(age<4.8)for(let [idx,cup] of cups.entries()){
   let end=cup.position;
   for(let j=0;j<194;j++){
    let f=(j*.611+time*1.36)%1,t=.029*sin(j*146);
    emit(mix(spot.x,end.x,f)+t,mix(spot.y,end.y+.17,f)+.314*sin(f*PI)+t,mix(spot.z,end.z,f)+.036*cos(j*13),.005*ease(4.8-age),j%3?gilt:silk[clothes[idx]],2.74,j%13===0)
   }
  }
 }
 for(let t of toys)if(t.awake){
  let a=time-changedAt,g=near&&guest===t.i;
  let strength=max(g?.74:.114,burst,ease(1-a/3.74));
  if(g&&a<2.86){
   const at=t.u.contact.value;
   for(let j=0;j<213;j++){
    let f=(time*.95+j*.618034)%1,r=.034+.077*f;
    emit(at.x+r*sin(j*99)-f*.296,at.y+f*.24+r*cos(j*76),at.z+f*.173,.004*ease(2.86-a),jewels[j%12],4.,j%15===0)
   }
  }
  for(let j=0;j<(g?1450:520);j++){
   let f=(j*.618034+time*.193)%1,ang=turn+f*6.84+.052*sin(j*98);
   let r=.879-.18*f+.033*cos(j*491),w=pow(sin(j*99+time*3),10);
   let h=.17+.39*f+.19*sin(ang*2)+.051*sin(j*17)+burst*f*.84;
   Q.set(r*sin(ang),h,r*cos(ang));Q.applyMatrix4(t.root.matrixWorld);
   emit(Q.x,Q.y,Q.z,(.002+.006*w)*strength,j%8?0xffbd56:jewels[j%12],2+7*w,j%23===0)
  }
 }
}

// Project moving controls so the same tap targets work at every aspect ratio.
let acted=false,combing=false;
function partyTouch(x,y){
 const near=sceneName==='dressup';
 const hit=(o,r,h=r,dy=0)=>{
  const p=o.localToWorld(V(0,dy,0)),d=-p.clone().applyMatrix4(camera.matrixWorldInverse).z;
  p.project(camera);
  const k=d/camera.projectionMatrix.elements[5];
  return ((2*x-1-p.x)*k*camera.aspect/r)**2+((1-2*y-p.y)*k/h)**2<=1
 };
 if(!inParty()){
  if(acted)return true;
  if(invitation.visible&&hit(invitation,.39,.247,.17)){
   if(!acted){acted=true;goScene('party');chime(0)}
   return true
  }
  return false
 }
 const p=ray.ray.at(camera.position.z-.515,V());
 if(combing&&near&&awake){
  const t=toys[guest],contact=ray.intersectObjects(t.parts,false)[0];
  if(contact){
   changedAt=time;t.brushed={at:time,part:contact.object,point:contact.object.worldToLocal(contact.point.clone())};
   trail(contact.point,18)
  }
 }
 trail(p,11);
 if(acted)return true;
 acted=true;
 if(near){
  if(hit(returnCup,.263,.261,.1)||hit(mirror,.653,.98)){
   goScene('party');chime(1);return true
  }
  if(!awake){goScene('room');return true}
  const t=toys.find(t=>t.awake&&t.i!==guest&&hit(t.head,.318,.442,-.22));
  const i=t?t.i:guest;
  selectDress(i,(clothes[i]+1)%silk.length);combing=true
 }else if(awake&&hit(shuttle,.479,.444,.106)){
  goScene("sky");chime(2)
 }else if(hit(home,.58,.257,.083)||y<.28&&x<.55||!awake){
  goScene('room');chime(0)
 }else{
  const pick=rail.findIndex(o=>hit(o,.372,1.21,.49));
  const t=toys.find(t=>t.awake&&hit(t.head,.533,.663,-.122));
  if(t||pick>=0){
   const i=t?t.i:guest;
   goScene('dressup');selectDress(i,t?clothes[i]:pick)
  }else serve()
 }
 return true
}
