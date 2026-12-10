/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Coleta de linguagens na API do GitHub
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

const GITHUB_API = 'https://api.github.com';
const PER_PAGE = 100;
const MAX_PAGES = 3; // até 300 repositórios, os mais recentes primeiro
const CONCURRENCY = 8; // chamadas simultâneas a /languages
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hora

// Cache em memória: sobrevive enquanto a instância da função estiver "quente".
const cache = new Map();

class GitHubError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'GitHubError';
    this.status = status;
  }
}

function buildHeaders() {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'grafdev-language-chart',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (process.env.GITHUB_PAT) {
    headers.Authorization = `Bearer ${process.env.GITHUB_PAT}`;
  }
  return headers;
}

function isRateLimited(response) {
  return (
    (response.status === 403 || response.status === 429) &&
    response.headers.get('x-ratelimit-remaining') === '0'
  );
}

async function githubFetch(url, headers) {
  const response = await fetch(url, { headers });
  if (isRateLimited(response)) {
    throw new GitHubError(
      'Limite de requisições da API do GitHub excedido. Tente novamente mais tarde.',
      429,
    );
  }
  return response;
}

async function fetchRepos(username, headers) {
  const repos = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const url = `${GITHUB_API}/users/${encodeURIComponent(username)}/repos` +
      `?per_page=${PER_PAGE}&page=${page}&type=owner&sort=pushed`;
    const response = await githubFetch(url, headers);

    if (response.status === 404) {
      throw new GitHubError(`Usuário "${username}" não encontrado no GitHub.`, 404);
    }
    if (!response.ok) {
      throw new GitHubError(`GitHub respondeu ${response.status} ao listar repositórios.`, 502);
    }

    const batch = await response.json();
    repos.push(...batch);
    if (batch.length < PER_PAGE) break;
  }
  return repos;
}

/** Executa fn em cada item com no máximo `limit` promessas ao mesmo tempo. */
async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const index = next;
      next += 1;
      results[index] = await fn(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

/**
 * Soma os bytes de cada linguagem dos repositórios públicos do usuário.
 * @returns {Promise<{ languages: Array<{name: string, bytes: number, percent: number}>,
 *   totalBytes: number, repoCount: number }>}
 */
async function getLanguageStats(username, { includeForks = false } = {}) {
  const key = `${username.toLowerCase()}|${includeForks}`;
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.value;

  const headers = buildHeaders();
  const allRepos = await fetchRepos(username, headers);
  const repos = allRepos.filter((repo) => (includeForks || !repo.fork) && repo.size > 0);

  const perRepo = await mapLimit(repos, CONCURRENCY, async (repo) => {
    const response = await githubFetch(repo.languages_url, headers);
    if (!response.ok) return {};
    return response.json();
  });

  const bytesByLanguage = {};
  for (const langs of perRepo) {
    for (const [name, bytes] of Object.entries(langs)) {
      bytesByLanguage[name] = (bytesByLanguage[name] || 0) + bytes;
    }
  }

  const value = summarize(bytesByLanguage, repos.length);
  value.meta = repoMeta(repos);
  cache.set(key, { value, expires: Date.now() + CACHE_TTL_MS });
  return value;
}

/** Números agregados dos repositórios, usados pela figurinha. */
function repoMeta(repos, now = Date.now()) {
  const NOVENTA_DIAS = 90 * 24 * 60 * 60 * 1000;
  let stars = 0;
  let recentlyActive = 0;
  for (const repo of repos) {
    stars += repo.stargazers_count || 0;
    if (repo.pushed_at && now - Date.parse(repo.pushed_at) <= NOVENTA_DIAS) recentlyActive += 1;
  }
  return { stars, recentlyActive };
}

/** Dados públicos do perfil (nome, avatar, seguidores, data de criação). */
async function getProfile(username) {
  const key = `perfil|${username.toLowerCase()}`;
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.value;

  const response = await githubFetch(`${GITHUB_API}/users/${encodeURIComponent(username)}`, buildHeaders());
  if (response.status === 404) {
    throw new GitHubError(`Usuário "${username}" não encontrado no GitHub.`, 404);
  }
  if (!response.ok) {
    throw new GitHubError(`GitHub respondeu ${response.status} ao buscar o perfil.`, 502);
  }
  const user = await response.json();
  const value = {
    id: user.id,
    login: user.login,
    name: user.name || user.login,
    avatarUrl: user.avatar_url,
    followers: user.followers || 0,
    publicRepos: user.public_repos || 0,
    createdAt: user.created_at,
  };
  cache.set(key, { value, expires: Date.now() + CACHE_TTL_MS });
  return value;
}

/** Converte { JavaScript: 1200, CSS: 300 } em lista ordenada com percentuais. */
function summarize(bytesByLanguage, repoCount = 0) {
  const totalBytes = Object.values(bytesByLanguage).reduce((sum, b) => sum + b, 0);
  const languages = Object.entries(bytesByLanguage)
    .map(([name, bytes]) => ({
      name,
      bytes,
      percent: totalBytes > 0 ? (bytes / totalBytes) * 100 : 0,
    }))
    .sort((a, b) => b.bytes - a.bytes);
  return { languages, totalBytes, repoCount };
}

/** Remove linguagens ocultas e recalcula os percentuais sobre o que sobrou. */
function hideLanguages(stats, hidden = []) {
  if (!hidden.length) return stats;
  const kept = {};
  for (const { name, bytes } of stats.languages) {
    if (!hidden.includes(name.toLowerCase())) kept[name] = bytes;
  }
  return { ...summarize(kept, stats.repoCount), meta: stats.meta };
}

/** Texto do README do perfil (repositório <login>/<login>), ou '' se não existir. Sem cache. */
async function getProfileReadme(username) {
  const headers = { ...buildHeaders(), Accept: 'application/vnd.github.raw+json' };
  const u = encodeURIComponent(username);
  const response = await githubFetch(`${GITHUB_API}/repos/${u}/${u}/readme`, headers);
  if (response.status === 404) return '';
  if (!response.ok) throw new GitHubError(`GitHub respondeu ${response.status} ao ler o README do perfil.`, 502);
  return response.text();
}

module.exports = { getLanguageStats, getProfile, getProfileReadme, hideLanguages, summarize, repoMeta, GitHubError };
