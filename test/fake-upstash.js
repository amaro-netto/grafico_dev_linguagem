/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Redis falso em memória para testes (imita a API REST do Upstash)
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

// Implementa só os comandos que o GrafDev usa. Instale com instalar(),
// que troca o fetch global para responder a https://redis.teste.
function criar() {
  const kv = new Map();
  const sets = new Map();
  const zsets = new Map();
  const z = (k) => { if (!zsets.has(k)) zsets.set(k, new Map()); return zsets.get(k); };
  const s = (k) => { if (!sets.has(k)) sets.set(k, new Set()); return sets.get(k); };
  const ordem = (k) => [...z(k).entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? 1 : -1));

  function run([c, ...a]) {
    switch (c.toUpperCase()) {
      case 'SET': kv.set(a[0], a[1]); return 'OK';
      case 'GET': return kv.has(a[0]) ? kv.get(a[0]) : null;
      case 'MGET': return a.map((k) => (kv.has(k) ? kv.get(k) : null));
      case 'DEL': return a.reduce((n, k) => n + (kv.delete(k) || sets.delete(k) || zsets.delete(k) ? 1 : 0), 0);
      case 'INCR': { const v = Number(kv.get(a[0]) || 0) + 1; kv.set(a[0], String(v)); return v; }
      case 'EXPIRE': return 1;
      case 'SADD': return a.slice(1).filter((m) => !s(a[0]).has(m) && s(a[0]).add(m)).length;
      case 'SREM': return a.slice(1).filter((m) => s(a[0]).delete(m)).length;
      case 'SISMEMBER': return s(a[0]).has(a[1]) ? 1 : 0;
      case 'SMEMBERS': return [...s(a[0])];
      case 'ZADD': { const novo = !z(a[0]).has(a[2]); z(a[0]).set(a[2], Number(a[1])); return novo ? 1 : 0; }
      case 'ZREM': return a.slice(1).filter((m) => z(a[0]).delete(m)).length;
      case 'ZCARD': return z(a[0]).size;
      case 'ZREVRANK': { const i = ordem(a[0]).findIndex(([m]) => m === a[1]); return i < 0 ? null : i; }
      case 'ZREVRANGE': {
        const lista = ordem(a[0]);
        const fim = Number(a[2]) < 0 ? lista.length : Number(a[2]) + 1;
        const fatia = lista.slice(Number(a[1]), fim);
        return a[3] === 'WITHSCORES' ? fatia.flatMap(([m, v]) => [m, String(v)]) : fatia.map(([m]) => m);
      }
      default: throw new Error(`comando não simulado: ${c}`);
    }
  }
  return { run, kv, sets, zsets };
}

function instalar(base = 'https://redis.teste') {
  const db = criar();
  const original = globalThis.fetch;
  process.env.KV_REST_API_URL = base;
  process.env.KV_REST_API_TOKEN = 'teste';
  globalThis.fetch = async (url, opts = {}) => {
    const u = String(url);
    if (!u.startsWith(base)) return original(url, opts);
    const body = JSON.parse(opts.body);
    const result = u.endsWith('/pipeline') ? body.map((c) => ({ result: db.run(c) })) : { result: db.run(body) };
    return { ok: true, status: 200, json: async () => result };
  };
  db.desinstalar = () => {
    globalThis.fetch = original;
    delete process.env.KV_REST_API_URL;
    delete process.env.KV_REST_API_TOKEN;
  };
  return db;
}

module.exports = { criar, instalar };
