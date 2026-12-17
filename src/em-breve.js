// Gera a página "Em breve" em publico/, usada enquanto ainda não há ofertas reais.
// Rode: node src/em-breve.js
import fs from 'node:fs';
import path from 'node:path';
import { RAIZ, PUBLICO, config, escapar } from './comum.js';

const { marca } = config();
const insta = marca.instagram.replace(/^@/, '');
const facebook = marca.facebook || '';

fs.rmSync(PUBLICO, { recursive: true, force: true });
fs.mkdirSync(PUBLICO, { recursive: true });
fs.copyFileSync(path.join(RAIZ, 'marca', 'logo-512.png'), path.join(PUBLICO, 'logo.png'));
fs.copyFileSync(path.join(RAIZ, 'marca', 'icone-perfil.png'), path.join(PUBLICO, 'icone.png'));

fs.writeFileSync(path.join(PUBLICO, 'index.html'), `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapar(marca.nome)} | Ofertas do Mercado Livre</title>
<meta name="description" content="As melhores ofertas do dia, escolhidas a dedo. Em breve, todo dia aqui.">
<link rel="icon" href="icone.png">
<meta property="og:title" content="${escapar(marca.nome)}">
<meta property="og:description" content="As melhores ofertas do dia, escolhidas a dedo.">
<meta property="og:image" content="logo.png">
<style>
  *{box-sizing:border-box;margin:0}
  body{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;
    font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#fff;
    background:radial-gradient(circle at 30% 20%,#3B40B8 0,#2B2F8F 35%,#120F45 100%)}
  main{max-width:440px;text-align:center}
  img{width:220px;height:220px;border-radius:44px;box-shadow:0 12px 40px rgba(0,0,0,.35)}
  h1{font-size:28px;margin:28px 0 8px}
  .selo{display:inline-block;background:${marca.corPrincipal};color:${marca.corDestaque};font-weight:800;
    padding:6px 16px;border-radius:999px;letter-spacing:1px;font-size:14px}
  p{opacity:.9;line-height:1.5;margin:16px 0 28px}
  a.botao{display:block;margin:12px 0;padding:14px;border-radius:14px;text-decoration:none;font-weight:700;
    background:#fff;color:${marca.corDestaque}}
  a.botao.amarelo{background:${marca.corPrincipal}}
  small{display:block;margin-top:28px;opacity:.6;font-size:12px;line-height:1.5}
</style>
</head>
<body>
<main>
  <img src="logo.png" alt="${escapar(marca.nome)}">
  <h1>As melhores ofertas do dia</h1>
  <span class="selo">EM BREVE</span>
  <p>Estamos preparando uma seleção diária de produtos do Mercado Livre com desconto de verdade. Siga a gente para não perder nenhuma oferta!</p>
  <a class="botao amarelo" href="https://www.instagram.com/${escapar(insta)}/" rel="noopener">Instagram @${escapar(insta)}</a>
  ${facebook ? `<a class="botao" href="${escapar(facebook)}" rel="noopener">Página no Facebook</a>` : ''}
  <small>Participamos do Programa de Afiliados do Mercado Livre: podemos receber comissão pelas compras feitas a partir dos nossos links, sem custo extra para você.</small>
</main>
</body>
</html>
`);
console.log('Página "Em breve" gerada em publico/');
