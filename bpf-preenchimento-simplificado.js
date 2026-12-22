/* Preenchimento direto nas tabelas e avisos de verificação por F. */
(() => {
 'use strict';
 const modeTitle='Preenchimento simplificado sem abrir as telas F';
 const summary='Marque Sim ou Não na tabela e registre OBS e NC em Observações gerais.';
 const instructions='Marque a resposta em cada linha, para cada captação ou grupo aplicável. Confira os avisos do item e registre manualmente todas as observações, não conformidades e informações solicitadas.';
 const format='Comece cada linha com OBS (observação) ou NC (não conformidade). Indique o item, o F e a captação, linha ou grupo aplicável antes de descrever o que foi constatado.';
 const videoSource='./videos-capacitacao/Preenchimento_simplificado_sem_telas_F.mp4';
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
  .bpf-simple-advice{box-sizing:border-box;width:min(100%,960px);margin:12px auto;padding:14px;background:#fff;border:1px solid #bdd4e1;border-radius:10px;color:#173b50}
  .bpf-simple-advice h2{font-size:18px;margin:0 0 8px}
  .bpf-simple-advice article{margin-top:12px;padding:10px;background:#eff7fb;border-left:3px solid #086887;scroll-margin-top:12px}
  .bpf-simple-advice h3,.bpf-simple-advice h4{margin:4px 0 8px}
  .bpf-simple-advice p{margin:6px 0;line-height:1.42}
  .bpf-simple-advice ul{margin:5px 0 12px;padding-left:23px;line-height:1.42}
  .bpf-simple-advice button{min-height:44px;padding:7px 12px;background:#086887;color:white;border:0;border-radius:7px;font:inherit;font-weight:700;cursor:pointer}
  .bpf-simple-item-link{display:none;color:#124969;background:#e2f1f7;font-size:1.55cqw;text-align:center;font-weight:700;text-decoration:underline;align-content:center}
  :root.bpf-simplified #pages .page :is(button.bpf-f,button.bpf-f-destaque){display:none!important}
  .bpf-simplified .page .bpf-item-code>.bpf-simple-item-link{display:grid}
  .bpf-simple-video{max-width:min(90vw,460px);box-sizing:border-box;border:1px solid #bdd4e1;border-radius:12px}
  .bpf-simple-video video{display:block;width:100%;max-height:72dvh;margin-top:8px}
  @media print{.bpf-ui-simple-fill,.bpf-simple-advice,.bpf-simple-item-link,.bpf-simple-video{display:none!important}}
 `;
 document.head.append(style);
 let toggle;
 let advice;
 let adviceKey;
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
  help.append(text('summary','ⓘ Como preencher'),text('p',instructions),text('p',format),text('p',sample));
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
 function renderRow(section,page,row){
  const article=document.createElement('article');
  article.id='bpf-aviso-'+page.page+'-'+row.code;
  article.tabIndex=-1;
  article.append(text('h3','Item '+row.code),text('p',row.description));
  const line=[7,9].includes(page.page)?'Retornáveis':[8,10].includes(page.page)?'Descartáveis':'Geral';
  for(const panel of bpfPanels(page,row)){
   const group=document.createElement('section');
   group.append(text('h4',panel.label+' — Verifique'));
   list(group,[...panel.entries.map(({phrase,option})=>[
    option&&option!==phrase.text?option:phrase.text,phrase.guidance
   ].filter(Boolean).join(' — ')),...(panel.checklist||[])]);
   const checks=bpfWaterCheck.get(row,panel.id)?.checks||[];
   const other=catalog.filter(record=>record[4]===row.code&&record[5]===line&&record[6]==='F'+(panel.id+1))
    .map(record=>[record[7],record[8]&&'('+record[8]+')'].filter(Boolean).join(' '));
   const details=checks.filter(check=>other.some(question=>question.startsWith(check.label)))
    .map(check=>detailsLabels[check.details]).filter(Boolean);
   if(other.length){
    group.append(text('p','Outras informações para verificar e registrar manualmente, quando aplicáveis.'));
    list(group,[...other,...details]);
   }
   article.append(group);
  }
  section.append(article);
 }
 function linkItems(sheet,page){
  for(const source of sheet.querySelectorAll('.bpf-item-code>.bpf-f[data-code]')){
   if(source.parentElement.querySelector('.bpf-simple-item-link'))continue;
   const {code}=source.dataset;
   const id='bpf-aviso-'+page.page+'-'+code;
   if(!document.getElementById(id))continue;
   const link=text('a','Avisos');
   link.className='bpf-simple-item-link';
   link.href='#'+id;
   link.title='Ver orientações do item '+code;
   link.addEventListener('click',event=>{
    event.preventDefault();
    const target=document.getElementById(id);
    target?.focus({preventScroll:true});
    target?.scrollIntoView({block:'start'});
   });
   source.after(link);
  }
 }
 function refresh(){
  const active=bpfSimplifiedActive();
  document.documentElement.classList.toggle('bpf-simplified',active);
  if(toggle)toggle.checked=active;
  if(!active){advice?.remove();adviceKey=null;return;}
  const sheet=document.querySelector('#pages .page.active');
  const page=BPF_PHRASES.find(entry=>entry.page===Number(sheet?.dataset.page));
  const key=page&&[page.page,values.BPF_InspectorRevisions||''].join('|');
  if(adviceKey===key&&advice?.isConnected)return;
  advice?.remove();
  adviceKey=key;
  if(!page)return;
  catalog??=bpfWaterCheck.metrics(values,true);
  advice=document.createElement('section');
  advice.className='bpf-simple-advice';
  advice.append(text('h2','Avisos de verificação por item'),text('p',format));
  const observations=sheet.querySelector('textarea.bpf-process-observation:not([readonly])');
  if(observations){
   const jump=text('button','Ir para Observações gerais');
   jump.type='button';
   jump.onclick=()=>{observations.focus({preventScroll:true});observations.scrollIntoView({block:'center'});};
   advice.append(jump);
  }
  for(const row of page.rows)renderRow(advice,page,row);
  sheet.after(advice);
  linkItems(sheet,page);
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
