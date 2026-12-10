/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Página do ranking: entrar e sair (chama /api/inscricao)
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

  const form = document.getElementById('form-ranking');
  if (!form) return;
  const input = form.querySelector('input[name=username]');
  const msg = document.getElementById('rk-msg');
  const RE = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
  let acao = 'entrar';
  const pre = new URLSearchParams(location.search).get('u');
  if (pre && RE.test(pre)) input.value = pre;

  form.querySelectorAll('[data-acao]').forEach((b) => b.addEventListener('click', () => { acao = b.dataset.acao; }));

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const username = input.value.trim().replace(/^@/, '');
    if (!RE.test(username)) {
      input.setAttribute('aria-invalid', 'true');
      msg.textContent = 'Digite um usuário válido do GitHub.';
      msg.className = 'rk-msg erro';
      input.focus();
      return;
    }
    input.setAttribute('aria-invalid', 'false');
    const botoes = form.querySelectorAll('button');
    botoes.forEach((b) => { b.disabled = true; });
    msg.className = 'rk-msg';
    msg.textContent = acao === 'entrar' ? 'Conferindo o README do seu perfil...' : 'Saindo do ranking...';
    try {
      const r = await fetch('/api/inscricao', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, acao }),
      });
      const dados = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(dados.error || 'Não deu certo agora. Tente de novo.');
      msg.className = 'rk-msg ok';
      msg.textContent = dados.posicao
        ? `${dados.mensagem} Você está em ${dados.posicao}º de ${dados.total} nesta temporada.`
        : dados.mensagem;
      if (acao === 'entrar') setTimeout(() => location.reload(), 2500);
    } catch (erro) {
      msg.className = 'rk-msg erro';
      msg.textContent = erro.message;
    } finally {
      botoes.forEach((b) => { b.disabled = false; });
    }
  });
})();
