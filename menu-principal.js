/* Acesso ao menu inicial, preservado fora dos relatórios impressos. */
(()=>{
 'use strict';
 if(window.top!==window.self||document.getElementById('bpf-main-navigation'))return;
 const script=document.currentScript;
 const home=new URL('./index.html',script?.src||location.href);
 if(location.pathname===home.pathname)return;
 const style=document.createElement('style');
 style.textContent='#bpf-main-navigation{box-sizing:border-box;position:sticky;top:0;z-index:10000;display:flex;align-items:center;min-height:56px;padding:6px 16px;background:#fff;border-bottom:1px solid #c8dbe5;font:600 16px/1.4 Arial,sans-serif}#bpf-main-navigation a{display:inline-flex;align-items:center;min-height:44px;padding:6px 14px;border:1px solid #a3bfce;border-radius:8px;color:#15394b;background:#fff;text-decoration:none}#bpf-main-navigation a:focus-visible{outline:3px solid #68b6df;outline-offset:2px}@media print{#bpf-main-navigation{display:none!important}}';
 document.head.append(style);
 const nav=document.createElement('nav');nav.id='bpf-main-navigation';nav.setAttribute('aria-label','Navegação principal');
 const link=document.createElement('a');link.href=home.href;link.target='_top';link.textContent='Menu principal';nav.append(link);document.body.prepend(nav);
 const frame=document.getElementById('formulario');
 if(frame){document.body.style.display='flex';document.body.style.flexDirection='column';frame.style.flex='1 1 auto';frame.style.minHeight='0';frame.style.height='calc(100dvh - 57px)';nav.style.flex='0 0 auto';}
})();
