/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Página do ranking de times de monstrinhos por temporada (rota /ranking)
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


'use strict';

// /ranking?t=2026-12&tipo=geral|elemento|lang&v=<elemento ou linguagem>

const { escapeXml: esc } = require('../lib/error-svg');
const { parseText } = require('../lib/validate');
const { RODA, elementoId, COR_ELEMENTO } = require('../lib/duel');
const { ESTAGIOS } = require('../lib/monsters');
const { BASE, pagina, enviarHtml } = require('../lib/pagina');
const ranking = require('../lib/ranking');

const ELEMENTO_NOME = Object.fromEntries(RODA.map((e) => [elementoId(e), e]));

function tamanho(bytes) {
  return bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function link(t, tipo, v) {
  const p = new URLSearchParams({ t });
  if (tipo !== 'geral') { p.set('tipo', tipo); p.set('v', v); }
  return `/ranking?${p}`;
}

/** Miniatura do monstrinho (imagem cacheada da galeria). */
function mini(m, tamanhoPx = 40) {
  if (!m) return '';
  return `<img src="/api/team?lang=${encodeURIComponent(m.linguagem)}&amp;stage=${m.estagio}" alt="${esc(`${m.nome}, ${ESTAGIOS[m.estagio].nome} de ${m.linguagem}`)}" title="${esc(m.nome)}" width="${tamanhoPx}" height="${tamanhoPx}" loading="lazy">`;
}

const INSCRICAO = `
    <section id="entrar" class="painel ranking-entrar" aria-labelledby="titulo-entrar">
      <h2 id="titulo-entrar">Entre no ranking</h2>
      <p>O ranking é só para quem quer participar. Para provar que a conta é sua, sem login:</p>
      <ol>
        <li>Abra o seu time em <code>/time/seu-usuario</code> e copie o Markdown "Time no README do GitHub".</li>
        <li>Cole no README do seu perfil (o repositório com o mesmo nome do seu usuário) e salve.</li>
        <li>Volte aqui e clique em <strong>Entrar</strong>. Sua posição se atualiza sozinha sempre que seu time é visto.</li>
      </ol>
      <form class="figurinha-form" id="form-ranking" novalidate>
        <label for="rk-user" class="skip">Usuário do GitHub</label>
        <input type="text" id="rk-user" name="username" placeholder="seu usuário do GitHub" autocapitalize="off" spellcheck="false" required aria-describedby="rk-msg">
        <button class="btn btn-primario" type="submit" data-acao="entrar">Entrar</button>
        <button class="btn btn-secundario" type="submit" data-acao="sair">Sair do ranking</button>
      </form>
      <p class="rk-msg" id="rk-msg" role="status" aria-live="polite"></p>
      <small>Para sair, tire o time do README e clique em "Sair do ranking". A temporada vira todo dia 1º.</small>
    </section>`;

module.exports = async (req, res) => {
  const q = req.query || {};
  const atual = ranking.temporadaAtual();
  const t = ranking.temporadaValida(q.t) || atual;
  let tipo = ['elemento', 'lang'].includes(q.tipo) ? q.tipo : 'geral';
  const v = parseText(q.v, 40);
  if (tipo === 'elemento' && !ELEMENTO_NOME[v]) tipo = 'geral';
  if (tipo === 'lang' && !v) tipo = 'geral';
  const canon = `${BASE}/ranking`;

  const enviar = (status, body) => enviarHtml(res, status, pagina({
    title: `Ranking de times · Temporada ${ranking.nomeTemporada(t)} | GrafDev`,
    desc: 'Ranking dos times de monstrinhos: geral, por elemento e por linguagem. Entre, evolua seus monstrinhos e suba na temporada.',
    canon,
    body,
    scripts: ['/assets/copiar.js', '/assets/ranking.js'],
  }), 'public, max-age=0, s-maxage=120, stale-while-revalidate=600');

  const cabecalho = `
    <section class="hero" style="padding-bottom:8px">
      <span class="rotulo">Temporada ${esc(ranking.nomeTemporada(t))}${t === atual ? ' · em andamento' : ''}</span>
      <h1>Ranking de times</h1>
      <p>Qual time de monstrinhos tem mais poder na temporada? Veja o geral, por elemento e por linguagem.</p>
    </section>`;

  if (!ranking.enabled()) {
    return enviar(200, `${cabecalho}
    <section class="painel" style="margin-bottom:56px"><h2>O ranking abre em breve</h2><p>Enquanto isso, monte o seu <a href="/#comecar">time de monstrinhos</a> e chame alguém pra uma batalha.</p></section>`);
  }

  try {
    const [lista, langs] = await Promise.all([
      ranking.listar({ tipo, valor: v, temporada: t, limite: 50 }),
      ranking.linguagens(t),
    ]);

    const abas = [`<a href="${link(t, 'geral')}"${tipo === 'geral' ? ' aria-current="page"' : ''}>Geral</a>`,
      ...RODA.map((e) => {
        const id = elementoId(e);
        return `<a href="${link(t, 'elemento', id)}"${tipo === 'elemento' && v === id ? ' aria-current="page"' : ''}><span class="rk-ponto" style="background:${COR_ELEMENTO[e]}"></span>${esc(e)}</a>`;
      })].join('');
    const seletorLang = langs.length ? `
      <form class="rk-lang" action="/ranking" method="get">
        <input type="hidden" name="t" value="${esc(t)}"><input type="hidden" name="tipo" value="lang">
        <label for="rk-lang">Por linguagem</label>
        <select id="rk-lang" name="v" onchange="this.form.submit()">
          <option value="">Escolha</option>${langs.map((l) => `<option${tipo === 'lang' && v === l ? ' selected' : ''}>${esc(l)}</option>`).join('')}
        </select>
        <noscript><button class="btn btn-secundario" type="submit">Ver</button></noscript>
      </form>` : '';

    const colunaMonstros = (p) => {
      if (tipo === 'elemento') {
        const m = p.melhores && p.melhores[v];
        return m ? `<span class="rk-mons">${mini(m)} ${esc(m.nome)}</span>` : '';
      }
      if (tipo === 'lang') {
        const m = (p.time || []).find((x) => x.linguagem === v);
        return m ? `<span class="rk-mons">${mini(m)} ${esc(m.nome)}</span>` : `<span class="rk-mons">${esc(v)}</span>`;
      }
      return `<span class="rk-mons">${(p.time || []).map((m) => mini(m, 36)).join('')}</span>`;
    };
    const valor = (p) => (tipo === 'lang' ? esc(tamanho(p.pontos)) : tipo === 'elemento' ? Math.round(p.pontos) : p.poder);

    const linhas = lista.map((p) => `
          <tr>
            <td class="rk-pos">${p.posicao}</td>
            <td><a class="rk-dev" href="/time/${encodeURIComponent(p.login)}"><img src="https://github.com/${encodeURIComponent(p.login)}.png?size=64" alt="" width="32" height="32" loading="lazy"> <span>${esc(p.nome)}<small>@${esc(p.login)}</small></span></a></td>
            <td>${colunaMonstros(p)}</td>
            <td class="rk-nota">${valor(p)}</td>
          </tr>`).join('');

    const titulo = tipo === 'geral' ? 'geral' : tipo === 'elemento' ? `do elemento ${ELEMENTO_NOME[v]}` : `de ${v}`;
    const tabela = lista.length ? `
      <table class="rk-tabela">
        <caption class="skip">Ranking ${esc(titulo)}</caption>
        <thead><tr><th scope="col">#</th><th scope="col">Treinador</th><th scope="col">${tipo === 'geral' ? 'Lutadores' : 'Monstrinho'}</th><th scope="col">${tipo === 'lang' ? 'Código' : 'Poder'}</th></tr></thead>
        <tbody>${linhas}
        </tbody>
      </table>` : '<p class="painel">Ninguém nessa lista ainda. Que tal ser o primeiro?</p>';

    const anterior = ranking.temporadaAnterior(t);
    const navTemporada = `<p class="rk-temporadas"><a href="/ranking?t=${anterior}">← Temporada ${esc(ranking.nomeTemporada(anterior))}</a>${t !== atual ? ` · <a href="/ranking">Temporada atual</a>` : ''}</p>`;

    return enviar(200, `${cabecalho}
    <section class="ranking">
      <nav class="rk-abas" aria-label="Tipo de ranking">${abas}</nav>${seletorLang}
      ${tabela}
      ${navTemporada}
    </section>${t === atual ? INSCRICAO : ''}
    <div style="height:56px"></div>`);
  } catch (error) {
    console.error('[ranking] erro:', error);
    return enviar(503, `${cabecalho}<section class="painel" style="margin-bottom:56px"><h2>Ranking fora do ar</h2><p>Não conseguimos ler o ranking agora. Tente de novo em instantes.</p></section>`);
  }
};
