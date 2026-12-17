// Gera o "favorito" (bookmarklet) do leitor do painel: um endereço que começa
// com javascript: e, colado como favorito no Chrome, roda o leitor com um clique.
// Rode: npm run favorito   → grava painel-favorito.txt na raiz do projeto.
import fs from 'node:fs';
import path from 'node:path';
import { RAIZ } from '../comum.js';

const codigo = fs.readFileSync(path.join(RAIZ, 'src', 'painel', 'leitor.js'), 'utf8')
  .split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n');
// O "void 0" no fim evita que o Chrome troque a página pelo resultado do script.
const favorito = 'javascript:' + encodeURIComponent(codigo.trim() + '\nvoid 0;');
fs.writeFileSync(path.join(RAIZ, 'painel-favorito.txt'), favorito + '\n');
console.log(`Favorito gravado em painel-favorito.txt (${favorito.length} caracteres).`);
console.log('No Chrome: Ctrl+Shift+O → ⋮ → Adicionar novo favorito → Nome: Ler painel → URL: cole o conteúdo do arquivo.');
