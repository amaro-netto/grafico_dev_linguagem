/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Página da figurinha do dev, renderizada no servidor (rota /u)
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

// Rotas (ver vercel.json):  /u/<login>  ->  /api/u?username=<login>
//                           /u?username=<login>  ->  redireciona para /u/<login>
// A página é montada no servidor para que a imagem de compartilhamento
// (Open Graph) seja a própria figurinha quando o link é postado no LinkedIn.

const TEMPLATE = require('../lib/figurinha-template');
const { parseUsername } = require('../lib/validate');
const { loadCardData } = require('../lib/card-data');
const { GitHubError } = require('../lib/github');
const { escapeXml: esc } = require('../lib/error-svg');
const { desenharMonstro } = require('../lib/monsters');
const { desenharInsignia } = require('../lib/badges');
const ranking = require('../lib/ranking');

function kb(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function secaoTime(time, login) {
  const cards = time.map((m, i) => {
    const falta = m.proximo
      ? `Faltam ${kb(m.proximo.min - m.bytes)} de ${esc(m.linguagem)} para virar ${esc(m.proximo.nome)}`
      : 'Estágio máximo alcançado';
    return `
        <li class="mon">
          <svg viewBox="0 0 120 120" width="120" height="120" role="img" aria-label="${esc(`${m.nome}, ${m.estagioNome} de ${m.linguagem}`)}">${desenharMonstro(m, `p${i}`)}</svg>
          <strong>${esc(m.nome)}</strong>
          <span class="mon-meta">${esc(m.linguagem)} · ${esc(m.estagioNome)} · Nv ${m.nivel}</span>
          <span class="mon-elemento">Elemento ${esc(m.elemento)}</span>
          <span class="mon-barra" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(m.progresso * 100)}" aria-label="${esc(falta)}"><span style="width:${Math.round(m.progresso * 100)}%;background:#${m.cor}"></span></span>
          <small>${falta}</small>
        </li>`;
  }).join('');
  return `
    <section class="fig-time" aria-labelledby="titulo-time">
      <h2 id="titulo-time">Meu time de monstrinhos</h2>
      <p>Cada linguagem vira um monstrinho que evolui com o código: Ovo, Filhote (50 KB), Adulto (500 KB) e Lendário (5 MB).</p>
      <ul class="mons">${cards}
      </ul>
      <div class="campo fig-copiar">
        <label for="md-time">Time no README</label>
        <textarea id="md-time" readonly>${esc(`[![Time de monstrinhos de ${login}](${BASE}/api/team?username=${encodeURIComponent(login)})](${BASE}/u/${encodeURIComponent(login)})`)}</textarea>
        <button type="button" class="btn btn-secundario" data-copiar="md-time">Copiar Markdown do time</button>
      </div>
    </section>`;
}

function secaoInsignias(conquistadas, bloqueadas) {
  const item = (ins, bloqueada) => `
        <li class="ins${bloqueada ? ' bloqueada' : ''}">
          <svg viewBox="0 0 48 54" width="48" height="54" aria-hidden="true">${desenharInsignia(ins, bloqueada)}</svg>
          <div><strong>${esc(ins.nome)}${bloqueada ? '' : ` · ${esc(ins.tier.nome)}`}</strong>
          <small>${bloqueada ? `Bloqueada: faltam ${ins.proximo - ins.valor} ${esc(ins.descricao)}` : ins.mestre ? esc(ins.descricao) : `${ins.valor} ${esc(ins.descricao)}${ins.proximo ? ` · próximo nível em ${ins.proximo}` : ' · nível máximo'}`}</small></div>
        </li>`;
  return `
    <section class="fig-insignias" aria-labelledby="titulo-insignias">
      <h2 id="titulo-insignias">Insígnias</h2>
      <ul class="inss">${conquistadas.map((i) => item(i, false)).join('')}${bloqueadas.map((i) => item(i, true)).join('')}
      </ul>
    </section>`;
}

const BASE = process.env.SITE_URL || 'https://grafdev.amaronetto.com.br';

const EXPLICA = {
  COD: 'volume de código somado em todos os repositórios',
  ATV: 'repositórios com push nos últimos 90 dias',
  VAR: 'linguagens com pelo menos 1% do código',
  POP: 'estrelas recebidas somadas aos seguidores',
  EXP: 'anos desde a criação da conta',
  REP: 'repositórios próprios com código',
};

function formDuelo(a = '') {
  return `<form class="figurinha-form" action="/api/duelo" method="get" data-duelo>
        <input type="hidden" name="form" value="1">
        <input type="hidden" name="a" value="${esc(a)}">
        <label for="duelo-b" class="skip">Usuário do adversário no GitHub</label>
        <input type="text" id="duelo-b" name="b" placeholder="usuário do adversário" autocapitalize="off" spellcheck="false" required>
        <button class="btn btn-primario" type="submit">Duelar</button>
      </form>`;
}

// Posição no ranking da temporada. Sem banco configurado ou com erro, some sem quebrar a página.
async function blocoRanking(login) {
  if (!ranking.enabled()) return '';
  try {
    const pos = await ranking.posicao(login);
    if (pos) {
      return `
        <p class="fig-posicao"><a href="/ranking">#${pos.posicao} de ${pos.total} no ranking de ${esc(ranking.nomeTemporada(ranking.temporadaAtual()))}</a></p>`;
    }
    return `
        <p class="fig-posicao"><a href="/ranking?u=${encodeURIComponent(login)}#entrar">Entrar no ranking da temporada</a></p>`;
  } catch (error) {
    console.error('[u] ranking indisponível:', error.message);
    return '';
  }
}

function formMinha(valor = '') {
  return `<form class="figurinha-form" action="/u" method="get" data-figurinha>
        <input type="hidden" name="form" value="1">
        <label for="fig-user" class="skip">Usuário do GitHub</label>
        <input type="text" id="fig-user" name="username" value="${esc(valor)}" placeholder="seu usuário do GitHub" autocomplete="username" autocapitalize="off" spellcheck="false" required>
        <button class="btn btn-primario" type="submit">Ver figurinha</button>
      </form>`;
}

function page({ title, desc, canon, og, robots, body }) {
  return TEMPLATE
    .split('%%TITLE%%').join(esc(title))
    .split('%%DESC%%').join(esc(desc))
    .split('%%CANON%%').join(esc(canon))
    .split('%%OGIMG%%').join(esc(og))
    .split('%%ROBOTS%%').join(robots)
    .split('%%BODY%%').join(body);
}

function paginaErro(res, status, mensagem, valor) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300');
  res.end(page({
    title: 'Figurinha não encontrada | GrafDev',
    desc: 'Não foi possível gerar essa figurinha. Tente outro usuário do GitHub.',
    canon: `${BASE}/`,
    og: `${BASE}/og-image.png`,
    robots: '<meta name="robots" content="noindex, follow">',
    body: `    <section class="texto centro">
      <span class="rotulo">Ops</span>
      <h1>Não deu pra gerar essa figurinha.</h1>
      <p>${esc(mensagem)}</p>
      ${formMinha(valor)}
    </section>`,
  }));
}

module.exports = async (req, res) => {
  const query = req.query || {};
  const raw = Array.isArray(query.username) ? query.username[0] : query.username;
  const username = parseUsername(raw);

  // /u?username=fulano (formulário sem JavaScript) -> /u/fulano
  if (username && query.form !== undefined) {
    res.statusCode = 302;
    res.setHeader('Location', `/u/${encodeURIComponent(username)}`);
    return res.end();
  }

  if (!username) {
    return paginaErro(res, 400, 'Digite um usuário válido do GitHub: só letras, números e hífens.', raw || '');
  }

  try {
    const { profile, score, languages, time, insignias, bloqueadas } = await loadCardData(username, { withAvatar: false });
    if (languages.length === 0) {
      return paginaErro(res, 404, `"${username}" ainda não tem repositórios públicos com código.`, username);
    }

    const u = encodeURIComponent(profile.login);
    const canon = `${BASE}/u/${u}`;
    const cardSvg = `/api/card?username=${u}`;
    const nome = profile.name;
    const resumo = `Nota ${score.geral} · ${score.classe.nome} · Raridade ${score.raridade.nome}`;
    const textoPost = `Saiu a minha figurinha de dev no GrafDev: nota ${score.geral}, ${score.classe.nome}, raridade ${score.raridade.nome}! 🃏\n` +
      `Meu ponto forte é ${[...score.atributos].sort((a, b) => b.valor - a.valor)[0].nome.toLowerCase()}. E a sua, qual nota tira?\n` +
      `Gere a sua: ${canon}\n#GrafDev #Desenvolvimento #GitHub`;
    const markdown = `[![Figurinha dev de ${nome}](${BASE}${cardSvg})](${canon})`;
    const linkedin = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(canon)}`;

    const atributos = score.atributos.map((a) => `
          <li><strong>${a.valor}</strong> <abbr title="${esc(a.nome)}">${a.sigla}</abbr> <span>${esc(a.nome)}: ${esc(EXPLICA[a.sigla])}</span></li>`).join('');

    const posicaoHtml = await blocoRanking(profile.login);

    const body = `    <section class="fig-pagina">
      <div class="fig-card">
        <img src="${cardSvg}" alt="Figurinha dev de ${esc(nome)}: ${esc(resumo)}" width="600" height="840">
      </div>
      <div class="fig-info">
        <span class="rotulo">Figurinha dev · Temporada ${new Date().getFullYear()}</span>
        <h1>${esc(nome)}</h1>
        <p class="fig-resumo">${esc(resumo)}</p>${posicaoHtml}
        <ul class="fig-atributos">${atributos}
        </ul>
        <div class="acoes">
          <a class="btn btn-primario" href="${linkedin}" target="_blank" rel="noopener">Compartilhar no LinkedIn</a>
          <a class="btn btn-secundario" href="/api/card?username=${u}&amp;layout=post&amp;format=png&amp;download=1">Baixar para post (PNG)</a>
          <a class="btn btn-secundario" href="/api/card?username=${u}&amp;format=png&amp;download=1">Baixar só o card</a>
        </div>
        <div class="campo fig-copiar">
          <label for="texto-post">Texto pronto para o post</label>
          <textarea id="texto-post" readonly>${esc(textoPost)}</textarea>
          <button type="button" class="btn btn-secundario" data-copiar="texto-post">Copiar texto</button>
        </div>
        <div class="campo fig-copiar">
          <label for="md-card">Para o README do GitHub</label>
          <textarea id="md-card" readonly>${esc(markdown)}</textarea>
          <button type="button" class="btn btn-secundario" data-copiar="md-card">Copiar Markdown</button>
        </div>
        <p><a href="/?username=${u}#gerar">Ver também o gráfico de linguagens de ${esc(profile.login)}</a></p>
      </div>
    </section>${secaoTime(time, profile.login)}${secaoInsignias(insignias, bloqueadas)}
    <section class="fig-outra">
      <h2>Desafie alguém para uma batalha de monstrinhos</h2>
      <p>Seus 3 primeiros monstrinhos enfrentam os 3 do adversário. Nível, estágio e elemento decidem cada batalha.</p>
      ${formDuelo(profile.login)}
      <h2>Ou veja outra figurinha</h2>
      ${formMinha()}
      <details class="faq-item">
        <summary>Como a nota é calculada?</summary>
        <p>Cada atributo vai de 1 a 99 e sai só de dados públicos do GitHub. A nota geral é uma média ponderada (Código 25%, Atividade 20%, Variedade, Popularidade e Experiência 15% cada, Repositórios 10%), levada para a escala de 30 a 99. Raridade: Bronze até 64, Prata de 65 a 77, Ouro de 78 a 87 e Lendária a partir de 88. A classe vem do peso das linguagens: HTML e CSS puxam pro Front, PHP e Go pro Back, Python e SQL pra Dados, e assim por diante.</p>
      </details>
    </section>`;

    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=900, stale-while-revalidate=86400');
    return res.end(page({
      title: `Figurinha dev de ${nome}: nota ${score.geral} | GrafDev`.slice(0, 70),
      desc: `${resumo}. Veja os atributos de ${profile.login} no GitHub e gere a sua figurinha de dev grátis.`.slice(0, 160),
      canon,
      og: `${BASE}/api/card?username=${u}&layout=og&format=png`,
      robots: '<meta name="robots" content="index, follow, max-image-preview:large">',
      body,
    }));
  } catch (error) {
    if (error instanceof GitHubError) return paginaErro(res, error.status, error.message, username);
    console.error('[u] erro inesperado:', error);
    return paginaErro(res, 500, 'Erro interno. Tente novamente em instantes.', username);
  }
};
