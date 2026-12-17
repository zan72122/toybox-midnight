// Residents still asleep in the toy box. They share the plush skin, the tetrahedral
// tufts, the embroidered lids and the joint layout of the first three.
const friends=[],everyone=toys.slice();
// Rug places once awake: a front row between the first three.
const friendHomes=[[-1.98,1.16,.45],[1.98,1.26,-.42],[-.6,1.46,.12]];
// A narrow screen crops the sides of the room, so the residents move in toward the middle.
const narrowHomes=[[-1.42,1.72,.3],[1.5,1.02,-.32],[-.5,2.12,.1]];
const narrow=()=>sat((1.25-camera.aspect)/.6);
function homeSpot(k){
 const n=narrow(),a=friendHomes[k],b=narrowHomes[k];
 return [mix(a[0],b[0],n),mix(a[1],b[1],n),mix(a[2],b[2],n)]
}
// Whether a point would show on screen now, with a margin for small fingers.
function onScreen(p,m=.9){const q=p.clone().project(camera);return q.z<1&&abs(q.x)<m&&abs(q.y)<m}
function friendEyes(t,head,s,x,y,z,lash){
 const eye=group(head,s*x,y,z);
 eye.rotation.y=s*.52;
 const lid=group(eye),pupil=group(eye);
 t.eyes.push({lid,pupil});
 line(lid,thread,[[-.06,0,.026],[-.032,-.016,.04],[0,-.02,.044],[.032,-.016,.04],[.06,0,.026]],.0088,0);
 for(let j=0;j<3;j++)line(lid,thread,[[s*(.034+j*.01),-.015+j*.007,.04],[s*(.051+j*.011),-.021+j*.009,.043],[s*(.058+j*.01),-.017+j*.011,.04]],.0037,0,6);
 oval(pupil,glass,0,0,.024,.052,.064,.045);
 oval(pupil,glow(0xffead9,2.3),-.015,.024,.064,.011,.012,.007,13,10);
 oval(pupil,lash,.019,-.013,.067,.005);
 line(pupil,thread,[[-.052,.016,.049],[0,.062,.046],[.052,.017,.049]],.0048,0);
}
function makeFriend(k){
 const cat=k===0,lamb=k===1,peng=k===2,i=3+k;
 const col=[0xe2d8ec,0xfff1dc,0x6b80b2][k],inside=[0xf6a2ba,0xf2b8b4,0xffb257][k];
 const face=lamb?0xf6d6c6:col,light=[0xfdf8ff,0xfff1dc,0xfbf6ee][k];
 const root=group(scene),body=group(root),head=group(body,0,1.014,.036);
 const t={i,kind:k,root,body,head,parts:[],furs:[],arms:[],ears:[],feet:[],legs:[],eyes:[],start:-100,last:-100,awake:false,
  u:{contact:val(V()),age:val(99),magic:val(0),awake:val(0)},stage:0,size:[.8,.78,.76][k]};
 root.scale.setScalar(t.size);root.visible=false;
 friends.push(t);everyone.push(t);
 const fluff=(...p)=>plush(t,...p);
 const hx=cat?.448:lamb?.37:.402,hy=cat?.366:lamb?.36:.392,hz=.352;
 fluff(head,face,[0,0,0],[hx,hy,hz],cat?32000:lamb?17000:26000,cat?.025:lamb?.018:.021,true,
  cat?p=>{p.x*=1+.09*(1-p.y*p.y)}:peng?p=>{p.y*=1+.06*p.y}:null);
 if(lamb){
  // A wool cap and a curl of fringe over the brow.
  fluff(head,col,[0,.115,-.07],[.405,.335,.35],15000,.034,false,p=>{p.y=max(p.y,-.55+.25*p.z)},.82);
  for(let j=-2;j<=2;j++)fluff(head,col,[j*.085,.28-.025*abs(j),.2-.03*abs(j)],[.09,.085,.085],900,.03,false,null,.9);
 }
 if(peng){
  // White face mask over the slate head, open below the brow.
  fluff(head,light,[0,-.045,.12],[.33,.3,.25],9000,.014,false,p=>{p.y*=1+.25*max(0,-p.y)});
  for(let j=0;j<3;j++){
   const curl=group(head,(j-1)*.05,.37,.02);curl.rotation.z=(j-1)*.5;
   line(curl,col,[[0,0,0],[.02,.07,.01],[-.03,.11,0],[-.045,.07,0]],.016,2,10)
  }
 }
 const torso=fluff(body,col,[0,.511,0],[.33,.412,.283],lamb?11000:7800,lamb?.04:.026,false,p=>{p.x*=1-.19*p.y;p.z*=1-.19*p.y},lamb?.85:0);
 if(cat||peng)fluff(body,light,[0,peng?.47:.43,peng?.17:.192],peng?[.26,.33,.15]:[.21,.25,.1],peng?2600:1900,.014);
 t.trim=group(body);
 if(cat){
  // A ribbon collar with a little gold bell.
  const collar=ring(t.trim,0xe97c9e,0,.665,.02,.272,.036,6);collar.rotation.x=PI/2;collar.scale.y=.9;
  const bell=group(t.trim,0,.6,.3);
  oval(bell,gilt,0,0,0,.058,.058,.058,7,16);
  ring(bell,0xc9853b,0,0,0,.058,.008,8,24).rotation.y=PI/2;
  oval(bell,0x5a3218,0,-.027,.045,.013,.008,.009,0,8);
  ring(bell,gilt,0,.062,0,.017,.006,8,12);
 }else if(lamb){
  const collar=ring(t.trim,0x9cc6ea,0,.66,.02,.29,.03,6);collar.rotation.x=PI/2;collar.scale.y=.92;
  knot(t.trim,.12,.68,.29,.1,0x9cc6ea).rotation.z=-.3;
  const bell=group(t.trim,0,.6,.315);
  turned(bell,gilt,0,0,0,[[0,.05],[.024,.046],[.038,.01],[.052,-.036],[.046,-.042],[0,-.04]],7,18);
  oval(bell,0x6a3c1c,0,-.045,0,.012);
 }else{
  // A knitted scarf whose two ends fall over the white tummy.
  for(let j=0;j<4;j++){
   const band=ring(t.trim,j%2?0xfff0e4:0xe7738a,0,.6+.034*j,.02,.31-.012*j,.042,2,40);band.rotation.x=PI/2;band.scale.y=.9
  }
  const end=group(t.trim,.13,.6,.27);end.rotation.set(-.32,.3,.28);
  box(end,0xe7738a,0,-.15,0,.15,.31,.05,.022,2);
  for(let j=0;j<2;j++)box(end,0xfff0e4,0,-.06-.1*j,.026,.152,.034,.008,.004,2);
  for(let f=0;f<5;f++)line(end,0xe7738a,[[-.06+f*.03,-.3,0],[-.062+f*.03,-.34,.006],[-.058+f*.03,-.37,0]],.008,2,4)
 }
 for(let s of [-1,1]){
  const leg=fluff(root,col,[s*.18,.262,.012],[.139,peng?.18:.233,.143],970,lamb?.03:.019,false,null,lamb?.8:0);
  t.legs.push(leg);
  const foot=group(root,s*.254,.182,.218);t.feet.push(foot);
  if(peng){
   fluff(foot,inside,[0,-.07,.05],[.17,.075,.25],1400,.008,false,p=>{p.x*=1+.25*p.z});
   for(let j=-1;j<=1;j++)oval(foot,0xf09a3c,j*.07,-.07,.27,.045,.04,.05,2,10)
  }else{
   fluff(foot,col,[0,0,0],[.179,.202,.245],3350,lamb?.026:.021,false,null,lamb?.8:0);
   fluff(foot,lamb?0xb98577:inside,[0,0,.18],[.129,.15,.073],750,.012);
  }
  foot.rotation.y=s*.176;
  const arm=group(body,s*.283,.62,0);t.arms.push(arm);
  if(peng)fluff(arm,col,[s*.02,-.17,0],[.085,.26,.13],2400,.016,false,p=>{p.z*=1-.3*p.y});
  else fluff(arm,col,[0,-.159,0],[.134,.227,.135],3380,lamb?.032:.026,false,null,lamb?.8:0);
  if(lamb)fluff(arm,0xb98577,[0,-.33,.03],[.092,.06,.09],500,.01);
  const ear=group(head,s*(cat?.25:lamb?.33:.3),cat?.24:lamb?.1:.2,-.03);t.ears.push(ear);
  if(cat){
   const tip=group(ear);tip.rotation.set(-.12,0,-s*.38);
   const cone=p=>{p.x*=.12+.88*(1-p.y)/2;p.z*=.4+.6*(1-p.y)/2};
   fluff(tip,col,[0,.13,0],[.155,.2,.08],3600,.022,false,cone);
   fluff(tip,inside,[0,.115,.055],[.105,.15,.035],900,.012,false,cone);
  }else if(lamb){
   const lobe=group(ear);lobe.rotation.set(.15,0,-s*1.92);
   fluff(lobe,face,[0,.15,0],[.075,.165,.042],2200,.016,false,p=>{p.x*=1+.25*p.y});
   fluff(lobe,inside,[0,.16,.03],[.05,.12,.02],600,.01);
  }
  friendEyes(t,head,s,cat?.19:lamb?.155:.17,cat?.02:lamb?.0:.03,hz*.87,cat?0xb9e3ff:0xf5bb8e);
  line(head,cat?0x8d6a86:peng?0x31406a:0xa66c5c,[[s*.15,.125+(peng?.02:0),.31],[s*.178,.14+(peng?.02:0),.296],[s*.205,.138+(peng?.02:0),.278]],.0058,0);
 }
 if(peng){
  const beak=group(head,0,-.075,.33);t.beak=beak;
  fluff(beak,inside,[0,.022,.05],[.085,.045,.1],700,.006,false,p=>{p.x*=1-.45*max(0,p.z)});
  fluff(beak,0xf5994a,[0,-.028,.035],[.07,.032,.078],500,.006,false,p=>{p.x*=1-.45*max(0,p.z)});
  line(head,thread,[[-.072,-.08,.37],[0,-.09,.42],[.072,-.08,.37]],.0045,0);
 }else{
  const nose=fluff(head,cat?0xf08aa2:0xd98a8a,[0,-.045,hz*1.18],[cat?.05:.046,cat?.036:.032,.03],0,0,false,p=>{p.x*=1+.55*p.y});
  t.nose=nose;
  line(head,thread,[[0,-.056,hz*1.19],[0,-.1,hz*1.2],[0,-.115,hz*1.19]],.0058,0);
  for(let s of [-1,1]){
   line(head,thread,[[0,-.112,hz*1.2],[s*.03,-.138,hz*1.17],[s*.06,-.14,hz*1.14],[s*.084,-.118,hz*1.1]],.0058,0);
   if(cat)for(let j=0;j<3;j++)line(head,0x8d6a86,[[s*.13,-.06+j*.03,hz*1.05],[s*.24,-.07+j*.045,hz*.96],[s*.33,-.09+j*.065,hz*.82]],.0035,0,8);
  }
 }
 if(cat){
  // A long tail of overlapping fluffy segments, raised in a soft question mark.
  const tail=t.tail=group(root,0,.2,-.24);
  const curve=new T.CatmullRomCurve3([V(0,0,0),V(.06,.04,-.22),V(.16,.22,-.36),V(.2,.5,-.34),V(.13,.7,-.22)]);
  for(let j=0;j<9;j++){
   const a=j/8,p=curve.getPoint(a),d=curve.getTangent(a);
   const seg=group(tail,p.x,p.y,p.z);seg.quaternion.setFromUnitVectors(V(0,1,0),d);
   fluff(seg,j>6?light:col,[0,0,0],[.085-.02*a,.1,.085-.02*a],1100,.024);
  }
 }else if(lamb){
  t.tail=group(root,0,.36,-.27);fluff(t.tail,col,[0,0,0],[.11,.1,.09],1300,.03,false,null,.9);
 }else{
  t.tail=group(root,0,.16,-.25);fluff(t.tail,col,[0,0,-.04],[.13,.05,.11],700,.014,false,p=>{p.x*=1-.5*max(0,-p.z)});
 }
 // Dust that falls on and soaks into this resident, as in the first three.
 t.rain=[];
 for(let j=0;j<1670;j++){
  let part=j%3?pick(t.parts):t.parts[0],p=part.geometry.attributes.position,n=part.geometry.attributes.normal;
  let q=Math.floor(p.count*rand()),v=V().fromBufferAttribute(p,q);
  if(v.z<0||v.y<0&&rand()<.58){j--;continue}
  v.addScaledVector(V().fromBufferAttribute(n,q),rnd(.012,.042));
  t.rain.push({part,v,r:rand(),u:rand(),c:pick(jewels)})
 }
 return t
}
{
 // Built after everything else with its own sequence, so the shared one is unchanged.
 const kept=seed;seed=81731;
 for(let k=0;k<3;k++)makeFriend(k);
 seed=kept
}
