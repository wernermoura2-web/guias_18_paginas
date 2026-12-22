/* Fotos no F, identificadas pelo processo da inspeção. */
(function(){
'use strict';
if(window.__bpfFotosPorProcesso)return;
if(typeof bpfAddPhotoFromF!=='function')return;
window.__bpfFotosPorProcesso=true;
const css=document.createElement('style');
css.textContent=`
#bpf-editor .bpf-nc-photo{margin:12px 0;padding:12px;border:1px solid #bfd5e1;border-left:4px solid #0a7199;border-radius:8px;background:#f2f8fc;display:flex;flex-wrap:wrap;gap:8px;align-items:end;scroll-margin-top:16px}
#bpf-editor .bpf-nc-photo .bpf-photo-process{margin:0;color:#17445c;font-weight:700}
#bpf-editor .bpf-nc-photo button{min-height:44px;background:#0a7199;color:white;border:0;border-radius:6px;font-weight:750;padding:8px 14px;cursor:pointer}
#bpf-editor .bpf-nc-photo button:disabled{opacity:.5}
#bpf-editor .bpf-nc-photo [role=status]{flex:1 1 100%;font-size:14px;color:#39566a}
#bpf-editor .bpf-note-photo-shortcut{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:8px;margin:0 0 0 8px;border:1px solid #b0cad7;border-radius:8px;background:#f2f8fc;color:#0a5d80;cursor:pointer;vertical-align:middle}
#bpf-editor .bpf-note-photo-shortcut svg{width:23px;height:23px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#bpf-editor .bpf-note-photo-shortcut:focus-visible{outline:3px solid #68b8e0;outline-offset:2px}
#bpf-editor .bpf-nc-photo [hidden]{display:none!important}
@media print{#bpf-editor .bpf-nc-photo,#bpf-editor .bpf-note-photo-shortcut{display:none!important}}
`;
document.head.append(css);
function iconButton(area,host){
 if(area.dataset.bpfPhotoShortcut)return;
 area.dataset.bpfPhotoShortcut='1';
 const button=document.createElement('button');button.type='button';button.className='bpf-note-photo-shortcut';
 button.title='Anexar fotos do processo';
 button.setAttribute('aria-label',button.title);
 button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h4l2-3h6l2 3h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"/><circle cx="12" cy="14" r="4"/></svg>';
 button.onclick=()=>{
  const bar=area.closest('#bpf-editor')?.querySelector('.bpf-nc-photo');
  bar?.scrollIntoView({behavior:'smooth',block:'start'});
  bar?.querySelector('button')?.focus({preventScroll:true});
 };
 host.append(button);
}
// A ferramenta original de colagem é mantida; o novo botão fica na mesma
// barra (inclusive quando a barra é ocultada pelo modo de OBS/NC separadas).
if(typeof bpfAttachNoteTools==='function'){
 const previous=bpfAttachNoteTools;
 window.bpfAttachNoteTools=function(area,box,page,code,panel,getAnswer,...rest){
  const result=previous.call(this,area,box,page,code,panel,getAnswer,...rest);
  const anchor=area.parentElement?.tagName==='LABEL'?area.parentElement:area;
  let host=anchor.nextElementSibling;
  if(!host?.classList.contains('bpf-note-tools'))host=box.querySelector('.bpf-note-tools');
  if(!host){host=document.createElement('div');host.className='bpf-note-tools';anchor.after(host);}
  iconButton(area,host);
  return result;
 };
}
// Atalho das caixas individuais para a mesma área de fotos.
window.BPFPhotoIndividualShortcut=function(area,host){
 const tools=document.createElement('div');tools.className='bpf-note-tools';host.append(tools);
 iconButton(area,tools);
};
window.bpfAddPhotoFromF=function(editor,row,page){
 const processCode=row.code.split('.').slice(0,2).join('.');
 const options=D.fields?.BPF_PhotoProcess_Imagem1?.options||[];
 const process=options.find(option=>option.split(/\s/)[0]===processCode)||titles[page.page]||processCode;
 const bar=document.createElement('div');
 bar.className='bpf-f-photo-tools bpf-nc-photo';
 const label=document.createElement('p');
 label.className='bpf-photo-process';
 label.textContent='Fotos — '+process.replace(/^\d+\.\d+\s+/,'');
 const button=document.createElement('button');
 button.type='button';
 button.textContent='Escolher do dispositivo';
 const camera=document.createElement('button');
 camera.type='button';
 camera.textContent='Tirar foto';
 const status=document.createElement('span');
 status.setAttribute('role','status');
 const view=document.createElement('button');
 view.type='button';
 view.textContent='Salvar e ver foto';
 view.hidden=true;
 const preview=document.createElement('img');
 preview.alt='Última foto anexada';
 preview.hidden=true;
 preview.style.cssText='max-width:180px;max-height:130px;object-fit:contain;flex:0 0 auto';
 bar.append(label,button,camera,status,preview,view);
 editor.append(bar);

 function attachPhoto(capture){
  chooseImage('',{process,location:'',status,capture,onInserted(slot){
   const widget=D.widgets.find(w=>w.name===slot&&w.page>=15);
   const image=images[slot];
   if(!widget||!image){status.textContent='A foto não foi localizada na galeria. Tente novamente.';return;}
   preview.src=image;
   preview.hidden=false;
   view.hidden=false;
   const index=bpfGallerySlotNames(bpfCurrentPhotoPages()).indexOf(slot);
   status.textContent+=' Local: Fotos '+(Math.floor(index/12)+1)+', posição '+(index%12+1)+'.';
   view.onclick=()=>{
    if(!bpfDismissEditor())return;
    sync();
    const nav=document.querySelector('#nav');
    nav.value=String(widget.page);
    nav.dispatchEvent(new Event('change',{bubbles:true}));
    requestAnimationFrame(()=>{
     const cell=document.querySelector('[data-image="'+CSS.escape(slot)+'"]');
     cell?.scrollIntoView({block:'center'});
    });
   };
  }});
 }
 button.onclick=()=>attachPhoto(false);
 camera.onclick=()=>attachPhoto(true);
};
})();
