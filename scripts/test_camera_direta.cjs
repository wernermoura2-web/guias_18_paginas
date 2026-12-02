const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const tick=()=>new Promise(r=>setImmediate(r));
(async()=>{
 const worker={self:{location:{href:'https://example.test/sw-guia18.js'},addEventListener(){}},URL,Response,Request,Headers,console};
 vm.createContext(worker);vm.runInContext(fs.readFileSync('sw-guia18.js','utf8'),worker);
 let code;
 for(const file of ['individual.html','equipe.html']){
  const response=await worker.attachFriendlyMenu(new Response(fs.readFileSync(file,'utf8')),new URL('https://example.test/'+file));
  const html=await response.text();
  for(const match of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g))new vm.Script(match[1],{filename:file});
  assert(html.includes('async function bpfImportSelectedImages'));
  assert(html.includes('camera.onclick=()=>chooseImage(widget.name,null,true)'));
  code=html.slice(html.indexOf('let bpfPhotoContext=null;'),html.indexOf("document.querySelector('#removeImage')"));
 }
 function harness(getMedia){
  const elements=[],tracks=[],requests=[],imported=[],input={dataset:{},files:[],clicks:0,click(){this.clicks++},removeAttribute(){}};
  class El{
   constructor(tag){this.tag=tag;this.style={};this.listeners={};this.children=[];this.videoWidth=1200;this.videoHeight=900;elements.push(this);}
   setAttribute(){} append(...x){this.children.push(...x)} addEventListener(n,fn){this.listeners[n]=fn} remove(){} focus(){} showModal(){}
   close(){this.listeners.close?.()} async play(){} getContext(){return {drawImage(){}}} toBlob(fn){fn({size:10})}
  }
  const context={document:{createElement:t=>new El(t),body:{append(){}},querySelector:()=>input},window:{addEventListener(){},removeEventListener(){}},navigator:{mediaDevices:{getUserMedia:async constraints=>{requests.push(constraints);if(getMedia)return getMedia();const track={stopped:false,stop(){this.stopped=true}};tracks.push(track);return {getTracks:()=>[track]}}}},File:class{constructor(parts,name,opts){this.name=name;this.type=opts.type}},console};
  vm.createContext(context);vm.runInContext(code,context);
  vm.runInContext('bpfImportSelectedImages=async function(files,photo,target){record(files,photo,target)}',Object.assign(context,{record:(...x)=>imported.push(x)}));
  return {context,elements,tracks,requests,imported,input,button:text=>elements.find(e=>e.tag==='button'&&e.textContent===text)};
 }
 const h=harness(),photo={process:'4.1 Captação',location:'Item 4.1.1 — F1 — SIM (OBS)'};
 const pending=h.context.chooseImage('',photo,true);await tick();
 assert.equal(h.input.clicks,0);assert.equal(h.requests[0].video.facingMode.ideal,'environment');
 h.button('Trocar câmera').onclick();await tick();assert.equal(h.requests[1].video.facingMode.ideal,'user');assert(h.tracks[0].stopped);
 h.button('Fotografar').onclick();assert.equal(h.imported.length,0);h.button('Refazer foto').onclick();assert.equal(h.imported.length,0);
 h.button('Fotografar').onclick();h.button('Usar foto').onclick();await pending;
 assert.equal(h.imported[0][1],photo);assert(h.tracks.every(t=>t.stopped));assert.equal(h.imported[0][0][0].type,'image/jpeg');
 const label=harness();const lp=label.context.chooseImage('Rotulo_Extra_1_1',null,true);await tick();label.button('Fotografar').onclick();label.button('Usar foto').onclick();await lp;assert.equal(label.imported[0][2],'Rotulo_Extra_1_1');
 const denied=harness(()=>{throw {name:'NotAllowedError'}});const dp=denied.context.chooseImage('',photo,true);await tick();assert(denied.elements.some(e=>e.textContent?.includes('Acesso à câmera bloqueado')));denied.button('Cancelar').onclick();await dp;assert.equal(denied.imported.length,0);assert.equal(denied.input.clicks,0);
 let allow;const late=harness(()=>new Promise(r=>allow=r));const cp=late.context.chooseImage('',photo,true);late.button('Cancelar').onclick();await cp;let stopped=false;allow({getTracks:()=>[{stop(){stopped=true}}]});await tick();assert(stopped);assert.equal(late.imported.length,0);
 const picker=harness();await picker.context.chooseImage('',photo,false);assert.equal(picker.input.clicks,1);assert.equal(picker.input.multiple,true);assert.equal(picker.requests.length,0);
 console.log('OK: generated individual/equipe scripts, rear/front camera, preview/retake, F metadata, label target, permissions, cancellation, late stream cleanup and gallery.');
})().catch(error=>{console.error(error);process.exitCode=1});
