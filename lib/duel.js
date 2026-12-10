/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Batalha de monstrinhos: regras, narração e imagem do duelo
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
const { desenharMonstro } = require('./monsters');

const F_TITULO = "Sora, Inter, 'Segoe UI', Arial, sans-serif";
const F_TEXTO = "Inter, 'Segoe UI', Arial, sans-serif";
const F_MONO = "'JetBrains Mono', ui-monospace, Consolas, monospace";

// Cada dev entra com os 3 primeiros monstrinhos do time (as linguagens com mais código).
// Batalha 1 é o 1º contra o 1º, e assim por diante. Ganha quem vencer mais batalhas.
const LUTADORES = 3;

// Bônus de poder por estágio: Ovo, Filhote, Adulto, Lendário.
const BONUS_ESTAGIO = [0, 8, 16, 30];

// Roda de elementos: cada um leva vantagem (+25%) sobre o seguinte.
const RODA = ['Pixel', 'Névoa', 'Metal', 'Engrenagem', 'Cristal', 'Estrela', 'Vento', 'Código'];
const VERBO = {
  Pixel: 'dissipa', Névoa: 'enferruja', Metal: 'emperra', Engrenagem: 'lapida',
  Cristal: 'ofusca', Estrela: 'guia', Vento: 'embaralha', Código: 'renderiza',
};
const GOLPE = {
  Pixel: 'Rajada de Pixels', Névoa: 'Nuvem Densa', Metal: 'Punho de Aço', Engrenagem: 'Giro Mecânico',
  Cristal: 'Lança de Cristal', Estrela: 'Chuva de Estrelas', Vento: 'Ventania', Código: 'Loop Infinito',
};
const VANTAGEM = 1.25;
// Cor fixa de cada elemento (legível sobre o fundo Grafite).
const COR_ELEMENTO = {
  Pixel: '#ff8ad8', Névoa: '#b9c8d8', Metal: '#cfd6de', Engrenagem: '#ffb347',
  Cristal: '#7fd8ff', Estrela: '#ffd34d', Vento: '#8ef0b4', Código: '#00d6c9',
};

/** Id sem acento para URLs e chaves: "Névoa" -> "nevoa". */
function elementoId(nome) {
  return String(nome).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/** O elemento `a` leva vantagem sobre `b`? */
function temVantagem(a, b) {
  const i = RODA.indexOf(a);
  return i >= 0 && RODA[(i + 1) % RODA.length] === b;
}

/** Frase da vantagem: "Pixel dissipa Névoa". */
function fraseVantagem(a, b) {
  return `${a} ${VERBO[a]} ${b}`;
}

/** Poder do monstrinho na batalha contra `rival`. */
function poder(m, rival) {
  const base = m.nivel + BONUS_ESTAGIO[m.estagio];
  const vantagem = Boolean(rival) && temVantagem(m.elemento, rival.elemento);
  return { base, vantagem, total: Math.round(base * (vantagem ? VANTAGEM : 1)) };
}

/** Poder do time: soma do poder (sem vantagem) dos 3 lutadores. */
function poderTime(time) {
  return (time || []).slice(0, LUTADORES).reduce((s, m) => s + poder(m, null).total, 0);
}

/**
 * Resolve a batalha entre os times. Sem sorteio: o mesmo par sempre dá o mesmo resultado.
 * @returns {{ batalhas: Array, placar: [number, number], vencedor: 0|1|null, poderTotal: [number, number] }}
 */
function duelar(a, b) {
  const ta = (a.time || []).slice(0, LUTADORES);
  const tb = (b.time || []).slice(0, LUTADORES);
  const batalhas = [];
  for (let i = 0; i < Math.max(ta.length, tb.length); i += 1) {
    const ma = ta[i] || null;
    const mb = tb[i] || null;
    const pa = ma ? poder(ma, mb) : null;
    const pb = mb ? poder(mb, ma) : null;
    let vence = null;
    if (!ma) vence = 1;
    else if (!mb) vence = 0;
    else if (pa.total !== pb.total) vence = pa.total > pb.total ? 0 : 1;
    batalhas.push({ a: ma, b: mb, pa, pb, vence, wo: !ma || !mb });
  }
  const placar = [batalhas.filter((x) => x.vence === 0).length, batalhas.filter((x) => x.vence === 1).length];
  const poderTotal = [
    batalhas.reduce((s, x) => s + (x.pa ? x.pa.total : 0), 0),
    batalhas.reduce((s, x) => s + (x.pb ? x.pb.total : 0), 0),
  ];
  let vencedor = placar[0] === placar[1] ? null : placar[0] > placar[1] ? 0 : 1;
  if (vencedor === null && poderTotal[0] !== poderTotal[1]) vencedor = poderTotal[0] > poderTotal[1] ? 0 : 1;
  return { batalhas, placar, vencedor, poderTotal };
}

function frase(a, b, d) {
  if (d.vencedor === null) return 'Empate técnico!';
  const v = d.vencedor === 0 ? a : b;
  const [x, y] = [Math.max(...d.placar), Math.min(...d.placar)];
  return x === y ? `${v.profile.login} vence no poder total` : `Time de ${v.profile.login} vence por ${x} a ${y}`;
}

/** Narração de uma batalha, em uma frase. */
function narrar(bt) {
  if (!bt.a || !bt.b) {
    const m = bt.a || bt.b;
    return `${m.nome} vence por W.O.: o adversário não tem um ${bt.a ? 'segundo ou terceiro' : 'monstrinho'} para essa batalha.`;
  }
  const [venc, perd, pv, pp] = bt.vence === 1 ? [bt.b, bt.a, bt.pb, bt.pa] : [bt.a, bt.b, bt.pa, bt.pb];
  if (bt.vence === null) return `${bt.a.nome} e ${bt.b.nome} empatam com ${bt.pa.total} de poder.`;
  const extra = pv.vantagem ? ` Vantagem de elemento: ${fraseVantagem(venc.elemento, perd.elemento)}.` : '';
  return `${venc.nome} usa ${GOLPE[venc.elemento]} e vence ${perd.nome} por ${pv.total} a ${pp.total}.${extra}`;
}

// ---------- Imagem 1200x630 ----------

function lado(d, x, alinhamento, id) {
  const ancora = alinhamento === 'esq' ? 'start' : 'end';
  const tx = alinhamento === 'esq' ? x + 64 : x - 64;
  const cx = alinhamento === 'esq' ? x + 26 : x - 26;
  const foto = d.avatar
    ? `<clipPath id="${id}f"><circle cx="${cx}" cy="80" r="26"/></clipPath><image href="${d.avatar}" x="${cx - 26}" y="54" width="52" height="52" clip-path="url(#${id}f)" preserveAspectRatio="xMidYMid slice"/>`
    : `<circle cx="${cx}" cy="80" r="26" fill="#1e2630"/>`;
  return `${foto}<circle cx="${cx}" cy="80" r="26" fill="none" stroke="#00d6c9" stroke-width="2"/>
  <text x="${tx}" y="76" text-anchor="${ancora}" font-family="${F_TITULO}" font-weight="800" font-size="24" fill="#f5f7fa">${escapeXml(d.profile.login)}</text>
  <text x="${tx}" y="100" text-anchor="${ancora}" font-family="${F_TEXTO}" font-size="15" fill="#89939f">Poder ${poderTime(d.time)} · ${d.time.length} monstrinho${d.time.length === 1 ? '' : 's'}</text>`;
}

function lutador(m, p, venceu, x, y, alinhamento, id) {
  if (!m) {
    const tx = alinhamento === 'esq' ? x + 60 : x - 60;
    return `<text x="${tx}" y="${y + 58}" text-anchor="middle" font-family="${F_MONO}" font-size="15" letter-spacing="2" fill="#89939f">SEM LUTADOR</text>`;
  }
  const esq = alinhamento === 'esq';
  const mx = esq ? x : x - 100;
  const tx = esq ? x + 112 : x - 112;
  const ancora = esq ? 'start' : 'end';
  const px = esq ? x + 370 : x - 370;
  const cor = venceu ? '#00d6c9' : '#89939f';
  const vant = p.vantagem ? `<text x="${tx}" y="${y + 92}" text-anchor="${ancora}" font-family="${F_MONO}" font-weight="600" font-size="12" letter-spacing="1.5" fill="#ffd34d">VANTAGEM ×1,25</text>` : '';
  return `<g transform="translate(${mx} ${y}) scale(0.83)"${venceu ? '' : ' opacity="0.7"'}>${desenharMonstro(m, id)}</g>
  <text x="${tx}" y="${y + 38}" text-anchor="${ancora}" font-family="${F_TITULO}" font-weight="800" font-size="22" fill="#f5f7fa">${escapeXml(m.nome)}</text>
  <text x="${tx}" y="${y + 60}" text-anchor="${ancora}" font-family="${F_TEXTO}" font-size="14" fill="#89939f">${escapeXml(m.linguagem)} · ${escapeXml(m.estagioNome)} · Nv ${m.nivel}</text>
  <text x="${tx}" y="${y + 78}" text-anchor="${ancora}" font-family="${F_MONO}" font-size="12" letter-spacing="1.5" fill="${COR_ELEMENTO[m.elemento] || '#89939f'}">${escapeXml(m.elemento.toUpperCase())}</text>
  ${vant}
  <text x="${px}" y="${y + 66}" text-anchor="middle" font-family="${F_TITULO}" font-weight="800" font-size="40" fill="${cor}">${p.total}</text>`;
}

/** Imagem 1200x630 com os dois times, as 3 batalhas e o placar. */
function renderDuel(a, b) {
  const d = duelar(a, b);
  const linhas = d.batalhas.map((bt, i) => {
    const y = 150 + i * 122;
    const meio = bt.vence === null ? '=' : bt.vence === 0 ? '◀' : '▶';
    return `<rect x="36" y="${y - 6}" width="1128" height="112" rx="14" fill="#161c24" stroke="#1e2630"/>
  ${lutador(bt.a, bt.pa, bt.vence === 0, 50, y, 'esq', `da${i}`)}
  ${lutador(bt.b, bt.pb, bt.vence === 1, 1150, y, 'dir', `db${i}`)}
  <text x="600" y="${y + 38}" text-anchor="middle" font-family="${F_MONO}" font-weight="600" font-size="13" letter-spacing="2" fill="#89939f">BATALHA ${i + 1}</text>
  <text x="600" y="${y + 74}" text-anchor="middle" font-family="${F_TITULO}" font-weight="800" font-size="30" fill="#00d6c9">${meio}</text>`;
  }).join('\n  ');
  const label = `Batalha de monstrinhos GrafDev: ${a.profile.login} contra ${b.profile.login}. ${frase(a, b, d)}.`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-label="${escapeXml(label)}">
  <rect width="1200" height="630" fill="#101820"/>
  ${lado(a, 50, 'esq', 'la')}
  ${lado(b, 1150, 'dir', 'lb')}
  <text x="600" y="58" text-anchor="middle" font-family="${F_MONO}" font-weight="600" font-size="14" letter-spacing="4" fill="#00d6c9">BATALHA DE MONSTRINHOS</text>
  <text x="600" y="118" text-anchor="middle" font-family="${F_TITULO}" font-weight="800" font-size="56" fill="#f5f7fa">${d.placar[0]} <tspan fill="#00d6c9">×</tspan> ${d.placar[1]}</text>
  ${linhas}
  <text x="600" y="555" text-anchor="middle" font-family="${F_TITULO}" font-weight="800" font-size="24" fill="#f5f7fa">${escapeXml(frase(a, b, d))}</text>
  <text x="600" y="600" text-anchor="middle" font-family="${F_TEXTO}" font-size="15" fill="#89939f">grafdev.amaronetto.com.br · CTRL+3</text>
</svg>`;
}

module.exports = { elementoId, poderTime, duelar, renderDuel, frase, narrar, poder, temVantagem, fraseVantagem, RODA, GOLPE, COR_ELEMENTO, BONUS_ESTAGIO, VANTAGEM, LUTADORES };
