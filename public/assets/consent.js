/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Banner de cookies e carregamento do analytics após consentimento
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

  const CHAVE = 'grafdev-consentimento';
  const banner = document.getElementById('cookies');

  function carregarAnalytics() {
    if (window.va) return;
    // Vercel Web Analytics (sem cookies). Ative em: Vercel > Projeto > Analytics.
    window.va = window.va || function va(...args) { (window.vaq = window.vaq || []).push(args); };
    const s = document.createElement('script');
    s.src = '/_vercel/insights/script.js';
    s.defer = true;
    document.head.appendChild(s);
  }

  function ler() {
    try { return localStorage.getItem(CHAVE); } catch { return null; }
  }

  function salvar(valor) {
    try { localStorage.setItem(CHAVE, valor); } catch { /* navegação privada */ }
  }

  const escolha = ler();
  if (escolha === 'sim') carregarAnalytics();
  if (!escolha && banner) banner.hidden = false;

  document.querySelectorAll('[data-consentir]').forEach((botao) => {
    botao.addEventListener('click', () => {
      const valor = botao.dataset.consentir;
      salvar(valor);
      banner.hidden = true;
      if (valor === 'sim') carregarAnalytics();
      else if (window.va) location.reload(); // desliga o analytics já carregado
    });
  });

  document.querySelectorAll('[data-abrir-cookies]').forEach((botao) => {
    botao.addEventListener('click', () => { banner.hidden = false; });
  });

  document.querySelectorAll('[data-ano]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();

// Formulários "Ver minha figurinha": vão direto para /u/<usuario>.
(() => {
  'use strict';
  const RE = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
  document.querySelectorAll('form[data-figurinha]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      const input = form.querySelector('input[name=username]');
      const user = input.value.trim().replace(/^@/, '');
      event.preventDefault();
      if (!RE.test(user)) {
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        return;
      }
      window.location.href = `/u/${encodeURIComponent(user)}`;
    });
  });
})();

// Formulários de duelo: vão direto para /duelo/<a>/<b>.
(() => {
  'use strict';
  const RE = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
  document.querySelectorAll('form[data-duelo]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      const campos = [...form.querySelectorAll('input[name=a], input[name=b]')];
      const valores = campos.map((c) => c.value.trim().replace(/^@/, ''));
      event.preventDefault();
      const ruim = campos.find((c, i) => c.type !== 'hidden' && !RE.test(valores[i]));
      if (ruim || !valores.every((v) => RE.test(v))) {
        const alvo = ruim || campos.find((c) => c.type !== 'hidden');
        alvo.setAttribute('aria-invalid', 'true');
        alvo.focus();
        return;
      }
      window.location.href = `/duelo/${valores.map(encodeURIComponent).join('/')}`;
    });
  });
})();
