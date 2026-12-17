// PLANO B: transforma a leitura do painel de afiliado (painel-AAAA-MM-DD.json,
// gerado por src/painel/leitor.js) nas ofertas do dia em dados/ofertas.json.
//
// Uso: npm run painel -- caminho/do/painel-AAAA-MM-DD.json
//      (sem caminho: pega o painel-*.json mais novo em dados/ ou em Downloads)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DADOS, config, lerJson, gravarJson, hoje } from '../comum.js';
import { categoriaPorTitulo } from './categorias.js';

const cfg = config();
const c = cfg.coleta;

function arquivoMaisNovo() {
  const pastas = [DADOS, path.join(os.homedir(), 'Downloads')];
  const achados = pastas.flatMap((p) => {
    try { return fs.readdirSync(p).filter((f) => /^painel-.*\.json$/.test(f)).map((f) => path.join(p, f)); } catch { return []; }
  });
  return achados.sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
}

const entrada = process.argv[2] || arquivoMaisNovo();
if (!entrada || !fs.existsSync(entrada)) {
  console.error('Não achei o arquivo do painel. Rode o leitor na Central de afiliados e passe o caminho:');
  console.error('  npm run painel -- C:\\Users\\voce\\Downloads\\painel-2026-12-17.json');
  process.exit(1);
}
const painel = lerJson(entrada);
if (painel?.fonte !== 'painel-afiliado' || !Array.isArray(painel.produtos)) {
  console.error(`${entrada} não parece um arquivo do leitor do painel.`);
  process.exit(1);
}
console.log(`Lendo ${path.basename(entrada)}: ${painel.produtos.length} produtos (lido em ${painel.lidoEm}).`);

const idDoLink = (url) => (url.match(/MLBU?-?\d+/i) || [url])[0].replace('-', '').toUpperCase();

// Mesmo critério da coleta pela API, mais a comissão e a popularidade que o painel mostra.
const pontuar = (o) => o.desconto
  + (o.comissao || 0) * 0.6
  + (o.freteGratis ? 5 : 0)
  + Math.min(6, Math.log10((o.vendidos || 1)) * 1.5)
  + (o.nota >= 4.7 ? 3 : 0);

const ARQ_HIST = path.join(DADOS, 'historico.json');
const historico = lerJson(ARQ_HIST, {});
const limite = new Date(Date.now() - c.naoRepetirPorDias * 86400000).toISOString().slice(0, 10);
const recentes = new Set(Object.entries(historico).filter(([, d]) => d > limite && d !== hoje()).map(([id]) => id));

const descartes = { semDesconto: 0, descontoBaixo: 0, repetida: 0 };
const candidatas = [];
for (const p of painel.produtos) {
  if (!p.preco || !p.precoAntigo || p.precoAntigo <= p.preco) { descartes.semDesconto++; continue; }
  const o = {
    id: idDoLink(p.link),
    titulo: p.titulo,
    imagem: p.imagem,
    link: p.link,
    preco: p.preco,
    precoAntigo: p.precoAntigo,
    soPix: !!p.soPix,
    freteGratis: !!p.freteGratis,
    categoria: categoriaPorTitulo(p.titulo),
    desconto: Math.round((1 - p.preco / p.precoAntigo) * 100),
    comissao: p.comissao,
    vendidos: p.vendidos,
    nota: p.nota,
    fonte: 'painel',
  };
  if (o.desconto < c.descontoMinimo) { descartes.descontoBaixo++; continue; }
  if (recentes.has(o.id)) { descartes.repetida++; continue; }
  o.pontos = pontuar(o);
  candidatas.push(o);
}

candidatas.sort((a, b) => b.pontos - a.pontos);
const porCategoria = {};
const escolhidas = [];
for (const o of candidatas) {
  if (escolhidas.length >= c.ofertasPorDia) break;
  if ((porCategoria[o.categoria] = (porCategoria[o.categoria] || 0) + 1) > c.maximoPorCategoria) continue;
  escolhidas.push(o);
}
escolhidas.forEach((o, i) => (o.numero = i + 1));

console.log(`Descartados: ${descartes.semDesconto} sem desconto, ${descartes.descontoBaixo} com desconto abaixo de ${c.descontoMinimo}%, ${descartes.repetida} repetidos dos últimos ${c.naoRepetirPorDias} dias.`);
if (!escolhidas.length) {
  console.error('Nenhuma oferta passou nos critérios. dados/ofertas.json não foi alterado.');
  process.exit(1);
}

gravarJson(path.join(DADOS, 'ofertas.json'), { data: hoje(), geradoEm: new Date().toISOString(), fonte: 'painel', ofertas: escolhidas });
for (const o of escolhidas) historico[o.id] = hoje();
for (const [id, d] of Object.entries(historico)) if (d < limite) delete historico[id];
gravarJson(ARQ_HIST, historico);
for (const o of escolhidas) console.log(`  #${o.numero} -${o.desconto}% · ${o.comissao ?? '?'}% comissão · ${o.categoria} · ${o.titulo.slice(0, 48)}`);
console.log(`\n${escolhidas.length} ofertas gravadas em dados/ofertas.json. Agora rode: npm run gerar`);
