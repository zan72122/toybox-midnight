const glow=(hex,k=4)=>C(hex).multiplyScalar(k), fire=glow(0xffb453,6),pearl=glow(0xffc470,1.83);
const walnut=0x7d4432,ivory=0xecd3af,bookColors=[0xb55554,0x518d99,0xd59551,0x5579ab,0x846381,0xced1ad];
function book(g,x,y,z,w,h,d,col){
 box(g,ivory,x,y,z,w-.03,h,d-.02,.008,0);
 for(let i of [-1,1])box(g,col,x,y+i*h*.5,z,w,.022,d,.009,2);
 box(g,col,x,y,z+d*.5,w,h,.038,.014,2);
 for(let i of [-1,1])box(g,gold,x+i*w*.38,y,z+d*.5+.022,.018,h,.006,.001,5)
}
let skyMoon,chestLid,toyTrain,floorBook,toyChest,musicStand;
const windowSet=group(room),clutter=group(room);
function outside(){
 const s=new T.Shape();s.moveTo(-11,-5);s.lineTo(11,-5);s.lineTo(11,6);s.lineTo(-11,6);s.closePath();
 let hole=new T.Path();hole.absarc(0,0,2.05,0,tau,true);s.holes.push(hole);
 cut(windowSet,0x7c87a0,s,.45,3.82,-4.15,.28,.01,2);
 box(room,0xffe7cd,0,.08,-3.97,19,.34,.12,.026);
 box(room,honey,0,.26,-3.94,19,.066,.14);
 for(let i=0;i<24;i++)box(room,pick([wood,0xc58858,0x9e5f3d]),0,-.146,i*.46-4,19,.105,.458,.012);
 for(let [r,t,c] of [[2.03,.145,wood],[2.19,.055,honey],[1.9,.042,ivory],[2.14,.03,walnut]])
  ring(windowSet,c,.45,3.82,-3.92,r,t,1,112);
 box(windowSet,honey,.45,3.82,-4,.096,3.98,.16);
 box(windowSet,honey,.45,3.82,-4,3.98,.096,.16);
 box(windowSet,0xffffff,0,4,-10,22,16,.2,0,10);
 skyMoon=oval(windowSet,glow(0xc9e1ff,1.1),1.42,5.26,-8,.46,.46,.46,11,48);
 for(let i=0;i<360;i++)oval(windowSet,glow(pick([0xaddfff,0xffffff,0xffd09e]),rnd(.6,5)),rnd(-4.4,5.6),rnd(1.8,7.5),rnd(-9.6,-8.8),rnd(.004,.016),.011,.009,13,6);
 for(let i=0;i<24;i++){
  let x=rnd(-4,5),y=rnd(.16,1.6),z=rnd(-8,-6.2);
  for(let j=0;j<6;j++){
   let pine=cyl(windowSet,j%2?0x274679:0x233664,x,y+j*.165,z,.007,.61,.48-j*.064,0,12);
   pine.rotation.z=.04*cos(i*j)
  }
 }
 for(let i=0;i<5;i++){
  let x=-2.2+i*1.34,y=rnd(1.24,1.67),z=rnd(-6.1,-5.2);
  box(windowSet,blue,x,y,z,.89,1.32,.88);
  cyl(windowSet,night,x,y+.83,z,.01,.66,.88,1,4).rotation.y=PI/4;
  for(let k of [-1,1])box(windowSet,pearl,x+k*.15,y+.41,z+.45,.108,.21,.02,0,12)
 }
 // Deep pleated drapes, gathered around the tie cord.
 for(let side of [-1,1]){
  let shift=y=>.45+side*(1.98+.53*exp(-((y-2.7)**2)*.53));
  let cloth=new T.BoxGeometry(1,1,.07,72,36,1);
  alter(cloth,p=>{
   let x=p.x,y=3+p.y*6;
   p.x=shift(y)+x*(1.78-1.12*exp(-((y-2.73)**2)*2));
   p.z+=.14*sin(52*x+.23*sin(y*2))+.05*cos(x*25+y)-3.56;
   p.y=y+.072*cos(30*x);
  });
  mesh(windowSet,cloth,side<0?0xc4c7de:0x929dbe,0,0,0,2)
  for(let j=0;j<2;j++)ring(windowSet,honey,shift(2.7),2.68+j*.076,-3.56,.37,.041,1).rotation.set(PI/2,.16*side,0);
  line(windowSet,honey,[[shift(2.7),2.66,-3.25],[shift(2.7)-.13,2.38,-3.2],[shift(2.7)-.12,2.21,-3.16]],.017);
  star(windowSet,gold,shift(2.7)-.12,2.16,-3.16,.14)
 }
}
function bed(){
 let g=group(room,-4.59,0,-2.21);
 for(let x of [-1.72,1.72])for(let z of [-1.05,1.05])box(g,wood,x,.41,z,.19,1.06,.19);
 box(g,honey,0,.7,0,3.87,.39,2.66,.075);
 box(g,honey,0,1.4,-1.22,3.88,2.12,.23,.11);
 box(g,cream,0,1.016,0,3.79,.43,2.57,.195,2);
 for(let j=0;j<3;j++){
  let p=group(g,-1.38+j*1.035,1.635,-.6);p.rotation.set(-.3,.18,j%2?.11:-.11);
  box(p,j===1?ivory:0x758bb7,0,0,0,1.44,.88,.44,.218,2);
  for(let i=0;i<12;i++)star(p,j===1?blue:cream,rnd(-.56,.56),rnd(-.29,.29),.224,.035,2)
 }
 const quilt=new T.BoxGeometry(3.3,.33,3.1,42,5,56);
 alter(quilt,p=>{
  let u=max(0,p.z-1.04),fold=.06*sin(11*p.x+2*p.z)+.034*sin(18*p.x-p.z*4);
  p.z+=.15-u*.65+min(1,7*u)*fold;p.y+=1.36+fold-.8*u*1.7+.05*cos(6*p.z);
 });
 mesh(g,quilt,0x587daf,-.28,0,0,2);
 for(let i=0;i<16;i++){
  let x=-1.18+i*.061,y=1.63+.035*sin(i*1.4);
  line(g,ivory,[[x,y,-.42],[x+.05,y+.03,.49],[x,y,1.21],[x-.03,y-.14,1.49],[x+.03,.99,1.62],[x+.04,.74+.06*sin(i),1.65]],.051,2);
  oval(g,cream,x+.04,.72+.06*sin(i),1.65,.057,.085,.057)
 }
 star(g,0xffbc66,1.02,1.72,-.13,.55,2,.61).rotation.z=.11;
 smallBear(g,-.2,1.56,-.22,.86);
 let t=group(room,-2,0,-2.1);
 for(let i=0;i<4;i++){let a=PI*.5*i+.74;cyl(t,wood,.34*sin(a),.45,.34*cos(a),.071,1.02,.093).rotation.z=sin(a)*.21}
 cyl(t,honey,0,.961,0,.53,.125);book(t,0,1.091,0,.74,.117,.55,blue);
 crescent(t,fire,0,1.44,0,.259,12).rotation.z=-.52;
}
function smallBear(g,x,y,z,k){
 let a=group(g,x,y,z);a.scale.setScalar(k);
 oval(a,wood,0,.12,0,.27,.32,.22);
 oval(a,honey,0,.51,0,.325,.29,.28);
 oval(a,ivory,0,.463,.246,.145,.1,.066);
 oval(a,0x422026,0,.488,.308,.054,.039,.029);
 for(let s of [-1,1]){
  oval(a,honey,s*.253,.736,0,.106);
  oval(a,walnut,s*.253,.736,.05,.071);
  oval(a,0x24121a,s*.127,.547,.255,.029);
  oval(a,honey,s*.19,.01,.21,.129,.12,.18);
  oval(a,honey,s*.269,.206,0,.101,.2,.092).rotation.z=s*.51
 }
}
function shelves(){
 const g=group(room,5.51,0,-3.45);
 box(g,walnut,0,1.89,-.43,2.94,3.9,.11);
 for(let i of [-1,1])box(g,honey,i*1.45,1.89,0,.132,4.01,.94,.052);
 for(let i=0;i<4;i++)box(g,honey,0,.135+1.21*i,.012,2.93,.117,.95);
 for(let i of [-1,1]){
  box(g,wood,i*.69,.723,.061,1.352,1.055,.84);
  oval(g,gold,i*.369,.74,.528,.09,.09,.065,5);
 }
 for(let j=0;j<2;j++)for(let k=0;k<7;k++){
  let p=group(g,-1.191+k*.156,1.422+j*1.21,.116),h=rnd(.55,1.02);
  p.rotation.z=k<5?.03:-.2;
  box(p,pick(bookColors),0,h/2,0,.149,h,.57);
  for(let i of [.13,.85])box(p,honey,0,h*i,.291,.125,.022,.015,.004,5)
 }
 for(let i=0;i<4;i++)book(g,.41,1.46+i*.107,.11,.76,.095,.56,pick(bookColors));
 smallBear(g,.51,1.99,.13,.57);
 oval(g,0x589591,.57,3.141,.05,.437,.437,.437,2);
 ring(g,gold,.57,3.141,.05,.496,.024,5);
 cyl(g,honey,.57,2.681,.05,.149,.126,.28);
 for(let i=0;i<19;i++){
  let a=rnd(-1,1),b=rnd(-1,1);
  oval(g,honey,.57+.416*sin(a)*cos(b),3.141+.416*sin(b),.05+.416*cos(a)*cos(b),.075,.093,.048,1,8)
 }
 let chair=group(room,3,0,-2.39);chair.rotation.y=-.21;
 for(let s of [-1,1])for(let j of [-1,1])cyl(chair,wood,.5*s,.4,.44*j,.068,1.03,.051);
 box(chair,honey,0,.78,0,1.2,.15,1.06);
 box(chair,honey,0,1.31,-.4,1.23,1.26,.18,.085);
 let cushion=box(chair,0x94afc9,0,1.35,-.152,1.045,.914,.456,.212,2);cushion.rotation.x=-.21;
 star(chair,cream,0,1.35,.122,.246,2);
 for(let i=0;i<17;i++){
  let x=i*.038-.15;
  line(chair,0x7594c4,[[x,.92,0],[x,.94,.45],[x,.885,.591],[x,.45+.124*sin(i*.27),.63]],.039,2,9)
 }
}
function littleThings(){
 const chest=group(clutter,-3.43,0,1.28);chest.rotation.y=.38;
 for(let i of [-1,1]){
  box(chest,wood,0,.379,i*.544,1.88,.946,.086);
  box(chest,honey,i*.919,.379,0,.086,.945,1.11);
  for(let j=0;j<5;j++)box(chest,walnut,i*.884,.101+j*.16,.586,.102,.073,.012,.003);
 }
 const lid=chestLid=group(chest,0,.85,-.54);lid.rotation.x=-.39;toyChest=chest;
 box(lid,wood,0,.505,0,1.92,1.05,.089);
 for(let i of [-1,1])box(lid,honey,0,.5+i*.47,.065,1.9,.078,.06);
 crescent(chest,honey,0,.41,.599,.201,1).rotation.z=-.62;
 star(chest,gold,.122,.46,.612,.085);
 smallBear(chest,.19,.755,.04,.883);
 oval(chest,rose,.615,.916,.22,.205);
 oval(chest,ivory,-.543,.84,.088,.311);
 for(let j=-1;j<=1;j++)ring(chest,j?rose:blue,-.543,.84+j*.137,.088,j?.272:.302,j?.018:.042,2).rotation.x=PI/2;
 let g=musicStand=group(clutter,4.39,0,.2);g.rotation.y=-.28;
 for(let i of [-1,1])for(let j of [-1,1])box(g,wood,i*.84,.36,j*.605,.165,1.03,.165);
 box(g,honey,0,.91,0,2.355,.185,1.62,.083);
 for(let i of [1.038,1.52])box(g,gold,0,i,0,1.243,.068,.878,.023,5);
 box(g,night,0,1.28,0,1.189,.454,.825);
 star(g,gold,0,1.275,.431,.122);
 for(let i of [-1,1])box(g,gold,i*.571,1.28,.414,.045,.431,.056,.014,5);
 const l=group(g,0,1.52,-.41);l.rotation.x=-.24;
 box(l,gold,0,.412,0,1.26,.848,.12,.05,5);
 box(l,night,0,.42,.048,1.18,.765,.114);
 crescent(l,fire,0,.419,.161,.26,12).rotation.z=-.67;
 for(let j=0;j<10;j++)star(l,pearl,pick([-1,1])*rnd(.32,.496),rnd(.14,.721),.128,.026,12);
 cyl(g,honey,0,1.612,0,.275,.111);
 let train=toyTrain=group(clutter,2.052,0,.553);train.rotation.y=-.39;
 box(train,0xffcd8a,0,.171,0,.731,.188,.273,.028,5);
 box(train,night,0,.252,0,.693,.046,.271,.012);
 box(train,honey,.201,.431,0,.265,.059,.314,.015);
 box(train,cream,.202,.337,.14,.103,.083,.014,.005);
 cyl(train,rose,-.227,.369,0,.098,.041);
 box(train,rose,.201,.314,0,.219,.211,.265);
 cyl(train,blue,-.227,.291,0,.076,.138);
 for(let i=-1;i<=1;i++)cyl(train,[rose,blue,night][i+1],.231*i,.111,.142,.099,.056,.099,1).rotation.x=PI/2;
 for(let i=-1;i<=1;i++)
  cyl(train,gold,.231*i,.111,.173,.039,.014,.039,5).rotation.x=PI/2;
 let bk=floorBook=group(clutter,1.23,0,1.764);bk.rotation.y=.493;
 book(bk,0,.064,0,.891,.109,.68,night);
 star(bk,gold,0,.132,0,.172).rotation.x=-PI/2;
 for(let side of [-1,1]){
  let path=[];
  for(let i=0;i<=12;i++){
   let u=i/12,x=side*(2.8+u*4.25),y=5.58-1.883*sin(u*PI);
   path.push([x,y,-3.01]);star(room,fire,x,y-.087,-3.01,.062,12).rotation.z=i*.7;
  }
  line(room,walnut,path,.011)
 }
 for(let j=0;j<3;j++){
  let x=2.81+j*.377;
  line(room,honey,[[x,6,-3.23],[x,5,-3.23],[x,3.65+j*.211,-3.23]],.009);
  star(room,gold,x,3.65+j*.211,-3.23,.133,5)
 }
}
outside();bed();shelves();littleThings();
cyl(room,0xcfbdad,0,-.049,.7,4.16,.101,4.16,3,112).scale.z=.78;
for(let i=0;i<27;i++){
 let a=i*tau/27;
 star(room,i%2?0x6287ae:0xfce0a4,2.938*sin(a),.002,.7+2.27*cos(a),i%2?.245:.162,2,.05).rotation.set(-PI/2,0,a)
}
scene.attach(skyMoon);windowSet.removeFromParent();clutter.removeFromParent();
scene.add(windowSet,clutter);merge(room);merge(windowSet);
// Pieces that later move or transform keep their own merged meshes.
for(const o of [chestLid,toyTrain,floorBook]){clutter.updateMatrixWorld(true);scene.attach(o);merge(o)}
merge(clutter);
