/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Página do time de monstrinhos do dev, renderizada no servidor (rota /time)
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

// Rotas (ver vercel.json):  /time/<login>  ->  /api/time?username=<login>
//                           /time?username=<login>&form=1  ->  redireciona para /time/<login>
// A página é montada no servidor para que a imagem de compartilhamento
// (Open Graph) seja o próprio time quando o link é postado no LinkedIn.

const { parseUsername } = require('../lib/validate');
const { carregarTreinador } = require('../lib/treinador');
const { GitHubError } = require('../lib/github');
const { escapeXml: esc } = require('../lib/error-svg');
const { desenharMonstro } = require('../lib/monsters');
const { desenharInsignia } = require('../lib/badges');
const { poder, COR_ELEMENTO, LUTADORES } = require('../lib/duel');
const { BASE, pagina, enviarHtml } = require('../lib/pagina');
const ranking = require('../lib/ranking');

function kb(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function secaoTime(time) {
  const cards = time.map((m, i) => {
    const falta = m.proximo
      ? `Faltam ${kb(m.proximo.min - m.bytes)} de ${esc(m.linguagem)} para virar ${esc(m.proximo.nome)}`
      : 'Estágio máximo alcançado';
    const lutador = i < LUTADORES;
    return `
        <li class="mon${lutador ? ' lutador' : ''}">
          ${lutador ? `<span class="mon-tag">Lutador ${i + 1}</span>` : '<span class="mon-tag reserva">Reserva</span>'}
          <svg viewBox="0 0 120 120" width="120" height="120" role="img" aria-label="${esc(`${m.nome}, ${m.estagioNome} de ${m.linguagem}`)}">${desenharMonstro(m, `p${i}`)}</svg>
          <strong>${esc(m.nome)}</strong>
          <span class="mon-meta">${esc(m.linguagem)} · ${esc(m.estagioNome)} · Nv ${m.nivel}</span>
          <span class="mon-elemento" style="color:${COR_ELEMENTO[m.elemento] || 'inherit'}">${esc(m.elemento)} · poder ${poder(m, null).total}</span>
          <span class="mon-barra" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(m.progresso * 100)}" aria-label="${esc(falta)}"><span style="width:${Math.round(m.progresso * 100)}%;background:#${m.cor}"></span></span>
          <small>${falta}</small>
        </li>`;
  }).join('');
  return `
    <section class="fig-time" aria-labelledby="titulo-time">
      <h2 id="titulo-time">Meu time</h2>
      <p>Os ${LUTADORES} primeiros são os lutadores das batalhas. Cada monstrinho evolui com o código da linguagem: Ovo, Filhote (50 KB), Adulto (500 KB) e Lendário (5 MB).</p>
      <ul class="mons">${cards}
      </ul>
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

function formBatalha(a = '') {
  return `<form class="figurinha-form" action="/api/batalha" method="get" data-batalha>
        <input type="hidden" name="form" value="1">
        <input type="hidden" name="a" value="${esc(a)}">
        <label for="batalha-b" class="skip">Usuário do adversário no GitHub</label>
        <input type="text" id="batalha-b" name="b" placeholder="usuário do adversário" autocapitalize="off" spellcheck="false" required>
        <button class="btn btn-primario" type="submit">Batalhar</button>
      </form>`;
}

function formTime(valor = '') {
  return `<form class="figurinha-form" action="/time" method="get" data-time>
        <input type="hidden" name="form" value="1">
        <label for="time-user" class="skip">Usuário do GitHub</label>
        <input type="text" id="time-user" name="username" value="${esc(valor)}" placeholder="seu usuário do GitHub" autocomplete="username" autocapitalize="off" spellcheck="false" required>
        <button class="btn btn-primario" type="submit">Ver o time</button>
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
    console.error('[time] ranking indisponível:', error.message);
    return '';
  }
}

function paginaErro(res, status, mensagem, valor) {
  enviarHtml(res, status, pagina({
    title: 'Time não encontrado | GrafDev',
    desc: 'Não foi possível montar esse time. Tente outro usuário do GitHub.',
    canon: `${BASE}/`,
    indexar: false,
    scripts: ['/assets/copiar.js'],
    body: `    <section class="texto centro">
      <span class="rotulo">Ops</span>
      <h1>Não deu pra montar esse time.</h1>
      <p>${esc(mensagem)}</p>
      ${formTime(valor)}
    </section>`,
  }));
}

module.exports = async (req, res) => {
  const query = req.query || {};
  const raw = Array.isArray(query.username) ? query.username[0] : query.username;
  const username = parseUsername(raw);

  // /time?username=fulano (formulário sem JavaScript) -> /time/fulano
  if (username && query.form !== undefined) {
    res.statusCode = 302;
    res.setHeader('Location', `/time/${encodeURIComponent(username)}`);
    return res.end();
  }

  if (!username) {
    return paginaErro(res, 400, 'Digite um usuário válido do GitHub: só letras, números e hífens.', raw || '');
  }

  try {
    const dados = await carregarTreinador(username);
    const { profile, time, poder: poderDoTime, insignias, bloqueadas } = dados;
    if (time.length === 0) {
      return paginaErro(res, 404, `"${username}" ainda não tem repositórios públicos com código, então nenhum ovo chocou.`, username);
    }

    const u = encodeURIComponent(profile.login);
    const canon = `${BASE}/time/${u}`;
    const nome = profile.name;
    const lendarios = time.filter((m) => m.estagio === 3).length;
    const resumo = `${time.length} monstrinho${time.length === 1 ? '' : 's'} · poder do time ${poderDoTime}${lendarios ? ` · ${lendarios} lendário${lendarios === 1 ? '' : 's'}` : ''}`;
    const lider = time[0];
    const textoPost = `Meu código virou um time de monstrinhos! 🐣\n` +
      `Líder: ${lider.nome} (${lider.linguagem}, ${lider.estagioNome}). Poder do time: ${poderDoTime}.\n` +
      `Monte o seu e me desafie: ${canon}\n#GrafDev #GitHub #Desenvolvimento`;
    const markdown = `[![Time de monstrinhos de ${profile.login}](${BASE}/api/team?username=${u})](${canon})`;
    const linkedin = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(canon)}`;
    await ranking.atualizarSeInscrito(dados);
    const posicaoHtml = await blocoRanking(profile.login);

    const body = `    <section class="fig-pagina time-pagina">
      <div class="fig-card">
        <img src="/api/team?username=${u}&amp;layout=og" alt="${esc(`Time de monstrinhos de ${nome}: ${time.map((m) => m.nome).join(', ')}`)}" width="1200" height="630">
      </div>
      <div class="fig-info">
        <span class="rotulo">Time de monstrinhos · Temporada ${new Date().getFullYear()}</span>
        <h1>${esc(nome)}</h1>
        <p class="fig-resumo">${esc(resumo)}</p>${posicaoHtml}
        <div class="acoes">
          <a class="btn btn-primario" href="${linkedin}" target="_blank" rel="noopener">Compartilhar no LinkedIn</a>
          <a class="btn btn-secundario" href="/api/team?username=${u}&amp;layout=og&amp;format=png&amp;download=1">Baixar imagem (PNG)</a>
        </div>
        <div class="campo fig-copiar">
          <label for="md-time">Time no README do GitHub</label>
          <textarea id="md-time" readonly>${esc(markdown)}</textarea>
          <button type="button" class="btn btn-secundario" data-copiar="md-time">Copiar Markdown</button>
          <a href="/obrigado">Como colar no meu perfil</a>
        </div>
        <div class="campo fig-copiar">
          <label for="texto-post">Texto pronto para o post</label>
          <textarea id="texto-post" readonly>${esc(textoPost)}</textarea>
          <button type="button" class="btn btn-secundario" data-copiar="texto-post">Copiar texto</button>
        </div>
      </div>
    </section>${secaoTime(time)}
    <section class="fig-outra" id="batalhar">
      <h2>Desafie alguém para uma batalha</h2>
      <p>Seus ${LUTADORES} lutadores enfrentam os do adversário. Nível, estágio e elemento decidem cada luta.</p>
      ${formBatalha(profile.login)}
    </section>${secaoInsignias(insignias, bloqueadas)}
    <section class="fig-outra">
      <h2>Ver outro time</h2>
      ${formTime()}
      <details class="faq-item">
        <summary>Como o poder é calculado?</summary>
        <p>O nível do monstrinho vai de 1 a 100 e cresce com os bytes de código da linguagem. O poder é o nível mais o bônus do estágio: Filhote +8, Adulto +16 e Lendário +30. O poder do time soma os ${LUTADORES} lutadores. Na batalha, quem tem vantagem de elemento ganha mais 25%.</p>
      </details>
    </section>`;

    return enviarHtml(res, 200, pagina({
      title: `Time de monstrinhos de ${nome} | GrafDev`.slice(0, 70),
      desc: `${resumo}. Veja o time de ${profile.login}, desafie para uma batalha e monte o seu de graça.`.slice(0, 160),
      canon,
      og: `${BASE}/api/team?username=${u}&layout=og&format=png`,
      scripts: ['/assets/copiar.js'],
      body,
    }), 'public, max-age=0, s-maxage=900, stale-while-revalidate=86400');
  } catch (error) {
    if (error instanceof GitHubError) return paginaErro(res, error.status, error.message, username);
    console.error('[time] erro inesperado:', error);
    return paginaErro(res, 500, 'Erro interno. Tente novamente em instantes.', username);
  }
};
