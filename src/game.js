let autoAt=-100,manual=false,castle=0,awake=0,zoom=0,focus=0,sceneName='room',time=0,epoch,prev,fps=0;
function view(){
 if(inFlight())return flightView();
 if(inParty())return partyView();
 const aspect=camera.aspect,who=everyone[focus],x=who.root.position.x;
 let height=min(10.8,5.48*max(1,1.78/aspect)**.58);
 let y=mix(1.67,1.143+.125*ease((time-who.start-2.45)/1.45)*Number(who.start>-99),zoom);
 camera.position.set(mix(0,x-.438,zoom),mix(2.52,1.268,zoom),mix(9.2,2.584,zoom));
 camera.lookAt(mix(0,x-.073,zoom),y,0);
 if(who.i>2&&zoom>0){
  // Smaller residents sit further forward: keep the same framing, scaled to them.
  const k=who.root.scale.x,z=who.root.position.z,b=zoom*(1-k);
  camera.position.set(mix(0,x-.438*k,zoom),mix(2.52,1.268*k+.1,zoom),mix(9.2,2.584*k+.25+z,zoom));
  camera.lookAt(mix(0,x-.073*k,zoom),mix(1.67,(y-.08)*k,zoom)+b*.02,mix(0,z,zoom));
 }
 camera.fov=mix(360/PI*Math.atan(height/18.5),(42.13+2*ease((time-who.start-1.9)/1.16)*Number(who.start>-99))*max(1,.762/aspect),zoom);
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
}
function goScene(name){
 if(!['room','close','party','dressup','sky','carpet'].includes(name))return;
 if(!inParty())entered=time;
 if(!inFlight())startedFlight=time;
 manual=true;autoAt=-100;focus=0;sceneName=name;zoom=+(name==='close'||name==='dressup');
 if(inParty())prepareParty();
 view()
}
const ray=new T.Raycaster();
let audio,lastNote=-1;
function chime(index){
 if(!audio||time-lastNote<.164)return;
 lastNote=time;
 for(let j=0;j<3;j++){
  const node=audio.createOscillator(),env=audio.createGain(),s=audio.currentTime+j*.131;
  node.frequency.value=[523.25,659.25,784,987.77,1174.66][index+j];
  env.gain.setValueAtTime(.001,s);env.gain.exponentialRampToValueAtTime(.052,s+.029);env.gain.exponentialRampToValueAtTime(.0001,s+1.72);
  node.connect(env).connect(audio.destination);node.start(s);node.stop(s+1.8)
 }
}
function enchant(t,p,move){
 let first=t.start<=-99;
 if(first)t.start=time;
 if(time-t.last>.26)t.last=time;
 t.hitPart=t.parts.reduce((a,b)=>a.getWorldPosition(V()).distanceTo(p)<b.getWorldPosition(V()).distanceTo(p)?a:b,t.head);
 t.hitLocal=t.hitPart.worldToLocal(p.clone());
 t.u.contact.value.copy(p);
 if(move&&!manual&&zoom<.2&&(first||t.awake)&&time-autoAt>1.1){autoAt=time;focus=t.i}
 if(t.awake){
  for(let other of everyone)if(!other.awake&&other.start<=-99&&other.root.visible&&(other.i<3||other.stage===2)){
   let src=t.head.getWorldPosition(V()),dst=other.head.getWorldPosition(V());
   for(let j=0;j<27;j++){
    let a=j/26,q=src.clone().lerp(dst,a);q.y+=sin(a*PI)*.56;
    trail(q,1)
   }
   break;
  }
 }
 chime(t.i)
}
function trail(p,n){
 for(let j=0;j<n;j++)trails.push({at:time,x:p.x,y:p.y,z:p.z+.041,dx:rnd(-.29,.29),dz:rnd(-.16,.31),c:pick(jewels)});
 if(trails.length>620)trails.splice(0,trails.length-620)
}
function stroke(points){
 if(!Array.isArray(points))return;
 if(!dragging)acted=combing=false;
 scene.updateMatrixWorld(true);camera.updateMatrixWorld();
 for(let item of points){
  let x=item.x??item[0],y=item.y??item[1];
  if(!Number.isFinite(x+y))continue;
  if(x>1||y>1){x/=innerWidth;y/=innerHeight}
  ray.setFromCamera(new T.Vector2(2*x-1,1-2*y),camera);
  if(inFlight()){flightTouch(x,y);continue}
  if(partyTouch(x,y))continue;
  let best=null,point=null,d=Infinity;
  for(let t of everyone){
   if(t.i>2&&!t.root.visible)continue;
   let hit=ray.intersectObjects(t.parts,false)[0];
   if(hit&&hit.distance<d){d=hit.distance;best=t;point=hit.point}
  }
  // Residents, furniture, the castle and gifts answer before the near-miss search.
  if(roomTouch(best,point,x,y))continue;
  if(!best){
   let distance=Infinity;
   for(let t of toys){
    let p=t.head.getWorldPosition(V()),q=ray.ray.closestPointToPoint(p,V());
    q.y=max(p.y-.8,min(p.y+.39,q.y));
    let r=ray.ray.distanceToPoint(V(p.x,q.y,p.z));
    if(r<.55&&r<distance){best=t;distance=r;point=q;point.z+=.285}
   }
  }
  if(!best&&zoom>.8){
   best=everyone[focus];point=best.head.getWorldPosition(V()).add(V(0,.24,.19))
  }
  if(best)enchant(best,point,true);
  trail(point||ray.ray.at(camera.position.z,V()),14);
 }
}
let dragging=false;
let lastPoint;
function trace(x,y){
 if(lastPoint){
  const [a,b]=lastPoint,steps=Math.min(24,Math.ceil(Math.hypot(x-a,y-b)*26));
  for(let j=1;j<steps;j++)stroke([[mix(a,x,j/steps),mix(b,y,j/steps)]])
 }
 lastPoint=[x,y];stroke([lastPoint])
}
function touch(e){
 trace(e.clientX/innerWidth,e.clientY/innerHeight)
}
canvas.onpointerdown=e=>{
 lastPoint=null;dragging=true;acted=combing=false;canvas.setPointerCapture(e.pointerId);
 if(!audio&&window.AudioContext)audio=new AudioContext();
 if(audio?.state==='suspended')audio.resume();
 if(manual&&!inParty()&&!inFlight()){manual=false;if(zoom)autoAt=time-1}
 touch(e)
};
canvas.onpointermove=e=>{if(dragging)touch(e)};
canvas.onpointerup=canvas.onpointercancel=()=>dragging=false;
let sampleStart,frames=0;
function frame(ms){
 epoch??=ms;
 time=(ms-epoch)*.001;
 if(prev!==undefined)fps=mix(fps,1000/max(1,ms-prev),fps?.14:1);
 prev=ms;
 sampleStart??=performance.now();
 if(++frames===12){
  let elapsed=performance.now()-sampleStart;
  // Reduce fill cost only when successive frames miss the interactive budget.
  let next=elapsed>690?max(.6,pixelScale-.2):elapsed<235?min(1,pixelScale+.1):pixelScale;
  if(next!==pixelScale){pixelScale=next;resize()}
  frames=0;sampleStart=performance.now()
 }
 if(!restored)restore();
 if(!inFlight()&&!inParty()&&time>=14&&!toys.some(t=>t.start>-99)){
  const t=toys[0];enchant(t,t.head.getWorldPosition(V()).add(V(-.14,.264,.14)),true)
 }
 if(!manual&&!inParty()&&!inFlight()){
  const dt=time-autoAt;
  zoom=ease(dt/.91)*(1-ease((dt-4.13)/1.31));sceneName=zoom>.5?'close':'room'
 }
 awake=0;castle=0;
 for(let t of toys){
  if(t.start>-99){
   t.awake=time-t.start>=2.44;
   if(t.awake)awake++;
   castle+=ease((time-t.start-5.28)/2.64)/3
  }
 }
 common.aloft.value=+inFlight();common.clock.value=time;common.nearView.value=zoom;common.rise.value=castle;
 buildCastle(castle);setStage();flightStage();view();
 for(let t of toys){
  pose(t,time,zoom,inParty()?guest:focus);
  if(t.hitPart)t.u.contact.value.copy(t.hitPart.localToWorld(t.hitLocal.clone()))
 }
 roomLife();
 common.shine.value=max(...toys.map(t=>t.u.magic.value),wonderShine());
 if(inParty())partyFrame();
 if(inFlight())flightFrame();
 lateLife();
 sparkles(time);
 if(inFlight())draw(sceneName==="sky"?.089:.167,camera.position.distanceTo(V(0,.56,0)));
 else if(inParty()){
  const detail=sceneName==='dressup';
  if(detail)reflectRoom();
  for(let t of toys)for(let [f,n] of t.furs)f.setDrawRange(0,12*Math.ceil(n*(detail&&guest===t.i?.354:.068)));
  draw(detail?.76:mix(.19,.43,ease(camera.aspect-.65)),detail?3.65:6.38)
 }else draw(zoom,2.57);
 requestAnimationFrame(frame)
}
window.__toybox={state:()=>({fps,errorCount,dust:points.count+flares.count,awake,castle,scene:sceneName,guests:inParty()?toys.filter(t=>t.root.visible).length:0,served,clothes:clothes.slice(),guest,
 riders:inFlight()?toys.filter(t=>t.root.visible).map(t=>[t.i,styles[t.i].color]):[],
 pegasus:unbound>=0,flowers:blossoms.slice(),...roomState()}),goScene,stroke,where};
view();requestAnimationFrame(frame)
