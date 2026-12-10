/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Rotas dos monstrinhos: time do dev e monstrinho avulso (galeria)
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

// /api/team?username=<login>[&max=6][&hide=..][&forks=true]  -> SVG com o time (README)
// /api/team?username=<login>&layout=og[&format=png]           -> 1200x630 para LinkedIn e download
// /api/team?lang=<Linguagem>&stage=0..3                         -> SVG de um monstrinho (galeria)

const { parseUsername, parseBool, parseList, parseIntInRange, parseText } = require('../lib/validate');
const { getLanguageStats, hideLanguages, GitHubError } = require('../lib/github');
const { montarTime, monstro, desenharMonstro, ESTAGIOS } = require('../lib/monsters');
const { sendError, escapeXml } = require('../lib/error-svg');
const { carregarTreinador } = require('../lib/treinador');
const { poder, COR_ELEMENTO } = require('../lib/duel');
const { toPng } = require('../lib/png');
const ranking = require('../lib/ranking');

const FONT = "Inter, 'Segoe UI', Arial, sans-serif";
const TITULO = "Sora, Inter, 'Segoe UI', Arial, sans-serif";
const MONO = "'JetBrains Mono', ui-monospace, monospace";

function enviar(res, svg, cache, png = false, largura = 1200, nomeArquivo = null) {
  res.statusCode = 200;
  res.setHeader('Content-Type', png ? 'image/png' : 'image/svg+xml; charset=utf-8');
  res.setHeader('Cache-Control', cache);
  if (nomeArquivo) res.setHeader('Content-Disposition', `attachment; filename="${nomeArquivo}"`);
  res.end(png ? toPng(svg, largura) : svg);
}

function svgAvulso(m) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 120 120" role="img" aria-label="${escapeXml(`${m.nome}, monstrinho ${m.estagioNome} de ${m.linguagem}`)}">${desenharMonstro(m, 'g')}</svg>`;
}

function svgTime(username, time) {
  const largura = 150;
  const w = Math.max(3, time.length) * largura + 40;
  const itens = time.map((m, i) => {
    const x = 20 + i * largura;
    const barra = Math.round(110 * m.progresso);
    return `<g transform="translate(${x + 15} 52)">${desenharMonstro(m, `t${i}`)}</g>
  <text x="${x + 75}" y="196" text-anchor="middle" font-family="${TITULO}" font-weight="800" font-size="15" fill="#f5f7fa">${escapeXml(m.nome.length > 15 ? `${m.nome.slice(0, 14)}…` : m.nome)}</text>
  <text x="${x + 75}" y="214" text-anchor="middle" font-family="${FONT}" font-size="12" fill="#89939f">${escapeXml(m.linguagem)} · ${escapeXml(m.estagioNome)} · Nv ${m.nivel}</text>
  <rect x="${x + 20}" y="224" width="110" height="6" rx="3" fill="#1e2630"/>
  <rect x="${x + 20}" y="224" width="${barra}" height="6" rx="3" fill="#${m.cor}"/>`;
  }).join('\n  ');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="250" viewBox="0 0 ${w} 250" role="img" aria-label="${escapeXml(`Time de monstrinhos de ${username}: ${time.map((m) => `${m.nome} (${m.linguagem})`).join(', ')}`)}">
  <rect x="0.5" y="0.5" width="${w - 1}" height="249" rx="16" fill="#101820" stroke="#1e2630"/>
  <text x="24" y="36" font-family="${MONO}" font-weight="600" font-size="13" letter-spacing="3" fill="#00d6c9">TIME DE ${escapeXml(username.toUpperCase())}</text>
  <text x="${w - 24}" y="36" text-anchor="end" font-family="${FONT}" font-size="12" fill="#89939f">GrafDev · CTRL+3</text>
  ${itens}
</svg>`;
}

/** Imagem 1200x630: os 3 lutadores grandes e o resto do time pequeno. */
function svgOg(d) {
  const tres = d.time.slice(0, 3);
  const resto = d.time.slice(3);
  const foto = d.avatar
    ? `<clipPath id="ogf"><circle cx="86" cy="86" r="34"/></clipPath><image href="${d.avatar}" x="52" y="52" width="68" height="68" clip-path="url(#ogf)" preserveAspectRatio="xMidYMid slice"/>`
    : '<circle cx="86" cy="86" r="34" fill="#1e2630"/>';
  const lutadores = tres.map((m, i) => {
    const cx = 230 + i * 370;
    return `<circle cx="${cx}" cy="300" r="118" fill="#${m.cor}" fill-opacity="0.10"/>
  <g transform="translate(${cx - 102} 194) scale(1.7)">${desenharMonstro(m, `og${i}`)}</g>
  <text x="${cx}" y="445" text-anchor="middle" font-family="${TITULO}" font-weight="800" font-size="28" fill="#f5f7fa">${escapeXml(m.nome)}</text>
  <text x="${cx}" y="474" text-anchor="middle" font-family="${FONT}" font-size="17" fill="#89939f">${escapeXml(m.linguagem)} · ${escapeXml(m.estagioNome)} · Nv ${m.nivel}</text>
  <text x="${cx}" y="500" text-anchor="middle" font-family="${MONO}" font-weight="600" font-size="14" letter-spacing="2" fill="${COR_ELEMENTO[m.elemento] || '#89939f'}">${escapeXml(m.elemento.toUpperCase())} · PODER ${poder(m, null).total}</text>`;
  }).join('\n  ');
  const reservas = resto.map((m, i) => `<g transform="translate(${1124 - (resto.length - 1 - i) * 54} 548) scale(0.42)">${desenharMonstro(m, `ogr${i}`)}</g>`).join('');
  const login = d.profile.login;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-label="${escapeXml(`Time de monstrinhos de ${login}: ${d.time.map((m) => m.nome).join(', ')}. Poder ${d.poder}.`)}">
  <rect width="1200" height="630" fill="#101820"/>
  ${foto}<circle cx="86" cy="86" r="34" fill="none" stroke="#00d6c9" stroke-width="2.5"/>
  <text x="138" y="74" font-family="${MONO}" font-weight="600" font-size="14" letter-spacing="3" fill="#00d6c9">TIME DE MONSTRINHOS</text>
  <text x="138" y="108" font-family="${TITULO}" font-weight="800" font-size="34" fill="#f5f7fa">${escapeXml(d.profile.name)}</text>
  <text x="1148" y="80" text-anchor="end" font-family="${MONO}" font-weight="600" font-size="14" letter-spacing="3" fill="#89939f">PODER DO TIME</text>
  <text x="1148" y="122" text-anchor="end" font-family="${TITULO}" font-weight="800" font-size="46" fill="#00d6c9">${d.poder}</text>
  ${lutadores}
  ${resto.length ? `<text x="${1124 - (resto.length - 1) * 54 - 14}" y="582" text-anchor="end" font-family="${FONT}" font-size="14" fill="#89939f">Reservas</text>${reservas}` : ''}
  <text x="52" y="590" font-family="${FONT}" font-size="16" fill="#89939f">grafdev.amaronetto.com.br/time/${escapeXml(login)} · CTRL+3</text>
</svg>`;
}

module.exports = async (req, res) => {
  const q = req.query || {};

  // Monstrinho avulso para a galeria
  if (q.lang) {
    const lang = parseText(q.lang, 40);
    if (!lang) return sendError(res, 400, 'Informe a linguagem em ?lang=');
    const estagio = parseIntInRange(q.stage, 0, 3, 1);
    const m = monstro(lang, ESTAGIOS[estagio].min);
    return enviar(res, svgAvulso(m), 'public, max-age=86400, s-maxage=604800');
  }

  const username = parseUsername(q.username);
  if (!username) return sendError(res, 400, 'Informe um usuário válido do GitHub em ?username=seu-usuario.');
  const png = String(q.format || '').toLowerCase() === 'png';
  const cache = 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400';

  try {
    if (q.layout === 'og') {
      const d = await carregarTreinador(username, { withAvatar: true });
      if (!d.time.length) return sendError(res, 404, `Nenhum repositório público com código encontrado para "${username}".`);
      await ranking.atualizarSeInscrito(d);
      return enviar(res, svgOg(d), cache, png, 1200, parseBool(q.download) ? `time-${d.profile.login}.png` : null);
    }
    const stats = hideLanguages(await getLanguageStats(username, { includeForks: parseBool(q.forks) }), parseList(q.hide));
    const time = montarTime(stats.languages, parseIntInRange(q.max, 1, 6, 6));
    if (!time.length) return sendError(res, 404, `Nenhum repositório público com código encontrado para "${username}".`);
    // Quem está no ranking é atualizado sempre que o time padrão aparece num README
    if (!q.hide && !q.forks && !q.max && ranking.enabled()) {
      try {
        if (await ranking.inscrito(username)) await ranking.registrar(await carregarTreinador(username));
      } catch (error) {
        console.warn('[team] ranking não atualizou:', error.message);
      }
    }
    const svg = svgTime(username, time);
    return enviar(res, svg, cache, png, Number(svg.match(/width="(\d+)"/)[1]) * 2, png && parseBool(q.download) ? `time-${username}.png` : null);
  } catch (error) {
    if (error instanceof GitHubError) return sendError(res, error.status, error.message);
    console.error('[team] erro inesperado:', error);
    return sendError(res, 500, 'Erro interno ao gerar o time. Tente novamente em instantes.');
  }
};
