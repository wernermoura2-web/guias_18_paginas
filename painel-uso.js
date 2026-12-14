(() => {
  'use strict';
  const { endpoint, registrar } = window.GuiaUsoPublico;
  const el = id => document.getElementById(id);
  const dialog = el('statDialog');
  const medidor = {
    acessos: ['statAcessos', 'Aberturas do Guia', 'Cada abertura do Guia conta, inclusive reaberturas pela mesma pessoa.'],
    iniciadas: ['statIniciadas', 'Avaliações iniciadas', 'Conta uma vez por avaliação quando há uma primeira resposta sanitária registrada.'],
    concluidas: ['statConcluidas', 'Avaliações concluídas', 'Conta uma vez quando todos os itens aplicáveis do roteiro de avaliação têm resposta registrada.'],
    avaliacoes: ['statAvaliacoes', 'Guias com PDF gerado', 'Conta guias quando o PDF é gerado, inclusive preenchimentos parciais.'],
    ufs: ['statUfs', 'UFs com PDF gerado', 'Conta os estados e o Distrito Federal quando houve PDF gerado com uma UF reconhecida no endereço. PDFs com UF indefinida continuam na contagem de PDFs.'],
    compartilhamentos: ['statCompartilhamentos', 'Compartilhamentos iniciados', 'Conta os toques em Compartilhar Guia, mesmo que o envio seja cancelado.'],
    segundosUso: ['statTempo', 'Tempo total de uso do Guia', 'Soma do tempo de uso das sessões no formulário. A contagem começa após a primeira interação e pausa com a página em segundo plano ou após cinco minutos de inatividade. Sessões simultâneas são somadas.']
  };
  const formatoMes = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const valido = numero => Number.isSafeInteger(numero) && numero >= 0;
  const numero = valor => valido(valor) ? valor.toLocaleString('pt-BR') : '—';
  let estados = [];
  let historico = [];
  let consulta = 0;

  function duracao(segundos) {
    if (!valido(segundos)) return '—';
    if (segundos < 60) return segundos.toLocaleString('pt-BR') + ' s';
    const horas = Math.floor(segundos / 3600);
    const minutos = Math.floor(segundos / 60) % 60;
    return horas ? numero(horas) + ' h ' + minutos + ' min' : minutos + ' min';
  }

  function mesLabel(mes) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) return '';
    return formatoMes.format(new Date(mes + '-01T00:00:00Z'));
  }

  document.querySelectorAll('#publicStats .stat-info').forEach(botao => {
    botao.addEventListener('click', () => {
      const [, titulo, texto] = medidor[botao.dataset.info];
      el('statDialogTitle').textContent = titulo;
      el('statDialogText').textContent = botao.dataset.info === 'ufs' && estados.length
        ? texto + ' UFs identificadas: ' + estados.join(', ') + '.'
        : texto;
      dialog.showModal();
    });
  });
  el('statDialogClose').onclick = () => dialog.close();
  el('shareGuide').addEventListener('click', () => registrar('compartilhar').catch(() => {}));

  function renderizarMes() {
    const mes = historico.find(item => item.mes === el('statMes').value);
    const linhas = el('statMesValores');
    linhas.replaceChildren();
    if (!mes) return;
    const medidas = [
      ['Aberturas', mes.acessos], ['Avaliações iniciadas', mes.iniciadas],
      ['Avaliações concluídas', mes.concluidas], ['Guias com PDF', mes.avaliacoes],
      ['Compartilhamentos iniciados', mes.compartilhamentos], ['Avaliações em equipe', mes.emEquipe],
      ['Tempo total de uso no mês', mes.segundosUso, duracao]
    ];
    for (const [titulo, valor, formatar = numero] of medidas) {
      const linha = document.createElement('div');
      const rotulo = document.createElement('dt');
      const dado = document.createElement('dd');
      rotulo.textContent = titulo;
      dado.textContent = formatar(valor);
      linha.append(rotulo, dado);
      linhas.append(linha);
    }
  }
  el('statMes').addEventListener('change', renderizarMes);

  async function atualizar() {
    const atual = ++consulta;
    try {
      const resposta = await fetch(endpoint, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' });
      const dados = await resposta.json();
      if (atual !== consulta) return;
      if (!['acessos', 'avaliacoes', 'ufs', 'compartilhamentos'].every(campo => valido(dados[campo]))) {
        throw new Error('Indicadores inválidos');
      }
      for (const [chave, [id]] of Object.entries(medidor)) {
        el(id).textContent = (chave === 'segundosUso' ? duracao : numero)(dados[chave]);
      }
      estados = Array.isArray(dados.ufsLista) ? dados.ufsLista.filter(uf => /^[A-Z]{2}$/.test(uf)) : [];
      const periodos = Array.isArray(dados.mesesDetalhes) ? dados.mesesDetalhes
        : (dados.meses || []).map(([mes, acessos, avaliacoes]) => ({ mes, acessos, avaliacoes }));
      historico = periodos.filter(item => mesLabel(item.mes)).sort((a, b) => b.mes.localeCompare(a.mes)).slice(0, 12);
      const desde = mesLabel(dados.desde) || mesLabel(historico.at(-1)?.mes);
      el('statPeriodo').textContent = desde ? 'Dados acumulados desde ' + desde : '';
      el('statStatus').textContent = '';
      const seletor = el('statMes');
      const selecionado = seletor.value;
      seletor.replaceChildren(...historico.map(item => new Option(mesLabel(item.mes), item.mes)));
      if (historico.some(item => item.mes === selecionado)) seletor.value = selecionado;
      el('statHistorico').hidden = !historico.length;
      el('statMesStatus').textContent = historico.length ? '' : 'Ainda não há dados mensais.';
      renderizarMes();
    } catch (_) {
      if (atual !== consulta) return;
      el('statStatus').textContent = 'Indicadores temporariamente indisponíveis.';
      el('statMesStatus').textContent = 'Não foi possível atualizar os dados mensais.';
    }
  }

  window.addEventListener('pageshow', atualizar);
  el('statEvolucao').addEventListener('toggle', () => {
    if (el('statEvolucao').open) atualizar();
  });
})();
