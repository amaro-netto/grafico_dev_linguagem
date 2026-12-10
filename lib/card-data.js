/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Monta os dados da figurinha (perfil, linguagens, nota e foto)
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

const { getLanguageStats, getProfile, hideLanguages } = require('./github');
const { scoreCard } = require('./card-score');
const { montarTime } = require('./monsters');
const { calcularInsignias } = require('./badges');

const AVATAR_CACHE = new Map();

/** Baixa a foto do GitHub e devolve como data URI, para ir embutida no SVG/PNG. */
async function loadAvatar(url) {
  if (!url) return null;
  if (AVATAR_CACHE.has(url)) return AVATAR_CACHE.get(url);
  try {
    const sep = url.includes('?') ? '&' : '?';
    const response = await fetch(`${url}${sep}s=240`);
    if (!response.ok) return null;
    const type = (response.headers.get('content-type') || 'image/png').split(';')[0];
    if (!/^image\/(png|jpe?g|gif|webp)$/.test(type)) return null;
    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.length > 600 * 1024) return null;
    const uri = `data:${type};base64,${buffer.toString('base64')}`;
    AVATAR_CACHE.set(url, uri);
    return uri;
  } catch {
    return null;
  }
}

/**
 * Busca tudo o que a figurinha precisa.
 * @param {string} username  já validado
 * @param {{ includeForks?: boolean, hide?: string[], withAvatar?: boolean }} [opts]
 */
async function loadCardData(username, { includeForks = false, hide = [], withAvatar = true } = {}) {
  const [profile, rawStats] = await Promise.all([
    getProfile(username),
    getLanguageStats(username, { includeForks }),
  ]);
  const stats = hideLanguages(rawStats, hide);
  const score = scoreCard(profile, stats);
  const avatar = withAvatar ? await loadAvatar(profile.avatarUrl) : null;
  const time = montarTime(stats.languages, 6);
  const { conquistadas, bloqueadas } = calcularInsignias(profile, stats);
  // Selos de mestre primeiro, depois as conquistas de nível mais alto
  const ordem = (i) => (i.mestre ? 10 : 0) + ['bronze', 'prata', 'ouro'].indexOf(i.tier.id);
  const insignias = conquistadas.sort((a, b) => ordem(b) - ordem(a));
  return { profile, stats, score, languages: stats.languages, avatar, time, insignias, bloqueadas };
}

module.exports = { loadCardData, loadAvatar };
