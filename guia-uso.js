(() => {
  'use strict';
  const endpoint = 'https://script.google.com/macros/s/AKfycbwXzC0whzBCdWerfeV6UKlZKzoEi0KJXWcJuLJtjmCXzCKxlRbJWHPY4sch3KcCJ9M4/exec';
  const registrar = (...evento) => fetch(endpoint, {
    method: 'POST', mode: 'no-cors', credentials: 'omit',
    referrerPolicy: 'no-referrer', keepalive: true,
    body: JSON.stringify(['publico', ...evento])
  });
  window.GuiaUsoPublico = { endpoint, registrar };

  if (!/\/(equipe|individual)\.html$/i.test(location.pathname) || !globalThis.crypto?.subtle) return;

  const hex = bytes => Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  const sessao = hex(crypto.getRandomValues(new Uint8Array(32)));
  const limiteInatividade = 5 * 60 * 1000;
  const hojeEmBrasilia = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit'
  });
  const tempos = new Map();
  const enviados = new Map();
  let ultimaInteracao = 0;
  let medidoAte = Date.now();
  let visivel = document.visibilityState === 'visible';

  function medir(agora) {
    const ate = Math.min(agora, ultimaInteracao + limiteInatividade);
    if (visivel && ultimaInteracao && ate > medidoAte) {
      let inicio = medidoAte;
      while (inicio < ate) {
        const dia = hojeEmBrasilia.format(inicio);
        const proximaMeiaNoite = Date.parse(dia + 'T00:00:00-03:00') + 86400000;
        const fim = Math.min(ate, proximaMeiaNoite);
        tempos.set(dia, (tempos.get(dia) || 0) + fim - inicio);
        inicio = fim;
      }
    }
    medidoAte = agora;
  }

  let ultimoEnvio = 0;
  function enviarTempo(forcar = false) {
    const agora = Date.now();
    medir(agora);
    if (!forcar && agora - ultimoEnvio < 60000) return;
    ultimoEnvio = agora;
    const ontem = hojeEmBrasilia.format(agora - 86400000);
    for (const [dia, milissegundos] of tempos) {
      if (dia < ontem) {
        tempos.delete(dia);
        enviados.delete(dia);
        continue;
      }
      const segundos = Math.floor(milissegundos / 1000);
      if (!segundos || (!forcar && enviados.get(dia) === segundos)) continue;
      enviados.set(dia, segundos);
      registrar('tempo', sessao, dia, Math.min(segundos, 86400)).catch(() => {
        if (enviados.get(dia) === segundos) enviados.delete(dia);
      });
    }
  }

  function interagir(evento) {
    if (!evento.isTrusted || !visivel) return;
    const agora = Date.now();
    medir(agora);
    ultimaInteracao = agora;
  }
  for (const evento of ['pointerdown', 'keydown', 'wheel', 'touchmove']) {
    document.addEventListener(evento, interagir, { capture: true, passive: true });
  }
  document.addEventListener('visibilitychange', () => {
    enviarTempo(true);
    visivel = document.visibilityState === 'visible';
    ultimaInteracao = 0;
    medidoAte = Date.now();
  });
  window.addEventListener('pagehide', () => {
    enviarTempo(true);
    visivel = false;
    ultimaInteracao = 0;
  });
  window.addEventListener('pageshow', () => {
    visivel = document.visibilityState === 'visible';
    medidoAte = Date.now();
  });
  setInterval(() => enviarTempo(), 10000);

  const registros = new Map();
  let tarefa;
  function marcar(tipo, id) {
    const chave = tipo + ':' + id;
    if (registros.has(chave)) return;
    const envio = crypto.subtle.digest('SHA-256', new TextEncoder().encode('guia-uso-v1|' + id))
      .then(hash => registrar(tipo, hex(new Uint8Array(hash))));
    registros.set(chave, envio);
    envio.catch(() => registros.delete(chave));
  }

  window.GuiaUsoPublico.verificar = () => {
    clearTimeout(tarefa);
    tarefa = setTimeout(() => {
      const estado = window.Guia?.estadoDeUso?.();
      if (!estado?.id || estado.vinculada) return;
      if (estado.temResposta) marcar('iniciada', estado.id);
      if (estado.completa) marcar('concluida', estado.id);
      if (estado.emEquipe) marcar('equipe', estado.id);
    }, 300);
  };
})();
