// Envia ao repositório do GitHub os segredos que a coleta diária usa:
// ML_CLIENT_ID, ML_CLIENT_SECRET e ML_REFRESH_TOKEN (de .env e dados/token.json).
// Precisa do GitHub CLI (gh) instalado e logado: gh auth login
//
// Depois de enviado, o token local é apagado: o refresh_token do ML só vale uma
// vez, e se o computador e o servidor usarem o mesmo, um deles para de funcionar.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { DADOS, RAIZ, lerJson, carregarEnv } from './comum.js';

carregarEnv();
const arqToken = path.join(DADOS, 'token.json');
const token = lerJson(arqToken, null);

const faltando = [];
if (!process.env.ML_CLIENT_ID) faltando.push('ML_CLIENT_ID no .env');
if (!process.env.ML_CLIENT_SECRET) faltando.push('ML_CLIENT_SECRET no .env');
if (!token?.refresh_token) faltando.push('dados/token.json (rode npm run autorizar)');
if (faltando.length) {
  console.error('Falta: ' + faltando.join(', '));
  process.exit(1);
}

function gh(args, entrada) {
  return execFileSync('gh', args, { cwd: RAIZ, input: entrada, encoding: 'utf8', stdio: ['pipe', 'pipe', 'inherit'] });
}

try {
  gh(['auth', 'status']);
} catch {
  console.error('O GitHub CLI (gh) não está instalado ou não está logado. Instale em https://cli.github.com e rode: gh auth login');
  process.exit(1);
}

const segredos = {
  ML_CLIENT_ID: process.env.ML_CLIENT_ID,
  ML_CLIENT_SECRET: process.env.ML_CLIENT_SECRET,
  ML_REFRESH_TOKEN: token.refresh_token,
};
for (const [nome, valor] of Object.entries(segredos)) {
  gh(['secret', 'set', nome], valor);
  console.log(`  ${nome} enviado`);
}

fs.rmSync(arqToken);
console.log('\nPronto. O token local foi apagado: a partir de agora quem renova o token é o servidor.');
console.log('Para voltar a coletar neste computador, rode npm run autorizar de novo (e depois este comando outra vez).');
