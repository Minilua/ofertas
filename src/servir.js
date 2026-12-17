// Abre a pasta publico/ em http://localhost:8080 para ver o site antes de publicar.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { PUBLICO } from './comum.js';

const tipos = { '.html': 'text/html; charset=utf-8', '.jpg': 'image/jpeg', '.txt': 'text/plain; charset=utf-8' };
const porta = Number(process.env.PORT) || 8080;

http.createServer((req, res) => {
  let caminho = path.normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  let arquivo = path.join(PUBLICO, caminho);
  if (!arquivo.startsWith(PUBLICO)) { res.writeHead(403).end(); return; }
  if (fs.existsSync(arquivo) && fs.statSync(arquivo).isDirectory()) arquivo = path.join(arquivo, 'index.html');
  fs.readFile(arquivo, (err, dados) => {
    if (err) { res.writeHead(404).end('Não encontrado'); return; }
    res.writeHead(200, { 'Content-Type': tipos[path.extname(arquivo)] || 'application/octet-stream' }).end(dados);
  });
}).listen(porta, () => console.log(`Site: http://localhost:${porta}   Posts: http://localhost:${porta}/posts/`));
