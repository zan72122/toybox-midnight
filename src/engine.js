const T=THREE, V=(...a)=>new T.Vector3(...a), C=x=>new T.Color(x), PI=Math.PI,tau=2*PI,
 {sin,cos,pow,sqrt,abs,max,min,exp}=Math, mix=(x,y,t)=>x+(y-x)*t, sat=x=>max(0,min(1,x)),
 ease=x=>(x=sat(x),x*x*(3-2*x));
let seed=2991;
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const rnd=(a,b)=>mix(a,b,rand()), pick=a=>a[Math.floor(rand()*a.length)];
let errorCount=0;
for(let event of ['error','unhandledrejection'])window.addEventListener(event,()=>errorCount++);
const renderer=new T.WebGLRenderer({powerPreference:'high-performance',antialias:false});
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.debug.onShaderError=(gl,p,v,f)=>{errorCount++;console.error(gl.getProgramInfoLog(p),gl.getShaderInfoLog(v),gl.getShaderInfoLog(f))};
const canvas=renderer.domElement;
document.body.append(canvas);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.06,60);
const raw=Uint8Array.from(atob(baked),ch=>ch.charCodeAt(0)),size=144*54*90*4;
const volume=new T.Data3DTexture(raw.subarray(0,size),144,54,90);
volume.format=T.RGBAFormat;volume.minFilter=volume.magFilter=T.LinearFilter;volume.needsUpdate=true;
const grainEnd=size+512*512*4,gridBytes=80*32*48*4;
const grids=[0,1,2].map(i=>{
 const start=grainEnd+i*gridBytes;
 const grid=new T.Data3DTexture(raw.subarray(start,start+gridBytes),80,32,48);
 grid.format=T.RGBAFormat;grid.minFilter=grid.magFilter=T.LinearFilter;grid.needsUpdate=true;
 return grid
});
const grain=new T.DataTexture(raw.subarray(size,grainEnd),512,512);
grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.generateMipmaps=true;
grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;grain.needsUpdate=true;
const val=value=>({value}), common={aloft:val(0),clock:val(0),lightMap3:val(volume),grain:val(grain),shine:val(0),rise:val(0),nearView:val(0),bakeMix:val(1),stance:val(V()),blockShadow:val(Array.from({length:8},()=>V()))};
Object.assign(common,{eventView:val(0),seated:val(V()),localGrid:val(grids[0]),soak:val(new T.Vector4(0,0,0,99))});
// Floor contact of everything that can move about the rug: the first three, later residents and the train.
Object.assign(common,{homes:val([V(-1.17,0,1),V(0,0,1),V(1.17,0,1)]),friendFeet:val([0,1,2].map(()=>new T.Vector4(0,0,1,0))),friendStance:val(V()),trainAt:val(V(2.05,.615,0)),props:val([0,1,2,3].map(()=>new T.Vector4(0,0,1,0)))});
const roomMaterial=new T.ShaderMaterial({uniforms:common,vertexShader:`
 attribute vec4 dye;
 varying vec4 ink; varying vec3 P,N;
 void main(){
  ink=dye;P=(modelMatrix*vec4(position,1.)).xyz;
  N=normalize((vec4(normalMatrix*normal,0.)*viewMatrix).xyz);
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`,fragmentShader:`
 precision highp sampler3D;
 uniform sampler3D lightMap3;uniform sampler2D grain;
 uniform sampler3D localGrid;uniform float eventView;uniform vec3 seated;uniform vec4 soak;
 varying vec4 ink;varying vec3 P,N;
 uniform vec3 stance;uniform vec3 blockShadow[8];uniform float clock,shine,rise,nearView,bakeMix;
 uniform vec3 homes[3],friendStance,trainAt;uniform vec4 friendFeet[3],props[4];
 float sq(vec2 a){return dot(a,a);}
 float noise(vec2 p){return texture2D(grain,p).r-.5;}
 vec3 lamp(vec3 d,vec3 n,vec3 v,float k){
  float r2=dot(d,d);vec3 l=d*inversesqrt(.001+r2);
  return vec3(1.,.43,.135)*k*(.19+max(dot(n,l),0.)+.4*pow(max(dot(n,normalize(l+v)),0.),24.))/(.11+r2);
 }
 void toyShadow(inout vec3 light,vec2 a,float up,float w){
  light*=1.-.96*w*exp(-sq(a*vec2(1.89,2.7)));
  light*=1.-.61*w*exp(-sq((a-vec2(-.17,.78))*vec2(2.35,1.13)));
  a.y-=mix(.265,.127,up);a.x=abs(a.x)-mix(.254,.207,up);
  light*=1.-.96*w*exp(-sq(a*vec2(8.8,6.2)));
  light*=1.-.88*w*exp(-sq(a*vec2(5.,4.4)));
 }
 void residents(inout vec3 light){
  for(int i=0;i<3;i++){
   vec4 f=friendFeet[i];
   if(f.w>0.)toyShadow(light,(P.xz-f.xy)*f.z,friendStance[i],f.w);
  }
  for(int i=0;i<4;i++){
   vec4 f=props[i];
   if(f.w>0.)light*=1.-f.w*exp(-sq((P.xz-f.xy)*f.z));
  }
 }
 void main(){
  vec3 n=normalize(N),v=normalize(cameraPosition-P),c=ink.rgb;
  float m=ink.w;
  vec2 uv=P.xy+vec2(.51,.86)*P.z;
  if(m>9.5){
   if(m<10.5){
    float h=clamp((P.y-1.)*.155,0.,1.);
    float clouds=noise(uv*.003)+.57*noise(uv*.009)+.25*noise(uv*.018);
    c=mix(vec3(.056,.135,.45),vec3(.009,.019,.11),h)+vec3(.11,.16,.27)*max(0.,clouds+.08);
   }else if(m<11.5){
    c*=1.15+noise(P.xy*.009)*.9+noise(P.xy*.027)*.44+noise(P.xy*.075)*.24;
   }else if(m<12.5)c*=.94+.12*sin(2.*clock+P.x*8.);
   gl_FragColor=vec4(c,1.);return;
  }
  vec4 bake=texture(lightMap3,(P+n*.15+vec3(7.25,.35,4.55))/vec3(14.4,5.4,9.));
  float ao=mix(1.,.09+.91*bake.a,bakeMix);
  float tex=noise(uv*.67);
  if(m>.5 && m<1.5){
   vec2 wood=vec2(P.x+.23*P.z,P.y+.81*P.z);
   wood.y+=.025*sin(wood.x*3.+P.z)+.014*sin(wood.x*6.+wood.y*3.);
   c*=.98+.35*(texture2D(grain,wood*vec2(.034,.44)).b-.5)+.042*sin(wood.y*175.)+.13*tex;
  }else if(m>1.5 && m<4.5){
   if(m>2.5 && m<3.5){
    vec2 q=P.xz-vec2(0.,.7);q.y*=1.28;
    float d=length(q);
    if(abs(d-3.76)<.12||abs(d-3.46)<.04||abs(d-2.18)<.056)c*=vec3(.44,.53,.74);
    if(abs(d-3.96)<.044||abs(d-2.04)<.03)c*=vec3(1.19,.87,.51);
    tex=noise(P.xz*.44)+noise(P.xz*.17)*.55;
    c*=.966+.76*tex;
    c*=1.+.097*sin(q.x*267.)*sin(q.y*226.);
    n=normalize(n+vec3(.24*tex,0.,.25*noise(P.zx*.6)));
   }else {
    c*=.98+.44*tex;
    c*=1.+.045*cos(uv.x*310.)*cos(uv.y*271.);
   }
  }
  vec3 moon=normalize(vec3(.36,.63,-.87));
  vec2 w=vec2(P.x+.221*(P.z+4.)-.45,P.y+.793*(P.z+4.)-3.82);
  float windowLight=(1.-smoothstep(1.82,2.28,length(w)))*(.075+.925*smoothstep(.026,.165,min(abs(w.x),abs(w.y))));
  float moonlit=windowLight*(.96+.08*sin(clock*.74));
  vec3 light=(vec3(.142,.173,.284)*(.73+.36*n.y)+vec3(.125,.073,.052)*max(0.,n.z))*ao+bake.rgb*.41*bakeMix;
  light+=vec3(.39,.69,1.5)*(.07+1.75*moonlit)*max(dot(n,moon),0.)*ao;
  light+=vec3(.22,.44,.95)*ao/(1.+sq((P.xy-vec2(.45,3.8))*.64)+abs(P.z+4.));
  #ifndef PARTY
  light+=lamp(vec3(-2.,1.4,-2.08)-P,n,v,.62)+lamp(vec3(4.27,1.67,.06)-P,n,v,.7)
     +lamp(vec3(1.5,2.2,1.5)-P,n,v,.43+shine*.65)
     +lamp(vec3(0.,1.3,-2.1)-P,n,v,rise*.265);
  if(P.y<.08&&m>1.5){
   for(int i=0;i<8;i++){
    vec3 b=blockShadow[i];vec2 a=P.xz-b.xz;
    light*=1.-.91*exp(-sq(a*5.91)-max(0.,b.y-.15)*6.);
    light*=1.-.51*exp(-sq((a-vec2(-.07,.21))*vec2(7.,4.2))-max(0.,b.y-.15)*6.);
   }
   light*=1.-.65*exp(-sq((P.xz-vec2(1.26,1.72))*vec2(2.52,3.6)));
   {
    vec2 a=P.xz-trainAt.xy;float s=sin(trainAt.z),k=cos(trainAt.z);
    a=vec2(k*a.x+s*a.y,k*a.y-s*a.x);
    light*=1.-.96*exp(-sq(a*vec2(3.,7.)));
   }
   for(int i=0;i<3;i++)toyShadow(light,P.xz-homes[i].xy,stance[i],homes[i].z);
   residents(light);
   light*=1.-.78*rise*exp(-sq((P.xz-vec2(0.,-2.1))*vec2(.74,2.3)));
  }
  #else
  {
   bool close=eventView>1.5;
   vec3 loc=(P+n*.114+vec3(4.,.1,2.4))/vec3(8.,3.2,4.8);
   vec4 local=texture(localGrid,loc);
   float weight=bakeMix*(1.-smoothstep(.41,.5,max(abs(loc.x-.5),abs(loc.z-.5))));
   float vis=mix(1.,local.a,weight);
   vec3 key=close?vec3(.66,1.56,.9):vec3(.045,1.16,1.19);
   light*=.85;
   light+=lamp(key-P,n,v,.22+.06*shine)+lamp(vec3(2.17,2.65,.66)-P,n,v,.89);
   light+=vec3(.38,.58,1.)*(.083+.74*max(0.,dot(n,vec3(-.59,.59,-.55))));
   light=light*vis*vis+local.rgb*weight*.46;
   light+=lamp(vec3(-1.58,1.46,-1.25)-P,n,v,.47);
   if(P.y<.07){
    vec2 a=P.xz;
    if(!close)residents(light);
    if(close){
     light*=1.-.97*exp(-sq((a+vec2(.32,-.24))*1.64));
     light*=1.-.93*seated.y*exp(-sq((a-vec2(.89,.46))*vec2(3.51,4.7)));
     light*=1.-.9*seated.z*exp(-sq((a-vec2(-1.24,-.79))*3.2));
    }
    else{
     light*=1.-.94*exp(-sq((a+vec2(.43,-.65))*vec2(.91,1.17)));
     light*=1.-.94*exp(-sq((a-vec2(2.16,-.38))*vec2(.89,2.34)));
     light*=1.-.98*exp(-sq((a-vec2(-2.04,.62))*1.7));
     light*=1.-.98*exp(-sq((a-vec2(1.15,.95))*1.7));
    }
   }
   if(m>5.5){
    float nv=clamp(abs(dot(n,v)),0.,1.);
    vec3 h=normalize(v+normalize(vec3(.62,.78,.39)));
    float gloss=max(0.,dot(n,h)),edge=pow(1.-nv,3.);
    vec3 cool=vec3(.38,.54,1.),hot=vec3(1.,.62,.31);
    vec3 spec=hot*pow(gloss,48.)+cool*pow(max(0.,dot(n,normalize(v+vec3(-.7,.72,-.38)))),72.);
    vec3 rgb=c*light;
    if(m<6.5||m>8.5){
     float weave=.93+.53*tex+.054*sin(uv.x*470.)*sin(uv.y*430.);
     rgb=rgb*weave+mix(c,vec3(1.),.38)*(.61*edge+.29*pow(gloss,12.))+spec*.234;
    }else if(m<7.5)rgb+=spec*.87+edge*.17+hot*.22*pow(gloss,8.);
    else rgb=c*(light*.56+.24+edge*1.39)+spec*2.6+hot*pow(gloss,7.)*.46;
    if(m>8.5&&P.y>.62){
     vec2 a=P.xz;
     float shade=exp(-sq((a-vec2(-.56,.62))*5.))+
       exp(-sq((a-vec2(-1.21,.84))*4.7))+exp(-sq((a-vec2(.04,.215))*4.7))+
       exp(-sq((a-vec2(.347,.923))*4.7))+exp(-sq((a-vec2(-.597,1.228))*4.))+
       exp(-sq((a-vec2(-.04,1.231))*6.))+exp(-sq((a-vec2(-1.21,.33))*6.));
     rgb*=1.-.94*min(1.,shade);
    }
    if(m<6.5&&P.y<.36){
     float occupied=close?seated.x:P.x<-.5?seated.x:seated.z;
     vec2 a=close?P.xz-vec2(-.32,.24):P.x<-.5?P.xz-vec2(-2.04,.62):P.xz-vec2(1.15,.95);
     float angle=close?.51:P.x<-.5?.56:-.64;
     vec2 foot=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*a;
     foot.x=abs(foot.x)-.235;foot.y-=.413;
     rgb*=1.-.92*occupied*exp(-sq(foot*vec2(6.,4.7)));
     rgb*=1.-.81*occupied*exp(-sq(a*1.96));
    }
    if(m<6.5&&close&&P.y<.134)rgb*=.42+.54*smoothstep(0.,.134,P.y);
    if(soak.w<3.&&P.y>.383){
     float d=distance(soak.xyz,P),r=soak.w*.67-d;
     vec3 dye=.55+.45*cos(d*13.-clock*2.+vec3(.3,4.,2.));
     rgb+=dye*(.17*smoothstep(-.14,.06,r)+.48*exp(-19.*abs(r)))*exp(-.95*d)*(1.-smoothstep(1.,3.,soak.w));
    }
    gl_FragColor=vec4(rgb,1.);return;
   }
  }
  #endif
  if(P.z< -3.51)light+=vec3(.046,.108,.21)*exp(-sq((P.xy-vec2(.41,3.12))*.499));
  float gloss=pow(max(0.,dot(n,normalize(moon+v))),m<1.5?30.:9.);
  vec3 rgb=c*light+vec3(.35,.57,1.)*gloss*(.1+moonlit)*(m<1.5?.37:.08)*ao;
  if(m>4.5)rgb+=c*(.36+1.4*pow(1.-abs(dot(n,v)),3.));
  gl_FragColor=vec4(rgb,1.);
 }`});
const eventMaterial=new T.ShaderMaterial({uniforms:common,defines:{PARTY:1},
 vertexShader:roomMaterial.vertexShader,fragmentShader:roomMaterial.fragmentShader});
function group(parent=scene,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
}
const room=group(),wood=0xbf7950,honey=0xeab67d,cream=0xffe3b9,gold=0xffbc53,night=0x2c4474,rose=0xe97975,blue=0x6c9bcc;
function mesh(parent,geo,col,x=0,y=0,z=0,m=0){
 let mat=col.isMaterial?col:roomMaterial;
 if(mat===roomMaterial){
  let c=C(col),a=new Float32Array(4*geo.attributes.position.count);
  for(let i=0;i<a.length;i+=4){a[i]=c.r;a[i+1]=c.g;a[i+2]=c.b;a[i+3]=m}
  geo.setAttribute('dye',new T.BufferAttribute(a,4));
 }
 let o=new T.Mesh(geo,mat);o.position.set(x,y,z);parent.add(o);return o;
}
function alter(g,f,normal=true){
 const a=g.attributes.position,p=V();
 for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i);f(p,i);a.setXYZ(i,p.x,p.y,p.z)}
 if(normal)g.computeVertexNormals();
 return g;
}
function box(g,c,x,y,z,w,h,d,r=.025,m=1){
 r=min(w*.46,h*.46,d*.46,r);
 let geo=new T.BoxGeometry(w,h,d,...Array(3).fill(r?3:1));
 if(r){
  let b=V(w/2-r,h/2-r,d/2-r),a=b.clone().negate(),s=V(),q=V();
  alter(geo,(p,i)=>{
   s.copy(p).multiplyScalar(3).clamp(a,b);
   q.set(abs(p.x)>w*.49?Math.sign(p.x):Math.sign(p.x)*.22,abs(p.y)>h*.49?Math.sign(p.y):Math.sign(p.y)*.22,abs(p.z)>d*.49?Math.sign(p.z):Math.sign(p.z)*.22).normalize();
   p.copy(s).addScaledVector(q,r);geo.attributes.normal.setXYZ(i,q.x,q.y,q.z);
  },false);
 }
 return mesh(g,geo,c,x,y,z,m);
}
function oval(g,c,x,y,z,a,b=a,d=a,m=2,k=20){
 return mesh(g,new T.SphereGeometry(1,k,Math.ceil(k*.7)).scale(a,b,d),c,x,y,z,m)
}
function cyl(g,c,x,y,z,r,h,r2=r,m=1,k=20){
 return mesh(g,new T.CylinderGeometry(r,r2,h,k),c,x,y,z,m);
}
function line(g,c,path,r,m=1,k=16){
 return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(path.map(p=>V(...p))),k,r,7),c,0,0,0,m);
}
function ring(g,c,x,y,z,r,t,m=1,k=64){
 return mesh(g,new T.TorusGeometry(r,t,9,k),c,x,y,z,m);
}
function cut(g,c,s,x,y,z,d,b,m){
 let geo=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:b>0,bevelSegments:2,bevelSize:b,bevelThickness:b,curveSegments:24});
 geo.translate(0,0,-d/2);return mesh(g,geo,c,x,y,z,m);
}
function star(g,c,x,y,z,r,m=5,d=.13){
 let s=new T.Shape();
 for(let i=0;i<10;i++){let a=i*PI/5,b=r*(i%2?.5:1);s[i?'lineTo':'moveTo'](b*sin(a),b*cos(a))}
 s.closePath();return cut(g,c,s,x,y,z,r*d,r*.055,m);
}
function crescent(g,c,x,y,z,r,m){
 let s=new T.Shape();s.absarc(0,0,r,1.,tau-1.,false);s.absarc(.58*r,0,.8424*r,-1.618,1.618,true);s.closePath();
 return cut(g,c,s,x,y,z,.21*r,.057*r,m);
}
// Merge immobile parts in joint space. Moving joints stay independent.
function merge(g){
 g.updateWorldMatrix(true,true);
 const inv=g.matrixWorld.clone().invert(),ps=[],ns=[],ds=[],ix=[],parts=[];
 g.traverse(o=>{if(o.material===roomMaterial)parts.push(o)});
 for(let o of parts.reverse()){
  const geo=o.geometry.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld)),a=geo.attributes,off=ps.length/3;
  for(let [src,dst] of [[a.position,ps],[a.normal,ns],[a.dye,ds]])for(let x of src.array)dst.push(x);
  if(geo.index)for(let x of geo.index.array)ix.push(x+off);
  else for(let i=0;i<a.position.count;i++)ix.push(off+i);
  o.removeFromParent();geo.dispose()
 }
 const geo=new T.BufferGeometry();geo.setIndex(ix);
 for(let [key,arr,n] of [['position',ps,3],['normal',ns,3],['dye',ds,4]])geo.setAttribute(key,new T.Float32BufferAttribute(arr,n));
 g.add(new T.Mesh(geo,roomMaterial))
}
// All passes work in scene-linear HDR. Only the output pass applies ACES.
const target=depth=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:depth});
const hdr=target(true),ping=target(false),pong=target(false);
hdr.texture.generateMipmaps=true;hdr.texture.minFilter=T.LinearMipmapLinearFilter;
hdr.depthTexture=new T.DepthTexture(4,4);
const screenCamera=new T.Camera(), triangle=new T.BufferGeometry();
triangle.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
function pass(fragment,uniforms,toneMapped=false){
 let mat=new T.ShaderMaterial({uniforms,depthWrite:false,depthTest:false,toneMapped,
 vertexShader:'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position,1.);}',
 fragmentShader:'varying vec2 u;uniform sampler2D src;uniform vec2 stepUV;'+fragment});
 let o=new T.Mesh(triangle,mat);o.frustumCulled=false;return o;
}
const blur=pass(`
 uniform float high;
 vec3 get(vec2 p){
  vec3 c=texture2D(src,p).rgb;
  return c*mix(1.,smoothstep(.49,1.65,max(c.r,max(c.g,c.b))),high);
 }
 void main(){
  vec3 col=get(u)*.227;
  for(int i=1;i<5;i++){
   vec2 a=stepUV*float(i);col+=(get(u+a)+get(u-a))*(i==1?.1946:i==2?.12162:i==3?.05405:.01622);
  }
  gl_FragColor=vec4(col,1.);
 }`,{src:val(null),high:val(0),stepUV:val(new T.Vector2())});
const out=pass(`
 uniform sampler2D bloom,dep;uniform float focus,aperture;
 void main(){
  vec3 c=texture2D(src,u).rgb;
  float z=texture2D(dep,u).x;
  float dis=.06/(1.-z*.999);
  float coc=aperture*smoothstep(.4,3.3,abs(dis-focus));
  if(coc>.4){
   float lod=log2(max(1.,.67*coc));
   c=textureLod(src,u,lod).rgb;
   vec2 q=vec2(1.,0.);
   for(int i=1;i<=7;i++){
    q=mat2(-.737,.676,-.676,-.737)*q;
    c+=textureLod(src,u+q*stepUV*sqrt(float(i)*.127)*coc,lod).rgb;
   }
   c*=.125;
  }else if(aperture>0.){
   c*=.56;
   c+=.11*(texture2D(src,u+stepUV*vec2(.55,.55)).rgb+texture2D(src,u-stepUV*vec2(.55,.55)).rgb+
            texture2D(src,u+stepUV*vec2(-.55,.55)).rgb+texture2D(src,u-stepUV*vec2(-.55,.55)).rgb);
  }
  c+=texture2D(bloom,u).rgb*.37;
  vec2 p=u-.5;
  c*=max(.36,1.065-dot(p,p)*1.27);
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5)*.016;
 }`,{src:val(hdr.texture),stepUV:val(new T.Vector2()),bloom:val(pong.texture),dep:val(hdr.depthTexture),focus:val(2.9),aperture:val(0)},true);
let pixelScale=1;
function resize(){
 let w=innerWidth,h=innerHeight,s=pixelScale*min(devicePixelRatio,Math.sqrt(1960000/(w*h)));
 camera.aspect=w/h;renderer.setSize(Math.round(w*s),Math.round(h*s),false);
 canvas.style.width=w+'px';canvas.style.height=h+'px';
 let W=canvas.width,H=canvas.height;
 hdr.setSize(W,H);ping.setSize(W>>2,H>>2);pong.setSize(W>>2,H>>2);
 out.material.uniforms.stepUV.value.set(1/W,1/H);
}
addEventListener('resize',resize);resize();
function draw(zoom,focus){
 for(let t of toys)common.stance.value.setComponent(t.i,t.u.awake.value);
 renderer.toneMappingExposure=inFlight()?(sceneName==="sky"?1.03:1.09):common.eventView.value?mix(.951,1.01,zoom):mix(.957,.956,zoom);
 renderer.setRenderTarget(hdr);renderer.render(scene,camera);
 let u=blur.material.uniforms;
 for(let i=0;i<4;i++){
  let dy=i%2;
  u.src.value=!i?hdr.texture:dy?ping.texture:pong.texture;
  u.stepUV.value.set((1-dy)/ping.width,dy/ping.height).multiplyScalar(i<2?.64:2.48);
  u.high.value=+(i===0);
  renderer.setRenderTarget(dy?pong:ping);renderer.render(blur,screenCamera)
 }
 out.material.uniforms.aperture.value=zoom*min(13,canvas.height*.014);
 out.material.uniforms.focus.value=focus;
 renderer.setRenderTarget(null);renderer.render(out,screenCamera)
}
function captureEnvironment(){
 let pm=new T.PMREMGenerator(renderer);
 const cube=new T.WebGLCubeRenderTarget(32,{type:T.HalfFloatType});const probe=new T.CubeCamera(.05,45,cube);probe.position.y=1;probe.update(renderer,scene);
 const map=pm.fromCubemap(cube.texture);cube.dispose();
 scene.position.y=0;scene.environment=map.texture;pm.dispose();
}
