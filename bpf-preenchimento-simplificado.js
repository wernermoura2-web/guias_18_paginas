/* Preenchimento direto nas tabelas e avisos de verificação por F. */
(() => {
 'use strict';
 const modeTitle='Preenchimento simplificado — F para Outras informações';
 const summary='Marque Sim ou Não na tabela. Use o F para preencher Outras informações, quando houver, e anexar fotos do processo.';
 const instructions='Marque Sim ou Não manualmente na linha do item, para cada captação ou grupo aplicável. Abra o F para preencher Outras informações. As escolhas nessa seção podem abrir campos complementares. As fotos são livres e recebem apenas a identificação do processo. Use Salvar e fechar para registrar o preenchimento e as fotos.';
 const insertionHelp='No F, expanda Inserir em Observações gerais, selecione os textos de Outras informações, indique a unidade e escolha Inserir como OBS ou Inserir como NC. Confira o texto inserido e complete o que foi constatado.';
 const format='Comece cada linha com OBS (observação) ou NC (não conformidade). Indique o item, o F e a captação, linha ou grupo aplicável antes de descrever o que foi constatado.';
 const videoSource='./videos-capacitacao/Preenchimento_simplificado_sem_telas_F.mp4?v=20261222-foto-processo-v5';
 const detailsLabels={
  sanitizers:'Identifique o saneante, a concentração, o tempo de contato e a frequência, quando aplicáveis.',
  telemetry:'Indique o parâmetro monitorado e onde a leitura é feita.',
  residue:'Identifique o saneante e o método de verificação do resíduo.',
  'inspection-frequency':'Informe a frequência registrada da inspeção.'
 };
 const style=document.createElement('style');
 style.textContent=`
  .bpf-ui-simple-fill{margin:0 0 16px;padding:10px 12px;border:1px solid #bdd4e1;border-radius:11px;background:#f1f7fb}
  .bpf-ui-simple-fill label{display:flex;align-items:center;gap:10px;justify-content:space-between;min-height:44px;color:#153b50;font-weight:750;cursor:pointer}
  .bpf-ui-simple-fill input{flex:none;width:22px;height:22px;accent-color:#086887}
  .bpf-ui-simple-fill p{margin:4px 0;color:#365768;font-size:14px}
  .bpf-ui-simple-fill details{margin:8px 0 0}
  .bpf-ui-simple-fill details p{padding:0 10px}
  .bpf-ui-simple-fill [data-video]{display:inline-block;margin-top:8px;color:#075577;font-weight:700;padding:7px 0}
  .bpf-simple-advice[hidden]{display:none!important}
  .bpf-simple-advice{position:fixed;z-index:10000;box-sizing:border-box;width:min(440px,calc(100vw - 24px));padding:14px;overflow:auto;overscroll-behavior:contain;background:#fff;border:1px solid #88aec3;border-radius:10px;box-shadow:0 6px 22px #12384a26;color:#173b50;font:14px/1.42 Arial,sans-serif}
  .bpf-simple-advice header{display:flex;align-items:center;justify-content:space-between;gap:10px;background:none!important;color:inherit!important;padding:0!important}
  .bpf-simple-advice h2{font-size:17px;margin:0}
  .bpf-simple-advice section{margin-top:10px;padding:9px 10px;background:#eff7fb;border-left:3px solid #086887}
  .bpf-simple-advice h3{margin:4px 0 8px;font-size:15px}
  .bpf-simple-advice p{margin:6px 0}
  .bpf-simple-advice ul{margin:6px 0 0;padding-left:21px}
  .bpf-simple-advice button{min-height:38px;padding:6px 10px;background:#086887;color:white;border:0;border-radius:7px;font:inherit;font-weight:700;cursor:pointer}
  .bpf-simple-advice footer{margin-top:12px}
  #bpf-editor.bpf-editor .bpf-consult-insert{margin-top:12px;padding:8px 10px;border:1px solid #94b3c6;border-radius:7px;background:#fff}
  .bpf-consult-insert summary{cursor:pointer;padding:5px 0;font-weight:700}
  .bpf-consult-insert label{display:flex;align-items:baseline;gap:7px;margin:7px 0}
  .bpf-consult-insert select{max-width:100%;font:inherit}
  .bpf-consult-insert button{margin:6px 7px 0 0}
  .bpf-consult-insert button:disabled{opacity:.55;cursor:default}
  .bpf-simple-video{max-width:min(90vw,460px);box-sizing:border-box;border:1px solid #bdd4e1;border-radius:12px}
  .bpf-simple-video video{display:block;width:100%;max-height:72dvh;margin-top:8px}
  @media print{.bpf-ui-simple-fill,.bpf-simple-advice,.bpf-simple-video{display:none!important}}
 `;
 document.head.append(style);
 let toggle;
 const advice=document.createElement('aside');
 advice.id='bpf-simple-advice';
 advice.className='bpf-simple-advice';
 advice.setAttribute('role','region');
 advice.setAttribute('aria-labelledby','bpf-simple-advice-title');
 advice.hidden=true;
 document.body.append(advice);
 let activeSheet;
 let opener;
 let closeTimer;
 let catalog;

 function text(tag,copy){
  const node=document.createElement(tag);
  node.textContent=copy;
  return node;
 }
 function showVideo(link,event){
  if(!window.HTMLDialogElement)return;
  event.preventDefault();
  const dialog=document.createElement('dialog');
  dialog.className='bpf-simple-video';
  dialog.setAttribute('aria-label','Vídeo de orientação do preenchimento simplificado');
  const close=text('button','Fechar vídeo');
  close.type='button';
  close.onclick=()=>dialog.close();
  const player=document.createElement('video');
  player.controls=true;
  player.playsInline=true;
  player.autoplay=true;
  player.src=link.href;
  dialog.append(close,player);
  dialog.addEventListener('close',()=>{player.pause();dialog.remove();link.focus();},{once:true});
  document.body.append(dialog);
  dialog.showModal();
 }
 function mountMenu(){
  const title=document.querySelector('#bpf-ui-hub .bpf-ui-actions')?.previousElementSibling;
  if(!title||toggle?.isConnected)return;
  const block=document.createElement('div');
  block.className='bpf-ui-simple-fill';
  const label=text('label',modeTitle);
  toggle=document.createElement('input');
  toggle.type='checkbox';
  label.append(toggle);
  toggle.checked=bpfSimplifiedActive();
  toggle.addEventListener('change',()=>{
   if(!bpfDismissEditor()){toggle.checked=bpfSimplifiedActive();return;}
   values.BPF_PreenchimentoSimplificado=toggle.checked?'1':'';
   changed();recalc();window.GuiaRecovery?.schedule?.();
  });
  const help=document.createElement('details');
  const sample='NC — 4.1.3 F1 — Captação 2 — O registro de higienização não foi apresentado.';
  help.append(text('summary','ⓘ Como preencher'),text('p',instructions),text('p',insertionHelp),text('p',format),text('p',sample));
  const video=text('a','▶ Vídeo de orientação');
  video.dataset.video='';
  video.href=videoSource;
  video.target='_blank';
  video.rel='noopener';
  video.addEventListener('click',event=>showVideo(video,event));
  block.append(label,text('p',summary),help,video);
  title.before(block);
 }
 function list(parent,entries){
  const unique=[...new Set(entries.filter(Boolean))];
  if(!unique.length)return;
  const ul=document.createElement('ul');
  for(const entry of unique)ul.append(text('li',entry));
  parent.append(ul);
 }
 function insertControls(page,row,panel,entries,observations,onInsert){
  const prompts=[...new Set(entries.filter(Boolean))];
  if(!prompts.length)return null;
  const details=document.createElement('details');
  details.className='bpf-consult-insert';
  details.append(text('summary','Inserir em Observações gerais'),
   text('p','Selecione os textos que deseja inserir. Confira o registro e complete o resultado, quando necessário.'));
  const unit=document.createElement('select');
  const units=[...new Set(panel.entries.filter(entry=>!bpfScopeUnavailable(page,entry.scope))
   .map(entry=>bpfScopeLabel(page,entry.scope)))];
  unit.add(new Option('Geral do item',''));
  for(const caption of units)unit.add(new Option(caption,caption));
  if(units.length===1)unit.value=units[0];
  const label=text('label','Captação, linha ou grupo');
  label.append(unit);
  details.append(label);
  const selected=new Set();
  const buttons=['OBS','NC'].map(marker=>{
   const button=text('button','Inserir como '+marker);
   button.type='button';
   button.disabled=true;
   button.addEventListener('click',()=>{
    const f=panel.label.match(/^F\d+/)?.[0]||panel.label;
    const base=[marker,row.code+' '+f,unit.value].filter(Boolean).join(' — ');
    const current=String(values[observations.dataset.field]||'');
    const existing=new Set(current.split(/\r?\n/).map(line=>line.trim()));
    const lines=[...selected].map(caption=>base+' — '+caption.replace(/\s+/g,' ').trim())
     .filter(line=>!existing.has(line));
    if(lines.length){
     observations.value=[current.trimEnd(),...lines].filter(Boolean).join('\n');
     observations.dispatchEvent(new Event('input',{bubbles:true}));
    }
    onInsert();
   });
   return button;
  });
  for(const prompt of prompts){
   const option=text('label',prompt);
   const check=document.createElement('input');
   check.type='checkbox';
   check.addEventListener('change',()=>{
    if(check.checked)selected.add(prompt);
    else selected.delete(prompt);
    buttons.forEach(button=>{button.disabled=!selected.size;});
   });
   option.prepend(check);
   details.append(option);
  }
  details.append(...buttons);
  return details;
 }
 function renderRow(page,row){
  const article=document.createElement('article');
  const line=[7,9].includes(page.page)?'Retornáveis':[8,10].includes(page.page)?'Descartáveis':'Geral';
  for(const panel of bpfPanels(page,row)){
   const group=document.createElement('section');
   const checks=bpfWaterCheck.get(row,panel.id)?.checks||[];
   const other=catalog.filter(record=>record[4]===row.code&&record[5]===line&&record[6]==='F'+(panel.id+1))
    .map(record=>[record[7],record[8]&&'('+record[8]+')'].filter(Boolean).join(' '));
   group.append(text('h3',panel.label));
   if(other.length){
    const details=checks.filter(check=>other.some(question=>question.startsWith(check.label)))
     .map(check=>detailsLabels[check.details]).filter(Boolean);
    group.append(text('p','Outras informações para verificar e registrar, quando aplicáveis.'));
    list(group,[...other,...details]);
   }else group.append(text('p','Confira os requisitos deste F e registre o que foi constatado.'));
   const requirements=[...panel.entries.map(({phrase,option})=>[
    option&&option!==phrase.text?option:phrase.text,phrase.guidance
   ].filter(Boolean).join(' — ')),...(panel.checklist||[])];
   list(group,requirements);
   article.append(group);
  }
  return article;
 }
 function closeAdvice(returnFocus=false){
  clearTimeout(closeTimer);
  if(!opener)return;
  const previous=opener;
  opener=null;
  advice.hidden=true;
  previous.setAttribute('aria-expanded','false');
  if(returnFocus&&previous.isConnected)previous.focus({preventScroll:true});
 }
 function scheduleClose(){
  clearTimeout(closeTimer);
  closeTimer=setTimeout(()=>closeAdvice(),280);
 }
 function positionAdvice(){
  if(!opener)return;
  const gap=7, margin=12;
  const {top,bottom,left,right}=opener.getBoundingClientRect();
  const width=document.documentElement.clientWidth,height=window.innerHeight;
  if(bottom<0||top>height||right<0||left>width){closeAdvice();return;}
  const panelWidth=advice.offsetWidth;
  const rightFits=right+gap+panelWidth<=width-margin;
  const leftFits=left-gap-panelWidth>=margin;
  if(rightFits||leftFits){
   advice.style.maxHeight=Math.max(0,height-2*margin)+'px';
   advice.style.left=(rightFits?right+gap:left-gap-panelWidth)+'px';
   advice.style.top=Math.max(margin,Math.min(top,height-advice.offsetHeight-margin))+'px';
   return;
  }
  const below=height-bottom-gap-margin,above=top-gap-margin;
  const showBelow=below>=Math.min(260,advice.scrollHeight)||below>=above;
  advice.style.maxHeight=Math.max(0,showBelow?below:above)+'px';
  advice.style.left=Math.max(margin,Math.min(left,width-panelWidth-margin))+'px';
  advice.style.top=(showBelow?bottom+gap:top-gap-advice.offsetHeight)+'px';
 }
 function openAdvice(button,page,row){
  clearTimeout(closeTimer);
  if(opener===button)return;
  closeAdvice();
  catalog??=bpfWaterCheck.metrics(values,true);
  const heading=text('h2','Avisos do item '+row.code);
  heading.id='bpf-simple-advice-title';
  advice.replaceChildren(heading,text('p','Clique no F para abrir as fotos do processo e as Outras informações disponíveis.'),renderRow(page,row));
  opener=button;
  advice.hidden=false;
  advice.scrollTop=0;
  positionAdvice();
 }
 function openInformation(row,page){
  if(!bpfDismissEditor())return;
  closeAdvice();
  const snapshot=bpfSnapshotEditor();
  const activeRow={...row,scopes:row.scopes.filter(scope=>!bpfScopeUnavailable(page,scope))};
  if(!activeRow.scopes.length){
   alert('Nenhuma unidade disponível para este item. Confira a situação no cabeçalho da unidade.');
   return;
  }
  const sheet=bpfSheets[page.page];
  const observations=sheet.querySelector('textarea.bpf-process-observation:not([readonly])');
  const editor=document.createElement('section');
  editor.id='bpf-editor';
  editor.className='bpf-editor bpf-simplified-information';
  editor.setAttribute('aria-label','Item '+row.code+' — Outras informações');
  const title=text('h2','Item '+row.code+' — Outras informações');
  const hint=text('p','Registre as informações complementares. Marque Sim ou Não diretamente na tabela.');
  editor.append(title,hint);
  bpfAddPhotoFromF(editor,activeRow,page);
  function finish(){
   if(!bpfDismissEditor())return;
   const button=sheet.querySelector('.bpf-f[data-code="'+row.code+'"]');
   button?.focus({preventScroll:true});
   button?.scrollIntoView({block:'center'});
  }
  function goToObservations(){
   if(!bpfDismissEditor())return;
   observations.focus({preventScroll:true});
   observations.scrollIntoView({block:'center'});
   observations.setSelectionRange(observations.value.length,observations.value.length);
  }
  catalog??=bpfWaterCheck.metrics(values,true);
  const line=[7,9].includes(page.page)?'Retornáveis':[8,10].includes(page.page)?'Descartáveis':'Geral';
  const panels=bpfPanels(page,activeRow);
  let hasInformation=false;
  for(const panel of panels){
   const section=document.createElement('fieldset');
   section.className='bpf-group';
   section.append(text('legend',panel.label));
   bpfWaterCheck.renderInformation(section,page,activeRow,panel);
   if(section.children.length<=1&&!(row.code==='4.10.4'&&panel.id===0))continue;
   hasInformation=true;
   if(observations){
    const captions=catalog.filter(entry=>entry[4]===row.code&&entry[5]===line&&entry[6]==='F'+(panel.id+1))
     .map(entry=>[entry[7],entry[8]&&'('+entry[8]+')'].filter(Boolean).join(' '));
    const insert=insertControls(page,row,panel,captions,observations,goToObservations);
    if(insert)section.append(insert);
   }
   editor.append(section);
  }
  if(!hasInformation){
   title.textContent='Item '+row.code+' — Fotos';
   editor.setAttribute('aria-label',title.textContent);
   hint.remove();
  }
  editor.bpfCommit=()=>{
   if(typeof bpfImageImportBusy!=='undefined'&&bpfImageImportBusy)return false;
   if(hasInformation)bpfSyncObservation(activeRow,page);
   changed();recalc();window.GuiaRecovery?.schedule?.();
   return true;
  };
  const actions=document.createElement('div');
  actions.className='bpf-editor-controls';
  const save=text('button','Salvar e fechar');
  const cancel=text('button','Retornar');
  save.type=cancel.type='button';
  save.addEventListener('click',finish);
  cancel.addEventListener('click',()=>{
   if(typeof bpfImageImportBusy!=='undefined'&&bpfImageImportBusy)return;
   bpfCancelEditor(editor,snapshot,row);
  });
  actions.append(save,cancel);
  editor.append(actions);
  host.after(editor);
  editor.scrollIntoView({block:'start',behavior:'instant'});
 }
 advice.addEventListener('pointerenter',()=>clearTimeout(closeTimer));
 advice.addEventListener('pointerleave',scheduleClose);
 document.addEventListener('pointerdown',event=>{
  if(opener&&!opener.contains(event.target)&&!advice.contains(event.target))closeAdvice();
 });
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&opener){
   event.preventDefault();
   closeAdvice(advice.contains(document.activeElement));
  }
 });
 window.addEventListener('resize',positionAdvice);
 window.addEventListener('scroll',event=>{
  if(event.target!==advice)positionAdvice();
 },{capture:true,passive:true});
 function linkItems(sheet,page){
  for(const button of sheet.querySelectorAll('.bpf-item-code>.bpf-f[data-code]')){
   if(button.dataset.bpfSimpleHover)continue;
   const row=page.rows.find(item=>item.code===button.dataset.code);
   if(!row)continue;
   button.dataset.bpfSimpleHover='1';
   button.addEventListener('pointerenter',event=>{
    if(event.pointerType==='mouse'&&bpfSimplifiedActive()&&!document.querySelector('#bpf-editor'))
     openAdvice(button,page,row);
   });
   button.addEventListener('pointerleave',scheduleClose);
  }
 }
 function refresh(){
  const active=bpfSimplifiedActive();
  document.documentElement.classList.toggle('bpf-simplified',active);
  if(toggle)toggle.checked=active;
  const sheet=active?document.querySelector('#pages .page.active'):null;
  if(sheet!==activeSheet)closeAdvice();
  activeSheet=sheet;
  const page=sheet&&BPF_PHRASES.find(entry=>entry.page===Number(sheet.dataset.page));
  if(page)linkItems(sheet,page);
 }
 window.BPFSimplified={refresh,open:openInformation};
 mountMenu();
 if(!toggle){
  const observer=new MutationObserver(()=>{
   mountMenu();
   if(toggle){observer.disconnect();refresh();}
  });
  observer.observe(document.body,{childList:true,subtree:true});
 }
 refresh();
})();
