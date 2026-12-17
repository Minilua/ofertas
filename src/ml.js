// Acesso à API oficial do Mercado Livre (api.mercadolibre.com) com OAuth.
// O token fica em dados/token.json. O refresh_token do ML só vale uma vez:
// cada renovação devolve um novo, e ele é gravado na hora.
import path from 'node:path';
import { DADOS, lerJson, gravarJson, carregarEnv } from './comum.js';

const API = 'https://api.mercadolibre.com';
const ARQ_TOKEN = path.join(DADOS, 'token.json');

carregarEnv();

function credenciais() {
  const { ML_CLIENT_ID, ML_CLIENT_SECRET, ML_REDIRECT_URI } = process.env;
  if (!ML_CLIENT_ID || !ML_CLIENT_SECRET) {
    throw new Error('Faltam ML_CLIENT_ID e ML_CLIENT_SECRET no arquivo .env (veja .env.example).');
  }
  return { ML_CLIENT_ID, ML_CLIENT_SECRET, ML_REDIRECT_URI };
}

async function pedirToken(corpo) {
  const { ML_CLIENT_ID, ML_CLIENT_SECRET } = credenciais();
  const resp = await fetch(`${API}/oauth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: new URLSearchParams({ client_id: ML_CLIENT_ID, client_secret: ML_CLIENT_SECRET, ...corpo }),
  });
  const json = await resp.json().catch(() => ({}));
  if (!resp.ok) throw new Error(`OAuth recusado (${resp.status}): ${json.message || json.error || 'sem detalhe'}`);
  const token = { ...json, expira_em: Date.now() + (json.expires_in - 120) * 1000 };
  gravarJson(ARQ_TOKEN, token);
  return token;
}

export function urlAutorizacao() {
  const { ML_CLIENT_ID, ML_REDIRECT_URI } = credenciais();
  const url = new URL('https://auth.mercadolivre.com.br/authorization');
  url.search = new URLSearchParams({ response_type: 'code', client_id: ML_CLIENT_ID, redirect_uri: ML_REDIRECT_URI });
  return url.toString();
}

export const trocarCodigo = (code) =>
  pedirToken({ grant_type: 'authorization_code', code, redirect_uri: credenciais().ML_REDIRECT_URI });

let tokenAtual = null;
async function token() {
  tokenAtual ??= lerJson(ARQ_TOKEN, null);
  // No servidor (GitHub Actions) não há token.json: começa do refresh_token guardado em segredo.
  if (!tokenAtual && process.env.ML_REFRESH_TOKEN) {
    tokenAtual = { refresh_token: process.env.ML_REFRESH_TOKEN, expira_em: 0 };
  }
  if (!tokenAtual) throw new Error('Ainda não há token. Rode primeiro: npm run autorizar');
  if (Date.now() >= tokenAtual.expira_em) {
    tokenAtual = await pedirToken({ grant_type: 'refresh_token', refresh_token: tokenAtual.refresh_token });
  }
  return tokenAtual.access_token;
}

/** GET na API. Devolve null em 404/403 (item sem acesso), lança nos outros erros. */
export async function get(caminho, tentativas = 3) {
  for (let i = 1; ; i++) {
    const resp = await fetch(API + caminho, { headers: { Authorization: `Bearer ${await token()}` } });
    if (resp.ok) return resp.json();
    if (resp.status === 404 || resp.status === 403) return null;
    if (resp.status === 401 && i < tentativas) { tokenAtual.expira_em = 0; continue; }
    if ((resp.status === 429 || resp.status >= 500) && i < tentativas) {
      await new Promise((r) => setTimeout(r, 1500 * i));
      continue;
    }
    throw new Error(`GET ${caminho} falhou (${resp.status}): ${(await resp.text()).slice(0, 200)}`);
  }
}
