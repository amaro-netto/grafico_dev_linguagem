/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Desenho da figurinha do dev em SVG (card, Open Graph e post)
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

const { escapeXml } = require('./error-svg');
const { languageColor } = require('./card-score');
const { desenharMonstro } = require('./monsters');
const { desenharInsignia } = require('./badges');

const F_TITULO = "Sora, Inter, 'Segoe UI', Arial, sans-serif";
const F_TEXTO = "Inter, 'Segoe UI', Arial, sans-serif";
const F_MONO = "'JetBrains Mono', ui-monospace, Consolas, monospace";

// Paleta de cada raridade: [escura, clara, média]
const PALETAS = {
  bronze: ['#7a4a1e', '#e2a86a', '#a8692f'],
  prata: ['#6e7681', '#f1f4f8', '#aab3bf'],
  ouro: ['#9c6b00', '#ffe59a', '#d9a520'],
  lendaria: ['#00d6c9', '#ff6ad5', '#8c6bff'],
};

const W = 600;
const H = 840;

function truncar(texto, max) {
  const t = String(texto);
  return t.length > max ? `${t.slice(0, max - 1)}…` : t;
}

/** Definições (gradientes, recortes) com prefixo para não colidir quando o card é reaproveitado. */
function defs(p, raridade) {
  const [escura, clara, media] = PALETAS[raridade] || PALETAS.bronze;
  const holo = raridade === 'lendaria';
  return `<defs>
    <linearGradient id="${p}borda" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${clara}"/>
      <stop offset="0.5" stop-color="${holo ? media : escura}"/>
      <stop offset="1" stop-color="${holo ? escura : clara}"/>
    </linearGradient>
    <radialGradient id="${p}brilho" cx="0.5" cy="0.36" r="0.6">
      <stop offset="0" stop-color="${media}" stop-opacity="0.45"/>
      <stop offset="1" stop-color="${media}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="${p}listras" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
      <rect width="9" height="18" fill="#ffffff" fill-opacity="0.025"/>
    </pattern>
    <clipPath id="${p}foto"><circle cx="300" cy="285" r="104"/></clipPath>
    <clipPath id="${p}barra"><rect x="48" y="690" width="504" height="16" rx="8"/></clipPath>
  </defs>`;
}

/**
 * Card 600x840.
 * @param {object} d
 * @param {object} d.profile   { id, login, name }
 * @param {object} d.score     resultado de scoreCard()
 * @param {Array}  d.languages [{ name, percent }] já ordenadas
 * @param {string|null} d.avatar  data URI da foto (ou null para usar iniciais)
 * @param {string} [d.prefix]  prefixo dos ids internos
 */
function renderCardGroup(d) {
  const { profile, score, languages, avatar, prefix = 'c' } = d;
  const p = prefix;
  const rar = score.raridade.id;
  const [, clara, media] = PALETAS[rar] || PALETAS.bronze;
  const nome = escapeXml(truncar(profile.name, 22));
  const login = escapeXml(truncar(profile.login, 28));
  const iniciais = escapeXml(profile.name.split(/\s+/).map((s) => s[0]).slice(0, 2).join('').toUpperCase());

  const foto = avatar
    ? `<image href="${avatar}" x="196" y="181" width="208" height="208" clip-path="url(#${p}foto)" preserveAspectRatio="xMidYMid slice"/>`
    : `<circle cx="300" cy="285" r="104" fill="#1e2630"/><text x="300" y="306" text-anchor="middle" font-family="${F_TITULO}" font-weight="800" font-size="64" fill="${clara}">${iniciais}</text>`;

  // Atributos em 2 colunas x 3 linhas
  const atributos = score.atributos.map((a, i) => {
    const col = i < 3 ? 0 : 1;
    const lin = i % 3;
    const x = col === 0 ? 74 : 334;
    const y = 532 + lin * 48;
    return `<text x="${x}" y="${y}" font-family="${F_TITULO}" font-weight="800" font-size="30" fill="#f5f7fa">${a.valor}</text>` +
      `<text x="${x + 56}" y="${y}" font-family="${F_MONO}" font-weight="600" font-size="17" letter-spacing="2" fill="${clara}">${a.sigla}</text>` +
      `<text x="${x + 110}" y="${y}" font-family="${F_TEXTO}" font-size="14" fill="#89939f">${escapeXml(a.nome)}</text>`;
  }).join('\n    ');

  // Parte de baixo: o time de monstrinhos (fase 2) ou, sem ele, a barra de linguagens
  const time = (d.time || []).slice(0, 3);
  let baixo;
  if (time.length) {
    const centros = time.length === 1 ? [300] : time.length === 2 ? [200, 400] : [130, 300, 470];
    baixo = `<text x="48" y="666" font-family="${F_MONO}" font-weight="600" font-size="12" letter-spacing="2.5" fill="#89939f">MEU TIME</text>\n    ` +
      time.map((m, i) => {
        const cx = centros[i];
        return `<g transform="translate(${cx - 41} 668) scale(0.68)">${desenharMonstro(m, `${p}t${i}`)}</g>` +
          `<text x="${cx}" y="764" text-anchor="middle" font-family="${F_TITULO}" font-weight="800" font-size="15" fill="#f5f7fa">${escapeXml(truncar(m.nome, 14))}</text>` +
          `<text x="${cx}" y="781" text-anchor="middle" font-family="${F_TEXTO}" font-size="12" fill="#89939f">Nv ${m.nivel} · <tspan fill="#${m.cor === '555555' ? '9aa4b2' : m.cor}">${escapeXml(truncar(m.linguagem, 12))}</tspan></text>`;
      }).join('\n    ');
  } else {
    const top = languages.slice(0, 5);
    const resto = Math.max(0, 100 - top.reduce((s, l) => s + l.percent, 0));
    let x = 48;
    const segmentos = [...top, ...(resto > 0.5 ? [{ name: 'Outras', percent: resto }] : [])].map((l) => {
      const w = (504 * l.percent) / 100;
      const cor = l.name === 'Outras' ? '3a4552' : languageColor(l.name);
      const r = `<rect x="${x.toFixed(1)}" y="690" width="${w.toFixed(1)}" height="16" fill="#${cor}"/>`;
      x += w;
      return r;
    }).join('');
    const legenda = top.slice(0, 3).map((l, i) => {
      const lx = 48 + i * 172;
      return `<circle cx="${lx + 6}" cy="738" r="6" fill="#${languageColor(l.name)}"/>` +
        `<text x="${lx + 18}" y="743" font-family="${F_TEXTO}" font-size="16" fill="#f5f7fa">${escapeXml(truncar(l.name, 12))} <tspan fill="#89939f">${l.percent.toFixed(0)}%</tspan></text>`;
    }).join('\n    ');
    baixo = `<text x="48" y="674" font-family="${F_MONO}" font-weight="600" font-size="12" letter-spacing="2.5" fill="#89939f">LINGUAGENS</text>
  <g clip-path="url(#${p}barra)"><rect x="48" y="690" width="504" height="16" fill="#1e2630"/>${segmentos}</g>
    ${legenda}`;
  }

  // Até 4 insígnias em coluna, à esquerda da foto
  const insignias = (d.insignias || []).slice(0, 4).map((ins, i) =>
    `<g transform="translate(50 ${178 + i * 42}) scale(0.68)">${desenharInsignia(ins)}</g>`).join('');

  return `<g>
  ${defs(p, rar)}
  <rect x="5" y="5" width="${W - 10}" height="${H - 10}" rx="30" fill="#101820" stroke="url(#${p}borda)" stroke-width="10"/>
  <rect x="18" y="18" width="${W - 36}" height="${H - 36}" rx="20" fill="url(#${p}listras)"/>
  <rect x="18" y="18" width="${W - 36}" height="${H - 36}" rx="20" fill="url(#${p}brilho)"/>

  <text x="52" y="118" font-family="${F_TITULO}" font-weight="800" font-size="92" fill="${clara}">${score.geral}</text>
  <text x="56" y="152" font-family="${F_MONO}" font-weight="600" font-size="22" letter-spacing="3" fill="#f5f7fa">${score.classe.sigla}</text>

  <text x="548" y="68" text-anchor="end" font-family="${F_MONO}" font-weight="600" font-size="13" letter-spacing="2.5" fill="#89939f">GRAFDEV · TEMPORADA ${new Date().getFullYear()}</text>
  <rect x="${548 - 22 - score.raridade.nome.length * 11}" y="84" width="${22 + score.raridade.nome.length * 11}" height="30" rx="15" fill="${media}" fill-opacity="0.18" stroke="${clara}" stroke-opacity="0.6"/>
  <text x="${548 - 11}" y="104" text-anchor="end" font-family="${F_MONO}" font-weight="600" font-size="14" letter-spacing="1.5" fill="${clara}">${escapeXml(score.raridade.nome.toUpperCase())}</text>

  <circle cx="300" cy="285" r="114" fill="none" stroke="url(#${p}borda)" stroke-width="8"/>
  ${foto}

  <text x="300" y="440" text-anchor="middle" font-family="${F_TITULO}" font-weight="800" font-size="38" fill="#f5f7fa">${nome}</text>
  <text x="300" y="472" text-anchor="middle" font-family="${F_TEXTO}" font-size="18" fill="#89939f">@${login} · <tspan fill="${clara}">${escapeXml(score.classe.nome)}</tspan></text>

  <line x1="48" y1="490" x2="552" y2="490" stroke="${clara}" stroke-opacity="0.25"/>
    ${atributos}
  <line x1="48" y1="642" x2="552" y2="642" stroke="${clara}" stroke-opacity="0.25"/>

  ${baixo}
  ${insignias}

  <text x="48" y="808" font-family="${F_MONO}" font-weight="600" font-size="12" letter-spacing="2" fill="#89939f">FIGURINHA Nº ${escapeXml(String(profile.id || '').padStart(6, '0'))}</text>
  <text x="552" y="808" text-anchor="end" font-family="${F_TEXTO}" font-size="13" fill="#89939f">um produto <tspan font-weight="700" fill="#00d6c9">CTRL+3</tspan></text>
</g>`;
}

function svg(width, height, label, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(label)}">
${body}
</svg>`;
}

function rotulo(d) {
  return `Figurinha GrafDev de ${d.profile.name}: nota ${d.score.geral}, ${d.score.classe.nome}, raridade ${d.score.raridade.nome}`;
}

/** Card sozinho, 600x840 (README e download). */
function renderCard(d) {
  return svg(W, H, rotulo(d), renderCardGroup(d));
}

/** Banner 1200x630 para Open Graph (prévia no LinkedIn, WhatsApp etc.). */
function renderOg(d) {
  const [, clara] = PALETAS[d.score.raridade.id] || PALETAS.bronze;
  const escala = 560 / H;
  const nome = escapeXml(truncar(d.profile.name, 20));
  return svg(1200, 630, rotulo(d), `
  <rect width="1200" height="630" fill="#101820"/>
  <circle cx="900" cy="315" r="420" fill="${clara}" fill-opacity="0.06"/>
  <g transform="translate(${1200 - 72 - W * escala} 35) scale(${escala})">${renderCardGroup({ ...d, prefix: 'og' })}</g>
  <text x="72" y="150" font-family="${F_MONO}" font-weight="600" font-size="20" letter-spacing="4" fill="#00d6c9">MINHA FIGURINHA DEV</text>
  <text x="72" y="230" font-family="${F_TITULO}" font-weight="800" font-size="64" fill="#f5f7fa">${nome}</text>
  <text x="72" y="300" font-family="${F_TEXTO}" font-size="30" fill="#c9d1db">${escapeXml(d.score.classe.nome)} · nota <tspan font-weight="700" fill="${clara}">${d.score.geral}</tspan></text>
  <text x="72" y="345" font-family="${F_TEXTO}" font-size="30" fill="#c9d1db">Raridade <tspan font-weight="700" fill="${clara}">${escapeXml(d.score.raridade.nome)}</tspan></text>
  <text x="72" y="520" font-family="${F_TEXTO}" font-size="24" fill="#89939f">Gere a sua em</text>
  <text x="72" y="560" font-family="${F_TITULO}" font-weight="800" font-size="30" fill="#00d6c9">grafdev.amaronetto.com.br</text>`);
}

/** Post 1080x1350 (formato retrato do feed do LinkedIn e Instagram). */
function renderPost(d) {
  const [, clara] = PALETAS[d.score.raridade.id] || PALETAS.bronze;
  const escala = 0.98;
  const cx = (1080 - W * escala) / 2;
  return svg(1080, 1350, rotulo(d), `
  <rect width="1080" height="1350" fill="#101820"/>
  <circle cx="540" cy="640" r="520" fill="${clara}" fill-opacity="0.06"/>
  <text x="540" y="120" text-anchor="middle" font-family="${F_MONO}" font-weight="600" font-size="26" letter-spacing="6" fill="#00d6c9">MINHA FIGURINHA DEV</text>
  <g transform="translate(${cx} 170) scale(${escala})">${renderCardGroup({ ...d, prefix: 'post' })}</g>
  <text x="540" y="1110" text-anchor="middle" font-family="${F_TEXTO}" font-size="32" fill="#c9d1db">Qual é a sua nota? Gere a sua figurinha em</text>
  <text x="540" y="1165" text-anchor="middle" font-family="${F_TITULO}" font-weight="800" font-size="42" fill="#00d6c9">grafdev.amaronetto.com.br</text>
  <text x="540" y="1270" text-anchor="middle" font-family="${F_TEXTO}" font-size="22" fill="#89939f">um produto CTRL+3</text>`);
}

module.exports = { renderCard, renderCardGroup, renderOg, renderPost, PALETAS };
