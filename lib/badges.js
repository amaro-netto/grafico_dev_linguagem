/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Insígnias por conquista e selos de mestre por linguagem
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

const { languageColor } = require('./linguagens');
const { ESTAGIOS } = require('./monsters');
const { escapeXml } = require('./error-svg');

const TIERS = [
  { id: 'bronze', nome: 'Bronze', cor: '#cd8a4b', claro: '#f0c08e' },
  { id: 'prata', nome: 'Prata', cor: '#aab3bf', claro: '#eef2f6' },
  { id: 'ouro', nome: 'Ouro', cor: '#e0a91f', claro: '#ffe59a' },
];

// Ícones (traço) num quadro 24x24
const ICONES = {
  poliglota: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18',
  maratonista: 'M13 2 4 14h7l-1 8 9-12h-7z',
  veterano: 'M6 2h12M6 22h12M7 2c0 6 10 6 10 10S7 16 7 22M17 2c0 6-10 6-10 10s10 4 10 10',
  opensource: 'M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z',
  influente: 'M16 21v-2a4 4 0 0 0-8 0v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M2 21v-2a4 4 0 0 1 3-3.9',
  construtor: 'M3 21h18M5 21V10h6v11M13 21V4h6v17M7 14h2M15 8h2M15 12h2M15 16h2',
};

const CONQUISTAS = [
  { id: 'poliglota', nome: 'Poliglota', descricao: 'linguagens com pelo menos 1% do código', limites: [5, 8, 12] },
  { id: 'maratonista', nome: 'Maratonista', descricao: 'repositórios com push nos últimos 90 dias', limites: [3, 8, 15] },
  { id: 'veterano', nome: 'Veterano', descricao: 'anos de conta no GitHub', limites: [3, 6, 10] },
  { id: 'opensource', nome: 'Open Source', descricao: 'estrelas recebidas', limites: [10, 100, 1000] },
  { id: 'influente', nome: 'Influente', descricao: 'seguidores', limites: [20, 200, 2000] },
  { id: 'construtor', nome: 'Construtor', descricao: 'repositórios próprios com código', limites: [15, 40, 100] },
];

/**
 * Calcula as insígnias.
 * @returns {{ conquistadas: Array, bloqueadas: Array }}
 */
function calcularInsignias(profile, stats, now = Date.now()) {
  const anos = profile.createdAt ? (now - Date.parse(profile.createdAt)) / (365.25 * 24 * 3600 * 1000) : 0;
  const valores = {
    poliglota: stats.languages.filter((l) => l.percent >= 1).length,
    maratonista: (stats.meta && stats.meta.recentlyActive) || 0,
    veterano: Math.floor(anos),
    opensource: (stats.meta && stats.meta.stars) || 0,
    influente: profile.followers || 0,
    construtor: stats.repoCount || 0,
  };

  const conquistadas = [];
  const bloqueadas = [];
  for (const c of CONQUISTAS) {
    const valor = valores[c.id];
    const nivel = c.limites.filter((lim) => valor >= lim).length; // 0 a 3
    const proximo = c.limites[nivel];
    const item = { id: c.id, nome: c.nome, descricao: c.descricao, valor, proximo };
    if (nivel > 0) conquistadas.push({ ...item, tier: TIERS[nivel - 1] });
    else bloqueadas.push(item);
  }

  // Selo de mestre: linguagem que chegou ao estágio Lendário
  const lendario = ESTAGIOS[3].min;
  for (const l of stats.languages) {
    if (l.bytes >= lendario) {
      conquistadas.push({
        id: `mestre-${l.name}`, nome: `Mestre ${l.name}`, descricao: `${l.name} no estágio Lendário`,
        valor: l.bytes, mestre: l.name, tier: TIERS[2],
      });
    }
  }
  return { conquistadas, bloqueadas };
}

/** Desenha uma insígnia hexagonal num quadro 48x54. */
function desenharInsignia(ins, bloqueada = false) {
  const cor = bloqueada ? '#2c3642' : ins.mestre ? `#${languageColor(ins.mestre)}` : ins.tier.cor;
  const claro = bloqueada ? '#3a4552' : ins.tier.claro;
  const hex = 'M24 2 L45 14 L45 40 L24 52 L3 40 L3 14 Z';
  const miolo = ins.mestre
    ? `<text x="24" y="33" text-anchor="middle" font-family="Sora, Inter, Arial, sans-serif" font-weight="800" font-size="${ins.mestre.length > 3 ? 11 : 15}" fill="#101820">${escapeXml(ins.mestre.replace(/[^A-Za-z0-9#+]/g, '').slice(0, 4).toUpperCase())}</text>`
    : `<g transform="translate(12 15)"><path d="${ICONES[ins.id]}" fill="none" stroke="${bloqueada ? '#5b6672' : '#101820'}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  return `<g><path d="${hex}" fill="${cor}" stroke="${claro}" stroke-width="2.5"/>` +
    `<path d="M24 8 L40 17 L40 37 L24 46 L8 37 L8 17 Z" fill="none" stroke="${claro}" stroke-opacity="0.5"/>${miolo}</g>`;
}

module.exports = { calcularInsignias, desenharInsignia, CONQUISTAS, TIERS };
