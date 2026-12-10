/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Acesso ao Redis (Upstash, via API REST) para o ranking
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

// Funciona com as variáveis criadas pela integração Upstash da Vercel
// (KV_REST_API_URL / KV_REST_API_TOKEN) ou pelas do próprio Upstash
// (UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN). Sem elas, o ranking
// fica desligado e o resto do site continua funcionando.

function config() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ''), token } : null;
}

function enabled() {
  return Boolean(config());
}

async function post(path, body) {
  const cfg = config();
  if (!cfg) throw new Error('Ranking desligado: configure o Upstash Redis.');
  const response = await fetch(`${cfg.url}${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${cfg.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`Redis respondeu ${response.status}`);
  return response.json();
}

/** Um comando: cmd('ZADD', 'chave', 10, 'membro') */
async function cmd(...args) {
  const data = await post('', args.map(String));
  if (data.error) throw new Error(data.error);
  return data.result;
}

/** Vários comandos numa ida só. Retorna a lista de resultados. */
async function pipeline(commands) {
  if (!commands.length) return [];
  const data = await post('/pipeline', commands.map((c) => c.map(String)));
  return data.map((r) => (r.error ? null : r.result));
}

module.exports = { enabled, cmd, pipeline };
