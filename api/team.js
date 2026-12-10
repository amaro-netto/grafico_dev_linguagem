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
// /api/team?lang=<Linguagem>&stage=0..3                         -> SVG de um monstrinho (galeria)

const { parseUsername, parseBool, parseList, parseIntInRange, parseText } = require('../lib/validate');
const { getLanguageStats, hideLanguages, GitHubError } = require('../lib/github');
const { montarTime, monstro, desenharMonstro, ESTAGIOS } = require('../lib/monsters');
const { sendError, escapeXml } = require('../lib/error-svg');

const FONT = "Inter, 'Segoe UI', Arial, sans-serif";
const TITULO = "Sora, Inter, 'Segoe UI', Arial, sans-serif";

function enviar(res, svg, cache) {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
  res.setHeader('Cache-Control', cache);
  res.end(svg);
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
  <text x="24" y="36" font-family="'JetBrains Mono', monospace" font-weight="600" font-size="13" letter-spacing="3" fill="#00d6c9">TIME DE ${escapeXml(username.toUpperCase())}</text>
  <text x="${w - 24}" y="36" text-anchor="end" font-family="${FONT}" font-size="12" fill="#89939f">GrafDev · CTRL+3</text>
  ${itens}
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

  try {
    const stats = hideLanguages(await getLanguageStats(username, { includeForks: parseBool(q.forks) }), parseList(q.hide));
    const time = montarTime(stats.languages, parseIntInRange(q.max, 1, 6, 6));
    if (!time.length) return sendError(res, 404, `Nenhum repositório público com código encontrado para "${username}".`);
    return enviar(res, svgTime(username, time), 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
  } catch (error) {
    if (error instanceof GitHubError) return sendError(res, error.status, error.message);
    console.error('[team] erro inesperado:', error);
    return sendError(res, 500, 'Erro interno ao gerar o time. Tente novamente em instantes.');
  }
};
