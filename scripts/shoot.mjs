// Run from the workspace root after ./build.sh. Full run includes a real minute without input.
import {mkdirSync,writeFileSync,readFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
// ESM ignores NODE_PATH, so try CommonJS resolution before the earlier VM path.
const {chromium}=await import('playwright').catch(()=>{
 try{return createRequire(import.meta.url)('playwright')}
 catch{return import('/tmp/pwenv/lib/python3.12/site-packages/playwright/driver/package/index.mjs')}
});
const flags=process.argv.slice(2),dir=flags.find(x=>!x.startsWith('--'))||'shots/latest';
mkdirSync(dir,{recursive:true});
const opts={args:['--enable-unsafe-swiftshader']};
if(flags.includes('--vm')){
 const lib=resolve('.cache/localpair.so');
 if(!existsSync(lib))throw Error('Run gcc -shared -fPIC scripts/localpair.c -o .cache/localpair.so -ldl first');
 opts.env={...process.env,LD_PRELOAD:lib};
 opts.args.push('--single-process','--no-zygote','--in-process-gpu');
}
const b=await chromium.launch(opts),log={browser:b.version(),errors:[],external:[],frames:[]};
const save=()=>writeFileSync(dir+'/measurements.json',JSON.stringify(log,null,2)+'\n');
const url=pathToFileURL(resolve('dist/index.html')).href;
try{
 const p=await b.newPage({viewport:{width:1000,height:510}});
 p.setDefaultTimeout(120000);
 p.on('console',m=>{if(m.text().startsWith('idle'))console.log(m.text());if(m.type()==='error'){log.errors.push(m.text());console.error(m.text().slice(0,1000))}});
 p.on('pageerror',e=>{log.errors.push(e.stack);console.error(e.stack)});
 p.on('request',r=>{if(!r.url().startsWith('file:'))log.external.push(r.url())});
 // Advance only the browser's animation callback between poses. Gameplay always runs in the HTML.
 await p.addInitScript(()=>{
  window.requestAnimationFrame=f=>{window.nextFrame=f};
  // Each load starts a first visit unless the test asks to keep the memory of earlier play.
  if(!location.hash.includes('keep'))try{localStorage.clear()}catch(e){}
 });
 const load=async file=>{
  await p.goto(file);
  await p.waitForFunction(()=>window.__toybox!==undefined,null,{polling:200});
 };
 const size=async(width,height)=>{
  await p.setViewportSize({width,height});
  await p.evaluate(()=>dispatchEvent(new Event('resize')))
 };
 function record(result){
  const {data,...entry}=result;
  if(data)writeFileSync(dir+'/'+entry.name+'.png',Buffer.from(data.split(',')[1],'base64'));
  console.log(entry.name,Math.round(entry.ms||0),entry.state);
  log.frames.push(entry);save();
  assert.equal(entry.gl,0);assert.equal(entry.state.errorCount,0);
  return entry
 }
 async function take(name,sec,scene,stroke=false){
  return record(await p.evaluate(({sec,scene,stroke,name})=>{
   if(scene)__toybox.goScene(scene);
   if(stroke)__toybox.stroke([[.5,.46]]);
   const start=performance.now();window.nextFrame(sec*1000);
   const c=document.querySelector('canvas'),gl=c.getContext('webgl2');
   // Include GPU finish. PNG encoding and automation roundtrips are outside the timer.
   gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
   return {name,sec,width:c.width,height:c.height,ms:performance.now()-start,state:__toybox.state(),
    data:name?c.toDataURL():'',gl:gl.getError()};
  },{sec,scene,stroke,name}))
 }
 const mode=flags.find(x=>x.endsWith('-only'));
 const wants=name=>mode==='--'+name+'-only'||!mode&&(!flags.includes('--quick')||['room','party','flight','carpet'].includes(name));
 const stroke=points=>p.evaluate(points=>__toybox.stroke(points),points);
 const median=a=>a.sort((x,y)=>x-y)[1];
 const expectGuests=(e,count,scene)=>{
  assert.equal(e.state.scene,scene);assert.equal(e.state.awake,count);
  assert.equal(e.state.guests,count);assert.equal(e.state.castle,count/3);
  assert(e.state.dust>0);
 };
 const checkBoard=(e,tea)=>{
   assert.equal(e.state.riders.length,tea.state.awake);assert.equal(e.state.awake,tea.state.awake);
   assert.equal(e.state.served,tea.state.served);assert.equal(e.state.castle,tea.state.castle);
   assert.deepEqual(e.state.clothes,tea.state.clothes);
   for(const [i,c] of e.state.riders)assert.equal(tea.state.clothes[i],c)
  };
 async function guests(file){
  await size(1000,510);await load(file);await take('',0);
  await stroke([[.386,.645],[.5,.645],[.61,.645]]);
 }
 if(wants('flight')){
  await guests(url);
  await take('aboard',9,'party');
  await stroke([[.43,.6]]);
  const tea=await take('ready',11);
  const page=await take('book',11.5,'sky');
  checkBoard(page,tea);assert(!page.state.pegasus);
  await stroke([[.214,.714]]);
  await take('flight',12.95);
  const sky=await take('sky',19);
  checkBoard(sky,tea);assert(sky.state.pegasus);
  const samples=[];
  for(let i=0;i<3;i++)samples.push((await take('',19.2+i*.21)).ms);
  log.skyMedian=median(samples);
 }
 if(wants('carpet')){
  // New load so all three close samples precede adaptive resolution changes.
  await guests(url);await take('',9,'party');await stroke([[.43,.6]]);
  const tea=await take('',11);
  await take('',11.5,'sky');await take('',15.3);await take('',19);
  await size(900,675);
  const near=await take('carpet',21,'carpet');
  checkBoard(near,tea);assert.deepEqual(near.state.flowers,[tea.state.clothes[0]]);
  await stroke([[.88,.46]]);
  const close=[];
  for(let i=0;i<3;i++){
   const e=await take(i===2?'bloom':'',21.51+i*.67);
   assert.equal(e.width,900);close.push(e.ms)
  }
  log.carpetMedian=median(close);
  await stroke([[.227,.372]]);await take('wind',23.56);
  await size(1000,510);
  const carpet=await take('carpet-wide',24);
  checkBoard(carpet,tea);assert.deepEqual(carpet.state.flowers,tea.state.clothes.slice(0,2));
  const back=await take('after-sky',30,'room');
  assert.equal(back.state.dust,960);assert.equal(back.state.awake,3);assert.equal(back.state.castle,1);
  const again=await take('reunion',31,'party');
  expectGuests(again,3,'party');assert.deepEqual(again.state.clothes,tea.state.clothes);
  const repeat=await take('garden',32,'sky');checkBoard(repeat,tea);
  assert.deepEqual(repeat.state.flowers,carpet.state.flowers);
  console.log('Carpet median',log.carpetMedian);
 }
 if(wants('riders')){
  await size(1000,510);await load(url);await take('',0);
  const seats=async(name,t,scene,ids)=>{
   const e=await take(name,t,scene);
   assert.equal(e.state.scene,scene);assert.equal(e.state.awake,ids.length);
   assert.equal(e.state.castle,ids.length/3);
   assert.deepEqual(e.state.riders,ids.map(i=>[i,e.state.clothes[i]]));return e
  };
  await seats('empty-sky',1,'sky',[]);
  await seats('empty-rug',2,'carpet',[]);
  await take('',3,'room');await stroke([[.61,.645]]);
  await take('solo-dress',12,'dressup');await stroke([[.36,.42]]);
  const solo=await seats('solo',13,'sky',[2]);
  assert.equal(solo.state.clothes[2],3);
  await seats('solo-near',18,'carpet',[2]);
  await take('',19,'room');await stroke([[.386,.645]]);
  await seats('pair',28,'sky',[0,2]);
  await size(420,865);
  await seats('sky-portrait',32,'sky',[0,2]);
  await seats('carpet-portrait',35,'carpet',[0,2]);
  const result=await take('garden-party',36,'party');expectGuests(result,2,'party');
  assert.deepEqual(result.state.clothes,solo.state.clothes);
 }
 if(wants('garden-light')){
  const file=resolve('.cache/without-garden-grid.html');
  const source=readFileSync('dist/index.html','utf8');
  const disabled=source.replace('gardenMix:val(1)','gardenMix:val(0)');
  assert.notEqual(disabled,source);writeFileSync(file,disabled);
  for(const [path,postfix] of [[url,''],[pathToFileURL(file).href,'-plain']]){
   await guests(path);await take('',9,'party');await take('',10,'sky');await take('',14);
   await take('sky'+postfix,18);await size(900,675);await take('carpet'+postfix,20,'carpet')
  }
 }
 if(wants('party')){
  await guests(url);
  const initial=await take('party',9,'party');
  expectGuests(initial,3,'party');
  const samples=[];
  for(let i=1;i<=3;i++){
   const e=await take('',9+i*.23);
   assert.equal(e.width,1000);samples.push(e.ms)
  }
  log.partyMedian=median(samples);
  await stroke([[.43,.6]]);
  const tea=await take('tea',11.37);
  expectGuests(tea,3,'party');assert.equal(tea.state.served,1);
  assert.notDeepEqual(tea.state.clothes,initial.state.clothes);
  await size(690,860);
  const dress=await take('dressup',15,'dressup');
  expectGuests(dress,3,'dressup');
  await stroke([[.38,.5]]);
  const near=[];
  for(let [name,t] of [['ribbon',15.32],['change',16.12],['silk',18.4]]){
   const e=await take(name,t);
   assert.equal(e.width,690);near.push(e.ms);
   expectGuests(e,3,'dressup');assert.notEqual(e.state.clothes[0],dress.state.clothes[0])
  }
  log.dressupMedian=median(near);
  await size(1000,510);
  const wide=await take('dress-wide',19);
  const back=await take('return',20,'room');
  assert.equal(back.state.awake,3);assert.equal(back.state.castle,1);
  assert.equal(back.state.scene,'room');assert(back.state.dust>=960);
  const again=await take('again',22,'party');
  expectGuests(again,3,'party');assert.deepEqual(again.state.clothes,wide.state.clothes);
  console.log('Party and dressup medians',log.partyMedian,log.dressupMedian);
 }
 if(wants('room')){
  await p.goto('about:blank');await load(url);
  const samples=[];
  assert.equal((await take('wide',0)).state.awake,0);
  for(let i=1;i<=3;i++)samples.push((await take('',i*.23)).ms);
  log.median=samples.sort((x,y)=>x-y)[1];
  await size(690,860);
  await take('touch',.87,'close',true);
  await take('soak',1.62);
  const close=await take('close',2.49);
  assert.equal(close.state.scene,'close');assert(close.state.dust>1000);
  assert.equal((await take('up',5.52)).state.awake,1);
  await size(1000,510);
  await take('back',8.7,'room');
  await p.evaluate(()=>__toybox.stroke([{x:.5,y:.66},{x:.61,y:.66}]));
  await take('building',15.08);
  const end=await take('castle',17);
  assert.equal(end.state.awake,3);assert.equal(end.state.castle,1);
  console.log('Median ms',log.median);
  // A/B render at the same pose & seed. Only the probe contribution changes.
  const plain=resolve('.cache/without-probes.html');
  const full=readFileSync('dist/index.html','utf8');
  assert(full.includes('bakeMix:val(1)'));
  writeFileSync(plain,full.replace('bakeMix:val(1)','bakeMix:val(0)'));
  await load(pathToFileURL(plain).href);
  await take('no-bake',0);
 }
 if(wants('guests')){
  await size(1000,510);await load(url);
  await take('',0);
  expectGuests(await take('empty',1,'party'),0,'party');
  expectGuests(await take('empty-dress',2,'dressup'),0,'dressup');
  await take('',3,'room');
  await stroke([[.61,.645]]);
  const solo=await take('one',12,'party');
  expectGuests(solo,1,'party');assert.equal(solo.state.guest,2);
  expectGuests(await take('elephant',13,'dressup'),1,'dressup');
  await take('',14,'room');
  await stroke([[.386,.645]]);
  expectGuests(await take('two',23,'party'),2,'party');
  expectGuests(await take('pair',24,'dressup'),2,'dressup');
  await size(420,865);
  expectGuests(await take('dress-portrait',26),2,'dressup');
  expectGuests(await take('party-portrait',27,'party'),2,'party');
  const result=await take('partial',28,'room');
  assert.equal(result.state.castle,2/3);assert.equal(result.state.awake,2)
 }
 if(wants('light')){
  // Toggle only the two additional grids, preserving the A probes.
  const file=resolve('.cache/without-party-grid.html');
  const source=readFileSync('dist/index.html','utf8');
  const disabled=source.replace('float weight=bakeMix*','float weight=0.*');
  assert.notEqual(disabled,source);
  writeFileSync(file,disabled);
  for(const [path,postfix] of [[url,''],[pathToFileURL(file).href,'-plain']]){
   await guests(path);await take('party'+postfix,9,'party');
   await size(690,860);await take('dressup'+postfix,10,'dressup')
  }
 }
 for(const kind of ['idle','tea-idle','sky-idle'])if(wants(kind)){
  const party=kind!=='idle',sky=kind==='sky-idle';
  await size(680,347);
  await p.goto('about:blank');await load(url+'#'+kind);console.log(kind,'start');
  if(party){
   await take('',0);await stroke([[.386,.645],[.5,.645],[.61,.645]]);
   await take('before-idle',9,'room');
   if(sky){await take('ready-idle',10,'party');await p.evaluate(()=>__toybox.goScene('sky'))}
   else await p.evaluate(()=>__toybox.goScene('party'));
  }
  // In single-process headless mode a compositor frame is not guaranteed.
  // Use the actual browser monotonic clock and wait for every rendered frame.
  let start,first,changed,idle,n=0;
  do {
   const snap=await p.evaluate(({start,party,sky})=>{
    const t=performance.now(),c=document.querySelector('canvas'),gl=c.getContext('webgl2');
    window.nextFrame(party?(sky?10000:9000)+t-(start??t):t);
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
    return {t,state:__toybox.state(),width:c.width,height:c.height,
     gl:gl.getError(),data:start!==undefined&&t-start>=60000?c.toDataURL():''};
   },{start,party,sky});
   start??=snap.t;first??=snap.state;n++;
   if(sky?snap.state.flowers.length>0:party?snap.state.served>0:snap.state.awake>0)changed??=snap.t-start;
   idle={...snap,name:kind+'60',realMs:snap.t-start,first,changed,frames:n};
   if(n%6===1)console.log('idle',n,idle.realMs,snap.state.awake);
   assert.equal(snap.gl,0);assert.equal(snap.state.errorCount,0);
   if(!flags.includes('--vm'))await p.waitForTimeout(12);
  }while(idle.realMs<60000);
  record(idle);assert(idle.changed>0&&idle.changed<=60000);
  if(sky){
   assert.equal(idle.state.riders.length,3);assert.equal(idle.state.scene,'sky');
   assert(idle.state.pegasus&&!first.pegasus);assert.equal(idle.state.flowers[0],first.clothes[0])
  }else if(party){
   expectGuests(idle,3,'party');assert.equal(idle.state.served,1);
   assert.notDeepEqual(first.clothes,idle.state.clothes)
  }else{
   assert.equal(idle.state.awake,1);assert.equal(idle.state.scene,'room')
  }
 }
 if(wants('pointer')){
  await size(1000,510);await p.goto('about:blank');await load(url);
  await take('',0);
  // Chromium's single-process compositor can stall on CDP mouse injection.
  // Send DOM PointerEvents in the VM and real Playwright mouse events elsewhere.
  const pointer=async (type,x,y)=>{
   if(flags.includes('--vm')){
    await p.dispatchEvent('canvas','pointer'+type,{pointerId:1,pointerType:'mouse',clientX:x,clientY:y,
      bubbles:true,buttons:type==='up'?0:1,button:0,isPrimary:true});
   }else{
    await p.mouse.move(x,y);
    if(type==='down')await p.mouse.down();
    if(type==='up')await p.mouse.up()
   }
  };
  await pointer('down',386,327);await pointer('up',386,327);
  assert.equal((await take('tap',1.94)).state.scene,'close');
  await take('',8.6);
  await pointer('down',500,327);
  for(let i=1;i<=5;i++)await pointer('move',500+i*22,330);
  await pointer('up',610,330);
  const result=await take('drag',17);
  assert.equal(result.state.awake,3);assert.equal(result.state.castle,1);
  await size(420,865);await take('portrait',18);
  await size(1000,510);await take('',19);
  async function tap(x,y){await pointer('down',x,y);await pointer('up',x,y)}
  await tap(500,446);
  expectGuests(await take('invited',20),3,'party');
  await tap(418,301);
  const poured=await take('pour',21.4);
  expectGuests(poured,3,'party');assert.equal(poured.state.served,1);
  await tap(691,176);
  const selected=await take('pink',24.5);
  expectGuests(selected,3,'dressup');assert.equal(selected.state.clothes[0],0);
  await pointer('down',426,232);
  for(let i=1;i<=6;i++)await pointer('move',426+i*6,231-i*6);
  await pointer('up',462,195);
  const brushed=await take('brush',25.6);
  expectGuests(brushed,3,'dressup');assert.equal(brushed.state.clothes[0],1);
  await tap(642,141);
  const returned=await take('dressed',29);
  expectGuests(returned,3,'party');assert.deepEqual(returned.state.clothes,brushed.state.clothes);
  await tap(109,469);
  const home=await take('home',31);
  assert.equal(home.state.scene,'room');assert.equal(home.state.castle,1);assert.equal(home.state.awake,3);
  await tap(500,446);
  const repeat=await take('revisit',32);
  expectGuests(repeat,3,'party');assert.deepEqual(repeat.state.clothes,brushed.state.clothes);
  // Use only the visible star, book, toys, garden and rug to navigate.
  await tap(900,404);
  const launched=await take('launch',32.5);
  assert.equal(launched.state.scene,'sky');checkBoard(launched,repeat);
  await tap(181,383);const pony=await take('escape',34);
  assert(pony.state.pegasus);assert.equal(pony.state.scene,'sky');
  await take('cruise',37);
  await pointer('down',414,226);
  for(let i=1;i<=6;i++)await pointer('move',414+i*26,226+i*18);
  await pointer('up',570,334);
  const moving=await take('steer',37.44);
  assert.equal(moving.state.scene,'carpet');checkBoard(moving,repeat);
  await tap(867,224);await take('sow',38.7);
  await tap(893,188);await take('flower',39.72);
  await tap(878,232);const turn=await take('turn',40.84);
  assert.deepEqual(turn.state.flowers,repeat.state.clothes);
  await tap(494,441);
  assert.equal((await take('homeward',42)).state.scene,'sky');
  await tap(175,390);
  const landed=await take('land',44);
  expectGuests(landed,3,'party');assert.deepEqual(landed.state.clothes,repeat.state.clothes);
  assert.equal(landed.state.served,repeat.state.served);
  await tap(901,411);
  const skyAgain=await take('fly-again',47);
  checkBoard(skyAgain,landed);assert.deepEqual(skyAgain.state.flowers,turn.state.flowers);
 }
 assert.deepEqual(log.errors,[]);assert.deepEqual(log.external,[]);
 for(let key of ['median','partyMedian','dressupMedian','skyMedian','carpetMedian'])if(log[key])assert(log[key]<=3885.8,key+' slower than the initial capture');
 log.pass=true;save();
}finally{save();await b.close()}
