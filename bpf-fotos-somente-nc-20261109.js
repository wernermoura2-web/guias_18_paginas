/* Atalhos de fotografias de evidência e documentos conferidos, em todos os F. */
(function(){
'use strict';
if(window.__bpfFotosFSimNao20261109)return;
if(typeof bpfAddPhotoFromF!=='function'||typeof bpfPanels!=='function')return;
window.__bpfFotosFSimNao20261109=true;
const css=document.createElement('style');
css.textContent=`
#bpf-editor .bpf-nc-photo{margin:12px 0;padding:12px;border:1px solid #bfd5e1;border-left:4px solid #0a7199;border-radius:8px;background:#f2f8fc;display:flex;flex-wrap:wrap;gap:8px;align-items:end;scroll-margin-top:16px}
#bpf-editor .bpf-nc-photo label{flex:1 1 220px;color:#17445c;font-size:14px;font-weight:700}
#bpf-editor .bpf-nc-photo select,#bpf-editor .bpf-nc-photo input{box-sizing:border-box;display:block;margin-top:5px;width:100%;min-height:44px;background:white;border:1px solid #a9c5d5;border-radius:5px;font:inherit;padding:8px}
#bpf-editor .bpf-nc-photo button{min-height:44px;background:#0a7199;color:white;border:0;border-radius:6px;font-weight:750;padding:8px 14px;cursor:pointer}
#bpf-editor .bpf-nc-photo button:disabled{opacity:.5}
#bpf-editor .bpf-nc-photo [role=status]{flex:1 1 100%;font-size:14px;color:#39566a}
#bpf-editor .bpf-photo-units{flex:1 1 100%;min-width:0;border:1px solid #bfd5e1;border-radius:8px;padding:8px;margin:0}
#bpf-editor .bpf-photo-units legend{font-weight:700;color:#17445c;font-size:14px}
#bpf-editor .bpf-photo-units label{display:inline-flex;align-items:center;gap:8px;min-height:44px;margin-right:16px}
#bpf-editor .bpf-photo-units input{width:20px;height:20px;min-height:0;margin:0;accent-color:#0a7199}
#bpf-editor .bpf-note-photo-shortcut{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:8px;margin:0 0 0 8px;border:1px solid #b0cad7;border-radius:8px;background:#f2f8fc;color:#0a5d80;cursor:pointer;vertical-align:middle}
#bpf-editor .bpf-note-photo-shortcut svg{width:23px;height:23px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#bpf-editor .bpf-note-photo-shortcut:focus-visible{outline:3px solid #68b8e0;outline-offset:2px}
#bpf-editor .bpf-nc-photo [hidden]{display:none!important}
@media print{#bpf-editor .bpf-nc-photo,#bpf-editor .bpf-note-photo-shortcut{display:none!important}}
`;
document.head.append(css);
const contexts=new WeakMap();
const fLabel=(row,panel)=>row.code==='4.10.3'?'F'+(panel.id+1):(String(panel.label||'').match(/^F\d+/)?.[0]||'F'+(panel.id+1));
const readNote=(page,row,panel,answer)=>String(values[bpfGroupNoteName(page,row,panel,answer)]||'').trim();
function eligible(page,row,documents=false){
 const out=[];
 for(const panel of bpfPanels(page,row)){
  const entries=panel.entries||[],f=fLabel(row,panel),answered=[];
  const add=(entry,answer)=>{if(entry&&['1','0'].includes(answer)&&!answered.some(x=>x.entry===entry&&x.answer===answer))answered.push({entry,answer});};
  for(const entry of entries)add(entry,values[entry.name]);
  if(!answered.length&&typeof bpfUnifiedAnswer==='function'&&typeof bpfUnifiedSelection==='function'){
   const answer=bpfUnifiedAnswer(page,row,panel);
   if(['1','0'].includes(answer)){
    const selected=new Set(bpfUnifiedSelection(page,row,panel));
    for(const entry of entries)if(selected.has(entry.name))add(entry,answer);
   }
  }
  if(panel.checklist&&typeof bpfChecklistSelected==='function'){
   for(const answer of ['1','0']){
    const selected=bpfChecklistSelected(page,row,panel,answer);
    if(Array.isArray(selected)&&selected.length&&entries.length&&!answered.some(x=>x.answer===answer))add(entries[0],answer);
   }
  }
  const push=(entry,answer)=>{
   const note=answer?readNote(page,row,panel,answer):'';
   if(!documents&&answer==='0'&&!note)return;
   const unit=entry&&typeof bpfScopeLabel==='function'?bpfScopeLabel(page,entry.scope):'Estabelecimento';
   const result=answer==='1'?(note?'SIM (OBS)':'SIM'):answer==='0'?(note?'NÃO (NC)':'NÃO'):'Documento conferido';
   const id=[panel.id,unit,answer].join('|');
   const existing=out.find(x=>x.id===id);
   if(existing){if(entry)existing.entryIds.push(entry.name);return;}
   out.push({id,panelId:panel.id,f,unit,result,answer,entryIds:entry?[entry.name]:[]});
  };
  for(const item of answered)push(item.entry,item.answer);
  // Documentos podem ser fotografados antes da conclusão da avaliação, sem
  // atribuir SIM/NÃO a um documento ou exigir uma NC ainda não registrada.
  if(documents){
   if(!entries.length)push(null,'');
   for(const entry of entries)if(!answered.some(x=>x.entry===entry))push(entry,'');
  }
 }
 return out;
}
function iconButton(area,host,page,code,panel,getAnswer,individual=null){
 if(area.dataset.bpfPhotoShortcut)return;
 area.dataset.bpfPhotoShortcut='1';
 const button=document.createElement('button');button.type='button';button.className='bpf-note-photo-shortcut';
 button.title='Anexar fotos desta OBS/NC ou dos documentos conferidos';
 button.setAttribute('aria-label',button.title);
 button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h4l2-3h6l2 3h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"/><circle cx="12" cy="14" r="4"/></svg>';
 button.onclick=()=>{
  const editor=area.closest('#bpf-editor'),ctx=editor&&contexts.get(editor);
  if(!ctx||ctx.code!==code){alert('Abra o item F para anexar a foto.');return;}
  let answer=typeof getAnswer==='function'?String(getAnswer()||''):'';
  if(!['0','1'].includes(answer)){
   const row=ctx.row;
   answer=area.dataset.note===bpfGroupNoteName(page,row,panel,'0')?'0':'1';
  }
  ctx.jump({panelId:panel.id,answer,individual,area});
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
  iconButton(area,host,page,code,panel,getAnswer);
  return result;
 };
}
// Chamado pelo gerador das caixas individuais: associa também a opção exata.
window.BPFPhotoIndividualShortcut=function(area,host,page,row,panel,getAnswer,item){
 const tools=document.createElement('div');tools.className='bpf-note-tools';host.append(tools);
 iconButton(area,tools,page,row.code,panel,getAnswer,item);
};
window.bpfAddPhotoFromF=function(editor,row,page){
 const simplified=editor.classList.contains('bpf-simplified-information');
 const bar=document.createElement('div');bar.className='bpf-f-photo-tools bpf-nc-photo';bar.tabIndex=-1;
 const label=document.createElement('label');label.textContent='Foto do F:';
 const select=document.createElement('select');select.setAttribute('aria-label',simplified?'Selecionar F da foto':'Selecionar F e resultado');label.append(select);
 const typeLabel=document.createElement('label');typeLabel.textContent='Tipo de foto';
 const type=document.createElement('select');type.setAttribute('aria-label','Tipo de foto');
 for(const [v,t] of (simplified?[['assessment','Evidência de Outras informações'],['document','Documento conferido']]:[['assessment','Evidência da avaliação'],['obs','Evidência da OBS'],['nc','Evidência da NC'],['document','Documento conferido']])){const o=document.createElement('option');o.value=v;o.textContent=t;type.append(o);}typeLabel.append(type);
 const nameLabel=document.createElement('label');nameLabel.textContent='Identificação do documento (opcional)';
 const name=document.createElement('input');name.type='text';name.maxLength=80;name.placeholder='Ex.: POP de higienização';nameLabel.append(name);
 const button=document.createElement('button');button.type='button';button.textContent='Escolher do dispositivo';
 const camera=document.createElement('button');camera.type='button';camera.textContent='Tirar foto';
 camera.title='Abrir a câmera para fotografar e anexar ao F selecionado';
 const status=document.createElement('span');status.setAttribute('role','status');
 const view=document.createElement('button');view.type='button';view.textContent='Salvar e ver foto';view.hidden=true;
 const preview=document.createElement('img');preview.alt='Última foto anexada';preview.hidden=true;preview.style.cssText='max-width:180px;max-height:130px;object-fit:contain;border-radius:6px;flex:0 0 auto';
 const units=document.createElement('fieldset');units.className='bpf-photo-units';
 bar.append(label,typeLabel,nameLabel,units,button,camera,status,preview,view);editor.append(bar);
 let list=[],filter=null,optionLabel='',selectedUnits=new Set(),unitGroup='';
 const groupResult=item=>simplified?(type.value==='document'?'Documento conferido':'Outras informações'):item.answer==='1'?(type.value==='obs'?'SIM (OBS)':item.result):item.answer==='0'?(type.value==='nc'?'NÃO (NC)':item.result):'Documento conferido';
 function renderUnits(){
  const group=list.find(g=>g.id===select.value);
  if(unitGroup!==group?.id){selectedUnits.clear();unitGroup=group?.id||'';}
  const labels=group?.items.map(x=>x.unit).filter(Boolean)||[];
  const unique=[...new Set(labels)];
  for(const u of selectedUnits)if(!unique.includes(u))selectedUnits.delete(u);
  if(filter?.individual&&unique.length===1)selectedUnits.add(unique[0]);
  units.hidden=!group||unique.length<=1&&unique[0]==='Estabelecimento';
  units.replaceChildren();
  const legend=document.createElement('legend');legend.textContent='Unidades da foto (opcional)';units.append(legend);
  function check(caption,checked,onchange){
   const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.checked=checked;c.onchange=()=>{onchange(c.checked);renderUnits();};l.append(c,document.createTextNode(caption));units.append(l);
  }
  if(unique.length>1)check('Todas',unique.every(u=>selectedUnits.has(u)),checked=>{selectedUnits=new Set(checked?unique:[]);});
  for(const u of unique)check(u,selectedUnits.has(u),checked=>{if(checked)selectedUnits.add(u);else selectedUnits.delete(u);});
 }
 function refresh(message=''){
  const previous=select.value,documents=type.value==='document';
  nameLabel.hidden=!documents;
  let items=eligible(page,row,documents||simplified);
  if(simplified)items=items.map(item=>({...item,answer:''}));
  if(type.value==='obs')items=items.filter(item=>item.answer==='1');
  if(type.value==='nc')items=items.filter(item=>item.answer==='0');
  if(filter){
   let matched=items.filter(item=>item.panelId===filter.panelId&&item.answer===filter.answer);
   if(documents&&!matched.length)matched=items.filter(item=>item.panelId===filter.panelId&&!item.answer);
   if(filter.individual){const exact=matched.filter(item=>item.entryIds.includes(filter.individual.id));if(exact.length)matched=exact;}
   items=matched;
  }
  const groups=new Map();
  for(const item of items){
   const id=item.panelId+'|'+item.answer;
   if(!groups.has(id))groups.set(id,{...item,id,items:[]});
   groups.get(id).items.push(item);
  }
  list=[...groups.values()];
  select.replaceChildren();
  const placeholder=document.createElement('option');placeholder.value='';placeholder.textContent=list.length?(simplified?'Selecione o F da foto':'Selecione F e resultado'):'Nenhuma opção disponível';select.append(placeholder);
  for(const item of list){const o=document.createElement('option');o.value=item.id;o.textContent=item.f+' — '+groupResult(item);select.append(o);}
  if(list.some(item=>item.id===previous))select.value=previous;
  else if(list.length===1)select.value=list[0].id;
  else select.value='';
  renderUnits();button.disabled=camera.disabled=!select.value;
  if(simplified){status.textContent=message||'Selecione o F da foto e, se desejar, identifique a unidade.';return;}
  status.textContent=message||(list.length?(documents?'Identifique o documento e selecione uma ou mais fotos.':'O vínculo com o F e o resultado já está definido. Marque uma ou mais unidades somente se desejar identificá-las.'):'Marque SIM ou NÃO no F. Para foto de NÃO, preencha também a NC; para um documento conferido, altere o tipo de foto.');
 }
 const clear=document.createElement('button');clear.type='button';clear.textContent='Mostrar todos os F';clear.style.cssText='background:#e5f1f7;color:#17445c;border:1px solid #a9c5d5';clear.hidden=true;bar.insertBefore(clear,status);
 clear.onclick=()=>{filter=null;optionLabel='';clear.hidden=true;select.value='';refresh();};
 select.onchange=()=>{renderUnits();button.disabled=camera.disabled=!select.value;};
 type.onchange=()=>{select.value='';selectedUnits.clear();unitGroup='';if(filter&&((type.value==='obs'&&filter.answer==='0')||(type.value==='nc'&&filter.answer==='1'))){filter=null;optionLabel='';clear.hidden=true;}refresh();};
 function attachPhoto(capture){
  const selected=select.value;refresh();
  const picked=list.find(item=>item.id===selected);if(!picked)return;
  const processCode=row.code.split('.').slice(0,2).join('.');
  const options=D.fields?.BPF_PhotoProcess_Imagem1?.options||[];
  const process=options.find(option=>option.split(/\s/)[0]===processCode)||processCode;
  const documents=type.value==='document',docName=name.value.trim();
  const result=groupResult(picked);
  // Identificação prioritária antes das descrições, para caber na legenda já existente.
  const location=['Item '+row.code,picked.f,documents?'DOCUMENTO'+(picked.answer?' — '+result:''):result,[...selectedUnits].join(' + '),documents?docName:'',optionLabel].filter(Boolean).join(' — ').slice(0,120);
  // O seletor nativo preserva a confirmação/cancelamento da câmera do celular.
  // Remova capture ao escolher arquivos para manter o acesso à galeria.
  const input=document.querySelector('#imageInput');
  if(capture)input.setAttribute('capture','environment');else input.removeAttribute('capture');
  input.multiple=!capture;
  chooseImage('',{process,location,status,capture,onInserted(slot){
   const widget=D.widgets.find(w=>w.name===slot&&w.page>=15);
   const image=images[slot];
   if(!widget||!image){status.textContent='A foto não foi localizada na galeria. Tente novamente.';return;}
   preview.src=image;preview.hidden=false;view.hidden=false;
   const index=bpfGallerySlotNames(bpfCurrentPhotoPages()).indexOf(slot);
   status.textContent+=' Local: Fotos '+(Math.floor(index/12)+1)+', posição '+(index%12+1)+'. Salve e confira.';
   view.onclick=()=>{
    const dlg=bar.closest('#bpf-editor');
    if(dlg&&!bpfDismissEditor())return;
    sync();
    const nav=document.querySelector('#nav');nav.value=String(widget.page);nav.dispatchEvent(new Event('change',{bubbles:true}));
    requestAnimationFrame(()=>{const cell=Array.from(document.querySelectorAll('[data-image]')).find(el=>el.dataset.image===slot);if(cell){cell.scrollIntoView({block:'center'});if(!cell.querySelector('img')&&images[slot]){const img=new Image();img.src=images[slot];img.alt='Imagem anexada';cell.replaceChildren(img);}}});
   };
  }});
 }
 button.onclick=()=>attachPhoto(false);
 camera.onclick=()=>attachPhoto(true);
 contexts.set(editor.closest('#bpf-editor')||editor,{code:row.code,row,jump(request){
  filter=request;optionLabel=request.individual?.label||'';clear.hidden=false;type.value=request.answer==='0'?'nc':'obs';select.value='';selectedUnits.clear();unitGroup='';
  refresh('Foto vinculada a '+fLabel(row,bpfPanels(page,row).find(p=>p.id===request.panelId)||{id:request.panelId})+' — '+(request.answer==='0'?'NÃO (NC)':'SIM (OBS)')+'. Marque uma ou várias unidades, se desejar.');
  if(!list.length)refresh();
  bar.scrollIntoView({behavior:'smooth',block:'start'});select.focus({preventScroll:true});
 }});
 editor.addEventListener('input',event=>{if(!bar.contains(event.target))requestAnimationFrame(()=>refresh());});
 editor.addEventListener('change',event=>{if(!bar.contains(event.target))requestAnimationFrame(()=>refresh());});
 refresh();
};
})();
