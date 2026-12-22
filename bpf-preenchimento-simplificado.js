/* Preenchimento direto nas tabelas e avisos de verificação por F. */
(() => {
 'use strict';
 const modeTitle='Preenchimento simplificado — F apenas para consulta';
 const summary='Marque Sim ou Não na tabela. Use o F para consultar e inserir Outras informações em Observações gerais.';
 const instructions='Marque Sim ou Não manualmente na linha do item, para cada captação ou grupo aplicável. Abra o F para consultar os requisitos e os campos condicionais.';
 const insertionHelp='No F, expanda Inserir em Observações gerais, selecione os textos de Outras informações, indique a unidade e escolha Inserir como OBS ou Inserir como NC. Confira o texto inserido e complete o que foi constatado.';
 const format='Comece cada linha com OBS (observação) ou NC (não conformidade). Indique o item, o F e a captação, linha ou grupo aplicável antes de descrever o que foi constatado.';
 const videoSource='./videos-capacitacao/Preenchimento_simplificado_sem_telas_F.mp4?v=20261222-consulta-f-v3';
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
  .bpf-simple-item-link{display:none;align-items:center;justify-content:center;padding:0;border:1px solid #07577b;border-radius:3px;background:#087aaa;color:#fff;font:800 2.3cqw Arial,sans-serif;cursor:help}
  .bpf-simple-item-link:focus-visible{outline:2px solid #f2ad35;outline-offset:1px}
  :root.bpf-simplified #pages .page :is(button.bpf-f,button.bpf-f-destaque):not(.bpf-simple-item-link){display:none!important}
  .bpf-simplified #pages .page .bpf-item-code>span{pointer-events:none}
  .bpf-simplified #pages .page .bpf-item-code>.bpf-simple-item-link{display:flex;position:relative;z-index:51;grid-row:2;min-height:0;min-width:0;width:100%;height:100%;line-height:1}
  .bpf-f-consult{box-sizing:border-box;width:min(94vw,730px);max-height:88dvh;padding:0;border:1px solid #88aec3;border-radius:12px;color:#173b50;background:#fff;font:15px/1.45 Arial,sans-serif}
  .bpf-f-consult::backdrop{background:#0d2d48a8}
  .bpf-f-consult>header{position:sticky;top:0;display:flex;justify-content:space-between;align-items:center;gap:12px;z-index:1;background:#0b5c91!important;color:#fff!important}
  .bpf-f-consult h2{font-size:19px;margin:0}
  .bpf-f-consult .bpf-consult-body{padding:12px 16px}
  .bpf-f-consult section{margin:15px 0;padding:12px 14px;border:1px solid #94b3c6;border-radius:8px;background:#f8fcff}
  .bpf-f-consult h3,.bpf-f-consult h4{margin:0 0 8px}
  .bpf-f-consult ul{padding-left:22px}
  .bpf-f-consult button{min-height:44px;padding:7px 12px;border:1px solid #94b3c6;border-radius:7px;background:#fff;color:#12435f;font:700 14px Arial;cursor:pointer}
  .bpf-f-consult .bpf-consult-extra{padding:10px 12px;margin:10px 0;background:#e9f5fa;border-left:3px solid #086887}
  .bpf-f-consult .bpf-consult-extra li{margin-bottom:6px}
  .bpf-f-consult .bpf-consult-insert{margin-top:12px;padding:8px 10px;border:1px solid #94b3c6;border-radius:7px;background:#fff}
  .bpf-consult-insert summary{cursor:pointer;padding:5px 0;font-weight:700}
  .bpf-consult-insert label{display:flex;align-items:baseline;gap:7px;margin:7px 0}
  .bpf-consult-insert select{max-width:100%;font:inherit}
  .bpf-consult-insert button{margin:6px 7px 0 0}
  .bpf-consult-insert button:disabled{opacity:.55;cursor:default}
  .bpf-simple-video{max-width:min(90vw,460px);box-sizing:border-box;border:1px solid #bdd4e1;border-radius:12px}
  .bpf-simple-video video{display:block;width:100%;max-height:72dvh;margin-top:8px}
  @media print{.bpf-ui-simple-fill,.bpf-simple-advice,.bpf-simple-item-link,.bpf-simple-video,.bpf-f-consult{display:none!important}}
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
 function renderRow(page,row,observations=null,onInsert=null){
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
   const branches=onInsert?(bpfWaterCheck.consultation?.(page,row,panel)||[]):[];
   if(branches.length){
    const details=document.createElement('div');
    details.className='bpf-consult-extra';
    details.append(text('h4','Campos condicionais da tela F'));
    for(const branch of branches){
     details.append(text('p',branch.caption));
     list(details,branch.fields);
    }
    group.append(details);
   }
   if(observations){
    const texts=[...other,...branches.filter(branch=>branch.information).flatMap(branch=>[branch.caption,...branch.fields])];
    const insert=insertControls(page,row,panel,texts,observations,onInsert);
    if(insert)group.append(insert);
   }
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
  advice.replaceChildren(heading,text('p','Clique no F para abrir a consulta completa.'),renderRow(page,row));
  opener=button;
  advice.hidden=false;
  advice.scrollTop=0;
  positionAdvice();
 }
 function openConsultation(button,sheet,page,row){
  closeAdvice();
  catalog??=bpfWaterCheck.metrics(values,true);
  const dialog=document.createElement('dialog');
  dialog.className='bpf-f-consult';
  const header=document.createElement('header');
  const heading=text('h2','Item '+row.code+' — Consulta do F');
  heading.id='bpf-consult-title';
  dialog.setAttribute('aria-labelledby',heading.id);
  const close=text('button','Fechar consulta');
  close.type='button';
  close.addEventListener('click',()=>dialog.close());
  header.append(heading,close);
  const body=document.createElement('div');
  body.className='bpf-consult-body';
  const observations=sheet.querySelector('textarea.bpf-process-observation:not([readonly])');
  function goToObservations(){
   dialog.close('observacoes');
   observations.focus({preventScroll:true});
   observations.scrollIntoView({block:'center'});
   observations.setSelectionRange(observations.value.length,observations.value.length);
  }
  body.append(text('p',row.description),text('p','Confira os requisitos e as informações aplicáveis. Marque Sim ou Não na tabela e registre o resultado em Observações gerais.'),
   renderRow(page,row,observations,goToObservations));
  if(observations){
   const jump=text('button','Ir para Observações gerais');
   jump.type='button';
   jump.addEventListener('click',goToObservations);
   body.append(jump);
  }
  dialog.append(header,body);
  dialog.addEventListener('close',()=>{
   const focusButton=dialog.returnValue!=='observacoes';
   dialog.remove();
   button.setAttribute('aria-expanded','false');
   if(focusButton&&button.isConnected)button.focus({preventScroll:true});
  },{once:true});
  document.body.append(dialog);
  button.setAttribute('aria-expanded','true');
  dialog.showModal();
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
  for(const source of sheet.querySelectorAll('.bpf-item-code>.bpf-f[data-code]')){
   if(source.parentElement.querySelector('.bpf-simple-item-link'))continue;
   const row=page.rows.find(item=>item.code===source.dataset.code);
   if(!row)continue;
   const button=text('button','F');
   button.type='button';
   button.className='bpf-simple-item-link';
   button.setAttribute('aria-label','F — Avisos do item '+row.code);
   button.setAttribute('aria-haspopup','dialog');
   button.setAttribute('aria-expanded','false');
   button.addEventListener('pointerenter',event=>{
    if(event.pointerType==='mouse')openAdvice(button,page,row);
   });
   button.addEventListener('pointerleave',scheduleClose);
   button.addEventListener('click',()=>openConsultation(button,sheet,page,row));
   source.after(button);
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
 window.BPFSimplified={refresh};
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
