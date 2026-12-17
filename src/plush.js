const toys=[], standard=(color,roughness,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,envMapIntensity:1.45});
const glass=standard(0x361c1b,.136,.24),thread=0x421e25;
const skinVS=`
 varying vec3 P,N,L;varying vec3 locks;
 uniform float clock;
 uniform vec3 contact;
 uniform float magic,age;
 #ifdef PILE
 attribute vec3 root,axis,lean; attribute vec2 tuft;
 #endif
 void main(){
  vec3 p=position,n=normal;
  locks=vec3(0.);
  #ifdef PILE
   n=axis;
   vec3 A=normalize(cross(n,vec3(.35,.96,.14))),B=cross(n,A);
   vec3 base=(modelMatrix*vec4(root,1.)).xyz;
   float r=distance(contact,base),wind=sin(dot(root,vec3(13.,4.,9.))+clock*3.);
   float wave=magic*sin(27.*r-age*9.)*exp(-r*2.25);
   vec3 curl=lean+(.092*wind+.88*wave)*A+.64*wave*B;
   p=root-.003*n+tuft.x*((n+curl)*position.z+.082*(A*position.x+B*position.y));
   locks=vec3(position.z,tuft.y,wave);
  #endif
  L=p;P=(modelMatrix*vec4(p,1.)).xyz;N=normalize((vec4(normalMatrix*n,0.)*viewMatrix).xyz);
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`;
const skinFS=`
 varying vec3 P,N,L;varying vec3 locks;
 uniform vec3 color,contact;uniform float pileOn,magic,clock,age,face,awake,nearView,aloft;
 uniform sampler2D grain;
 void main(){
  vec3 n=normalize(N),v=normalize(cameraPosition-P);
  vec2 uv=vec2(L.x*(1.+.59*L.y),L.y)+L.z*vec2(.12,.28);
  float rg=texture2D(grain,uv*.73).g-.5;
  float fuzz=texture2D(grain,uv*.4).r-.5;
  float strands=rg*.61+fuzz*.39;
  float fibre=texture2D(grain,vec2(uv.x+.013*sin(uv.y*21.),uv.y)*vec2(1.19,.53)).g-.5;
  strands+=.19*fibre;
  vec3 c=color;
  float occ=smoothstep(-.021,.258,P.y)*.79+.21;
  occ*=.67+.33*smoothstep(-.89,.11,n.y);
  if(face>.5){
   vec2 p=vec2(abs(L.x),L.y);
   float cheek=length((p-vec2(.258,-.096))*vec2(8.,12.));
   c=mix(c,vec3(1.,.31,.24),.47*exp(-cheek*cheek)*smoothstep(.04,.252,L.z));
   occ*=1.-.44*exp(-180.*dot(p-vec2(.187,.032),p-vec2(.187,.032)))*step(.0,L.z);
  }
  float d=length(P-contact);
  float spread=.027+min(.35,age*.154),edge=exp(-56.*abs(d-spread));
  float flow=sin(P.y*46.+P.x*15.+age*2.)*.008;
  float stain=(1.-smoothstep(spread-.13,spread+.042,d+flow))*exp(-3.05*d);
  float k=magic*(stain+edge*.21)*step(.5,face+pileOn);
  float tint=dot(P,vec3(9.,6.,-3.))+d*11.-age*1.5+strands;
  vec3 rainbow=.55+.45*cos(tint+vec3(0.,4.1,2.1));
  c=mix(c,c*.27+rainbow*.86,min(.71,k*.79));
  float nv=abs(dot(n,v));
  float moon=max(0.,dot(n,normalize(vec3(-.65,.71,-.66)))+.195);
  float key=max(0.,dot(n,normalize(vec3(.84,.5,.47)))+.22);
  float rim=pow(1.-nv,3.);
  vec3 blue=vec3(.44,.68,1.42),warm=vec3(1.,.516,.254);
  vec3 light=vec3(.167,.127,.151)+blue*(.11+1.01*moon*moon)+warm*key*key*(.34+.215*nearView+magic*.097);
  light+=rim*(.18+.35*locks.x)*(blue*(moon+.17)*1.85+warm*key*.87);
  vec3 rgb=c*light*(.96+.54*strands)*occ;
  rgb+=rim*(blue*moon+warm*key)*(.085+.082*locks.x);
  rgb+=rainbow*k*(.08+locks.x*.41)+vec3(1.7,.81,.31)*edge*k*(.04+locks.x);
  rgb*=1.+locks.y*.46+locks.x*.17;
  rgb+=awake*warm*.064;
  rgb+=warm*.032*max(0.,n.x)*smoothstep(.41,.78,P.y);
  if(aloft>.5){
   float halo=max(0.,dot(n,vec3(.61,.58,-.54)));
   rgb+=warm*(.14+.57*rim+locks.x*.56)*halo;
   rgb+=k*rainbow*(.36+locks.x*.57);
  }
  gl_FragColor=vec4(rgb,1.);
 }`;
function surface(t,g,color,face,pile){
 return new T.ShaderMaterial({uniforms:{...common,...t.u,color:val(C(color)),pileOn:val(+pile),face:val(+face)},defines:pile?{PILE:1}:{},vertexShader:skinVS,fragmentShader:skinFS})
}
function plush(t,parent,color,xyz,radii,count,len,face=false,warp=null,curl=0){
 let [a,b,c]=radii;
 function shape(p){
  if(warp)warp(p);
  if(face){
   let r=abs(p.x),y=p.y;
   p.x*=1.025-.135*y-.066*y*y;
   if(p.z>0){
    p.z+=p.z*(.218*exp(-6*r*r-7*(y+.245)**2)+.105*exp(-8*(r-.49)**2-11*(y+.33)**2)-.087*exp(-33*(r-.425)**2-35*(y-.12)**2));
   }
  }
  p.x*=a;p.y*=b;p.z*=c;
 }
 const geo=alter(new T.SphereGeometry(1,face?54:21,face?38:15),shape);
 const o=mesh(parent,geo,surface(t,parent,color,face,false),...xyz);
 t.parts.push(o);
 if(!count)return o;
 let r=[],n=[],l=[],f=[];
 const v=V(),normal=V(),flow=V();
 for(let i=0;i<count;i++){
  let y=rnd(-1,1),h=sqrt(1-y*y),phi=tau*rand();
  v.set(h*sin(phi),y,h*cos(phi));
  normal.set(v.x/a,v.y/b,v.z/c).normalize();
  shape(v);
  let s=face?1-ease(1-Math.hypot(abs(v.x)-.19,v.y-.035)/.122)*.89:1;
  if(face&&v.z>0){
    if(v.y<-.066&&v.y>-.191&&abs(v.x)<.148)s*=.14;
    if(v.y>.082&&v.y<.18&&abs(v.x)<.245)s*=.18;
   }
  flow.set(v.x*1.15+.18*sin(v.y*22)+rnd(-.31,.31),-.81+rnd(-.24,.24),rnd(-.37,.39));
  // Wool: each tuft leans its own way, without extra draws from the shared sequence.
  if(curl)flow.lerp(V(sin(i*12.99+v.y*31),cos(i*7.13+v.x*17),sin(i*3.71+v.z*23)),curl);
  flow.addScaledVector(normal,-normal.dot(flow));
  let length=len*rnd(.52,1.34)*s,light=rnd(-.54,.54);
  for(let j=0;j<4;j++){
   r.push(v.x,v.y,v.z);n.push(normal.x,normal.y,normal.z);l.push(flow.x,flow.y,flow.z);f.push(length,light)
  }
 }
 // Each tuft is a closed tetrahedron with a triangular root and free tip.
 let fur=new T.BufferGeometry();
 const tip=new Float32Array(count*12),indices=new Uint32Array(count*12);
 for(let i=0;i<count;i++){
  let a=4*i;
  tip.set([1,0,0,-.5,.866,0,-.5,-.866,0,0,0,1],i*12);
  indices.set([a,a+1,a+3,a+1,a+2,a+3,a+2,a,a+3,a+2,a+1,a],i*12);
 }
 fur.setAttribute('position',new T.BufferAttribute(tip,3));
 fur.setIndex(new T.BufferAttribute(indices,1));
 for(let [key,arr,k] of [['root',r,3],['axis',n,3],['lean',l,3],['tuft',f,2]])fur.setAttribute(key,new T.BufferAttribute(new Float32Array(arr),k));
 fur.boundingSphere=new T.Sphere(V(),max(a,b,c)*1.45);
 
 const hairs=mesh(o,fur,surface(t,parent,color,face,true));
 hairs.raycast=()=>{};
 t.furs.push([fur,count]);return o;
}
function makeToy(i){
 const bunny=i===0,bear=i===1,ele=i===2;
 const col=[0xf9dcc1,0xc78049,0x91b6d5][i],inside=[0xf59999,0xf5c188,0xf0bdba][i];
 const root=group(scene,(i-1)*1.17,0,0),body=group(root),head=group(body,0,1.014,.036);
 let t={i,root,body,head,parts:[],furs:[],arms:[],ears:[],feet:[],legs:[],eyes:[],start:-100,last:-100,awake:false,
 u:{contact:val(V()),age:val(99),magic:val(0),awake:val(0)}};
 root.scale.setScalar([.99,1.09,.88][i]);toys.push(t);
 const fluff=(...p)=>plush(t,...p);
 const size=ele?.384:.429;
 fluff(head,col,[0,0,0],[size,.384,.36],bunny?36000:21500,bear?.023:.029,true);
 fluff(body,bear?0x568ac1:col,[0,.511,0],[.328,.414,.281],7800,bear?.013:.031,false,p=>{p.x*=1-.193*p.y;p.z*=1-.193*p.y});
 t.trim=group(body);
 if(bear){
  for(let a of [.331,.74]){
   let r=ring(t.trim,night,0,a,0,a<.5?.32:.264,.031,2);r.rotation.x=PI/2;r.scale.y=.87;
  }
  star(t.trim,0xffd184,0,.514,.293,.129,2,.21)
 }else{
  if(ele)fluff(body,cream,[0,.426,.192],[.219,.252,.109],1900,.016);
  const bow=group(t.trim,0,.691,.321);bow.rotation.z=-.124;
  const bc=ele?0xec9262:0xe79287;
  for(let s of [-1,1]){
   let wing=fluff(bow,bc,[s*.09,0,0],[.105,.072,.043],0,0,false,p=>{
    p.y*=1+.47*p.x*s;p.z*=1-.4*cos(5*p.y);
   });wing.rotation.z=s*.16;
   box(bow,bc,s*.067,-.091,-.012,.073,.18,.035,.016,2).rotation.z=.54*s;
   line(bow,inside,[[s*.022,0,.033],[s*.073,.012,.04],[s*.146,.012,.034]],.004,2)
  }
  oval(bow,bc,0,0,.037,.043,.051,.037);
 }
 for(let s of [-1,1]){
  let leg=fluff(root,col,[s*.18,.262,.012],[.139,.233,.143],970,.019);
  t.legs.push(leg);
  let foot=group(root,s*.254,.182,.218);t.feet.push(foot);
  fluff(foot,col,[0,0,0],[.179,.202,.245],3350,.021);
  fluff(foot,inside,[0,0,.18],[.129,.15,.073],750,.012);
  foot.rotation.y=s*.176;
  let arm=group(body,s*.283,.62,0);t.arms.push(arm);
  fluff(arm,col,[0,-.159,0],[.134,.227,.135],3380,.026);
  if(bear)fluff(arm,0x568ac1,[0,-.075,0],[.143,.169,.148],1060,.011);
  let ear=group(head,s*(bunny?.255:bear?.312:.394),bunny?.222:bear?.29:.049,-.055);t.ears.push(ear);
  if(bunny){
   let fn=p=>{p.x*=1+.24*p.y;p.z+=.71*p.y*p.y};
   fluff(ear,col,[0,.298,0],[.148,.422,.103],12500,.032,false,fn);
   fluff(ear,inside,[0,.319,.088],[.099,.324,.041],3250,.015,false,p=>{p.x*=1+.28*p.y;p.z+=1.48*p.y*p.y})
  }else{
   let a=ele?.231:.157,b=ele?.331:.157;
   fluff(ear,col,[s*.056,0,0],[a,b,.113],4420,.027,false,p=>{if(ele)p.x*=1+.14*p.y});
   fluff(ear,inside,[s*.061,0,.073],[a*.72,b*.752,.049],1130,.014)
  }
  // Closed embroidered lids and glossy inset eyes are attached to the same socket.
  const eye=group(head,s*(ele?.164:.193),.018,.305);
  eye.rotation.y=s*.52;
  const lid=group(eye),pupil=group(eye);
  t.eyes.push({lid,pupil});
  line(lid,thread,[[-.065,0,.026],[-.035,-.017,.041],[0,-.021,.045],[.035,-.017,.041],[.065,0,.026]],.0091,0);
  for(let j=0;j<3;j++)line(lid,thread,[[s*(.037+j*.011),-.016+j*.007,.041],[s*(.055+j*.012),-.022+j*.009,.044],[s*(.063+j*.011),-.018+j*.011,.041]],.0039,0,6);
  oval(pupil,glass,0,0,.024,.056,.068,.048);
  oval(pupil,glow(0xffead9,2.3),-.016,.025,.066,.011,.013,.007,13,10);
  oval(pupil,0xf5bb8e,.02,-.014,.07,.005);
  line(pupil,thread,[[-.056,.017,.051],[0,.066,.048],[.056,.018,.051]],.005,0);
  line(head,bear?walnut:0xa66c5c,[[s*.155,.127,.318],[s*.183,.142,.302],[s*.21,.14,.284]],.006,0)
 }
 if(ele){
  t.trunk=group(head,0,-.08,.34);
  const geo=new T.TubeGeometry(new T.CatmullRomCurve3([V(0,0,0),V(0,-.054,.119),V(.012,-.218,.16),V(.064,-.328,.203),V(.132,-.31,.263)]),32,.126,18);
  const p=geo.attributes.position,u=geo.attributes.uv;
  for(let j=0;j<p.count;j++){
   let a=u.getX(j),q=V().fromBufferAttribute(p,j).addScaledVector(V().fromBufferAttribute(geo.attributes.normal,j),-.074*a+.003*sin(49*a));
   p.setXYZ(j,...q)
  }
  mesh(t.trunk,geo,surface(t,null,col,false,false));oval(t.trunk,col,.132,-.31,.263,.054,.052,.053);
 }else{
  const snout=bear?.079:0;
  if(bear)fluff(head,0xffd6a4,[0,-.083,.375],[.205,.146,.098],2450,.013);
  const nose=fluff(head,bear?0x4b201c:0xec827d,[0,-.049,.429+snout*.57],[bear?.077:.058,bear?.05:.039,.035],0,0,false,p=>{p.x*=1+.47*p.y});
  t.nose=nose;
  line(head,thread,[[0,-.06,.432+snout*.56],[0,-.109,.44+snout*.51],[0,-.126,.433+snout*.52]],.0063,0);
  for(let s of [-1,1])line(head,thread,[[0,-.122,.445+snout*.52],[s*.027,-.152,.429+snout*.61],[s*.066,-.157,.419+snout*.71],[s*.102,-.133,.411+snout*.71]],.0063,0)
 }
 return t
}
captureEnvironment();
for(let i=0;i<3;i++)makeToy(i);
function pose(t,now,zoom,focus){
 let {root,body,head,i}=t,a=now-t.start,hit=now-t.last,active=t.start>-99;
 let stretch=active?ease((a-1.34)/2.25):0,up=active?ease((a-2.46)/1.52):0;
 let joy=t.awake?ease(1-hit/2):0,breathe=sin(now*2.24+i*1.2);
 t.u.magic.value=active?(.48+.52*ease(hit*5))*ease((5.31-hit)/3.29):0;
 t.u.age.value=max(0,hit);t.u.awake.value=up;
 let view=focus===i?zoom:0;
 body.position.y=.008*breathe+.243*up+.036*stretch*sin(now*3.4+i)+joy*.084*abs(sin(hit*6));
 body.rotation.set(.072*(1-up)+.013*breathe,0,(up*.062+joy*.109)*sin(now*3+i));
 head.rotation.set(.094-.194*stretch+.029*breathe,-.065*(i-1)-view*.202+.081*sin(now*1.28)*stretch,
  (i===0?.189:-.11)*(1-stretch)+.098*sin(now*2.4+i)*stretch+.073*sin(now*1.21)*view);
 if(t.nose)t.nose.scale.y=1+.07*sin(5*now);
 if(t.trunk)t.trunk.rotation.z=.124*sin(now*2.54)+stretch*.456;
 for(let j=0;j<2;j++){
  let s=2*j-1,ear=t.ears[j];
  let lift=active?ease((a-.37-j*.28)/1.46):0;
  ear.rotation.z=i===0?-s*(2.61-(j?2.19:.727)*lift+.043*breathe+.132*stretch*sin(now*4+j)):s*(-.21+.053*breathe+stretch*.24*sin(5*now));
  ear.rotation.x=i===0?.19+.07*sin(now*2.87+j):.08;
  ear.rotation.y=i===0?s*.24:0;
  t.legs[j].position.y=.21+.143*up+joy*.037;
  t.legs[j].rotation.z=s*.136;
  t.feet[j].position.z=.274-.147*up;
  t.feet[j].position.x=s*(.254-.047*up);
  t.feet[j].position.y=.183+.021*up;
  t.feet[j].rotation.x=-.31+.88*up;
  t.arms[j].rotation.set(-.48+.19*up,0,s*(.51+.039*breathe+stretch*(.78+.332*sin(now*4.04+j))+joy*.68));
  let open=active?ease((a-1.36)/.93)*(1-exp(-100*((a+i*.73)%4.6-3.58)**2)):0;
  let {lid,pupil}=t.eyes[j];pupil.scale.y=max(.001,open);pupil.visible=open>.09;lid.visible=open<.24;
 }
 for(let [fur,total] of t.furs)fur.setDrawRange(0,12*Math.ceil(total*(.125+.875*view)));
}
