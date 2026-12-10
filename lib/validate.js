/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Validação e normalização dos parâmetros da URL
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

// Regra oficial do GitHub: 1 a 39 caracteres, letras/números e hífens simples,
// sem começar ou terminar com hífen.
const USERNAME_RE = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
const HEX_RE = /^(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

const DEFAULT_COLORS = Object.freeze({
  lineColor: '36a2eb',
  fillColor: '36a2eb',
  pointColor: '36a2eb',
  textColor: '222222',
  gridColor: 'c8c8c8',
  angleLineColor: '000000',
});

/** Primeiro valor de um parâmetro (a Vercel entrega array quando ele se repete). */
function first(value) {
  return Array.isArray(value) ? value[0] : value;
}

/** Retorna o usuário limpo, ou null quando não é um login válido do GitHub. */
function parseUsername(raw) {
  const value = String(first(raw) ?? '').trim().replace(/^@/, '');
  return USERNAME_RE.test(value) ? value : null;
}

/** Normaliza uma cor hex (aceita "#", 3 ou 6 dígitos). Cor inválida vira o padrão. */
function parseHex(raw, fallback) {
  const value = String(first(raw) ?? '').trim().replace(/^#/, '');
  if (!HEX_RE.test(value)) return fallback;
  const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value;
  return full.toLowerCase();
}

/** Lê as 6 cores da URL; o que faltar vem de `base` (tema escolhido). */
function parseColors(query = {}, base = DEFAULT_COLORS) {
  const colors = {};
  for (const key of Object.keys(DEFAULT_COLORS)) {
    colors[key] = parseHex(query[key], base[key] || DEFAULT_COLORS[key]);
  }
  return colors;
}

/** Inteiro dentro de [min, max]; fora disso ou inválido, usa o padrão. */
function parseIntInRange(raw, min, max, fallback) {
  const value = Number.parseInt(first(raw), 10);
  if (Number.isNaN(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

/** Texto livre curto (ex.: título), sem quebras de linha. */
function parseText(raw, maxLength = 60) {
  const value = String(first(raw) ?? '').replace(/\s+/g, ' ').trim();
  return value ? value.slice(0, maxLength) : null;
}

/** "true", "1", "sim" e "yes" ligam a opção. */
function parseBool(raw, fallback = false) {
  const value = first(raw);
  if (value === undefined || value === '') return fallback;
  return ['true', '1', 'sim', 'yes'].includes(String(value).toLowerCase());
}

/** Lista separada por vírgula (ex.: hide=HTML,CSS), comparada sem diferenciar maiúsculas. */
function parseList(raw) {
  const value = first(raw);
  if (!value) return [];
  return String(value)
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 30);
}

/** "36a2eb" + 0.3 -> "rgba(54, 162, 235, 0.3)" */
function hexToRgba(hex, alpha) {
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

module.exports = {
  DEFAULT_COLORS,
  parseUsername,
  parseHex,
  parseColors,
  parseIntInRange,
  parseText,
  parseBool,
  parseList,
  hexToRgba,
};
