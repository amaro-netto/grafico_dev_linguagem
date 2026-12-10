/**
 * @project GrafDev · Gráfico de Linguagens GitHub (grafico_dev_linguagem)
 * @module Inscrição no ranking (opt-in provado pelo README do perfil)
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

// POST /api/inscricao  { "username": "fulano", "acao": "entrar" | "sair" }
//
// Prova de que a conta é da pessoa, sem login: para ENTRAR, o time de
// monstrinhos precisa estar no README do perfil (repositório fulano/fulano).
// Para SAIR, basta tirar o time do README e pedir a saída.

const { parseUsername } = require('../lib/validate');
const { getProfileReadme, GitHubError } = require('../lib/github');
const { carregarTreinador } = require('../lib/treinador');
const ranking = require('../lib/ranking');

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

async function lerCorpo(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body || '{}');
  const partes = [];
  for await (const parte of req) partes.push(parte);
  const texto = Buffer.concat(partes).toString('utf8');
  return texto ? JSON.parse(texto) : {};
}

/** O README tem o time (ou o link da página) desse mesmo usuário? */
function temFigurinha(readme, login) {
  const l = String(login).toLowerCase().replace(/[^a-z\d-]/g, '');
  // O login precisa terminar ali: "ana" não vale para "/time/anabela".
  const re = new RegExp(`(/api/team\\?([^\\s)"'\\]]*&(amp;)?)?username=${l}|/time/${l})(?![a-z\\d-])`, 'i');
  return re.test(String(readme));
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return json(res, 405, { error: 'Use POST.' });
  if (!ranking.enabled()) return json(res, 503, { error: 'O ranking ainda não foi ativado neste site.' });

  let corpo;
  try {
    corpo = await lerCorpo(req);
  } catch {
    return json(res, 400, { error: 'Corpo inválido.' });
  }
  const username = parseUsername(corpo.username);
  const acao = corpo.acao === 'sair' ? 'sair' : 'entrar';
  if (!username) return json(res, 400, { error: 'Usuário do GitHub inválido.' });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'sem-ip';
  if (!(await ranking.dentroDoLimite(`insc:${ip}`, 20))) {
    return json(res, 429, { error: 'Muitas tentativas. Tente de novo daqui a pouco.' });
  }

  try {
    const readme = await getProfileReadme(username);
    const comFigurinha = temFigurinha(readme, username);

    if (acao === 'entrar') {
      if (!comFigurinha) {
        return json(res, 403, {
          error: `Para entrar no ranking, coloque o seu time de monstrinhos no README do perfil (repositório ${username}/${username}) e tente de novo.`,
        });
      }
      const data = await carregarTreinador(username);
      const resumo = await ranking.entrar(data);
      const pos = await ranking.posicao(username);
      return json(res, 200, { ok: true, mensagem: 'Você está no ranking!', perfil: resumo, ...pos });
    }

    if (comFigurinha) {
      return json(res, 403, { error: 'Para sair, tire primeiro o time de monstrinhos do README do seu perfil e tente de novo.' });
    }
    await ranking.sair(username);
    return json(res, 200, { ok: true, mensagem: 'Pronto, você saiu do ranking.' });
  } catch (error) {
    if (error instanceof GitHubError) return json(res, error.status, { error: error.message });
    console.error('[inscricao] erro:', error);
    return json(res, 500, { error: 'Erro interno. Tente novamente em instantes.' });
  }
};

module.exports.temFigurinha = temFigurinha;
