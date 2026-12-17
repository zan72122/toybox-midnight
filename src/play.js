// Life of the room between the scenes: residents arriving from the toy box, welcomes,
// dances, hide-and-seek, gifts and the memory that carries all of it to the next visit.
const memoryKey='toybox-midnight-1';
let restored=false,nights=1,welcomeAt=-100,welcomeFor=null,welcomes=0,lastSaved='',savedAt=-100,
 flowersPainted=0,chestCue=0;
const lidRest=new T.Quaternion(),lidTurn=new T.Quaternion(),xAxis=V(1,0,0);
const chestSeat=()=>toyChest.localToWorld(V(-.22,.12,-.08));
function friendReady(k){
 if(k===0)return awake===3;
 if(k===1)return friends[0].stage===3&&(served>0||nightGift);
 return friends[1].stage===3&&(unbound>=0||nightGift);
}
let nightGift=false;
function placeHome(t){
 const [x,z,a]=homeSpot(t.kind);
 t.root.position.set(x,0,z);t.root.rotation.set(0,a,0)
}
function arrive(t){
 t.stage=1;t.arrived=time;t.root.visible=true;
 t.root.position.copy(chestSeat());t.root.rotation.set(0,.38+.5,0)
}
function release(t){
 if(t.stage!==1)return;
 t.stage=2;t.hop=time;chime(3);
 const from=t.root.position.clone();t.from=from;
 for(let j=0;j<40;j++)trail(from.clone().add(V(rnd2(-.3,.3),.9+rnd2(0,.4),rnd2(-.3,.3))),1)
}
const rnd2=(a,b)=>a+(b-a)*Math.random();
// A welcome for a newcomer (or, with none, for the child coming back).
function welcome(t){
 welcomeAt=time;welcomeFor=t;welcomes++;
 if(audio)fanfare();
}
function fanfare(){
 if(!audio)return;
 const notes=[523.25,659.25,784,1046.5,784,1046.5,1318.5];
 notes.forEach((f,j)=>{
  const s=audio.currentTime+j*.14,o=audio.createOscillator(),e=audio.createGain(),h=audio.createOscillator(),he=audio.createGain();
  o.type='triangle';o.frequency.value=f;h.frequency.value=f*2;
  e.gain.setValueAtTime(.0001,s);e.gain.exponentialRampToValueAtTime(.06,s+.02);e.gain.exponentialRampToValueAtTime(.0001,s+.9);
  he.gain.setValueAtTime(.0001,s);he.gain.exponentialRampToValueAtTime(.015,s+.01);he.gain.exponentialRampToValueAtTime(.0001,s+.4);
  o.connect(e).connect(audio.destination);h.connect(he).connect(audio.destination);
  o.start(s);o.stop(s+1);h.start(s);h.stop(s+.5)
 })
}
function residentsAwake(){return friends.filter(t=>t.stage===3).length}
function inRoom(){return !inParty()&&!inFlight()}
function friendFrame(){
 const room=inRoom();
 // One newcomer at a time waits in the toy box until the play before it is done.
 if(room&&!friends.some(t=>t.stage===1||t.stage===2)){
  const k=friends.findIndex(t=>t.stage===0);
  if(k>=0&&friendReady(k))arrive(friends[k]);
 }
 for(const t of friends){
  if(t.start>-99){
   const was=t.awake;t.awake=time-t.start>=2.44;
   if(t.awake&&!was&&t.stage===2){t.stage=3;welcome(t)}
  }
  t.root.visible=room&&t.stage>0;
  if(!room||!t.stage)continue;
  t.root.scale.setScalar(t.size);
  if(t.stage===1&&time-t.arrived>(onScreen(toyChest.localToWorld(V(0,.6,0)),.95)?45:2.5)){release(t)}
  if(t.stage===1){
   t.root.position.copy(chestSeat());t.root.position.y+=.03*abs(sin(time*7))*ease(sin(time*1.3)*3);
   t.root.rotation.set(0,.88+.08*sin(time*1.7),.05*sin(time*7)*ease(sin(time*1.3)*3));
  }else{
   placeHome(t);
   if(t.stage===2&&t.hop>-99){
    const a=ease((time-t.hop)/1.25),to=t.root.position.clone();
    if(a<1){
     t.root.position.lerpVectors(t.from,to,a);t.root.position.y+=1.25*sin(PI*a);
     t.root.rotation.y=mix(.88,homeSpot(t.kind)[2],a)+tau*a;
    }
   }
  }
  pose(t,time,zoom,focus);
  if(t.tail)t.tail.rotation.set(.1*sin(time*1.7+t.i),.25*sin(time*1.1+t.i)*(t.awake?1:.3),0);
  if(t.hitPart)t.u.contact.value.copy(t.hitPart.localToWorld(t.hitLocal.clone()))
 }
 // The lid of the toy box rattles while somebody is waiting inside.
 chestCue=friends.some(t=>t.stage===1)?1:0;
 if(lidRest.w===1&&lidRest.x===0)lidRest.copy(chestLid.quaternion);
 const shake=chestCue*(.05*sin(time*19)*ease(sin(time*1.3)*3)-.08);
 chestLid.quaternion.copy(lidRest).multiply(lidTurn.setFromAxisAngle(xAxis,shake));
}
// Everyone greets the newcomer: they turn, hop and wave while the room lights up.
function welcomeFrame(){
 const a=time-welcomeAt;
 if(a>5.6||!inRoom())return 0;
 const k=ease(a/.5)*ease((5.6-a)/.8),target=welcomeFor?welcomeFor.root.position:null;
 for(const t of everyone){
  if(!t.awake||!t.root.visible||t===welcomeFor)continue;
  const hop=abs(sin(a*5.2+t.i*.7));
  t.body.position.y+=.12*hop*k;
  if(target){
   const d=target.clone().sub(t.root.position);
   t.root.rotation.y=mix(t.root.rotation.y,Math.atan2(d.x,d.z)*.55,k);
  }
  for(let j=0;j<2;j++)t.arms[j].rotation.z+=(2*j-1)*k*(1.1+.45*sin(a*9+j*2+t.i));
  t.head.rotation.x-=.15*k;
 }
 if(welcomeFor){
  const s=ease(a/1.4);
  welcomeFor.root.rotation.y+=tau*s*(a<1.4?1:0);
  welcomeFor.body.position.y+=.18*abs(sin(a*4))*k;
  for(let j=0;j<2;j++)welcomeFor.arms[j].rotation.z+=(2*j-1)*k*1.3;
 }
 return k
}
function shadowsFrame(){
 if(!inRoom())return;
 for(const t of toys){
  const p=t.root.position;
  common.homes.value[t.i].set(p.x,p.z,t.root.visible&&p.y<.15?1:0);
 }
 for(const t of friends){
  const p=t.root.position,f=common.friendFeet.value[t.kind];
  f.set(p.x,p.z,1/t.root.scale.x,t.root.visible&&t.stage>1&&p.y<.15?1:0);
  common.friendStance.value.setComponent(t.kind,t.u.awake.value);
 }
}
function roomLife(){
 friendFrame();
 const cheer=welcomeFrame();
 wonderFrame(cheer);
 shadowsFrame();
 remember();
}
function roomDust(now){
 const a=now-welcomeAt;
 if(a<5.6&&inRoom()){
  const c=welcomeFor?welcomeFor.root.position:V(0,0,.6),k=ease(1-a/5.6);
  for(let j=0;j<420;j++){
   const f=(j*.618034+a*.45)%1,ang=j*2.39+a*1.6,r=.35+f*(welcomeFor?1.1:3.2);
   emit(c.x+r*sin(ang),.08+f*2.1*(1-f)*2+.2*sin(j),c.z+r*cos(ang)*.8,(.004+.006*sin(j*7)**2)*k,jewels[j%12],3+4*sin(j+a*5)**8,j%9===0)
  }
 }
 wonderDust(now)
}
// Touches in the room that are not plain strokes on a sleeping toy.
function roomTouch(best,point,x,y){
 if(!inRoom())return false;
 quietFrom=time;
 const near=(p,rx,ry)=>{
  const q=p.clone().project(camera),d=-p.clone().applyMatrix4(camera.matrixWorldInverse).z;
  const k=d/camera.projectionMatrix.elements[5];
  return ((2*x-1-q.x)*k*camera.aspect/rx)**2+((1-2*y-q.y)*k/ry)**2<=1
 };
 if(best&&best.i>2&&best.stage===1){release(best);return true}
 if(best)return wonderTouchToy(best,point,near);
 const waiting=friends.find(t=>t.stage===1);
 if(waiting&&near(toyChest.localToWorld(V(0,.6,0)),1.05,.65)){release(waiting);return true}
 return wonderTouch(x,y,near)
}
function where(name){
 const p=wonderAnchor(name)??(name==='chest'?toyChest.localToWorld(V(0,.6,0)):
  /^friend\d$/.test(name)?friends[+name[6]].head.getWorldPosition(V()):
  /^toy\d$/.test(name)?toys[+name[3]].head.getWorldPosition(V()):null);
 if(!p)return null;
 scene.updateMatrixWorld(true);
 const q=p.clone().project(camera);
 return [(q.x+1)/2,(1-q.y)/2]
}
function roomState(){
 const extra=residentsAwake(),aloft=inFlight()?friends.filter(t=>t.root.visible).map(t=>[t.i,-1]):[];
 return {awake:awake+extra,guests:inParty()?toys.filter(t=>t.root.visible).length+friends.filter(t=>t.root.visible).length:0,
  riders:inFlight()?toys.filter(t=>t.root.visible).map(t=>[t.i,styles[t.i].color]).concat(aloft):[],
  friends:friends.map(t=>t.stage),night:nights,welcomes,...wonderState()}
}
// Memory between visits. Nothing is stored but what the child made happen.
function snapshot(){
 return {v:1,night:nights,awake:toys.filter(t=>t.awake).map(t=>t.i),friends:friends.map(t=>t.stage===3?3:t.stage>0?1:0),
  clothes:clothes.slice(),customized:customized.slice(),served,flowers:blossoms.slice(),pegasus:unbound>=0,...wonderMemory()}
}
function remember(){
 if(time-savedAt<.5)return;
 savedAt=time;
 const s=JSON.stringify(snapshot());
 if(s===lastSaved)return;
 lastSaved=s;
 try{localStorage.setItem(memoryKey,s)}catch(e){}
}
function restore(){
 restored=true;
 let d=null;
 try{d=JSON.parse(localStorage.getItem(memoryKey)||'null')}catch(e){}
 if(!d||d.v!==1)return;
 nights=(d.night|0)+1;
 for(const i of d.awake||[])if(toys[i]){toys[i].start=-30;toys[i].awake=true}
 (d.clothes||[]).forEach((c,i)=>{if(i<3)clothes[i]=c});
 (d.customized||[]).forEach((c,i)=>{if(i<3)customized[i]=!!c});
 served=d.served|0;
 blossoms=(d.flowers||[]).slice();
 if(d.pegasus)unbound=-100;
 const prev=friends.filter((t,k)=>(d.friends?.[k]|0)===3);
 for(const t of prev){t.stage=3;t.start=-30;t.awake=true;t.root.visible=true;placeHome(t)}
 // A newcomer the child already found waits again in the toy box.
 friends.forEach((t,k)=>{if((d.friends?.[k]|0)===1)t.stage=0});
 nightGift=true;
 restoreWonders(d);
 if(d.awake?.length){welcomeAt=1.1;welcomeFor=null;welcomes++}
 lastSaved=JSON.stringify(snapshot())
}
// Residents who are awake come along to the tea party and onto the flying rug.
const partySpots=[[-1.16,-.66,.42,0x9cc6ea],[2.95,.28,-.78,0xf5a9bd],[1.88,1.12,-.6,0xc7a6ee]];
const friendCushions=partySpots.map(([x,z,a,c],k)=>{const b=cushion(tea,x,z,.4,.2,c);merge(b);b.visible=false;return b});
let friendsAloft=false;
function sitPose(t,cheers){
 const breath=sin(time*2.5+t.i);
 t.body.position.y=.014*breath;t.body.rotation.set(.017*breath,0,.03*sin(time*1.6+t.i));
 t.head.rotation.set(-.1+.057*breath-.145*cheers,.1*sin(time*1.15+t.i),.09*sin(time*1.97+t.i));
 for(let j=0;j<2;j++){
  const s=j*2-1;
  t.legs[j].position.y=.205;t.feet[j].position.set(.235*s,.153,.421);t.feet[j].rotation.x=-.38;
  t.arms[j].rotation.set(-.81-.73*cheers-.12*breath,0,s*(.62+.16*sin(time*1.6+t.i)))
 }
}
function lateLife(){
 const party=sceneName==='party',flying=inFlight();
 if(flying!==friendsAloft){
  friendsAloft=flying;
  for(const t of friends)t.root.traverse(o=>{
   if([roomMaterial,eventMaterial,outdoor].includes(o.material))o.material=flying?outdoor:inParty()?eventMaterial:roomMaterial
  })
 }
 friendCushions.forEach((b,k)=>b.visible=friends[k].stage===3);
 const list=friends.filter(t=>t.stage===3);
 for(let k=0;k<3;k++)if(flying)skyUniforms.seatsSky.value[3+k].z=0;
 if(!party&&!flying)return;
 const wave=time-stir,cheers=party?ease(wave/.72)*ease((3.7-wave)/1.26):ease(1-(time-sown)/4);
 list.forEach((t,j)=>{
  t.root.visible=true;t.root.scale.setScalar(t.size);
  pose(t,time,0,-1);sitPose(t,cheers);
  if(party){
   const [x,z,a]=partySpots[t.kind];
   t.root.position.set(x,.2,z);t.root.rotation.set(0,a+.06*sin(time*1.6+t.i),0);
   common.friendFeet.value[t.kind].set(x,z,1/(t.size*1.25),1);
  }else{
   const near=sceneName==='carpet',x=(j-(list.length-1)/2)*.98-(near?.34:.2),z=.64+.03*j;
   t.root.position.copy(rug.localToWorld(V(x,.083+clothY(x,z),z)));
   t.root.rotation.set(0,.512+.087*sin(time*1.5+t.i),0);
   t.root.scale.setScalar(t.size*.93);
   skyUniforms.seatsSky.value[3+t.kind].set(x,z,1);
  }
  t.root.updateMatrixWorld();
  for(const [f,n] of t.furs)f.setDrawRange(0,12*Math.ceil(n*(party?.068:sceneName==='carpet'?.174:.08)))
 });
 if(party)for(const t of friends)if(t.stage!==3)common.friendFeet.value[t.kind].w=0
}
