/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Duelo entre dois devs: placar por atributo e imagem 1200x630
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
const { renderCardGroup, PALETAS } = require('./card-svg');

const F_TITULO = "Sora, Inter, 'Segoe UI', Arial, sans-serif";
const F_TEXTO = "Inter, 'Segoe UI', Arial, sans-serif";
const F_MONO = "'JetBrains Mono', ui-monospace, Consolas, monospace";

/**
 * Compara os 6 atributos. Quem vence mais atributos ganha; empate vai pela nota geral.
 * @returns {{ rodadas: Array, placar: [number, number], vencedor: 0|1|null }}
 */
function duelar(a, b) {
  const rodadas = a.score.atributos.map((at, i) => {
    const bt = b.score.atributos[i];
    return { sigla: at.sigla, nome: at.nome, a: at.valor, b: bt.valor, vence: at.valor === bt.valor ? null : at.valor > bt.valor ? 0 : 1 };
  });
  const placar = [rodadas.filter((r) => r.vence === 0).length, rodadas.filter((r) => r.vence === 1).length];
  let vencedor = placar[0] === placar[1] ? null : placar[0] > placar[1] ? 0 : 1;
  if (vencedor === null && a.score.geral !== b.score.geral) vencedor = a.score.geral > b.score.geral ? 0 : 1;
  return { rodadas, placar, vencedor };
}

function frase(a, b, d) {
  if (d.vencedor === null) return 'Empate técnico!';
  const v = d.vencedor === 0 ? a : b;
  return `${v.profile.login} vence por ${Math.max(...d.placar)} a ${Math.min(...d.placar)}`;
}

/** Imagem 1200x630: as duas figurinhas e o placar no meio. */
function renderDuel(a, b) {
  const d = duelar(a, b);
  const escala = 0.66;
  const cw = 600 * escala;
  const cor = (lado) => (PALETAS[[a, b][lado].score.raridade.id] || PALETAS.bronze)[1];
  const linhas = d.rodadas.map((r, i) => {
    const y = 210 + i * 46;
    const ca = r.vence === 0 ? '#00d6c9' : '#89939f';
    const cb = r.vence === 1 ? '#00d6c9' : '#89939f';
    return `<text x="530" y="${y}" text-anchor="end" font-family="${F_TITULO}" font-weight="800" font-size="28" fill="${ca}">${r.a}</text>` +
      `<text x="600" y="${y - 2}" text-anchor="middle" font-family="${F_MONO}" font-weight="600" font-size="15" letter-spacing="2" fill="#f5f7fa">${r.sigla}</text>` +
      `<text x="670" y="${y}" font-family="${F_TITULO}" font-weight="800" font-size="28" fill="${cb}">${r.b}</text>`;
  }).join('\n  ');
  const label = `Duelo GrafDev: ${a.profile.login} contra ${b.profile.login}. ${frase(a, b, d)}.`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-label="${escapeXml(label)}">
  <rect width="1200" height="630" fill="#101820"/>
  <circle cx="200" cy="315" r="300" fill="${cor(0)}" fill-opacity="0.06"/>
  <circle cx="1000" cy="315" r="300" fill="${cor(1)}" fill-opacity="0.06"/>
  <g transform="translate(36 38) scale(${escala})">${renderCardGroup({ ...a, prefix: 'da' })}</g>
  <g transform="translate(${1200 - 36 - cw} 38) scale(${escala})">${renderCardGroup({ ...b, prefix: 'db' })}</g>
  <text x="600" y="78" text-anchor="middle" font-family="${F_MONO}" font-weight="600" font-size="16" letter-spacing="4" fill="#00d6c9">DUELO GRAFDEV</text>
  <text x="600" y="150" text-anchor="middle" font-family="${F_TITULO}" font-weight="800" font-size="64" fill="#f5f7fa">${d.placar[0]} <tspan fill="#00d6c9">×</tspan> ${d.placar[1]}</text>
  ${linhas}
  <text x="600" y="512" text-anchor="middle" font-family="${F_TITULO}" font-weight="800" font-size="22" fill="#f5f7fa">${escapeXml(frase(a, b, d))}</text>
  <text x="600" y="590" text-anchor="middle" font-family="${F_TEXTO}" font-size="16" fill="#89939f">grafdev.amaronetto.com.br · CTRL+3</text>
</svg>`;
}

module.exports = { duelar, renderDuel, frase };
