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

// Cores das linguagens (padrão do GitHub Linguist) para as barras do card.
const LANGUAGE_COLORS = {
  JavaScript: 'f1e05a', TypeScript: '3178c6', Python: '3572a5', Java: 'b07219', 'C#': '178600',
  'C++': 'f34b7d', C: '555555', PHP: '4f5d95', Ruby: '701516', Go: '00add8', Rust: 'dea584',
  Kotlin: 'a97bff', Swift: 'f05138', Dart: '00b4ab', HTML: 'e34c26', CSS: '663399', SCSS: 'c6538c',
  Vue: '41b883', Svelte: 'ff3e00', Astro: 'ff5a03', Shell: '89e051', PowerShell: '012456',
  Dockerfile: '384d54', HCL: '844fba', Nix: '7e7eff', Makefile: '427819', Lua: '000080',
  R: '198ce7', 'Jupyter Notebook': 'da5b0b', SQL: 'e38c00', PLpgSQL: '336790', TSQL: 'e38c00',
  'Objective-C': '438eff', Elixir: '6e4a7e', Haskell: '5e5086', Scala: 'c22d40', Clojure: 'db5855',
  Zig: 'ec915c', Assembly: '6e4c13', Blade: 'f7523f', Twig: 'c1d026', 'Vim Script': '199f4b',
  Solidity: 'aa6746', GDScript: '355570', MDX: 'fcb32c', Perl: '0298c3', Julia: 'a270ba',
};

// Em que "posição" cada linguagem joga. JS/TS contam meio a meio entre front e back.
const CATEGORY = {
  HTML: { front: 1 }, CSS: { front: 1 }, SCSS: { front: 1 }, Less: { front: 1 }, Vue: { front: 1 },
  Svelte: { front: 1 }, Astro: { front: 1 }, MDX: { front: 1 }, Blade: { front: 0.5, back: 0.5 },
  Twig: { front: 0.5, back: 0.5 }, JavaScript: { front: 0.5, back: 0.5 }, TypeScript: { front: 0.5, back: 0.5 },
  Java: { back: 1 }, PHP: { back: 1 }, Go: { back: 1 }, 'C#': { back: 1 }, Ruby: { back: 1 },
  Elixir: { back: 1 }, Scala: { back: 1 }, Clojure: { back: 1 }, Perl: { back: 1 }, Haskell: { back: 1 },
  Python: { dados: 0.6, back: 0.4 }, 'Jupyter Notebook': { dados: 1 }, R: { dados: 1 }, Julia: { dados: 1 },
  SQL: { dados: 1 }, PLpgSQL: { dados: 1 }, TSQL: { dados: 1 },
  Kotlin: { mobile: 0.7, back: 0.3 }, Swift: { mobile: 1 }, Dart: { mobile: 1 }, 'Objective-C': { mobile: 1 },
  Shell: { devops: 1 }, PowerShell: { devops: 1 }, Dockerfile: { devops: 1 }, HCL: { devops: 1 },
  Nix: { devops: 1 }, Makefile: { devops: 1 }, Batchfile: { devops: 1 },
  C: { sistemas: 1 }, 'C++': { sistemas: 1 }, Rust: { sistemas: 1 }, Zig: { sistemas: 1 }, Assembly: { sistemas: 1 },
  GDScript: { games: 1 }, Lua: { games: 0.6, sistemas: 0.4 },
};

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

/** Cor de uma linguagem; as desconhecidas ganham uma cor estável a partir do nome. */
function languageColor(name) {
  if (LANGUAGE_COLORS[name]) return LANGUAGE_COLORS[name];
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  const hue = hash % 360;
  // HSL(hue, 60%, 55%) convertido para hex
  const a = 0.6 * Math.min(0.55, 0.45);
  const f = (n) => {
    const k = (n + hue / 30) % 12;
    const c = 0.55 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(c * 255).toString(16).padStart(2, '0');
  };
  return `${f(0)}${f(8)}${f(4)}`;
}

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
function categoryOf(name) {
  const cats = CATEGORY[name];
  if (!cats) return 'geral';
  return Object.entries(cats).sort((a, b) => b[1] - a[1])[0][0];
}

module.exports = { scoreCard, pickClass, languageColor, categoryOf, RARITIES, CLASSES };
