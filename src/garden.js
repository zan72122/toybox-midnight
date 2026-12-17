// The sky shares the room's HDR targets, probe format, fibre noise and solid dust.
const inFlight=()=>sceneName==='sky'||sceneName==='carpet';
const heaven=group(),gardens=[],hills=group(heaven),moonBall=group(heaven),sill=group(heaven),folio=group(sill);
heaven.visible=false;
let vault;
const skyUniforms={launch:val(1),...common,islandLight:val(grids[2]),gardenMix:val(1),moonPos:val(moonBall.position),
 sprout:val(0),petals:val(C(silk[0])),seatsSky:val([V(),V(),V(),V(),V(),V()])};
const skyVS=`
 attribute vec4 dye;
 varying vec3 P,N,L;
 varying vec4 ink;
 uniform float clock;
 void main(){
  ink=dye;L=position;
  vec3 q=position;
  if(ink.a==14.)q.x+=.012*sin(q.y*5.+clock*3.+q.z*13.);
  P=(modelMatrix*vec4(q,1.)).xyz;
  N=normalize((vec4(normalMatrix*normal,0.)*viewMatrix).xyz);
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`;
const skyFS=`
 precision highp sampler3D;
 varying vec3 P,N,L;
 varying vec4 ink;
 uniform float clock,gardenMix,sprout;
 uniform vec3 moonPos,petals;
 uniform sampler3D islandLight;
 uniform sampler2D grain;
 float grainAt(vec2 p){return texture2D(grain,p/512.).r;}
 float fb(vec2 p){
  float a=0.;
  for(int i=0;i<5;i++){a+=grainAt(p)*exp2(-float(i));p=mat2(1.74,1.21,-1.21,1.74)*p;}
  return a-.96;
 }
 void main(){
  vec3 n=normalize(N),v=normalize(cameraPosition-P),c=ink.rgb;
  vec3 moon=normalize(moonPos-cameraPosition);
  float d=length(moon+v);
  float edge=pow(1.-clamp(dot(n,v),0.,1.),3.);
  vec2 uv=L.xy+L.z*vec2(.37,.77);
  #ifdef SPACE
   vec2 p=-v.xy*vec2(1.,1.)/max(.38,v.z);
   float a=fb(p*9.+clock*.012),b=fb(p*45.);
   float band=exp(-abs(p.y-.54*p.x+.26+.044*a)*11.);
   float dusk=smoothstep(.08,.79,v.y+.111*a);
   c=mix(vec3(.004,.009,.04),vec3(.103,.157,.38),dusk);
   c+=vec3(.082,.064,.16)*band*(.5+a+b*.57);
   c+=vec3(.024,.046,.085)*(a*.65+b*.31);
   c+=vec3(.29,.26,.31)*exp(-d*13.)+vec3(.29,.25,.201)*exp(-d*26.);
  #elif defined(MOON)
   float a=fb(uv*4.),b=fb(uv*21.);
   c=vec3(1.28,1.04,.88)*(.84+.19*a+.29*b-.58*smoothstep(.055,.37,a+.27*b))+.79*edge;
  #elif defined(CLOUDS)
   float f=fb(uv*1.5)+.38*fb(uv*6.);
   float rim=pow(clamp(n.y*.7+edge*.47+n.x*.19+.32*f,0.,1.),3.);
   c=mix(vec3(.029,.044,.138),vec3(.168,.211,.437),.38+.29*n.y+.53*f);
   c+=rim*(vec3(.157,.11,.209)+vec3(.56,.4,.29)*exp(-d*3.));
  #else
   float m=ink.a;
   float t=grainAt(uv*183.)-.5;
   vec3 key=normalize(vec3(.65,.84,.41)),cool=vec3(.46,.68,1.26),hot=vec3(1.,.617,.32);
   float back=max(0.,dot(n,vec3(-.46,.62,-.62)));
   float k=max(0.,dot(n,key));
   float gloss=max(0.,dot(n,normalize(v+key)));
   vec3 light=vec3(.173,.153,.265)+cool*(.1+back*1.08)+hot*(.12+.92*k*k);
   #ifdef ISLAND
    vec4 bake=texture(islandLight,(L+.106*n+vec3(4.,.1,2.4))/vec3(8.,3.2,4.8));
    float w=gardenMix*smoothstep(-.2,.15,L.y);
    light=light*mix(1.,bake.a*bake.a,w)+bake.rgb*w*.86;
    light+=hot*(.74+sprout)*exp(-2.7*length(L-vec3(.15,.27,.74)));
    light*=.76+.18*sin(31.*L.x+12.*L.z)+.29*t;
    if(m==15.)c=mix(c,petals*1.12,sprout*.77);
    if(m==14.){
     float h=grainAt(vec2(L.x*77.,L.y*2.+clock*4.));
     c=vec3(.31,.68,1.)*(.26+h*h*1.62)*smoothstep(-3.4,-1.1,L.y);
    }else if(m<10.)c*=light;
    if(m==15.)c*=light+.07+.25*sprout;
    if(m==13.)c*=.45+.23*sin(6.*L.x+clock*2.)+sprout*.34;
    if(L.y<-.14)c=mix(c,vec3(.105,.166,.371),smoothstep(-.14,-3.44,L.y)*.91);
    c=mix(c,vec3(.143,.194,.416),smoothstep(16.,41.,distance(cameraPosition,P))*.81);
   #else
    #ifdef WINDOW
     vec3 delta=vec3(.08,.62,.51)-L;
     light=light*.47+hot*.79/(.54+dot(delta,delta));
     light+=hot*.44*max(0.,n.x);
     if(m==1.)c*=.79+.29*grainAt(vec2(L.x*3.,(L.y+L.z)*113.));
     if(m==2.)c*=.92+.43*t;
    #endif
    if(m<10.){
     c=c*light*(.99+.16*t)+edge*(cool*back+.38*hot)*.39;
     if(m>5.5)c+=pow(gloss,19.)*.127+edge*.14;
     if(m>6.5)c+=pow(gloss,48.)*hot*1.3+edge*.28;
     #ifdef PONY
      c+=vec3(1.,.66,.49)*pow(max(0.,dot(n,vec3(-.57,.59,.46))),3.)*.53;
      c+=edge*vec3(.49,.32,.42);
      c*=.76+.19*n.y+.06*t;
     #endif
    }else c*=1.+.17*sin(clock*2.+P.x*6.);
   #endif
  #endif
  gl_FragColor=vec4(c,1.);
 }`;
function skyPaint(defines={},vertexShader=skyVS,fragmentShader=skyFS){
 return new T.ShaderMaterial({uniforms:skyUniforms,defines,vertexShader,fragmentShader})
}
const outdoor=skyPaint(),palace=skyPaint({ISLAND:1}),ponyPaint=skyPaint({PONY:1}),casement=skyPaint({WINDOW:1});
function joinSky(g,mat=outdoor){
 merge(g);const o=g.children.at(-1);o.material=mat;return o
}
function firmament(){
 const space=skyPaint({SPACE:1});space.side=T.BackSide;
 vault=oval(heaven,space,0,0,0,44,44,44,0,48);
 oval(moonBall,skyPaint({MOON:1}),0,0,0,1,1,1,0,56);
 for(let i=0;i<394;i++){
  let x=rnd(-25,25),z=rnd(-24,-6),r=rnd(.33,1.56);
  let y=-12+.12*abs(x)+1.12*cos(x*.49+z*.14)+rnd(-1.8,.64);
  let g=oval(hills,cream,x,y,z,r*1.68,r*.82,r,0,10);
  alter(g.geometry,p=>{p.y=max(p.y,-.4*r)+.176*sin(p.x*7+p.z*3)*sin(p.y*5+p.z)})
 }
 joinSky(hills,skyPaint({CLOUDS:1}));
}
function spire(g,x,z,r,h){
 const k=12;
 cyl(g,0xffcfab,x,h*.5,z,r,h,r*1.14,0,k);
 for(let y of [.38,.82,1])cyl(g,gilt,x,y*h,z,1.17*r,r*.21,r,1,k);
 turned(g,0x4563a0,x,h,z,[[0,0],[r*1.33,0],[r*1.16,r*.4],[r*.73,r*1.22],[.013,r*3.16],[0,r*3.2]],2,k);
 oval(g,pearl,x,h+r*3.21,z,.032,.052,.032,13,6);
 for(let j=-1;j<=1;j++)for(let f of [.31,.68]){
  let a=j*1.13;
  oval(g,fire,x+r*1.05*sin(a),h*f,z+r*1.05*cos(a),r*.136,r*.4,r*.14,13,6).rotation.y=a;
 }
}
function skyCastle(g){
 box(g,0xe5ac93,0,.581,-.18,1.73,1.16,.96,.042);
 for(let i of [-1,1]){
  spire(g,i*.86,.31,.194,1.28);spire(g,i*.86,-.67,.215,1.54);
  spire(g,i*.46,-.1,.214,1.86);
  for(let j=1;j<=3;j++)oval(g,fire,i*.22*j,.715,.308,.059,.14,.052,13,7);
 }
 spire(g,0,-.28,.305,2.36);
 for(let y of [.55,1.12])box(g,ivory,0,y,-.17,1.86,.054,1.06,.01);
 oval(g,fire,0,.16,.369,.168,.34,.077,13,10);
 for(let j=0;j<5;j++)box(g,cream,0,.033*j,.8-j*.082,.46-.024*j,.047,.16,0)
}
function sakura(g,x,z,r){
 const branch=group(g,x,0,z);branch.scale.setScalar(r);
 line(branch,walnut,[[0,0,0],[-.074,.39,.08],[.024,.69,.06],[.086,1,0]],.056,0,6);
 for(let j=0;j<7;j++){
  let a=2.4*j,d=.43*sqrt(j/7),u=d*cos(a),v=d*sin(a),h=1.19-.58*d;
  line(branch,wood,[[-.061,.45,.057],[u*.76,.66,v*.64],[u,h,v]],.022,0,4);
  for(let i=0;i<9;i++){
   let q=rnd(.09,.186);
   oval(branch,pick([0xf987ac,0xfca8d3,0xd765a4,0xffcabe]),u+rnd(-.2,.2),h+rnd(-.108,.124),v+rnd(-.17,.17),q,q*.76,q,15,5)
  }
 }
}
function makeIsland(kind){
 const g=group(heaven),rich=kind<2;
 oval(g,0x38716a,0,-.125,0,2,.31,2,0,19);
 for(let i=0;i<(rich?86:44);i++){
  let a=i*2.4,r=1.84*sqrt(i/(rich?86:44)),h=(2.95-r)*rnd(.65,1.33);
  const x=r*sin(a),z=r*cos(a);
  cyl(g,pick([0x4c5686,0x323b62,0x374774,0x695a84]),x,-h/2,z,rnd(.19,.42),h,.034,0,6).rotation.z=-x*.073;
  oval(g,pick([0x498874,0x326860,0x244257]),x,.055,z,.31,rnd(.129,.32),.27,0,6);
  if(r>1.53&&i%2){
   let l=rnd(.5,1.64);
   line(g,0x225650,[[x,.14,z],[x*1.19,-.13,z*1.19],[x*1.14,-l,z*1.14]],.021,0,6);
   for(let j=0;j<7;j++)oval(g,0x4b8668,x*1.194+.05*cos(j*3),-.162-l*j/8,z*1.19,.05,.087,.036,0,5).rotation.z=.64*cos(j*3)
  }
 }
 for(let s of [-1,1]){
  sakura(g,s*1.38,.14,kind===0?.71:1.08);
  for(let i=0;i<6;i++){
   let x=s*(.88+i*.062),z=sqrt(4-x*x),l=rnd(2,3.4);
   line(g,blue,[[x,.16,z-.44],[x,.125,z-.061],[x,-.15,z+.14],[x+.018,-l,z+.257]],.043,14,9)
  }
 }
 for(let j=0;j<(rich?152:61);j++){
  let a=rnd(-2.1,2.1),r=rnd(1.24,1.97),x=r*sin(a),z=r*cos(a),y=rnd(.17,.38);
  if(j%9===0){
   cyl(g,walnut,x,.26,z,.018,.42,.022,1,5);
   oval(g,fire,x,.49,z,.066,.104,.066,13,6);
   cyl(g,gilt,x,.603,z,.008,.092,.1,1,6);
  }else{
   const col=pick([0xffbb64,0xe397d9,0x9486ff,0xf9bbca,0xf68496,0x9ddcee]);
   for(let i=0;i<4;i++)oval(g,col,x+.038*sin(i*1.57),y+.035*cos(i*1.57),z,.043,.044,.046,15,5);
   oval(g,pearl,x,y,z+.041,.026,.028,.024,13,5)
  }
 }
 if(kind===0)skyCastle(g);
 else if(kind===2){
  sakura(g,0,-.36,1.23);
  for(let s of [-1,1])sakura(g,s*.64,.38,.486);
  crescent(g,pearl,0,.54,.69,.283,13);
 }
 else{
  for(let i=-9;i<=9;i++){
   const x=i*.114,y=.61-.38*x*x;
   box(g,0xbb7456,x,y,.74,.12,.124,.55,0).rotation.z=-.7*x;
   for(let s of [-1,1])if(i%2===0)cyl(g,honey,x,y+.147,.74+s*.246,.024,.36,.031,1,6)
  }
  for(let s of [-1,1])line(g,gilt,[[-1,.58,.74+s*.246],[0,.933,.74+s*.246],[1,.58,.74+s*.246]],.031);
  sakura(g,0,-.77,1.34)
 }
 joinSky(g,palace);return g
}
function gardenScape(){
 const castle=makeIsland(0),bridge=makeIsland(1),small=makeIsland(2);
 gardens.push(castle,bridge,small);
 for(let j=0;j<6;j++){const replica=(j===0||j===4?castle:small).clone();heaven.add(replica);gardens.push(replica)}
}
function openWindow(){
 // Left jamb of the nursery, with the book on a deep sill.
 box(sill,0x42375a,-5.82,4.71,-.92,10.22,13,.33);
 for(let i=0;i<3;i++){
  box(sill,[wood,honey,ivory][i],-.84+.121*i,2,-.74,.14,16,.4-i*.073);
  box(sill,[wood,honey,ivory][i],-.3,-.18+i*.071,0,17,.082,1.89-i*.07);
 }
 for(let j=0;j<3;j++){
  box(sill,[walnut,wood,honey][j],-.54+j*.058,3,-.71,.074,16,.27-.044*j);
  box(sill,[walnut,honey,wood][j],-.485,2.67+j*.036,-.68,.61,.052,.132)
 }
 box(sill,wood,-.29,-.418,0,17,.47,1.844,.03);
 box(sill,walnut,-.25,-.132,.94,17,.08,.12,.02);
 let cloth=new T.BoxGeometry(1,1,.06,64,47,1);
 alter(cloth,p=>{
  let y=(p.y+.5)*13,f=exp(-((y-1.1)**2)*1.63),x=p.x;
  p.x=-1.24+.67*(1-f)+x*(1.52-1.09*f);
  p.z+=-.37+.116*sin(49*x+.24*y)+.06*cos(26*x+y);p.y=y+.06*cos(31*x)
 });
 mesh(sill,cloth,0xb5a7c6,0,0,0,2);
 for(let j=0;j<2;j++)piping(sill,gilt,-1.24,1.054+j*.064,-.37,.289,.041);
 star(sill,pearl,-1.11,.868,-.061,.159,12);
 for(let j=0;j<28;j++){
  let y=j*.201,x=-1.96+.1*sin(y*4);
  oval(sill,0x5e8963,x,y,-.14,.105,.208,.045,0,8).rotation.z=1.12*cos(j*3);
  oval(sill,fire,x+.07,y,-.05,.034,.036,.034,13,6)
 }
 crescent(sill,fire,-1.49,.371,.41,.25,13).rotation.z=-.56;
 bouquet(sill,-.99,.014,.45,.78);
 for(let j=0;j<4;j++){
  let x=-2.67+j*.23;
  line(sill,wood,[[x,6,-.58],[x,4.44,-.51],[x,3.7+.34*sin(j*3.9),-.39]],.013,1);
  star(sill,j%2?pearl:gilt,x,3.6+.34*sin(j*3.9),-.39,.123,8)
 }
 const quilt=new T.BoxGeometry(3.51,.72,2.85,35,5,28);
 alter(quilt,p=>{p.y+=.06*sin(13*p.x+2*p.z)+.039*sin(8*p.z+p.x*4)});
 mesh(sill,quilt,0x4b71a6,-2.26,-.69,.75,2);
 for(let j=0;j<8;j++)line(sill,ivory,[[-2+j*.068,-.257,.71],[-2.14+j*.068,-.174,1.86],[-2.12+j*.068,-.27,2.18],[-2.09+j*.068,-1.16,2.26]],.058,2);
 joinSky(sill,casement);
 folio.position.set(.168,.142,.313);
 folio.rotation.set(.136,.124,0);
 for(let s of [-1,1]){
  box(folio,0x531636,s*.53,0,0,1.06,.064,1.38).rotation.z=s*.074;
  let pages=new T.BoxGeometry(1,.132,1.27,19,3,2);
  alter(pages,p=>{p.y+=.102*cos(p.x*3.14)+s*.066*p.x});
  mesh(folio,pages,cream,s*.515,.108,0,2);
  for(let j=-1;j<=1;j++){
   let x=s*(.54+.248*j);
   star(folio,j?walnut:gold,x,.293-.068*j*j,.32*j,j?.09:.173,8).rotation.x=-PI/2
  }
  for(let z of [-.529,.529]){
   line(folio,gold,[[.099*s,.234,z],[.529*s,.289,z],[.941*s,.26,z]],.011,8,9);
   for(let j=0;j<5;j++){
    let x=.15+.174*j;
    bead(folio,walnut,x*s,.203+.102*cos((x-.515)*PI)+.066*(x-.515),z*.89,.019,1)
   }
  }
  for(let j=0;j<5;j++)line(folio,honey,[[0,.044+j*.025,.64],[.56*s,.152+j*.025,.64],[1.01*s,.084+.025*j,.64]],.005)
 }
 const story=group(folio,-.546,.272,.012);
 story.scale.setScalar(.166);
 for(let j=-1;j<=1;j++)spire(story,j*1.03,0,.391,1.33+(j===0?.984:0));
 joinSky(folio,casement)
}
