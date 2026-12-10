/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Cores e elementos das linguagens (base dos monstrinhos)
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

// Cores das linguagens (padrão do GitHub Linguist) para os monstrinhos.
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

/** Categoria principal da linguagem (define o elemento do monstrinho). */
function categoryOf(name) {
  const cats = CATEGORY[name];
  if (!cats) return 'geral';
  return Object.entries(cats).sort((a, b) => b[1] - a[1])[0][0];
}

module.exports = { languageColor, categoryOf, CATEGORY, LANGUAGE_COLORS };
