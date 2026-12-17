// O painel de afiliado não diz a categoria do produto. Aqui ela é deduzida
// pelas palavras do título. Cada termo casa com o começo de uma palavra
// (então "blusa" pega "Blusas"), sem ligar para acentos e maiúsculas.
// A primeira categoria que bate vence; sem nenhuma, vai para "Outros achados".
const REGRAS = [
  ['Celulares', 'celular, smartphone, iphone, galaxy, redmi, xiaomi, motorola, capinha, pelicula'],
  ['Informática', 'notebook, mouse, teclado, monitor, ssd, pendrive, pen drive, roteador, webcam, impressora, gamer'],
  ['Eletrônicos, Áudio e Vídeo', 'fone, headphone, headset, caixa de som, smart tv, televis, soundbar, carregador, power bank, camera, alexa, echo dot, chromecast'],
  ['Eletrodomésticos', 'air fryer, fritadeira, liquidificador, micro-ondas, microondas, geladeira, lavadora, aspirador, ventilador, ar condicionado, cafeteira eletrica, sanduicheira, batedeira, panela eletrica, panela de pressao eletrica, purificador, ferro de passar'],
  ['Beleza e Cuidado Pessoal', 'perfume, creme, serum, skincare, shampoo, condicionador, maquiagem, batom, secador, chapinha, prancha de cabelo, barbeador, depilador, aparador, hidratante, protetor solar, desodorante, escova, nivea, natura'],
  ['Calçados, Roupas e Bolsas', 'tenis, sapato, sandalia, chinelo, bota, vestido, camiseta, camisa, calca, short, bermuda, jaqueta, moletom, blusa, bolsa, mochila, cueca, calcinha, sutia, meia'],
  ['Esportes e Fitness', 'academia, fitness, halter, bola, bicicleta, bike, patinete, scooter, whey, creatina, esteira, yoga, futebol, camping, balanca, bioimpedancia'],
  ['Brinquedos', 'brinquedo, boneca, lego, blocos de montar, carrinho, pelucia, quebra-cabeca, jogo de tabuleiro, hot wheels'],
  ['Casa e Construção', 'resistencia, chuveiro, torneira, furadeira, parafusadeira, ferramenta, tinta, lampada, tomada, fechadura, lorenzetti'],
  ['Casa e Decoração', 'panela, pote, tigela, jarra, garrafa, copo, taca, prato, talher, triturador, picador, varal, cobre leito, lencol, toalha, jogo de banho, pano, travesseiro, edredom, cortina, tapete, espelho, sofa, prateleira, organizador, porta sabao, mop, vassoura, lixeira, queijeira, cafeteira, desengordurante, cozinha, banheiro, lavanderia, decoracao, mesa'],
];

const semAcento = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const escapar = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const COMPILADAS = REGRAS.map(([nome, termos]) => [
  nome,
  new RegExp(`(?:^|[^a-z0-9])(?:${termos.split(',').map((t) => escapar(t.trim())).join('|')})`),
]);

export function categoriaPorTitulo(titulo) {
  const t = semAcento(titulo);
  for (const [nome, re] of COMPILADAS) if (re.test(t)) return nome;
  return 'Outros achados';
}
