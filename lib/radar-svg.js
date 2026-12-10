/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Renderizador do gráfico de radar em SVG (sem serviços externos)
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

const FONT = "'Segoe UI', Inter, Ubuntu, 'Helvetica Neue', Arial, sans-serif";

// Temas prontos. Cada cor pode ser sobrescrita pelos parâmetros da URL.
const THEMES = Object.freeze({
  light: { bg: 'transparent', lineColor: '0a66c2', fillColor: '0a66c2', pointColor: '0f2d59', textColor: '222222', gridColor: '9aa4b2', angleLineColor: '9aa4b2' },
  dark: { bg: 'transparent', lineColor: '58a6ff', fillColor: '58a6ff', pointColor: '79c0ff', textColor: 'e6edf3', gridColor: '6e7681', angleLineColor: '6e7681' },
  ctrl3: { bg: '101820', lineColor: '00d6c9', fillColor: '00d6c9', pointColor: 'f5f7fa', textColor: 'f5f7fa', gridColor: '89939f', angleLineColor: '89939f' },
  // Cores originais do projeto, usadas quando nenhum tema é informado.
  classic: { bg: 'transparent', lineColor: '36a2eb', fillColor: '36a2eb', pointColor: '36a2eb', textColor: '222222', gridColor: 'c8c8c8', angleLineColor: '000000' },
});

const round = (n) => Math.round(n * 10) / 10;

/** Quebra texto em linhas que caibam em `maxWidth` px (largura média estimada). */
function wrap(text, maxWidth, fontSize) {
  const charWidth = fontSize * 0.56;
  const maxChars = Math.max(10, Math.floor(maxWidth / charWidth));
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (candidate.length > maxChars && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Gera o SVG do radar.
 * @param {object} opts
 * @param {string} opts.username
 * @param {Array<{name: string, percent: number}>} opts.top   linguagens no radar (3 a 8)
 * @param {string[]} [opts.others]  demais linguagens, listadas abaixo do gráfico
 * @param {object} opts.colors      hex sem # (lineColor, fillColor, pointColor, textColor, gridColor, angleLineColor)
 * @param {string} [opts.bg]        hex sem # ou "transparent"
 * @param {string} [opts.title]     título personalizado
 */
function renderRadar({ username, top, others = [], colors, bg = 'transparent', title }) {
  const width = 500;
  const cx = width / 2;
  const titleText = title || `Top ${top.length} linguagens de ${username}`;
  const radius = 150;
  const cy = 90 + radius + 30; // espaço do título + rótulos de cima

  // Escala acompanha a maior linguagem, sempre em degraus "redondos":
  // até 50% sobe de 10 em 10; acima disso, de 20 em 20.
  const maxPercent = Math.max(...top.map((l) => l.percent), 0);
  let scaleMax = Math.max(30, Math.ceil(maxPercent / 10) * 10);
  if (scaleMax > 50) scaleMax = Math.min(100, Math.ceil(scaleMax / 20) * 20);
  const step = scaleMax > 50 ? 20 : 10;
  const levels = scaleMax / step;

  const n = top.length;
  const angle = (i) => -Math.PI / 2 + (2 * Math.PI * i) / n;
  const point = (i, r) => [round(cx + r * Math.cos(angle(i))), round(cy + r * Math.sin(angle(i)))];

  // Grade (polígonos concêntricos) e linhas de ângulo
  const grid = [];
  for (let level = 1; level <= levels; level += 1) {
    const r = (radius * level) / levels;
    const pts = top.map((_, i) => point(i, r).join(',')).join(' ');
    grid.push(`<polygon points="${pts}" fill="none" stroke="#${colors.gridColor}" stroke-opacity="0.45" stroke-width="1"/>`);
  }
  const spokes = top.map((_, i) => {
    const [x, y] = point(i, radius);
    return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#${colors.angleLineColor}" stroke-opacity="0.3" stroke-width="1"/>`;
  });

  // Marcas da escala no eixo vertical
  const ticks = [];
  for (let level = 1; level <= levels; level += 1) {
    const value = step * level;
    const y = round(cy - (radius * level) / levels);
    ticks.push(`<text x="${cx + 4}" y="${y - 3}" font-size="10" fill="#${colors.textColor}" fill-opacity="0.65">${value}%</text>`);
  }

  // Polígono de dados e pontos
  const dataPts = top.map((lang, i) => point(i, (radius * Math.min(lang.percent, scaleMax)) / scaleMax));
  const polygon = `<polygon class="data" points="${dataPts.map((p) => p.join(',')).join(' ')}" fill="#${colors.fillColor}" fill-opacity="0.3" stroke="#${colors.lineColor}" stroke-width="2" stroke-linejoin="round"/>`;
  const dots = dataPts.map(([x, y], i) =>
    `<circle cx="${x}" cy="${y}" r="4.5" fill="#${colors.pointColor}"><title>${escapeXml(top[i].name)}: ${top[i].percent.toFixed(1)}%</title></circle>`);

  // Rótulos: nome + percentual, alinhados conforme o lado do eixo
  const labels = top.map((lang, i) => {
    const [x, y] = point(i, radius + 22);
    const cos = Math.cos(angle(i));
    const anchor = Math.abs(cos) < 0.2 ? 'middle' : cos > 0 ? 'start' : 'end';
    const sin = Math.sin(angle(i));
    const dy = sin < -0.5 ? -18 : sin > 0.5 ? 10 : 0;
    const name = lang.name.trim() ? escapeXml(lang.name) : '';
    const pct = lang.name.trim() ? `${lang.percent.toFixed(1)}%` : '';
    return `<text x="${x}" y="${round(y + dy)}" text-anchor="${anchor}" fill="#${colors.textColor}">` +
      `<tspan font-size="14" font-weight="700">${name}</tspan>` +
      `<tspan x="${x}" dy="15" font-size="11" fill-opacity="0.75">${pct}</tspan></text>`;
  });

  // Outras linguagens, abaixo do radar
  let othersBlock = '';
  let height = cy + radius + 50;
  if (others.length) {
    const lines = wrap(`Outras: ${others.join(', ')}`, width - 60, 12).slice(0, 4);
    const startY = cy + radius + 58;
    othersBlock = lines
      .map((line, i) => `<text x="${cx}" y="${startY + i * 17}" text-anchor="middle" font-size="12" fill="#${colors.textColor}" fill-opacity="0.8">${escapeXml(line)}</text>`)
      .join('\n  ');
    height = startY + (lines.length - 1) * 17 + 22;
  }

  const background = bg && bg !== 'transparent'
    ? `<rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="12" fill="#${bg}"/>`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="t d" font-family="${FONT}">
  <title id="t">${escapeXml(titleText)}</title>
  <desc id="d">${escapeXml(top.filter((l) => l.name.trim()).map((l) => `${l.name} ${l.percent.toFixed(1)}%`).join(', '))}</desc>
  <style>.data{animation:grow .8s ease-out both;transform-origin:${cx}px ${cy}px}@keyframes grow{from{transform:scale(0);opacity:0}to{transform:scale(1);opacity:1}}@media (prefers-reduced-motion:reduce){.data{animation:none}}</style>
  ${background}
  <text x="${cx}" y="40" text-anchor="middle" font-size="19" font-weight="700" fill="#${colors.textColor}">${escapeXml(titleText)}</text>
  ${grid.join('\n  ')}
  ${spokes.join('\n  ')}
  ${ticks.join('\n  ')}
  ${polygon}
  ${dots.join('\n  ')}
  ${labels.join('\n  ')}
  ${othersBlock}
</svg>`;
}

module.exports = { renderRadar, THEMES };
