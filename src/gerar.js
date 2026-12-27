// Gera a pasta publico/: o site de ofertas (index.html) e a página de posts
// prontos (posts/), com as artes e as legendas para copiar.
import fs from 'node:fs';
import path from 'node:path';
import { DADOS, PUBLICO, config, lerJson, escapar, reais, linkAfiliado } from './comum.js';
import { fotoDoProduto, gerarArte } from './arte.js';
import { legendas } from './legendas.js';
import { gerarSite } from './site.js';

const cfg = config();
const marca = cfg.marca;
import {catalog} from './lojas.js';
const ml = lerJson(path.join(DADOS, 'ofertas.json'), null);
const exemplo = ml?.exemplo;
const shopee = exemplo ? null : lerJson(path.join(DADOS, 'shopee.json'), null);
const shein = exemplo ? null : lerJson(path.join(DADOS, 'shein.json'), null);
const {data, mercado: ofertas, base} = catalog(ml,shopee,shein);
const linksManuais = lerJson(path.join(DADOS, 'links-manuais.json'), {});

fs.rmSync(PUBLICO, { recursive: true, force: true });
for (const p of ['img', 'posts/artes']) fs.mkdirSync(path.join(PUBLICO, p), { recursive: true });

const dataBR = data.split('-').reverse().join('/');
if (!cfg.afiliado.matt_tool && !cfg.afiliado.matt_word) {
  console.warn('AVISO: config.json sem dados de afiliado. Os links vão sem comissão.');
}

for (const o of ofertas) {
  o.linkAfiliado = linkAfiliado(o, cfg, linksManuais);
  const foto = await fotoDoProduto(o);
  fs.writeFileSync(path.join(PUBLICO, 'img', `${o.id}.jpg`), foto);
  for (const formato of ['feed', 'story']) {
    fs.writeFileSync(path.join(PUBLICO, 'posts/artes', `oferta-${o.numero}-${formato}.jpg`), await gerarArte(o, foto, marca, formato));
  }
  o.legendas = legendas(o, o.linkAfiliado, marca);
  console.log(`  #${o.numero} ${o.titulo.slice(0, 50)}`);
}

const css = `
*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;background:#f3f3f3;color:#222}
header{background:${marca.corPrincipal};padding:20px 16px;text-align:center}
header h1{margin:0;color:${marca.corDestaque};font-size:28px}header p{margin:6px 0 0;color:${marca.corDestaque}}
main{max-width:1100px;margin:0 auto;padding:16px}
.grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px}
.card{background:#fff;border-radius:12px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 1px 3px rgba(0,0,0,.08);position:relative}
.card img{width:100%;aspect-ratio:1;object-fit:contain;background:#fff;padding:12px}
.num{position:absolute;top:10px;left:10px;background:${marca.corDestaque};color:#fff;font-weight:700;border-radius:8px;padding:4px 10px}
.off{position:absolute;top:10px;right:10px;background:#e4002b;color:#fff;font-weight:700;border-radius:8px;padding:4px 10px}
.info{padding:12px 14px 16px;display:flex;flex-direction:column;gap:6px;flex:1}
.cat{font-size:12px;color:#888;text-transform:uppercase;letter-spacing:.04em}
.tit{font-size:15px;line-height:1.3;margin:0;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.de{color:#888;text-decoration:line-through;font-size:14px}.por{font-size:26px;font-weight:800;color:${marca.corDestaque}}
.frete{color:#00a650;font-weight:600;font-size:14px}
.btn{margin-top:auto;display:block;text-align:center;background:#3483fa;color:#fff;text-decoration:none;padding:12px;border-radius:8px;font-weight:700;border:0;cursor:pointer;font-size:15px}
.btn:hover{background:#2968c8}
footer{text-align:center;color:#777;font-size:13px;padding:24px 16px 40px;max-width:800px;margin:0 auto}
.aviso{background:#fff3cd;color:#664d03;padding:10px 14px;border-radius:8px;margin-bottom:16px}`;

const aviso = exemplo ? '<p class="aviso">Dados de EXEMPLO, só para ver o visual. Rode <b>npm run diario</b> para ofertas reais.</p>' : '';

const cards = ofertas.map((o) => `
  <article class="card" id="oferta-${o.numero}">
    <span class="num">#${o.numero}</span><span class="off">-${o.desconto}%</span>
    <img src="img/${escapar(o.id)}.jpg" alt="${escapar(o.titulo)}" loading="lazy">
    <div class="info">
      <span class="cat">${escapar(o.categoria)}</span>
      <h2 class="tit">${escapar(o.titulo)}</h2>
      <span class="de">${reais(o.precoAntigo)}</span>
      <span class="por">${reais(o.preco)}</span>
      ${o.freteGratis ? '<span class="frete">Frete grátis</span>' : ''}
      <a class="btn" href="${escapar(o.linkAfiliado)}" target="_blank" rel="sponsored nofollow noopener">Ver no Mercado Livre</a>
    </div>
  </article>`).join('');

// A seleção adicional vale só para a edição aprovada e não alimenta os posts.
const vitrine = [...ofertas];
if (!exemplo && shopee?.data === data) {
  for (const [i, { foto, ...item }] of shopee.ofertas.entries()) {
    if (!/^SH\d+$/.test(item.id) || !/^https:\/\/s\.shopee\.com\.br\/[A-Za-z0-9]+$/.test(item.linkAfiliado)) {
      throw new Error('Oferta Shopee inválida');
    }
    fs.writeFileSync(path.join(PUBLICO, 'img', item.id + '.jpg'), Buffer.from(foto, 'base64'));
    vitrine.push({ ...item, numero: base + i + 1, categoria: 'Shopee', loja: 'Shopee' });
  }
}
// Edição pontual vinculada ao catálogo do mesmo dia, somente na vitrine.
if (!exemplo && shein?.data === data && shein.ofertas?.length === 6) {
  // Manter os números anunciados mesmo se a Shopee entrar mais tarde.
  const firstShein = base + 7;
  if (vitrine.length >= firstShein) throw new Error('Conflito de numeração SHEIN');
  for (const [i, { foto, ...item }] of shein.ofertas.entries()) {
    if (!/^SHEIN\d+S\d+$/.test(item.id) || !/^https:\/\/onelink\.shein\.com\/[\w-]+\/[\w-]+\?ismg_ol=[\w%.-]+$/.test(item.linkAfiliado)) {
      throw new Error('Oferta SHEIN inválida');
    }
    fs.writeFileSync(path.join(PUBLICO, 'img', item.id + '.jpg'), Buffer.from(foto, 'base64'));
    vitrine.push({ ...item, numero: firstShein + i, categoria: 'SHEIN', loja: 'SHEIN' });
  }
}
gerarSite({ ofertas: vitrine, dataBR, exemplo, cfg });

const posts = ofertas.map((o) => {
  const campo = (rede, rotulo) => `
      <label>${rotulo}</label>
      <textarea readonly rows="9">${escapar(o.legendas[rede])}</textarea>
      <button class="btn copiar">Copiar legenda ${rotulo}</button>`;
  return `
  <section class="post">
    <h2>Oferta #${o.numero} · -${o.desconto}% · ${escapar(o.titulo)}</h2>
    <div class="cols">
      <div class="artes">
        <a href="artes/oferta-${o.numero}-feed.jpg" download><img src="artes/oferta-${o.numero}-feed.jpg" alt="Arte do feed"></a>
        <a href="artes/oferta-${o.numero}-story.jpg" download><img src="artes/oferta-${o.numero}-story.jpg" alt="Arte do story"></a>
        <p class="dica">Toque na imagem para baixar. Feed à esquerda, story à direita.</p>
        <p class="dica">Link de afiliado: <a href="${escapar(o.linkAfiliado)}" target="_blank" rel="noopener">${escapar(o.linkAfiliado)}</a></p>
      </div>
      <div class="textos">${campo('instagram', 'Instagram')}${campo('facebook', 'Facebook')}${campo('whatsapp', 'WhatsApp / Telegram')}</div>
    </div>
  </section>`;
}).join('');

fs.writeFileSync(path.join(PUBLICO, 'posts', 'index.html'), `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Posts prontos · ${dataBR}</title>
<style>${css}
.post{background:#fff;border-radius:12px;padding:16px;margin-bottom:20px}.post h2{font-size:17px;margin:0 0 12px}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:16px}@media(max-width:760px){.cols{grid-template-columns:1fr}}
.artes{display:flex;flex-wrap:wrap;gap:8px;align-content:flex-start}.artes img{height:260px;border-radius:8px;border:1px solid #ddd}
.dica{font-size:13px;color:#666;margin:4px 0;width:100%;word-break:break-all}
.textos{display:flex;flex-direction:column;gap:6px}label{font-weight:700;font-size:14px;margin-top:6px}
textarea{width:100%;font:14px/1.4 system-ui,sans-serif;padding:8px;border:1px solid #ccc;border-radius:8px;resize:vertical}
.textos .btn{margin-top:0}</style></head><body>
<header><h1>Posts prontos</h1><p>${ofertas.length} ofertas de ${dataBR} · esta página não aparece no Google</p></header>
<main>${aviso}${posts}</main>
<script>
document.querySelectorAll('.copiar').forEach((b) => b.addEventListener('click', async () => {
  const t = b.previousElementSibling;
  try { await navigator.clipboard.writeText(t.value); } catch { t.select(); document.execCommand('copy'); }
  const antes = b.textContent; b.textContent = 'Copiado!'; setTimeout(() => (b.textContent = antes), 1500);
}));
</script></body></html>
`);

// Domínio próprio no GitHub Pages (ex.: ofertas.seusite.com.br). Vazio = endereço do GitHub.
if (marca.dominioProprio) fs.writeFileSync(path.join(PUBLICO, 'CNAME'), marca.dominioProprio.trim() + '\n');
console.log(`\nSite gerado em publico/ (${vitrine.length} ofertas). Posts prontos em publico/posts/`);

// A administração é atendida por Pages Functions somente no domínio oficial.
if(process.env.CF_PAGES==='1'){
  for(const [src,dst] of [['index.html','_painel.html'],['app.js','painel-app.js'],['marca.png','painel-marca.png']]){
    fs.copyFileSync(path.join('admin-web',src),path.join(PUBLICO,dst))
  }
  fs.writeFileSync(path.join(PUBLICO,'_routes.json'),JSON.stringify({version:1,include:['/admin','/admin/*'],exclude:[]}))
}
