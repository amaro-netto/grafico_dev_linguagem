/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Regras da figurinha: atributos, nota geral, classe e raridade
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

const { languageColor, categoryOf, CATEGORY } = require('./linguagens');

const CLASSES = {
  front: { sigla: 'FRT', nome: 'Front-end' },
  back: { sigla: 'BCK', nome: 'Back-end' },
  full: { sigla: 'FST', nome: 'Full Stack' },
  dados: { sigla: 'DAD', nome: 'Dados & IA' },
  mobile: { sigla: 'MOB', nome: 'Mobile' },
  devops: { sigla: 'OPS', nome: 'DevOps' },
  sistemas: { sigla: 'SIS', nome: 'Sistemas' },
  games: { sigla: 'GME', nome: 'Games' },
  geral: { sigla: 'GEN', nome: 'Generalista' },
};

const RARITIES = [
  { id: 'lendaria', nome: 'Lendária', min: 88 },
  { id: 'ouro', nome: 'Ouro', min: 78 },
  { id: 'prata', nome: 'Prata', min: 65 },
  { id: 'bronze', nome: 'Bronze', min: 0 },
];

const clamp = (n, min = 1, max = 99) => Math.round(Math.min(max, Math.max(min, n)));

/** Descobre a classe pelo peso de cada categoria no código do dev. */
function pickClass(languages) {
  const share = {};
  for (const { name, percent } of languages) {
    const cats = CATEGORY[name];
    if (!cats) continue;
    for (const [cat, weight] of Object.entries(cats)) share[cat] = (share[cat] || 0) + percent * weight;
  }
  const ranked = Object.entries(share).sort((a, b) => b[1] - a[1]);
  if (!ranked.length) return { id: 'geral', ...CLASSES.geral };
  const front = share.front || 0;
  const back = share.back || 0;
  if (front >= 25 && back >= 25) return { id: 'full', ...CLASSES.full };
  const [topId, topShare] = ranked[0];
  if (topShare < 30) return { id: 'geral', ...CLASSES.geral };
  return { id: topId, ...CLASSES[topId] };
}

/**
 * Calcula os 6 atributos (1 a 99), a nota geral e a raridade.
 * @param {object} profile  resultado de getProfile()
 * @param {object} stats    resultado de getLanguageStats() (com .meta)
 */
function scoreCard(profile, stats, now = Date.now()) {
  const meaningful = stats.languages.filter((l) => l.percent >= 1).length;
  const years = profile.createdAt ? (now - Date.parse(profile.createdAt)) / (365.25 * 24 * 3600 * 1000) : 0;
  const { stars = 0, recentlyActive = 0 } = stats.meta || {};

  const atributos = [
    { sigla: 'COD', nome: 'Código', valor: clamp(((Math.log10(Math.max(stats.totalBytes, 1)) - 3) / 4.7) * 99) },
    { sigla: 'ATV', nome: 'Atividade', valor: clamp(recentlyActive === 0 ? 12 : 30 + recentlyActive * 7) },
    { sigla: 'VAR', nome: 'Variedade', valor: clamp(12 + meaningful * 9) },
    { sigla: 'POP', nome: 'Popularidade', valor: clamp((Math.log10(1 + stars + profile.followers) / 3) * 99) },
    { sigla: 'EXP', nome: 'Experiência', valor: clamp(15 + years * 8) },
    { sigla: 'REP', nome: 'Repositórios', valor: clamp((Math.log10(1 + stats.repoCount) / 2) * 99) },
  ];

  const pesos = { COD: 0.25, ATV: 0.2, VAR: 0.15, POP: 0.15, EXP: 0.15, REP: 0.1 };
  const media = atributos.reduce((soma, a) => soma + a.valor * pesos[a.sigla], 0);
  // Nota geral vai de 30 a 99, como nos cards de jogo: ninguém começa zerado.
  const geral = clamp(30 + media * 0.7, 30, 99);
  const raridade = RARITIES.find((r) => geral >= r.min);

  return { geral, raridade, classe: pickClass(stats.languages), atributos };
}

/** Categoria principal de uma linguagem (vira o "elemento" do monstrinho). */
module.exports = { scoreCard, pickClass, languageColor, categoryOf, RARITIES, CLASSES };
