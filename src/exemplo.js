// Grava ofertas FICTÍCIAS em dados/ofertas.json, só para ver o site e as
// artes antes de ligar a API. Não use estes dados para publicar.
import path from 'node:path';
import { DADOS, gravarJson, hoje } from './comum.js';

const base = [
  ['Fone de Ouvido Bluetooth sem Fio com Cancelamento de Ruído', 'Eletrônicos, Áudio e Vídeo', 129.9, 249.9, true, '#5b8def'],
  ['Air Fryer 4 Litros Antiaderente 1500W', 'Eletrodomésticos', 279.9, 449.9, true, '#ef8d5b'],
  ['Smartphone 128GB 6GB RAM Tela 6.6 Câmera Tripla', 'Celulares', 999, 1499, true, '#3ab07a'],
  ['Kit 3 Halteres Emborrachados Ajustáveis', 'Esportes e Fitness', 89.9, 139.9, false, '#a66bd6'],
  ['Secador de Cabelo Profissional 2100W Íons', 'Beleza e Cuidado Pessoal', 149.9, 229.9, true, '#d65b8a'],
  ['Mouse Gamer RGB 7200 DPI 7 Botões', 'Informática', 59.9, 99.9, false, '#4a4a6a'],
  ['Jogo de Panelas 5 Peças Cerâmica', 'Casa e Decoração', 199.9, 329.9, true, '#c9a227'],
  ['Blocos de Montar 500 Peças Cidade', 'Brinquedos', 79.9, 119.9, true, '#2fa3b5'],
];

const ofertas = base.map(([titulo, categoria, preco, precoAntigo, freteGratis, cor], i) => ({
  id: `EXEMPLO${i + 1}`,
  titulo,
  imagem: `exemplo:${cor}`,
  link: 'https://www.mercadolivre.com.br/',
  preco,
  precoAntigo,
  freteGratis,
  categoria,
  desconto: Math.round((1 - preco / precoAntigo) * 100),
  numero: i + 1,
}));

// Prazos de exemplo para ver a contagem regressiva: acaba em 2h, em 2 dias, e em 20 segundos.
const daqui = (ms) => new Date(Date.now() + ms).toISOString();
ofertas[1].terminaEm = daqui(2 * 3600e3);
ofertas[4].terminaEm = daqui(2 * 86400e3);
ofertas[5].terminaEm = daqui(20e3);

gravarJson(path.join(DADOS, 'ofertas.json'), { data: hoje(), geradoEm: new Date().toISOString(), exemplo: true, ofertas });
console.log(`${ofertas.length} ofertas de EXEMPLO gravadas em dados/ofertas.json`);
