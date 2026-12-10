/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Página do ranking por temporada, renderizada no servidor (rota /ranking)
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

// /ranking?t=2026-12&tipo=geral|classe|lang&v=<classe ou linguagem>

const TEMPLATE = require('../lib/figurinha-template');
const { escapeXml: esc } = require('../lib/error-svg');
const { parseText } = require('../lib/validate');
const { CLASSES } = require('../lib/card-score');
const ranking = require('../lib/ranking');

const BASE = process.env.SITE_URL || 'https://grafdev.amaronetto.com.br';

function page({ title, desc, canon, body }) {
  return TEMPLATE
    .split('%%TITLE%%').join(esc(title))
    .split('%%DESC%%').join(esc(desc))
    .split('%%CANON%%').join(esc(canon))
    .split('%%OGIMG%%').join(esc(`${BASE}/og-image.png`))
    .split('%%ROBOTS%%').join('<meta name="robots" content="index, follow, max-image-preview:large">')
    .split('%%BODY%%').join(body)
    .replace('<script src="/assets/figurinha.js" defer></script>', '<script src="/assets/figurinha.js" defer></script>\n  <script src="/assets/ranking.js" defer></script>');
}

function tamanho(bytes) {
  return bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function link(t, tipo, v) {
  const p = new URLSearchParams({ t });
  if (tipo !== 'geral') { p.set('tipo', tipo); p.set('v', v); }
  return `/ranking?${p}`;
}

const INSCRICAO = `
    <section id="entrar" class="painel ranking-entrar" aria-labelledby="titulo-entrar">
      <h2 id="titulo-entrar">Entre no ranking</h2>
      <p>O ranking é só para quem quer participar. Para provar que a conta é sua, sem login:</p>
      <ol>
        <li>Abra a sua figurinha em <code>/u/seu-usuario</code> e copie o Markdown "Para o README".</li>
        <li>Cole no README do seu perfil (o repositório com o mesmo nome do seu usuário) e salve.</li>
        <li>Volte aqui e clique em <strong>Entrar</strong>. Sua posição se atualiza sozinha sempre que sua figurinha é vista.</li>
      </ol>
      <form class="figurinha-form" id="form-ranking" novalidate>
        <label for="rk-user" class="skip">Usuário do GitHub</label>
        <input type="text" id="rk-user" name="username" placeholder="seu usuário do GitHub" autocapitalize="off" spellcheck="false" required aria-describedby="rk-msg">
        <button class="btn btn-primario" type="submit" data-acao="entrar">Entrar</button>
        <button class="btn btn-secundario" type="submit" data-acao="sair">Sair do ranking</button>
      </form>
      <p class="rk-msg" id="rk-msg" role="status" aria-live="polite"></p>
      <small>Para sair, tire a figurinha do README e clique em "Sair do ranking". A temporada vira todo dia 1º.</small>
    </section>`;

module.exports = async (req, res) => {
  const q = req.query || {};
  const atual = ranking.temporadaAtual();
  const t = ranking.temporadaValida(q.t) || atual;
  let tipo = ['classe', 'lang'].includes(q.tipo) ? q.tipo : 'geral';
  let v = parseText(q.v, 40);
  if (tipo === 'classe' && !CLASSES[v]) tipo = 'geral';
  if (tipo === 'lang' && !v) tipo = 'geral';
  const canon = `${BASE}/ranking`;

  const enviar = (status, body) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=120, stale-while-revalidate=600');
    res.end(page({
      title: `Ranking GrafDev · Temporada ${ranking.nomeTemporada(t)}`,
      desc: 'Ranking das figurinhas de dev do GrafDev: geral, por classe e por linguagem. Entre, suba de raridade e desafie a galera.',
      canon,
      body,
    }));
  };

  const cabecalho = `
    <section class="hero" style="padding-bottom:8px">
      <span class="rotulo">Temporada ${esc(ranking.nomeTemporada(t))}${t === atual ? ' · em andamento' : ''}</span>
      <h1>Ranking das figurinhas</h1>
      <p>Quem tem a maior nota da temporada? Veja o geral, por classe e por linguagem.</p>
    </section>`;

  if (!ranking.enabled()) {
    return enviar(200, `${cabecalho}
    <section class="painel" style="margin-bottom:56px"><h2>O ranking abre em breve</h2><p>Enquanto isso, gere a sua <a href="/#figurinha">figurinha</a> e chame alguém pra um duelo.</p></section>`);
  }

  try {
    const [lista, langs] = await Promise.all([
      ranking.listar({ tipo, valor: v, temporada: t, limite: 50 }),
      ranking.linguagens(t),
    ]);

    const abas = [`<a href="${link(t, 'geral')}"${tipo === 'geral' ? ' aria-current="page"' : ''}>Geral</a>`,
      ...Object.entries(CLASSES).map(([id, c]) => `<a href="${link(t, 'classe', id)}"${tipo === 'classe' && v === id ? ' aria-current="page"' : ''}>${esc(c.nome)}</a>`)].join('');
    const seletorLang = langs.length ? `
      <form class="rk-lang" action="/ranking" method="get">
        <input type="hidden" name="t" value="${esc(t)}"><input type="hidden" name="tipo" value="lang">
        <label for="rk-lang">Por linguagem</label>
        <select id="rk-lang" name="v" onchange="this.form.submit()">
          <option value="">Escolha</option>${langs.map((l) => `<option${tipo === 'lang' && v === l ? ' selected' : ''}>${esc(l)}</option>`).join('')}
        </select>
        <noscript><button class="btn btn-secundario" type="submit">Ver</button></noscript>
      </form>` : '';

    const linhas = lista.map((p) => `
          <tr>
            <td class="rk-pos">${p.posicao}</td>
            <td><a class="rk-dev" href="/u/${encodeURIComponent(p.login)}"><img src="https://github.com/${encodeURIComponent(p.login)}.png?size=64" alt="" width="32" height="32" loading="lazy"> <span>${esc(p.nome)}<small>@${esc(p.login)}</small></span></a></td>
            <td>${esc(p.classeNome)}</td>
            <td><span class="rk-rar rk-${esc(p.raridade)}">${esc(p.raridadeNome)}</span></td>
            <td class="rk-nota">${tipo === 'lang' ? esc(tamanho(p.pontos)) : p.geral}</td>
          </tr>`).join('');

    const tabela = lista.length ? `
      <table class="rk-tabela">
        <caption class="skip">Ranking ${tipo === 'geral' ? 'geral' : tipo === 'classe' ? esc(CLASSES[v].nome) : esc(v)}</caption>
        <thead><tr><th scope="col">#</th><th scope="col">Dev</th><th scope="col">Classe</th><th scope="col">Raridade</th><th scope="col">${tipo === 'lang' ? 'Código' : 'Nota'}</th></tr></thead>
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
