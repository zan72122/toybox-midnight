// Furniture that stays enchanted once dust has soaked into it: the music box grows a
// carousel and starts dances, the toy train lays a track round the rug, the picture
// book opens into a pop-up garden full of butterflies. Gifts left on the rug add
// decorations to the room. Every piece is a solid mesh; dust is the shared octahedra.
const wonders={music:false,train:false,book:false},wonderAt={music:-100,train:-100,book:-100};
let dances=0,dance=null,hide=null,hides=0,earned=0,opened=0,melody=0,tootAt=-100,trainLap=.13,
 giftOpenAt=-100,lastWonderTime=0,milestones={},flyIn=null;
const wonderRoom=group(scene);
const keep=seed;seed=55117;
// ---------- the carousel on the music box ----------
const carousel=group(musicStand,0,1.668,0),spinner=group(carousel),ponies=[];
let ponyWings;
carousel.visible=false;
function stripe(g,profile,colors,m,k=8){
 for(let j=0;j<k;j++){
  const geo=new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),4,j*tau/k,tau/k);
  mesh(g,geo,colors[j%colors.length],0,0,0,m)
 }
}
function pony(g,c,mane){
 lock(g,c,[[-.1,.0,0,0],[-.085,.0,0,.034],[-.03,.004,0,.046],[.035,.012,0,.042],[.07,.05,0,.03],[.085,.1,0,.03],[.12,.093,0,.027],[.152,.078,0,.018],[.16,.075,0,0]],.82,0,12);
 for(const [x,z,f] of [[.05,.022,1],[.05,-.022,1],[-.06,.022,-1],[-.06,-.022,-1]])
  line(g,c,[[x,-.01,z],[x+.02*f,-.05,z],[x+.035*f,-.085,z]],.009,0,6);
 for(let j=0;j<6;j++)oval(g,mane[j%mane.length],.06-.016*j,.12-.01*j,0,.018,.026,.012,0,7).rotation.z=.6;
 line(g,mane[0],[[-.095,.005,0],[-.13,-.02,0],[-.15,-.07,0]],.012,0,6);
 oval(g,mane[1],-.01,.04,0,.036,.012,.05,0,10);
 for(const s of [-1,1])oval(g,0x3b2638,.13,.11,s*.018,.006,.007,.004,0,6);
}
function buildCarousel(){
 turned(spinner,cream,0,0,0,[[0,0],[.27,0],[.275,.024],[.262,.042],[0,.042]],0,40);
 piping(spinner,gold,0,.03,0,.27,.012,5,48);
 cyl(spinner,gold,0,.29,0,.022,.5,.022,5,12);
 for(const y of [.1,.2,.3,.4])ring(spinner,gold,0,y,0,.026,.008,5,12).rotation.x=PI/2;
 cyl(spinner,rose,0,.43,0,.085,.1,.085,0,20);
 piping(spinner,gold,0,.48,0,.088,.009,5,24);piping(spinner,gold,0,.38,0,.088,.009,5,24);
 const roof=group(spinner,0,.52,0);
 stripe(roof,[[0,.19],[.05,.175],[.16,.09],[.28,.0],[.31,-.03],[.29,-.034],[.15,.075],[.04,.155],[0,.165]],[0xf5a9bd,0xfff0dc],0,10);
 for(let j=0;j<20;j++){
  const a=j*tau/20;
  oval(roof,j%2?0xf5a9bd:0xfff0dc,.31*sin(a),-.045,.31*cos(a),.05,.032,.022,0,8).rotation.y=a;
  oval(roof,glow(0xffd27a,3.2),.295*sin(a+.157),-.02,.295*cos(a+.157),.012,.012,.012,12,6)
 }
 piping(roof,gold,0,-.025,0,.305,.01,5,64);
 cyl(roof,gold,0,.22,0,.012,.08,.02,5,8);star(roof,fire,0,.3,0,.055,12,.3);
 for(let k=0;k<4;k++){
  const a=k*PI/2;
  cyl(spinner,gold,.19*sin(a),.27,.19*cos(a),.006,.46,.006,5,6);
 }
 merge(spinner);
 const mane=[[0xf5a9bd,0xffd8a8],[0xa7c8f2,0xfff0dc],[0xc7a6ee,0xf5a9bd],[0x9ddcc6,0xffd8a8]];
 for(let k=0;k<4;k++){
  const a=k*PI/2,p=group(spinner,.19*sin(a),.2,.19*cos(a));p.rotation.y=a+PI/2;
  pony(p,0xfff4ea,mane[k]);
  merge(p);ponies.push(p)
 }
 ponyWings=group(ponies[0]);
 for(const s of [-1,1]){
  const w=group(ponyWings,-.01,.04,s*.03);w.rotation.set(s*-.5,0,.5);
  for(let j=0;j<4;j++)oval(w,j%2?0xffffff:0xf6e3ff,-.02-.02*j,.05+.012*j,s*.005*j,.045-.006*j,.012,.008,0,8).rotation.z=.9-.15*j
 }
 merge(ponyWings);ponyWings.visible=false
}
// ---------- the express and its track round the rug ----------
const track=group(wonderRoom),express=group(wonderRoom),cars=[];
const lane=new T.CatmullRomCurve3(Array.from({length:64},(_,i)=>{const a=i/64*tau;return V(3.5*sin(a),0,.62+2.12*cos(a))}),true);
function buildTrack(){
 for(const d of [-.075,.075]){
  const rail=new T.CatmullRomCurve3(Array.from({length:64},(_,i)=>{const a=i/64*tau;return V((3.5+d)*sin(a),.05,.62+(2.12+d)*cos(a))}),true);
  mesh(track,new T.TubeGeometry(rail,256,.013,6,true),gold,0,0,0,5)
 }
 for(let i=0;i<96;i++){
  const u=i/96,p=lane.getPointAt(u),d=lane.getTangentAt(u);
  box(track,i%2?wood:walnut,p.x,.022,p.z,.06,.03,.26,.008,1).rotation.y=Math.atan2(d.x,d.z)
 }
 merge(track)
}
function wheels(g,xs,c){
 for(const x of xs)for(const s of [-1,1]){
  cyl(g,c,x,.062,s*.135,.062,.028,.062,0,20).rotation.x=PI/2;
  cyl(g,gold,x,.062,s*.152,.022,.01,.022,5,10).rotation.x=PI/2
 }
}
function buildExpress(){
 const loco=group(express);
 box(loco,night,0,.08,0,.64,.06,.26,.02,0);
 cyl(loco,rose,.09,.2,0,.106,.37,.106,0,24).rotation.z=PI/2;
 for(const x of [-.06,.08,.22])ring(loco,gold,x,.2,0,.108,.012,5,32).rotation.y=PI/2;
 cyl(loco,gold,.2,.34,0,.06,.13,.032,5,16);ring(loco,gold,.2,.405,0,.06,.012,5,20).rotation.x=PI/2;
 oval(loco,gold,.03,.31,0,.042,.036,.042,5,12);
 box(loco,cream,-.18,.25,0,.21,.25,.27,.02,0);
 box(loco,rose,-.18,.39,0,.28,.035,.32,.014,0);
 for(const s of [-1,1])box(loco,glow(0xffc77a,2.4),-.18,.28,s*.136,.11,.085,.006,.002,12);
 oval(loco,glow(0xfff0c0,3.4),.29,.21,0,.032,.032,.02,12,10);
 star(loco,gold,.284,.2,0,.06).rotation.y=PI/2;
 cyl(loco,gold,.33,.065,0,.005,.07,.11,5,3).rotation.z=-PI/2;
 wheels(loco,[-.18,-.01,.16],rose);
 for(const s of [-1,1])box(loco,gold,-.01,.062,s*.168,.36,.014,.008,.003,5);
 merge(loco);cars.push(loco);
 for(let k=0;k<2;k++){
  const car=group(express);
  box(car,[0x7fb3dd,0x8fd3bc][k],0,.15,0,.44,.13,.25,.025,0);
  box(car,gold,0,.22,0,.46,.018,.27,.006,5);
  box(car,night,0,.08,0,.42,.05,.23,.012,0);
  wheels(car,[-.13,.13],[0x7fb3dd,0x8fd3bc][k]);
  line(car,gold,[[.22,.09,0],[.29,.09,0]],.01,5,2);
  if(k===0){
   for(const [x,z,c,h] of [[-.11,-.04,0xf6b4c8,.12],[.06,.05,0xfff0dc,.1],[.1,-.06,0xc7a6ee,.14]]){
    box(car,c,x,.22+h/2,z,.11,h,.1,.012,2);
    box(car,gold,x,.22+h/2,z,.115,h+.004,.022,.004,5);box(car,gold,x,.22+h/2,z,.022,h+.004,.105,.004,5);
   }
  }else{
   turned(car,0xd98d6a,0,.22,0,[[0,0],[.07,0],[.09,.1],[0,.1]],0,18);
   for(let j=0;j<7;j++){
    const a=j*2.4,r=.05*sqrt(j/7);
    line(car,0x5f9a6e,[[0,.3,0],[r*sin(a),.38,r*cos(a)]],.005,0,3);
    floret(car,r*sin(a),.39+.02*cos(j),r*cos(a),.03,[0xf5a9bd,0xfff0dc,0xc7a6ee][j%3]).rotation.x=-PI/2
   }
  }
  merge(car);cars.push(car)
 }
}
// ---------- the pop-up book and its butterflies ----------
const popup=group(wonderRoom),leaves=[],popups=[],flutter=[];
function buildPopup(){
 popup.position.copy(floorBook.position);popup.rotation.copy(floorBook.rotation);popup.scale.setScalar(.84);
 for(const s of [-1,1]){
  const leaf=group(popup);leaves.push({leaf,s});
  box(leaf,night,s*.45,.018,0,.9,.036,.7,.012,2);
  const sheets=alter(new T.BoxGeometry(.85,.05,.64,12,1,2),p=>{p.y+=.022*sin(abs(p.x)/.85*PI)});
  mesh(leaf,sheets,ivory,s*.435,.06,0,0);
  for(const z of [-.32,.32])star(leaf,gold,s*.82,.04,z,.045).rotation.x=-PI/2;
  merge(leaf)
 }
 const rise=(x,z,build)=>{
  const g=group(popup,x,.09,z);const inner=group(g);build(inner);merge(inner);popups.push(g);return g
 };
 rise(0,.05,g=>{
  [0xf28da5,0xffc95e,0x8fd3bc,0x86b3ea].forEach((c,j)=>{
   const arc=mesh(g,new T.TorusGeometry(.3-.035*j,.016,8,40,PI),c,0,0,0,0);
  });
  for(const s of [-1,1])for(let j=0;j<3;j++)oval(g,0xfffaf2,s*(.27+.05*j),.02+.03*j,0,.05,.04,.035,0,8)
 });
 rise(-.48,-.08,g=>{
  cyl(g,0x9a6a4a,-.08,.12,0,.018,.24,.024,0,8);
  for(let j=0;j<3;j++)oval(g,[0x6fb38a,0x5d9e78,0x82c39b][j],-.08+.04*(j-1),.26+.05*(j%2),0,.08,.07,.03,0,10);
  box(g,0xfff0dc,.1,.08,0,.16,.16,.04,.01,0);
  cyl(g,0xf28da5,.1,.2,0,.004,.1,.13,0,4).rotation.y=PI/4;
  box(g,glow(0xffc77a,2.2),.1,.07,.022,.05,.06,.006,.002,12)
 });
 rise(.48,-.06,g=>{
  for(let j=0;j<5;j++){
   const x=-.13+j*.065,h=.12+.06*sin(j*2.1);
   line(g,0x5f9a6e,[[x,0,0],[x+.01,h*.6,0],[x,h,0]],.006,0,4);
   floret(g,x,h,.01,.045,[0xf5a9bd,0xfff0dc,0xc7a6ee,0x9ddcc6,0xffc95e][j])
  }
  crescent(g,glow(0xfff1c8,1.6),.1,.3,0,.06,12).rotation.z=-.5
 });
}
function wingShape(s,fore){
 const sh=new T.Shape(),x=v=>s*v;
 if(fore){sh.moveTo(0,.004);sh.bezierCurveTo(x(.03),.06,x(.1),.08,x(.125),.05);sh.bezierCurveTo(x(.14),.01,x(.07),-.012,0,-.004)}
 else{sh.moveTo(0,-.002);sh.bezierCurveTo(x(.05),-.01,x(.095),-.05,x(.075),-.085);sh.bezierCurveTo(x(.045),-.1,x(.012),-.055,0,-.02)}
 return sh
}
function makeButterfly(c,edge){
 const g=group(wonderRoom),body=group(g);g.visible=false;g.scale.setScalar(1.7);
 oval(body,0x4a3550,0,0,-.005,.011,.011,.045,0,10);
 oval(body,0x4a3550,0,.003,.046,.013,.012,.013,0,8);
 for(const s of [-1,1]){
  line(body,0x4a3550,[[s*.004,.008,.052],[s*.018,.03,.075],[s*.028,.042,.082]],.0024,0,6);
  oval(body,gold,s*.028,.042,.082,.005,.005,.005,5,6)
 }
 merge(body);
 const wings=[];
 for(const s of [-1,1]){
  const w=group(g);
  for(const fore of [true,false]){
   const geo=new T.ExtrudeGeometry(wingShape(s,fore),{depth:.003,bevelEnabled:false,curveSegments:10}).rotateX(PI/2);
   mesh(w,geo,c,0,.002,0,5);
   const inner=new T.ExtrudeGeometry(wingShape(s,fore),{depth:.002,bevelEnabled:false,curveSegments:10}).rotateX(PI/2);
   mesh(w,inner,edge,s*.004,.004,fore?.006:-.006,5).scale.setScalar(.62);
   oval(w,0xfffaf2,s*(fore?.08:.05),.005,fore?.035:-.05,.012,.004,.012,5,6)
  }
  merge(w);wings.push({w,s})
 }
 const b={g,wings,pos:V(),vel:V(),target:null,mode:0,until:0,phase:rand()*9,born:-100};
 flutter.push(b);return b
}
// ---------- gift and decorations ----------
const gift=group(wonderRoom,-1.38,0,2.5),giftBox=group(gift),giftLid=group(gift,0,.37,0),decor=[null,null,null,null];
gift.visible=false;gift.rotation.y=.35;
function buildGift(){
 box(giftBox,0xf6b4c8,0,.185,0,.38,.36,.38,.03,2);
 box(giftBox,0xffe6a8,0,.185,0,.39,.365,.07,.01,0);box(giftBox,0xffe6a8,0,.185,0,.07,.365,.39,.01,0);
 for(let k=0;k<4;k++){
  const a=k*PI/2;
  for(const [u,v] of [[-.1,.1],[.1,.27]])star(giftBox,0xfff3f6,.192*sin(a)+u*cos(a),v,.192*cos(a)-u*sin(a),.032,0).rotation.y=a
 }
 merge(giftBox);
 box(giftLid,0xf6b4c8,0,.03,0,.42,.075,.42,.025,2);
 box(giftLid,0xffe6a8,0,.032,0,.43,.08,.075,.01,0);box(giftLid,0xffe6a8,0,.032,0,.075,.08,.43,.01,0);
 knot(giftLid,0,.1,0,.16,0xffd07a);
 merge(giftLid);
}
function decoration(k){
 if(decor[k])return decor[k];
 const g=group(wonderRoom),kept=seed;g.visible=false;seed=7703+k;
 if(k===0){
  // A star mobile turning above the rug.
  g.position.set(-2.15,3.7,.35);
  line(g,honey,[[0,0,0],[0,1.6,0],[0,2.6,0]],.008,1,4);
  ring(g,gold,0,0,0,.42,.018,5,48).rotation.x=PI/2;
  for(let j=0;j<6;j++){
   const a=j*tau/6,x=.42*sin(a),z=.42*cos(a),l=.3+.18*(j%3);
   line(g,honey,[[x,0,z],[x,-l,z]],.004,1,2);
   line(g,honey,[[0,0,0],[x,0,z]],.006,1,2);
   if(j%3===0)star(g,gold,x,-l-.09,z,.1,5).rotation.y=a;
   else if(j%3===1)crescent(g,0xfff1c8,x,-l-.08,z,.085,5).rotation.set(0,a,-.5);
   else for(let i=0;i<3;i++)oval(g,0xf6f1ff,x+(i-1)*.05,-l-.07+.02*(i%2),z,.05,.04,.04,2,10)
  }
  star(g,fire,0,-.62,0,.12,12);line(g,honey,[[0,0,0],[0,-.5,0]],.004,1,2);
 }else if(k===1){
  // Balloons tied to the castle towers.
  const tips=[[-1.334,2.62,-2.17],[1.334,2.62,-2.17],[-.764,3.02,-2.11],[.764,3.02,-2.11],[0,4.0,-2.46]];
  const colors=[0xf5a9bd,0x86b3ea,0xffd07a,0xc7a6ee,0x8fd3bc];
  g.userData.balloons=[];
  tips.forEach(([x,y,z],j)=>{
   const b=group(g,x+(j%2?.18:-.18)*(j<4?1:0),y+.75+.12*(j%3),z+.15);
   oval(b,colors[j],0,0,0,.19,.23,.19,5,24);
   cyl(b,colors[j],0,-.24,0,.035,.05,.01,5,10);
   oval(b,glow(0xffffff,1.5),-.07,.08,.14,.03,.045,.02,12,8);
   line(b,0xf3efe6,[[0,-.26,0],[-.04,-.5,-.04],[x-b.position.x,y-b.position.y,z-b.position.z]],.004,0,8);
   merge(b);g.userData.balloons.push(b)
  })
 }else if(k===2){
  // A flower arch in front of the castle, in the colours grown in the sky garden.
  g.position.set(0,0,-1.55);
  const colors=(blossoms.length?blossoms:[0,1,2,3]).map(i=>silk[i]);
  const path=[];
  for(let i=0;i<=40;i++){const a=PI*i/40;path.push([-1.78*cos(a),3.25*sin(a),0])}
  line(g,0x5f9a6e,path,.04,0,120);
  for(let i=0;i<=46;i++){
   const a=PI*i/46,x=-1.78*cos(a),y=3.25*sin(a);
   floret(g,x+.05*sin(i*7),y+.05*cos(i*5),.08,.075+.025*(i%3),colors[i%colors.length]).rotation.z=a;
   oval(g,[0x6fb38a,0x5d9e78][i%2],x-.06*cos(i),y-.08,.03,.07,.03,.02,0,8).rotation.z=i
  }
  for(const s of [-1,1])for(let j=0;j<5;j++)floret(g,s*1.78+.08*sin(j*3),.15+.12*j,.12,.09,colors[(j+1)%colors.length]);
 }else{
  // A canopy of pink voile over the bed.
  g.position.set(-4.3,3.55,-2.55);
  ring(g,gold,0,0,0,.55,.04,5,48).rotation.x=PI/2;
  star(g,fire,0,.25,0,.16,12);
  cyl(g,gold,0,.12,0,.02,.24,.06,5,10);
  for(let j=0;j<16;j++){const a=j*tau/16;star(g,gold,.55*sin(a),-.07,.55*cos(a),.05,5).rotation.y=a}
  for(const [a,l] of [[-.6,2.6],[.6,2.6],[2.2,2.2],[-2.2,2.2]]){
   const cloth=new T.BoxGeometry(1,1,.03,24,30,1);
   alter(cloth,p=>{
    const y=-(p.y+.5)*l,f=-y/l,x=p.x;
    p.x=x*(.42+.9*f*f)*(1+.08*sin(x*30));p.z=.1*sin(x*18+f*3)+.25*f*f;p.y=y-.05*cos(x*9)
   });
   const c=mesh(g,cloth,0xf2c1d6,.0,0,0,2);c.rotation.y=a;c.position.set(.5*sin(a),0,.5*cos(a))
  }
 }
 if(k!==1)merge(g);
 seed=kept;decor[k]=g;return g
}
buildCarousel();buildTrack();buildExpress();buildPopup();buildGift();
for(let j=0;j<9;j++)makeButterfly([0xf5a9bd,0x86b3ea,0xc7a6ee,0x8fd3bc,0xffd07a][j%5],[0xfff0dc,0xfff6c8,0xffe0ec][j%3]);
seed=keep;
for(const o of [track,express,popup]){o.visible=false}
// ---------- sounds ----------
function bell(f,s,d=1.3,v=.05){
 const o=audio.createOscillator(),e=audio.createGain(),h=audio.createOscillator(),he=audio.createGain();
 o.frequency.value=f;h.frequency.value=f*2.76;
 e.gain.setValueAtTime(.0001,s);e.gain.exponentialRampToValueAtTime(v,s+.008);e.gain.exponentialRampToValueAtTime(.0001,s+d);
 he.gain.setValueAtTime(.0001,s);he.gain.exponentialRampToValueAtTime(v*.25,s+.004);he.gain.exponentialRampToValueAtTime(.0001,s+d*.3);
 o.connect(e).connect(audio.destination);h.connect(he).connect(audio.destination);
 o.start(s);o.stop(s+d+.05);h.start(s);h.stop(s+d*.3+.05)
}
// Three original tunes: [semitone above C5, beats].
const tunes=[
 {spb:.36,notes:[[0,1],[4,1],[7,1],[12,2],[7,1],[9,1],[7,1],[4,1],[7,3],[5,1],[9,1],[12,1],[11,2],[7,1],[9,1],[4,1],[2,1],[0,3]]},
 {spb:.31,notes:[[4,1],[7,1],[12,1],[7,1],[9,2],[7,2],[5,1],[9,1],[12,1],[9,1],[7,4],[4,1],[7,1],[12,1],[14,1],[16,2],[12,2],[11,1],[9,1],[7,1],[11,1],[12,4]]},
 {spb:.27,notes:[[7,1],[4,1],[7,1],[12,1],[11,1],[7,1],[9,2],[5,1],[9,1],[12,1],[9,1],[7,2],[4,2],[7,1],[4,1],[7,1],[12,1],[14,1],[12,1],[16,2],[14,1],[11,1],[12,1],[7,1],[12,4]]}
];
const tuneBeats=t=>t.notes.reduce((a,n)=>a+n[1],0);
function playTune(k,rounds=2){
 if(!audio)return;
 const t=tunes[k];let s=audio.currentTime+.05;
 for(let r=0;r<rounds;r++)for(const [n,b] of t.notes){bell(523.25*2**(n/12),s,1.1+.2*b);s+=b*t.spb}
}
function toot(){
 if(!audio)return;
 for(const [f,d] of [[587.3,0],[740,.02]]){
  const o=audio.createOscillator(),e=audio.createGain(),s=audio.currentTime+d;
  o.type='triangle';o.frequency.setValueAtTime(f,s);o.frequency.linearRampToValueAtTime(f*1.03,s+.5);
  e.gain.setValueAtTime(.0001,s);e.gain.exponentialRampToValueAtTime(.035,s+.05);e.gain.setValueAtTime(.035,s+.45);e.gain.exponentialRampToValueAtTime(.0001,s+.75);
  o.connect(e).connect(audio.destination);o.start(s);o.stop(s+.8)
 }
}
// ---------- who is about ----------
const dancersNow=()=>everyone.filter(t=>t.awake&&t.root.visible&&(t.i<3||t.stage===3));
function homeOf(t){
 if(t.i<3)return V((t.i-1)*1.17,0,0);
 const [x,z]=homeSpot(t.kind);return V(x,0,z)
}
function enchantWonder(name){
 if(wonders[name])return;
 wonders[name]=true;wonderAt[name]=time;chime(4);
 if(name==='music'&&audio)playTune(0,1)
}
// ---------- dances ----------
function startDance(){
 const k=melody%3;melody++;dances++;
 const t=tunes[k];
 dance={style:k,start:time,spb:t.spb,length:2*tuneBeats(t)*t.spb};
 playTune(k,2);
 if(!milestones.dance){milestones.dance=1;earned++}
}
function danceFrame(){
 if(!dance)return 0;
 const a=time-dance.start;
 if(a>dance.length+1.2||!inRoom()){dance=null;return 0}
 const w=ease(a/1.1)*ease((dance.length+1.2-a)/1.2),beat=a/dance.spb,ph=beat%1,list=dancersNow(),n=list.length;
 list.forEach((t,j)=>{
  const home=homeOf(t),p=V(),aim=V();let yaw=0;
  if(dance.style===0){
   const face=t.i<3?0:homeSpot(t.kind)[2],bar=beat%8;
   p.copy(home);yaw=face+.42*sin(beat*PI/2+j*.9)+(bar>6?(j%2?1:-1)*tau*ease((bar-6)/2):0);
  }else if(dance.style===1){
   const q=j/n*tau+a*.5;p.set(1.65*sin(q),0,.6+1.15*cos(q));yaw=q+PI/2;
  }else{
   const u=(a*.045+j/n*.62)%1,q=u*tau;p.set(2.45*sin(q),0,.62+1.45*cos(q));yaw=q+PI/2;
  }
  t.root.position.lerp(p,w);
  t.root.rotation.y=mix(t.root.rotation.y,yaw,w);
  const hop=dance.style===0?(Math.floor(beat)%3===0?sin(ph*PI):.3*sin(ph*PI)):sin(ph*PI);
  t.body.position.y+=.11*hop*w;
  t.body.rotation.z+=.12*sin(beat*PI)*w;
  for(let s=0;s<2;s++){
   const side=2*s-1;
   if(dance.style===1)t.arms[s].rotation.z+=side*1.15*w;
   else if(dance.style===2)t.arms[s].rotation.x+=.9*sin(beat*PI+s*PI)*w;
   else t.arms[s].rotation.z+=side*(.7+.5*sin(beat*PI*2/3+s))*w;
  }
  if(t.jumpAt>time-1.1){
   const k=(time-t.jumpAt)/1.1;t.body.position.y+=.45*sin(k*PI);t.root.rotation.y+=tau*ease(k)
  }
 });
 return w*(.5+.5*abs(sin(beat*PI)))
}
// ---------- hide-and-seek ----------
const hideSpots=[
 {p:()=>V(-3.85,.93,-1.72),a:.55},
 {p:()=>chestSeat(),a:.88,chest:true},
 {p:()=>V(3.55,0,-2.98),a:-.5},
 {p:()=>V(1.86,0,-2.72),a:-.85},
 {p:()=>V(-2.05,0,-2.78),a:.25},
 {p:()=>V(5.05,0,-.62),a:-.6},
 {p:()=>V(4.62,3.83,-3.42),a:-.25},
 {p:()=>V(-1.7,0,-2.5),a:.35},
 {p:()=>V(1.56,0,-2.42),a:-.4}
];
function startHide(){
 const list=dancersNow();
 let spots=hideSpots.filter(s=>!(s.chest&&friends.some(t=>t.stage===1))&&onScreen(s.p().add(V(0,.6,0)),.86));
 if(!spots.length)spots=hideSpots.filter(s=>!s.chest);
 spots.sort(()=>Math.random()-.5);
 // Two can share a place on a narrow screen, side by side.
 hide={start:time,who:list.map((t,j)=>({t,spot:spots[j%spots.length],shift:-.46*Math.floor(j/spots.length)*Math.sign(spots[j%spots.length].p().x||1),found:-100,hint:0}))};
 chime(2);chime(4)
}
function hideFrame(){
 if(!hide)return 0;
 if(!inRoom()){hide=null;return 0}
 const a=time-hide.start;
 let left=0;
 for(const h of hide.who){
  const {t,spot}=h,home=t.root.position.clone(),at=spot.p();at.x+=h.shift;
  const gone=ease(a/.7),back=ease((a-.75)/.6);
  if(h.found<0){
   left++;
   if(a<.75){
    t.root.scale.multiplyScalar(1-.85*gone);t.root.rotation.y+=tau*2*gone;t.root.position.y+=.5*sin(gone*PI)
   }else{
    t.root.position.copy(at);t.root.rotation.y=spot.a;
    t.root.scale.multiplyScalar(.15+.85*back);
    const peek=sin(time*2.3+t.i);
    t.body.position.y-=.06;t.head.rotation.z+=.22*peek;t.head.rotation.y+=.3*sin(time*1.1+t.i);
    t.body.rotation.z+=.08*peek
   }
  }else{
   const k=ease((time-h.found)/1.15);
   if(k<1){
    t.root.position.lerpVectors(at,home,k);t.root.position.y+=1.1*sin(k*PI);t.root.rotation.y+=tau*k;
    for(let s=0;s<2;s++)t.arms[s].rotation.z+=(2*s-1)*1.3*(1-k)
   }
  }
 }
 if(!left&&hide.who.every(h=>time-h.found>1.2)){
  hides++;hide=null;welcome(null);
  if(!milestones.hide){milestones.hide=1;earned++}
 }
 return 0
}
function seek(t){
 if(!hide)return false;
 const h=hide.who.find(h=>h.t===t&&h.found<0);
 if(!h||time-hide.start<1.2)return false;
 h.found=time;chime(t.i%5);trail(t.head.getWorldPosition(V()),40);return true
}
// ---------- per frame ----------
function wonderFrame(cheer){
 const dt=min(.25,max(0,time-lastWonderTime));lastWonderTime=time;
 const room=inRoom();
 chestLid.visible=room;
 toyTrain.visible=room&&!wonders.train;
 floorBook.visible=room&&!wonders.book;
 wonderRoom.visible=room;
 const party=danceFrame();
 hideFrame();
 // Carousel rises out of the music box and turns, faster during a dance.
 carousel.visible=wonders.music;
 if(wonders.music){
  const a=time-wonderAt.music,up=ease(a/1.4);
  carousel.scale.setScalar(max(.001,1.22*up*(1+.18*sin(min(1,a/1.4)*PI))));
  spinner.rotation.y+=dt*(dance?2.1:.32+1.8*cheer);
  ponies.forEach((p,k)=>p.position.y=.2+.05*sin(time*(dance?6:2)+k*1.6));
  ponyWings.visible=unbound>=0
 }
 track.visible=express.visible=wonders.train;
 if(wonders.train){
  const a=time-wonderAt.train,boost=1+2.2*ease(1-(time-tootAt)/3)+1.5*cheer+(dance?1:0);
  track.scale.setScalar(max(.001,ease(a/1.2)));
  trainLap=(trainLap+dt*.032*boost*ease((a-1)/1))%1;
  cars.forEach((c,k)=>{
   const u=(trainLap-k*.034+1)%1,p=lane.getPointAt(u),d=lane.getTangentAt(u);
   c.position.set(p.x,0,p.z);c.rotation.y=Math.atan2(-d.z,d.x);
   c.scale.setScalar(ease((a-.4-k*.2)/.8)||.001);
   if(k)common.props.value[k-1].set(p.x,p.z,4.2,.8*ease(a));
  });
  const c=cars[0];common.trainAt.value.set(c.position.x,c.position.z,-c.rotation.y);
 }else{common.trainAt.value.set(2.05,.615,0);common.props.value[0].w=common.props.value[1].w=0}
 popup.visible=wonders.book;
 if(wonders.book){
  const a=time-wonderAt.book,open=ease(a/1.3);
  for(const {leaf,s} of leaves)leaf.rotation.z=s<0?PI*(1-open):0;
  popups.forEach((g,j)=>{const k=ease((a-1-.25*j)/.8);g.rotation.x=-PI/2*(1-k);g.scale.setScalar(max(.001,k))});
  common.props.value[2].set(popup.position.x,popup.position.z,1.7,.55*open)
 }else common.props.value[2].w=0;
 butterflyFrame(dt,party||cheer);
 cueFrame(dt);
 giftFrame();
 decorFrame();
 // Milestones that leave a gift on the rug.
 if(friends.every(t=>t.stage===3)&&!milestones.all){milestones.all=1;earned++}
 if(blossoms.length>=3&&!milestones.garden){milestones.garden=1;earned++}
 return party
}
function butterflyFrame(dt,excite){
 const free=wonders.book?min(flutter.length,3+blossoms.length):0;
 const book=popup.localToWorld(V(0,.35,0));
 flutter.forEach((b,j)=>{
  b.g.visible=j<free&&inRoom();
  if(!b.g.visible){b.born=-100;return}
  if(b.born<0){b.born=time;b.pos.copy(book);b.target=null;b.until=time+1.5+.4*j}
  if(!b.target||time>b.until){
   b.target=perch(j);b.mode=0;b.until=time+6+Math.random()*6
  }
  let goal=b.target();
  if(dance||excite>.2){const q=time*.8+j*.7;goal=V(1.9*sin(q),1.4+.4*sin(q*2),.6+1.3*cos(q))}
  const d=goal.clone().sub(b.pos),dist=d.length();
  const flying=dist>.04;
  if(flying){
   const sp=min(dist,dt*.75);
   b.vel.lerp(d.normalize().multiplyScalar(sp/max(dt,1e-3)),.18);
   b.pos.addScaledVector(b.vel,dt);
   b.pos.y+=.05*sin(time*7+b.phase)*dt*4;
   b.g.rotation.y=Math.atan2(b.vel.x,b.vel.z)
  }else b.pos.copy(goal);
  b.g.position.copy(b.pos);
  const flap=flying?.15+1.05*abs(sin(time*21+b.phase)):.35+.45*sin(time*2.6+b.phase);
  for(const {w,s} of b.wings)w.rotation.z=s*flap;
  b.g.rotation.x=flying?-.25:0;
 })
}
function perch(j){
 const pick2=a=>a[Math.floor(Math.random()*a.length)];
 const spots=[()=>popup.localToWorld(V(.48,.32,-.06)),()=>popup.localToWorld(V(0,.4,.05))];
 for(const t of dancersNow())spots.push(()=>t.head.localToWorld(V(.05,.43,.08)));
 if(castle>=1)for(const p of [[-1.334,2.62,-2.17],[1.334,2.62,-2.17],[0,3.98,-2.46],[.408,3.19,-2.47]])spots.push(()=>V(...p));
 if(wonders.music)spots.push(()=>carousel.localToWorld(V(0,.88,0)));
 spots.push(()=>V(-2,1.62,-2.1),()=>V(-3.57,1.95,-2.34));
 return pick2(spots)
}
function giftFrame(){
 const show=inRoom()&&(earned>opened||time-giftOpenAt<2.6)&&awake>0;
 gift.visible=show;
 if(!show)return;
 const a=time-giftOpenAt;
 if(a<2.6){
  const k=ease(a/1.2);
  giftLid.position.set(.2*k,.37+1.3*sin(k*PI*.8),0);giftLid.rotation.set(k*2,k*5,0);giftLid.scale.setScalar(max(.001,1-ease((a-.9)/.6)));
  gift.scale.setScalar(max(.001,1-ease((a-1.6)/.9)))
 }else{
  gift.scale.setScalar(1);giftLid.position.set(0,.37+.02*abs(sin(time*4)),0);giftLid.rotation.set(0,0,.06*sin(time*4)*ease(sin(time*.9)*3));giftLid.scale.setScalar(1)
 }
 gift.position.set(mix(-1.38,-.98,narrow()),0,mix(2.5,2.62,narrow()));
 common.props.value[3].set(gift.position.x,gift.position.z,4.6,.75*gift.scale.x)
}
function openGift(){
 if(earned<=opened||time-giftOpenAt<2.6)return;
 opened++;giftOpenAt=time;chime(4);if(audio)fanfare();
 const k=opened-1;
 if(k<decor.length)flyIn={g:decoration(k),at:time,from:gift.localToWorld(V(0,.5,0))}
}
function decorFrame(){
 if(!inRoom()){common.props.value[3].w=gift.visible?common.props.value[3].w:0;return}
 if(!gift.visible)common.props.value[3].w=0;
 decor.forEach((g,k)=>{
  if(k<opened&&!g)g=decoration(k);
  if(!g)return;
  g.visible=k<opened;
  if(!g.visible)return;
  if(!g.userData.home)g.userData.home=g.position.clone();
  const home=g.userData.home;
  if(flyIn&&flyIn.g===g){
   const a=ease((time-flyIn.at-.6)/1.6);
   g.position.lerpVectors(flyIn.from,home,a);g.position.y+=1.2*sin(a*PI);g.scale.setScalar(max(.001,.15+.85*a));
   if(time-flyIn.at>2.3){flyIn=null;g.scale.setScalar(1);g.position.copy(home)}
  }else g.position.copy(home);
  if(k===0)g.rotation.y=time*.25;
  if(k===1)g.userData.balloons.forEach((b,j)=>{b.position.y+=.0;b.rotation.z=.06*sin(time*1.3+j);b.rotation.x=.05*sin(time*1.1+j*2)})
 })
}
// ---------- a little star that points at what has not been tried yet ----------
let cue=null,cueOn=null,cueLevel=0,quietFrom=0;
function cueTarget(){
 const n=dancersNow().length,seen=name=>onScreen(name==='chest'?toyChest.localToWorld(V(0,.6,0)):wonderAnchor(name),.88);
 const wishes=[[friends.some(t=>t.stage===1),'chest'],[!wonders.music,'musicbox'],[!wonders.train,'train'],[!wonders.book,'book'],
  [!dances&&n,'musicbox'],[castle>=1&&!hides&&n>=2,'castle']];
 for(const [want,name] of wishes)if(want&&seen(name))return name;
 return null
}
function cueFrame(dt){
 const busy=!inRoom()||zoom>.2||awake<1||dance||hide||flyIn||time-welcomeAt<6||gift.visible;
 if(busy)quietFrom=time;
 const want=busy||time-quietFrom<5?null:cueTarget();
 if(want!==cueOn)cueLevel=max(0,cueLevel-dt*3);
 if(cueLevel<=0)cueOn=want;
 if(cueOn===want&&want)cueLevel=min(1,cueLevel+dt*1.2);
 if(!cue){
  if(!cueOn)return;
  const kept=seed;seed=4411;cue=group(wonderRoom);
  star(cue,fire,0,0,0,.2,12);
  for(let j=0;j<3;j++)oval(cue,gold,.34*sin(j*tau/3),0,.34*cos(j*tau/3),.034,.034,.034,5,8);
  seed=kept
 }
 cue.visible=cueLevel>0&&!!cueOn;
 if(!cue.visible)return;
 const at=cueOn==='chest'?toyChest.localToWorld(V(0,.6,0)):wonderAnchor(cueOn);
 const lift={chest:1.2,musicbox:wonders.music?1:.55,train:.4,book:.42,castle:0}[cueOn];
 if(cueOn==='castle')at.set(0,2.05,-1.75);
 cue.position.set(at.x,at.y+lift+.06*sin(time*2.6),at.z);
 cue.rotation.y=time*1.7;
 cue.scale.setScalar(max(.001,ease(cueLevel)*(1+.12*sin(time*5.2))))
}
function wonderShine(){
 return dance?.5:0
}
// ---------- dust ----------
function wonderDust(now){
 if(!inRoom())return;
 for(const name of ['music','train','book']){
  const a=now-wonderAt[name];
  if(a>2.4)continue;
  const at=wonderAnchor(name==='music'?'musicbox':name),k=ease(1-a/2.4);
  for(let j=0;j<380;j++){
   const f=(j*.618034+a*.7)%1,ang=j*2.39+a*3,r=.1+.7*f;
   emit(at.x+r*sin(ang),at.y-.2+f*1.3,at.z+r*cos(ang),(.004+.006*sin(j)**2)*k,jewels[j%12],3+5*sin(j+a*4)**8,j%11===0)
  }
 }
 if(wonders.train){
  const stack=cars[0].localToWorld(V(.2,.42,0));
  const puff=1+2*ease(1-(now-tootAt)/2);
  for(let j=0;j<60*puff;j++){
   const f=(j*.618034+now*.6)%1;
   emit(stack.x-.3*f+.08*sin(j*7),stack.y+f*.9,stack.z+.08*cos(j*5),.012*(1-f)*(.6+.4*sin(j)),j%3?0xfff7ef:0xffd48c,1.6+2*sin(j+now*3)**8,j%9===0)
  }
 }
 if(dance){
  const c=carousel.localToWorld(V(0,.4,0));
  for(let j=0;j<300;j++){
   const f=(j*.618034+now*.4)%1,ang=j*2.39-now*2;
   emit(c.x+.5*f*sin(ang),c.y+f*.9,c.z+.5*f*cos(ang),.006*sin(f*PI),jewels[j%12],4,j%13===0)
  }
  for(const t of dancersNow()){
   const p=t.root.position;
   for(let j=0;j<40;j++){const f=(j*.618+now*.5)%1,ang=j*2.4+now*3;emit(p.x+.5*sin(ang),.05+f*.25,p.z+.5*cos(ang)*.7,.005*sin(f*PI),jewels[j%12],3.5,j%9===0)}
  }
 }
 if(hide)for(const h of hide.who){
  if(h.found>=0||now-hide.start<1.2)continue;
  const late=now-hide.start>20,beat=(now*.35+h.t.i*.37)%1;
  if(!late&&beat>.22)continue;
  const p=h.t.head.getWorldPosition(V());
  for(let j=0;j<(late?50:80);j++){const f=(j*.618+now*.8)%1;emit(p.x+.25*sin(j*2.4),p.y+.2+f*.7,p.z+.25*cos(j*2.4),.006*sin(f*PI),jewels[j%12],5,j%7===0)}
 }
 if(now-hide?.start<1.2)for(const h of hide.who){
  const p=h.t.root.position;
  for(let j=0;j<90;j++){const f=(j*.618+now)%1,ang=j*2.4+now*6;emit(p.x+.6*f*sin(ang),p.y+.2+f*1.2,p.z+.6*f*cos(ang),.007*(1-f),jewels[j%12],4,j%5===0)}
 }
 if(gift.visible){
  const p=gift.localToWorld(V(0,.5,0)),a=now-giftOpenAt;
  const n=a<2.6?500:24;
  for(let j=0;j<n;j++){
   const f=(j*.618034+now*.5)%1,ang=j*2.39+now;
   const r=a<2.6?.1+f*1.2:.28;
   emit(p.x+r*sin(ang),p.y-.2+f*(a<2.6?2.2:.6),p.z+r*cos(ang),.005*sin(f*PI)+(a<2.6?.003:0),jewels[j%12],a<2.6?5:3,j%6===0)
  }
 }
 if(flyIn){
  const p=flyIn.g.position;
  for(let j=0;j<150;j++){const f=j/150;emit(p.x+.3*sin(j*2.4+now*4)*f,p.y-f*.6,p.z+.3*cos(j*2.4)*f,.007*(1-f),jewels[j%12],5,j%6===0)}
 }
 for(const b of flutter)if(b.g.visible&&b.vel.lengthSq()>.001&&b.pos.distanceTo(b.target?.()??b.pos)>.05){
  for(let j=0;j<6;j++){const f=j/6;emit(b.pos.x-b.vel.x*f*.25,b.pos.y-b.vel.y*f*.25,b.pos.z-b.vel.z*f*.25,.003*(1-f),jewels[(j+b.phase|0)%12],4,false)}
 }
}
// ---------- touch ----------
function wonderTouchToy(t,p,near){
 if(hide){
  // A friend already found may pass in front of one still hiding.
  if(!seek(t)){const h=hide.who.find(h=>h.found<0&&near(h.t.head.getWorldPosition(V()),.62,.62));if(h)seek(h.t)}
  return true
 }
 if(dance&&t.awake){t.jumpAt=time;chime(t.i%5);trail(p,20);return true}
 return false
}
function wonderTouch(x,y,near){
 if(zoom>.3)return false;
 if(hide){
  const h=hide.who.find(h=>h.found<0&&near(h.t.head.getWorldPosition(V()),.62,.62));
  if(h){seek(h.t);return true}
 }
 if(gift.visible&&near(gift.localToWorld(V(0,.25,0)),.45,.45)){openGift();trail(gift.localToWorld(V(0,.5,0)),30);return true}
 if(near(wonderAnchor('musicbox'),.75,.7)){
  if(!wonders.music)enchantWonder('music');
  else if(!dance&&!hide&&dancersNow().length)startDance();
  else spinner.rotation.y+=.6;
  trail(wonderAnchor('musicbox'),24);return true
 }
 if(!wonders.train&&near(wonderAnchor('train'),.6,.42)){enchantWonder('train');trail(wonderAnchor('train'),24);return true}
 if(wonders.train&&near(wonderAnchor('train'),.5,.4)){tootAt=time;toot();trail(wonderAnchor('train'),24);return true}
 if(near(wonderAnchor('book'),.72,.45)){
  if(!wonders.book)enchantWonder('book');
  else for(const b of flutter)if(b.g.visible)b.until=0;
  trail(wonderAnchor('book'),24);return true
 }
 const b=flutter.find(b=>b.g.visible&&near(b.pos,.32,.32));
 if(b){b.until=0;b.target=null;chime(3);trail(b.pos,12);return true}
 if(castle>=1&&!hide&&!dance&&dancersNow().length>=2&&near(V(0,2.6,-2.17),1.45,1.25)){startHide();trail(V(0,2.6,-2.17),40);return true}
 return false
}
function wonderAnchor(name){
 if(name==='musicbox')return musicStand.localToWorld(V(0,wonders.music?1.95:1.45,0));
 if(name==='train')return wonders.train?cars[0].localToWorld(V(0,.2,0)):toyTrain.localToWorld(V(0,.25,0));
 if(name==='book')return wonders.book?popup.localToWorld(V(0,.15,0)):floorBook.localToWorld(V(0,.1,0));
 if(name==='castle')return V(0,2.6,-2.17);
 if(name==='gift')return gift.localToWorld(V(0,.25,0));
 if(/^butterfly\d$/.test(name))return flutter[+name.slice(9)].pos.clone();
 if(/^hidden\d$/.test(name)){const h=hide?.who.filter(h=>h.found<0)[+name.slice(6)];return h?h.t.head.getWorldPosition(V()):null}
 return null
}
function wonderState(){
 return {wonders:[+wonders.music,+wonders.train,+wonders.book],dance:dance?dance.style:-1,dances,
  hide:hide?hide.who.filter(h=>h.found<0).length:-1,hides,butterflies:flutter.filter(b=>b.g.visible).length,
  gifts:[earned,opened],decorations:min(opened,decor.length),cue:cueLevel>.5&&cue?.visible?cueOn:null}
}
function wonderMemory(){
 return {wonders:{...wonders},dances,hides,earned,opened,milestones:{...milestones},melody}
}
function restoreWonders(d){
 Object.assign(wonders,d.wonders||{});
 for(const k in wonders)if(wonders[k])wonderAt[k]=-60;
 dances=d.dances|0;hides=d.hides|0;earned=(d.earned|0)+1;opened=d.opened|0;melody=d.melody|0;
 milestones={...(d.milestones||{})}
}
