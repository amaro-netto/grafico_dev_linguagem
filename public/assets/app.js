/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Lógica do gerador (formulário, prévia e cópia do código)
 * @author amaro-netto / Amaro Amarante da Silva Netto
 * @company CTRL+3 · ctrl3.com.br (desenvolvedor da empresa)
 * @contact contato@amaronetto.com.br
 * @date 10/12/2026
 * * SOBRE OS DIREITOS AUTORAIS:
 * A arquitetura, design estrutural e desenvolvimento deste software foram
 * realizados pelo autor supracitado. Os direitos patrimoniais e de licença
 * de uso pertencem à CTRL+3 (ctrl3.com.br).
 * * Ficam resguardados os direitos morais do autor original, sendo vedada a
 * remoção deste aviso de autoria do código-fonte (Lei 9.609/1998).
 */

(() => {
  'use strict';

  const USERNAME_RE = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
  const HIDE_RE = /^[\w+#.\- ]*(,[\w+#.\- ]*)*$/;
  const SOLID_BG = { classic: 'ffffff', light: 'ffffff', dark: '0d1117', ctrl3: '101820' };
  const THEME_COLORS = {
    classic: { lineColor: '36a2eb', fillColor: '36a2eb', pointColor: '36a2eb', textColor: '222222', gridColor: 'c8c8c8', angleLineColor: '000000' },
    light: { lineColor: '0a66c2', fillColor: '0a66c2', pointColor: '0f2d59', textColor: '222222', gridColor: '9aa4b2', angleLineColor: '9aa4b2' },
    dark: { lineColor: '58a6ff', fillColor: '58a6ff', pointColor: '79c0ff', textColor: 'e6edf3', gridColor: '6e7681', angleLineColor: '6e7681' },
    ctrl3: { lineColor: '00d6c9', fillColor: '00d6c9', pointColor: 'f5f7fa', textColor: 'f5f7fa', gridColor: '89939f', angleLineColor: '89939f' },
  };

  const $ = (sel) => document.querySelector(sel);
  const form = $('#form');
  const username = $('#username');
  const hide = $('#hide');
  const previa = $('#previa');
  const img = $('#grafico');
  const vazio = $('#vazio');
  const alerta = $('#alerta');
  const codigo = $('#codigo');
  const saida = $('#saida');
  const gerarBtn = $('#gerar-btn');
  const toast = $('#toast');
  const colorInputs = [...form.querySelectorAll('[data-cor]')];
  const customized = new Set();
  let formato = 'md';
  let ultimo = null;

  function setErro(input, msg) {
    const p = document.getElementById(input.getAttribute('aria-describedby'));
    p.textContent = msg || '';
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }

  function mostrarAlerta(msg) {
    alerta.textContent = msg || '';
    alerta.classList.toggle('visivel', Boolean(msg));
  }

  function carregando(sim) {
    previa.setAttribute('aria-busy', sim ? 'true' : 'false');
    gerarBtn.disabled = sim;
    gerarBtn.textContent = sim ? 'Gerando...' : 'Gerar gráfico';
  }

  function validar() {
    let ok = true;
    const user = username.value.trim().replace(/^@/, '');
    if (!user) {
      setErro(username, 'Digite o seu usuário do GitHub.');
      ok = false;
    } else if (!USERNAME_RE.test(user)) {
      setErro(username, 'Usuário inválido: use só letras, números e hífens (até 39 caracteres).');
      ok = false;
    } else {
      setErro(username, '');
    }
    if (!HIDE_RE.test(hide.value)) {
      setErro(hide, 'Use nomes de linguagens separados por vírgula, ex.: HTML, CSS.');
      ok = false;
    } else {
      setErro(hide, '');
    }
    if (!ok) form.querySelector('[aria-invalid=true]').focus();
    return ok ? user : null;
  }

  function montarParams(user) {
    const data = new FormData(form);
    const theme = data.get('theme');
    const params = new URLSearchParams({ username: user });
    if (theme !== 'classic') params.set('theme', theme);
    if (data.get('count') !== '5') params.set('count', data.get('count'));
    const hidden = hide.value.split(',').map((s) => s.trim()).filter(Boolean).join(',');
    if (hidden) params.set('hide', hidden);
    if (!data.get('others')) params.set('others', 'false');
    if (data.get('forks')) params.set('forks', 'true');
    if (data.get('solid')) params.set('bg', SOLID_BG[theme]);
    for (const input of colorInputs) {
      if (customized.has(input.name)) params.set(input.name, input.value.slice(1));
    }
    return params;
  }

  function atualizarCodigo() {
    if (!ultimo) return;
    const { url, user } = ultimo;
    const alt = `Linguagens mais usadas por ${user} no GitHub`;
    const textos = {
      md: `[![${alt}](${url})](${location.origin}/grafico)`,
      html: `<p align="center">\n  <a href="${location.origin}/grafico"><img src="${url}" alt="${alt}" width="500"></a>\n</p>`,
      url,
    };
    saida.value = textos[formato];
  }

  async function gerar(event) {
    if (event) event.preventDefault();
    mostrarAlerta('');
    const user = validar();
    if (!user) return;

    const params = montarParams(user);
    const url = `${location.origin}/api/generate-chart?${params}`;
    carregando(true);

    try {
      // Consulta o JSON primeiro para mostrar uma mensagem de erro clara.
      const resposta = await fetch(`/api/languages?${params}`);
      const dados = await resposta.json().catch(() => ({}));
      if (!resposta.ok) throw new Error(dados.error || 'Não foi possível gerar o gráfico agora.');
      if (!dados.top || dados.top.length === 0) {
        throw new Error(`Nenhum repositório público com código encontrado para "${user}".`);
      }

      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = () => reject(new Error('A imagem não carregou. Tente de novo em instantes.'));
        img.src = url;
      });

      img.alt = `Gráfico de radar com as linguagens mais usadas por ${user}: ` +
        dados.top.map((l) => `${l.name} ${l.percent}%`).join(', ');
      img.hidden = false;
      vazio.hidden = true;
      codigo.hidden = false;
      ultimo = { url, user };
      atualizarCodigo();
      history.replaceState(null, '', `?${params}#gerar`);
    } catch (erro) {
      mostrarAlerta(erro.message);
    } finally {
      carregando(false);
    }
  }

  function mostrarToast(msg) {
    toast.textContent = msg;
    toast.classList.add('visivel');
    clearTimeout(mostrarToast.t);
    mostrarToast.t = setTimeout(() => toast.classList.remove('visivel'), 2500);
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(saida.value);
    } catch {
      saida.select();
      document.execCommand('copy');
    }
    mostrarToast('Código copiado!');
  }

  function aplicarCoresDoTema() {
    const cores = THEME_COLORS[form.theme.value];
    customized.clear();
    for (const input of colorInputs) input.value = `#${cores[input.name]}`;
  }

  // Eventos
  form.addEventListener('submit', gerar);
  $('#copiar').addEventListener('click', copiar);
  $('#limpar-cores').addEventListener('click', () => { aplicarCoresDoTema(); if (ultimo) gerar(); });
  form.theme.addEventListener('change', () => { aplicarCoresDoTema(); if (ultimo) gerar(); });
  for (const input of colorInputs) {
    input.addEventListener('change', () => { customized.add(input.name); if (ultimo) gerar(); });
  }
  for (const name of ['count', 'others', 'forks', 'solid']) {
    form[name].addEventListener('change', () => { if (ultimo) gerar(); });
  }
  username.addEventListener('input', () => setErro(username, ''));
  document.querySelectorAll('[data-formato]').forEach((aba) => {
    aba.addEventListener('click', () => {
      formato = aba.dataset.formato;
      document.querySelectorAll('[data-formato]').forEach((b) => b.setAttribute('aria-selected', String(b === aba)));
      atualizarCodigo();
    });
  });

  // Abre já preenchido quando a URL tem ?username=...
  const q = new URLSearchParams(location.search);
  if (q.get('username')) {
    username.value = q.get('username');
    if (q.get('theme') && THEME_COLORS[q.get('theme')]) form.theme.value = q.get('theme');
    if (q.get('count')) form.count.value = q.get('count');
    if (q.get('hide')) hide.value = q.get('hide');
    if (q.get('others') === 'false') form.others.checked = false;
    if (q.get('forks') === 'true') form.forks.checked = true;
    if (q.get('bg') && q.get('bg') !== 'transparent') form.solid.checked = true;
    aplicarCoresDoTema();
    for (const input of colorInputs) {
      const v = q.get(input.name);
      if (v && /^[0-9a-f]{6}$/i.test(v)) { input.value = `#${v}`; customized.add(input.name); }
    }
    gerar();
  }
})();
