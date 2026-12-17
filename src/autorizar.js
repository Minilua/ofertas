// Primeira autorização: liga o sistema à sua conta do Mercado Livre.
// Só precisa rodar uma vez (ou de novo se o token for revogado).
import readline from 'node:readline/promises';
import { urlAutorizacao, trocarCodigo } from './ml.js';

console.log('\n1) Abra este endereço no navegador e autorize o aplicativo:\n');
console.log('   ' + urlAutorizacao() + '\n');
console.log('2) Depois de autorizar, o navegador vai para o seu endereço de redirecionamento');
console.log('   com ?code=TG-... no final. Copie o endereço inteiro (ou só o código) e cole aqui.\n');

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const resposta = (await rl.question('Endereço ou código: ')).trim();
rl.close();

let code = resposta;
try { code = new URL(resposta).searchParams.get('code') || resposta; } catch { /* colou só o código */ }

await trocarCodigo(code);
console.log('\nPronto: token gravado em dados/token.json. Agora rode: npm run diario\n');
