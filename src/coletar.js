// Coleta as ofertas do dia: pega os mais vendidos de cada categoria pela API
// oficial, lê preço atual e preço antigo, e escolhe as melhores.
import path from 'node:path';
import { DADOS, config, lerJson, gravarJson, hoje } from './comum.js';
import { get } from './ml.js';

const cfg = config();
const c = cfg.coleta;

const imagemGrande = (url) => (url || '').replace(/^http:/, 'https:').replace(/-[A-Z]\.(jpg|webp)$/, '-O.$1');

function deProduto(p, posicao, categoria) {
  const bb = p.buy_box_winner || {};
  return {
    id: p.id,
    titulo: p.name,
    imagem: imagemGrande(p.pictures?.[0]?.url),
    link: p.permalink || `https://www.mercadolivre.com.br/p/${p.id}`,
    preco: bb.price,
    precoAntigo: bb.original_price,
    freteGratis: !!bb.shipping?.free_shipping,
    itemId: bb.item_id,
    posicao,
    categoria,
  };
}

function deItem(i, posicao, categoria) {
  return {
    id: i.id,
    titulo: i.title,
    imagem: imagemGrande(i.pictures?.[0]?.secure_url || i.pictures?.[0]?.url || i.thumbnail),
    link: i.permalink,
    preco: i.price,
    precoAntigo: i.original_price,
    freteGratis: !!i.shipping?.free_shipping,
    itemId: i.id,
    posicao,
    categoria,
  };
}

async function detalhar({ id, type, position }, categoria) {
  if (type === 'ITEM') {
    const item = await get(`/items/${id}`);
    return item && deItem(item, position, categoria);
  }
  const prod = await get(`/products/${id}`);
  if (!prod) return null;
  const oferta = deProduto(prod, position, categoria);
  // Sem preço antigo no ganhador da compra: olha os anúncios do produto.
  if (!oferta.precoAntigo) {
    const lista = await get(`/products/${id}/items`);
    const comDesconto = (lista?.results || []).filter((r) => r.original_price > r.price).sort((a, b) => a.price - b.price)[0];
    if (comDesconto) {
      Object.assign(oferta, {
        preco: comDesconto.price,
        precoAntigo: comDesconto.original_price,
        freteGratis: !!comDesconto.shipping?.free_shipping,
        itemId: comDesconto.item_id,
      });
    }
  }
  return oferta;
}

async function emLotes(lista, tamanho, fn) {
  const saida = [];
  for (let i = 0; i < lista.length; i += tamanho) {
    saida.push(...(await Promise.all(lista.slice(i, i + tamanho).map(fn))));
  }
  return saida;
}

// Fim da promoção, quando o Mercado Livre informa (oferta relâmpago, oferta do dia...).
// Só usamos uma data que vem do próprio ML: sem data, sem contagem regressiva.
// Formato esperado de /items/{id}/prices: prices[].amount + prices[].conditions.end_time.
// CONFERIR com a API real quando o app for aprovado.
async function fimDaPromocao(o) {
  if (!o.itemId) return null;
  const r = await get(`/items/${o.itemId}/prices`).catch(() => null);
  const agora = Date.now();
  const promo = (r?.prices || [])
    .filter((p) => p.type === 'promotion' && Math.abs(p.amount - o.preco) < 0.01 && p.conditions?.end_time)
    .map((p) => p.conditions.end_time)
    .filter((t) => Date.parse(t) > agora)
    .sort()[0];
  return promo || null;
}

const pontuar = (o) => o.desconto + (o.freteGratis ? 5 : 0) + Math.max(0, 21 - (o.posicao || 21)) * 0.5;

const ARQ_HIST = path.join(DADOS, 'historico.json');
const historico = lerJson(ARQ_HIST, {});
const limite = new Date(Date.now() - c.naoRepetirPorDias * 86400000).toISOString().slice(0, 10);
const recentes = new Set(Object.entries(historico).filter(([, d]) => d > limite && d !== hoje()).map(([id]) => id));

const candidatas = [];
const resumo = [];
for (const [catId, catNome] of Object.entries(c.categorias)) {
  const destaques = await get(`/highlights/MLB/category/${catId}`);
  const conteudo = (destaques?.content || []).slice(0, c.produtosPorCategoria);
  const ofertas = (await emLotes(conteudo, 4, (e) => detalhar(e, catNome).catch((err) => {
    console.warn(`  aviso: ${e.id}: ${err.message}`);
    return null;
  }))).filter(Boolean);
  const comDesconto = ofertas.filter((o) => o.preco && o.precoAntigo > o.preco);
  for (const o of comDesconto) {
    o.desconto = Math.round((1 - o.preco / o.precoAntigo) * 100);
    o.pontos = pontuar(o);
  }
  candidatas.push(...comDesconto.filter((o) => o.desconto >= c.descontoMinimo && !recentes.has(o.id)));
  resumo.push(`${catNome}: ${conteudo.length} mais vendidos, ${ofertas.length} lidos, ${comDesconto.length} com desconto`);
}

candidatas.sort((a, b) => b.pontos - a.pontos);
const porCategoria = {};
const escolhidas = [];
for (const o of candidatas) {
  if (escolhidas.length >= c.ofertasPorDia) break;
  if ((porCategoria[o.categoria] = (porCategoria[o.categoria] || 0) + 1) > c.maximoPorCategoria) continue;
  escolhidas.push(o);
}
await emLotes(escolhidas, 4, async (o) => {
  const fim = await fimDaPromocao(o);
  if (fim) o.terminaEm = fim;
});
escolhidas.forEach((o, i) => (o.numero = i + 1));

console.log(resumo.join('\n'));
if (!escolhidas.length) {
  console.error('\nNenhuma oferta passou nos critérios. Arquivo de ofertas não alterado.');
  console.error('Se todas as categorias vieram com 0 lidos, a API recusou o acesso: confira o app e o token.');
  process.exit(1);
}

gravarJson(path.join(DADOS, 'ofertas.json'), { data: hoje(), geradoEm: new Date().toISOString(), ofertas: escolhidas });
for (const o of escolhidas) historico[o.id] = hoje();
for (const [id, d] of Object.entries(historico)) if (d < limite) delete historico[id];
gravarJson(ARQ_HIST, historico);
console.log(`\n${escolhidas.length} ofertas escolhidas e gravadas em dados/ofertas.json`);
