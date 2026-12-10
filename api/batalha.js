/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Batalha de monstrinhos: imagem e página renderizada no servidor (rota /batalha)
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

// /batalha/<a>/<b>                       -> página da batalha (Open Graph = imagem da batalha)
// /api/batalha?a=..&b=..&img=1[&format=png]  -> só a imagem 1200x630
// /api/batalha?a=..&b=..&form=1          -> redireciona para /batalha/<a>/<b> (formulário sem JS)

const { parseUsername } = require('../lib/validate');
const { carregarTreinador } = require('../lib/treinador');
const { GitHubError } = require('../lib/github');
const { sendError, escapeXml: esc } = require('../lib/error-svg');
const { duelar, renderDuel, frase, narrar, RODA, fraseVantagem, BONUS_ESTAGIO } = require('../lib/duel');
const { desenharMonstro } = require('../lib/monsters');
const { toPng } = require('../lib/png');
const { BASE, pagina } = require('../lib/pagina');

function page({ title, desc, canon, og, robots, body }) {
  return pagina({ title, desc, canon, og, indexar: !robots.includes('noindex'), body, scripts: ['/assets/copiar.js'] });
}

function formBatalha(a = '', b = '') {
  return `<form class="figurinha-form" action="/api/batalha" method="get" data-batalha>
        <input type="hidden" name="form" value="1">
        <label for="batalha-a" class="skip">Seu usuário</label>
        <input type="text" id="batalha-a" name="a" value="${esc(a)}" placeholder="seu usuário" autocapitalize="off" spellcheck="false" required>
        <label for="batalha-b" class="skip">Adversário</label>
        <input type="text" id="batalha-b" name="b" value="${esc(b)}" placeholder="adversário" autocapitalize="off" spellcheck="false" required>
        <button class="btn btn-primario" type="submit">Batalhar</button>
      </form>`;
}

function erroHtml(res, status, mensagem, a, b) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300');
  res.end(page({
    title: 'Batalha indisponível | GrafDev Monstrinhos',
    desc: 'Não foi possível montar essa batalha. Tente outros usuários do GitHub.',
    canon: `${BASE}/`,
    og: `${BASE}/og-image.png`,
    robots: '<meta name="robots" content="noindex, follow">',
    body: `    <section class="texto centro">
      <span class="rotulo">Batalha</span>
      <h1>Essa batalha não rolou.</h1>
      <p>${esc(mensagem)}</p>
      ${formBatalha(a, b)}
    </section>`,
  }));
}

module.exports = async (req, res) => {
  const q = req.query || {};
  const a = parseUsername(q.a);
  const b = parseUsername(q.b);
  const imagem = q.img !== undefined;

  if (a && b && q.form !== undefined) {
    res.statusCode = 302;
    res.setHeader('Location', `/batalha/${encodeURIComponent(a)}/${encodeURIComponent(b)}`);
    return res.end();
  }

  const invalido = !a || !b ? 'Informe dois usuários válidos do GitHub.' : a.toLowerCase() === b.toLowerCase() ? 'A batalha precisa de dois treinadores diferentes.' : null;
  if (invalido) {
    return imagem ? sendError(res, 400, invalido) : erroHtml(res, 400, invalido, q.a || '', q.b || '');
  }

  try {
    const [da, db] = await Promise.all([
      carregarTreinador(a, { withAvatar: imagem }),
      carregarTreinador(b, { withAvatar: imagem }),
    ]);
    if (!da.languages.length || !db.languages.length) {
      const msg = 'Os dois precisam ter repositórios públicos com código.';
      return imagem ? sendError(res, 404, msg) : erroHtml(res, 404, msg, a, b);
    }

    if (imagem) {
      const svg = renderDuel(da, db);
      const png = String(q.format || '').toLowerCase() === 'png';
      res.statusCode = 200;
      res.setHeader('Content-Type', png ? 'image/png' : 'image/svg+xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=21600, stale-while-revalidate=86400');
      return res.end(png ? toPng(svg, 1200) : svg);
    }

    const d = duelar(da, db);
    const ua = encodeURIComponent(da.profile.login);
    const ub = encodeURIComponent(db.profile.login);
    const canon = `${BASE}/batalha/${ua}/${ub}`;
    const resultado = frase(da, db, d);
    const textoPost = `Batalha de monstrinhos no GrafDev contra @${db.profile.login}: ${d.placar[0]} x ${d.placar[1]}! ${resultado}. ⚔️\n` +
      `Meu time: ${da.time.slice(0, 3).map((m) => m.nome).join(', ')}. Quer enfrentar? ${BASE}/time/${ua}\n#GrafDev #GitHub #Desenvolvimento`;
    const linkedin = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(canon)}`;
    const ficha = (m, p, venceu, id) => (m ? `
            <div class="bt-mon${venceu ? ' vence' : ''}">
              <svg viewBox="0 0 120 120" width="72" height="72" aria-hidden="true">${desenharMonstro(m, id)}</svg>
              <div><strong>${esc(m.nome)}</strong>
              <small>${esc(m.linguagem)} · ${esc(m.estagioNome)} · Nv ${m.nivel} · ${esc(m.elemento)}</small>
              <span class="bt-poder">${p.total}${p.vantagem ? ' <em>vantagem</em>' : ''}</span></div>
            </div>` : `
            <div class="bt-mon vazio"><small>Sem lutador</small></div>`);
    const batalhas = d.batalhas.map((bt, i) => `
          <li class="batalha">
            <span class="rotulo">Batalha ${i + 1}</span>
            <div class="bt-lados">${ficha(bt.a, bt.pa, bt.vence === 0, `pa${i}`)}
            <span class="bt-vs" aria-hidden="true">×</span>${ficha(bt.b, bt.pb, bt.vence === 1, `pb${i}`)}
            </div>
            <p>${esc(narrar(bt))}</p>
          </li>`).join('');
    const roda = RODA.map((e, i) => esc(fraseVantagem(e, RODA[(i + 1) % RODA.length]))).join(' · ');

    const body = `    <section class="duelo">
      <span class="rotulo">Batalha de monstrinhos</span>
      <h1>${esc(da.profile.name)} <span>×</span> ${esc(db.profile.name)}</h1>
      <p class="fig-resumo">${esc(resultado)} (${d.placar[0]} × ${d.placar[1]})</p>
      <img src="/api/batalha?a=${ua}&amp;b=${ub}&amp;img=1" alt="${esc(`Batalha de monstrinhos entre ${da.profile.login} e ${db.profile.login}: ${resultado}`)}" width="1200" height="630">
      <ol class="batalhas">${batalhas}
      </ol>
      <details class="faq-item">
        <summary>Como a batalha funciona?</summary>
        <p>Cada dev entra com os 3 primeiros monstrinhos do time, que são as linguagens com mais código. Batalha 1 é o 1º contra o 1º, e assim por diante. Poder = nível do monstrinho + bônus do estágio (Filhote +${BONUS_ESTAGIO[1]}, Adulto +${BONUS_ESTAGIO[2]}, Lendário +${BONUS_ESTAGIO[3]}). Quem tem vantagem de elemento ganha 25% a mais. Vence quem levar mais batalhas; no empate, conta o poder somado. Não tem sorteio: para virar o jogo, é só programar mais.</p>
        <p><strong>Roda de elementos:</strong> ${roda}.</p>
      </details>
      <div class="acoes">
        <a class="btn btn-primario" href="${linkedin}" target="_blank" rel="noopener">Compartilhar no LinkedIn</a>
        <a class="btn btn-secundario" href="/api/batalha?a=${ua}&amp;b=${ub}&amp;img=1&amp;format=png" download="batalha-${esc(da.profile.login)}-${esc(db.profile.login)}.png">Baixar imagem (PNG)</a>
        <a class="btn btn-secundario" href="/batalha/${ub}/${ua}">Ver a revanche</a>
      </div>
      <div class="campo fig-copiar">
        <label for="texto-batalha">Texto pronto para o post</label>
        <textarea id="texto-batalha" readonly>${esc(textoPost)}</textarea>
        <button type="button" class="btn btn-secundario" data-copiar="texto-batalha">Copiar texto</button>
      </div>
      <h2>Nova batalha</h2>
      ${formBatalha(da.profile.login, '')}
    </section>`;

    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
    return res.end(page({
      title: `Batalha: ${da.profile.login} × ${db.profile.login} | GrafDev`.slice(0, 70),
      desc: `${resultado} (${d.placar[0]} × ${d.placar[1]}) na batalha de monstrinhos do GrafDev. Desafie alguém também.`.slice(0, 160),
      canon,
      og: `${BASE}/api/batalha?a=${ua}&b=${ub}&img=1&format=png`,
      robots: '<meta name="robots" content="noindex, follow">',
      body,
    }));
  } catch (error) {
    if (error instanceof GitHubError) {
      return imagem ? sendError(res, error.status, error.message) : erroHtml(res, error.status, error.message, a, b);
    }
    console.error('[batalha] erro inesperado:', error);
    return imagem ? sendError(res, 500, 'Erro interno.') : erroHtml(res, 500, 'Erro interno. Tente novamente em instantes.', a, b);
  }
};
