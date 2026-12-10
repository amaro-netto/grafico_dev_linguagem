/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Monstrinhos das linguagens: nomes, evolução e desenho procedural em SVG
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

// Criaturas ORIGINAIS do GrafDev. O desenho é gerado por código a partir da
// linguagem (cor e elemento) e do estágio de evolução, então toda linguagem
// do GitHub ganha um monstrinho, mesmo as que não têm nome próprio abaixo.

const { languageColor, categoryOf } = require('./linguagens');
const { escapeXml } = require('./error-svg');

// Bytes de código naquela linguagem para chegar a cada estágio.
const ESTAGIOS = [
  { id: 0, nome: 'Ovo', min: 0 },
  { id: 1, nome: 'Filhote', min: 50 * 1024 },
  { id: 2, nome: 'Adulto', min: 500 * 1024 },
  { id: 3, nome: 'Lendário', min: 5 * 1024 * 1024 },
];

const ELEMENTOS = {
  front: 'Pixel', back: 'Engrenagem', dados: 'Cristal', mobile: 'Vento',
  devops: 'Névoa', sistemas: 'Metal', games: 'Estrela', geral: 'Código',
};

// Nomes próprios: [filhote, adulto, lendário]
const NOMES = {
  JavaScript: ['Jotinha', 'Jotarraio', 'Jotávolt'],
  TypeScript: ['Tipinho', 'Tipagon', 'Tipátron'],
  Python: ['Pitico', 'Pitãoide', 'Pitânico'],
  Java: ['Javito', 'Javalor', 'Javarkan'],
  PHP: ['Pepito', 'Pepardo', 'Pepalux'],
  HTML: ['Tagui', 'Taguardo', 'Taguárion'],
  CSS: ['Estilinho', 'Estilaço', 'Estilórion'],
  'C#': ['Sharpito', 'Sharpão', 'Sharpheon'],
  'C++': ['Plusinho', 'Plusbron', 'Plusidon'],
  C: ['Cezinho', 'Cezarco', 'Cezárion'],
  Go: ['Golinho', 'Golante', 'Golíaco'],
  Rust: ['Ferruginho', 'Ferrugão', 'Ferrumante'],
  Kotlin: ['Kotito', 'Kotlar', 'Kotlírion'],
  Swift: ['Andorinho', 'Andorão', 'Andórix'],
  Dart: ['Dardinho', 'Dardão', 'Dardáris'],
  Ruby: ['Rubito', 'Rubinor', 'Rubírion'],
  Shell: ['Conchinha', 'Concharra', 'Conchálito'],
  Dockerfile: ['Contêino', 'Contêinar', 'Contêinoth'],
  SQL: ['Queryto', 'Querion', 'Querídras'],
  'Jupyter Notebook': ['Cadernito', 'Cadernauta', 'Cadernóstico'],
  Vue: ['Vuezinho', 'Vueral', 'Vuérion'],
  Lua: ['Luazinha', 'Luador', 'Luárion'],
};

/** Gerador pseudoaleatório estável a partir do nome (mesma linguagem = mesmo bicho). */
function semente(texto) {
  let h = 2166136261;
  for (const ch of texto) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0;
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

function nomeDo(lang, estagio) {
  if (estagio === 0) return `Ovo de ${lang}`;
  if (NOMES[lang]) return NOMES[lang][estagio - 1];
  const base = lang.replace(/[^A-Za-zÀ-ú]/g, '').slice(0, 4) || 'Byte';
  const cap = base[0].toUpperCase() + base.slice(1).toLowerCase();
  return cap + ['ito', 'aro', 'ônix'][estagio - 1];
}

/** Estágio, nível (1 a 100) e quanto falta para evoluir. */
function evolucao(bytes) {
  const estagio = [...ESTAGIOS].reverse().find((e) => bytes >= e.min);
  const proximo = ESTAGIOS[estagio.id + 1] || null;
  const nivel = Math.max(1, Math.min(100, Math.round((Math.log10(Math.max(bytes, 1)) - 2) / 5.2 * 100)));
  const progresso = proximo ? (bytes - estagio.min) / (proximo.min - estagio.min) : 1;
  return { estagio: estagio.id, estagioNome: estagio.nome, nivel, proximo, progresso: Math.max(0, Math.min(1, progresso)) };
}

/** Monta o monstrinho de uma linguagem a partir dos bytes. */
function monstro(lang, bytes) {
  const evo = evolucao(bytes);
  const categoria = categoryOf(lang);
  return {
    linguagem: lang,
    nome: nomeDo(lang, evo.estagio),
    elemento: ELEMENTOS[categoria],
    categoria,
    cor: languageColor(lang),
    bytes,
    ...evo,
  };
}

// ---------- Desenho ----------

function hexParaRgb(hex) {
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
}
function rgbParaHex(rgb) {
  return rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
}
function misturar(hex, alvo, t) {
  const a = hexParaRgb(hex);
  const b = hexParaRgb(alvo);
  return rgbParaHex(a.map((v, i) => v + (b[i] - v) * t));
}
function luminancia(hex) {
  const [r, g, b] = hexParaRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

/** Detalhe do elemento (orelhas, chifres, asas...) por trás/acima do corpo. */
function detalheElemento(categoria, escuro, claro, e, big) {
  const s = big ? 1.25 : 1;
  switch (categoria) {
    case 'front': // blocos de pixel nas orelhas
      return `<rect x="${42 - 14 * s}" y="${34 - 12 * s}" width="${14 * s}" height="${14 * s}" fill="#${escuro}"/>` +
        `<rect x="${78}" y="${34 - 12 * s}" width="${14 * s}" height="${14 * s}" fill="#${escuro}"/>` +
        (e >= 2 ? `<rect x="54" y="${20 - 6 * s}" width="12" height="12" fill="#${claro}"/>` : '');
    case 'back': // chifres de engrenagem
      return `<path d="M44 40 L${36 - 6 * s} ${18 - 8 * s} L54 34 Z" fill="#${escuro}"/>` +
        `<path d="M76 40 L${84 + 6 * s} ${18 - 8 * s} L66 34 Z" fill="#${escuro}"/>`;
    case 'dados': // cristais nas costas
      return `<path d="M38 52 L${30 - 4 * s} ${30 - 10 * s} L48 40 Z" fill="#${claro}" stroke="#${escuro}" stroke-width="2"/>` +
        `<path d="M60 34 L${60} ${12 - 10 * s} L68 32 Z" fill="#${claro}" stroke="#${escuro}" stroke-width="2"/>` +
        `<path d="M82 52 L${90 + 4 * s} ${30 - 10 * s} L72 40 Z" fill="#${claro}" stroke="#${escuro}" stroke-width="2"/>`;
    case 'mobile': // asas
      return `<path d="M34 64 Q${8 - 10 * s} ${46 - 8 * s} ${14 - 6 * s} 76 Q24 74 34 78 Z" fill="#${claro}" stroke="#${escuro}" stroke-width="2"/>` +
        `<path d="M86 64 Q${112 + 10 * s} ${46 - 8 * s} ${106 + 6 * s} 76 Q96 74 86 78 Z" fill="#${claro}" stroke="#${escuro}" stroke-width="2"/>`;
    case 'devops': // névoa/tentáculos
      return `<path d="M30 92 q-10 2 -14 ${10 * s} q-2 6 4 6" stroke="#${escuro}" stroke-width="6" fill="none" stroke-linecap="round"/>` +
        `<path d="M90 92 q10 2 14 ${10 * s} q2 6 -4 6" stroke="#${escuro}" stroke-width="6" fill="none" stroke-linecap="round"/>` +
        `<path d="M34 ${34 - 4 * s} q4 -8 12 -4 q6 -8 14 0 q8 -4 10 4 z" fill="#${claro}" fill-opacity="0.85"/>`;
    case 'sistemas': // armadura com parafusos
      return `<rect x="38" y="${26 - 6 * s}" width="44" height="${12 + 4 * s}" rx="5" fill="#${escuro}"/>` +
        `<circle cx="46" cy="${32 - 3 * s}" r="2.5" fill="#${claro}"/><circle cx="74" cy="${32 - 3 * s}" r="2.5" fill="#${claro}"/>`;
    case 'games': // antena de estrela
      return `<line x1="60" y1="34" x2="60" y2="${18 - 4 * s}" stroke="#${escuro}" stroke-width="3"/>` +
        `<path d="M60 ${4 - 4 * s} l3 6 6 1 -4.5 4 1 6.5 -5.5 -3 -5.5 3 1 -6.5 -4.5 -4 6 -1 z" fill="#ffd34d" stroke="#${escuro}" stroke-width="1.5"/>`;
    default: // antena simples
      return `<line x1="60" y1="34" x2="60" y2="${20 - 4 * s}" stroke="#${escuro}" stroke-width="3"/>` +
        `<circle cx="60" cy="${18 - 4 * s}" r="${4 + s}" fill="#${claro}" stroke="#${escuro}" stroke-width="2"/>`;
  }
}

/**
 * Desenha o monstrinho num quadro 120x120 (use <g transform> para posicionar).
 * @param {object} m  resultado de monstro()
 * @param {string} [id] prefixo único para gradientes
 */
function desenharMonstro(m, id = 'm') {
  const rnd = semente(m.linguagem);
  const cor = m.cor;
  const escuro = misturar(cor, '000000', 0.45);
  const claro = misturar(cor, 'ffffff', 0.55);
  const olho = luminancia(cor) > 0.6 ? '1b1f24' : 'ffffff';
  const pupila = luminancia(cor) > 0.6 ? 'ffffff' : '1b1f24';
  const e = m.estagio;
  const pid = `${id}${escapeXml(m.linguagem).replace(/[^a-z0-9]/gi, '')}`;

  if (e === 0) {
    // Ovo com manchas na cor da linguagem e uma rachadura quando está perto de nascer
    const manchas = Array.from({ length: 4 }, (_, i) => {
      const x = 44 + rnd() * 32;
      const y = 50 + rnd() * 40;
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(4 + rnd() * 6).toFixed(1)}" fill="#${cor}" fill-opacity="0.85"/>`;
    }).join('');
    const racha = m.progresso > 0.5
      ? `<path d="M44 66 l8 -6 6 8 8 -8 6 6 8 -4" fill="none" stroke="#${escuro}" stroke-width="2.5" stroke-linejoin="round"/>`
      : '';
    return `<g>
      <ellipse cx="60" cy="110" rx="26" ry="5" fill="#000" fill-opacity="0.25"/>
      <path d="M60 22 C82 22 92 58 92 78 C92 98 78 108 60 108 C42 108 28 98 28 78 C28 58 38 22 60 22 Z" fill="#f5f2e8" stroke="#${escuro}" stroke-width="3"/>
      ${manchas}${racha}
    </g>`;
  }

  const big = e >= 2;
  const olhos = rnd() < 0.15 ? 1 : rnd() < 0.85 ? 2 : 3;
  const posOlhos = olhos === 1 ? [60] : olhos === 2 ? [49, 71] : [44, 60, 76];
  const rOlho = olhos === 1 ? 11 : big ? 8 : 9;
  const boca = rnd();
  const pintas = rnd() < 0.5;

  // Corpo: filhote é redondo; adulto e lendário ganham corpo maior com braços
  const corpo = big
    ? `<path d="M60 26 C88 26 98 50 98 72 C98 96 82 108 60 108 C38 108 22 96 22 72 C22 50 32 26 60 26 Z" fill="url(#${pid}c)" stroke="#${escuro}" stroke-width="3"/>
       <path d="M24 74 q-12 4 -12 14" stroke="#${escuro}" stroke-width="7" fill="none" stroke-linecap="round"/>
       <path d="M96 74 q12 4 12 14" stroke="#${escuro}" stroke-width="7" fill="none" stroke-linecap="round"/>`
    : `<circle cx="60" cy="72" r="34" fill="url(#${pid}c)" stroke="#${escuro}" stroke-width="3"/>`;
  const barriga = big
    ? `<ellipse cx="60" cy="84" rx="22" ry="17" fill="#${claro}" fill-opacity="0.8"/>`
    : `<ellipse cx="60" cy="84" rx="16" ry="12" fill="#${claro}" fill-opacity="0.7"/>`;
  const pes = `<ellipse cx="46" cy="106" rx="9" ry="5" fill="#${escuro}"/><ellipse cx="74" cy="106" rx="9" ry="5" fill="#${escuro}"/>`;
  const manchas = pintas
    ? `<circle cx="36" cy="62" r="4" fill="#${escuro}" fill-opacity="0.35"/><circle cx="85" cy="58" r="3" fill="#${escuro}" fill-opacity="0.35"/>`
    : '';
  const yOlho = big ? 58 : 64;
  const desenhoOlhos = posOlhos.map((x) =>
    `<circle cx="${x}" cy="${yOlho}" r="${rOlho}" fill="#${olho}" stroke="#${escuro}" stroke-width="1.5"/>` +
    `<circle cx="${x + 2}" cy="${yOlho + 1}" r="${rOlho * 0.45}" fill="#${pupila}"/>` +
    `<circle cx="${x + 3.5}" cy="${yOlho - 2}" r="${rOlho * 0.18}" fill="#fff"/>`).join('');
  const yBoca = yOlho + rOlho + 9;
  const desenhoBoca = boca < 0.4
    ? `<path d="M52 ${yBoca} q8 8 16 0" stroke="#${escuro}" stroke-width="3" fill="none" stroke-linecap="round"/>`
    : boca < 0.75
      ? `<path d="M50 ${yBoca} q10 10 20 0 z" fill="#${escuro}"/><path d="M55 ${yBoca} l2 4 2 -4" fill="#fff"/>`
      : `<ellipse cx="60" cy="${yBoca + 2}" rx="5" ry="4" fill="#${escuro}"/>`;

  const aura = e === 3
    ? `<circle cx="60" cy="66" r="56" fill="url(#${pid}a)"/>
       <path d="M44 ${big ? 22 : 30} l6 -12 6 8 4 -12 4 12 6 -8 6 12 z" fill="#ffd34d" stroke="#b8860b" stroke-width="1.5"/>
       <path d="M16 30 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 z" fill="#fff" fill-opacity="0.9"/>
       <path d="M102 40 l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5 z" fill="#fff" fill-opacity="0.9"/>`
    : '';

  // Filhote é desenhado menor (85%), apoiado no chão
  const escala = big ? '' : ' transform="translate(9 16) scale(0.85)"';
  return `<g${escala}>
    <defs>
      <radialGradient id="${pid}c" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stop-color="#${claro}"/><stop offset="0.45" stop-color="#${cor}"/><stop offset="1" stop-color="#${escuro}"/></radialGradient>
      <radialGradient id="${pid}a" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#${cor}" stop-opacity="0.55"/><stop offset="1" stop-color="#${cor}" stop-opacity="0"/></radialGradient>
    </defs>
    ${aura}
    <ellipse cx="60" cy="110" rx="30" ry="5" fill="#000" fill-opacity="0.25"/>
    ${detalheElemento(m.categoria, escuro, claro, e, big)}
    ${pes}
    ${corpo}
    ${barriga}${manchas}
    ${desenhoOlhos}
    ${desenhoBoca}
  </g>`;
}

/** Monta o time (até `max`) a partir das linguagens com bytes. */
function montarTime(languages, max = 6) {
  return languages.slice(0, max).map((l) => monstro(l.name, l.bytes));
}

module.exports = { ESTAGIOS, ELEMENTOS, NOMES, evolucao, monstro, montarTime, desenharMonstro, nomeDo };
