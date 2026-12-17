// Monta dados/ofertas.json com produtos REAIS lidos do painel de afiliado
// (dados/hub-teste.txt), só para testar o site e as artes enquanto a API
// não é aprovada. Preços são do momento da leitura e podem mudar.
import fs from 'node:fs';
import path from 'node:path';
import { DADOS, gravarJson, hoje, config } from './comum.js';

const c = config().coleta;
const linhas = fs.readFileSync(path.join(DADOS, 'hub-teste.txt'), 'utf8').split('\n').filter((l) => l.trim());
const todas = linhas.map((l) => {
  const [titulo, link, img, preco, antigo, categoria] = l.split(' | ').map((s) => s.trim());
  const url = link.startsWith('http') ? link : `https://www.mercadolivre.com.br/${link}`;
  const id = (url.match(/MLBU?-?\d+/) || [titulo])[0].replace('-', '');
  return { id, titulo, imagem: `https://http2.mlstatic.com/${img}`, link: url, preco: +preco, precoAntigo: +antigo, freteGratis: false, categoria,
    desconto: Math.round((1 - preco / antigo) * 100) };
}).filter((o) => o.desconto >= c.descontoMinimo);

const porCat = {};
const ofertas = todas.sort((a, b) => b.desconto - a.desconto)
  .filter((o) => (porCat[o.categoria] = (porCat[o.categoria] || 0) + 1) <= c.maximoPorCategoria)
  .slice(0, c.ofertasPorDia);
ofertas.forEach((o, i) => (o.numero = i + 1));
gravarJson(path.join(DADOS, 'ofertas.json'), { data: hoje(), geradoEm: new Date().toISOString(), teste: true, ofertas });
console.log(`${ofertas.length} ofertas reais de TESTE gravadas (de ${linhas.length} lidas)`);
