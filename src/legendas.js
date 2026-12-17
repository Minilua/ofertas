// Legendas prontas para cada rede. Instagram não deixa link clicável na
// legenda, então ali o seguidor é mandado para o site pelo número da oferta.
import { reais, fimBR } from './comum.js';

const hashtag = (s) => '#' + s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]/g, '').toLowerCase();

function corpo(o) {
  return [
    `🔥 OFERTA #${o.numero} DO DIA 🔥`,
    '',
    o.titulo,
    '',
    `❌ De ${reais(o.precoAntigo)}`,
    `✅ Por ${reais(o.preco)}${o.soPix ? ' no Pix' : ''} (${o.desconto}% OFF)`,
    o.freteGratis ? '🚚 Frete grátis' : null,
    o.terminaEm ? `⏰ Promoção termina ${fimBR(o.terminaEm)}` : null,
  ].filter((l) => l !== null);
}

const aviso = '⚠️ Preço e estoque podem mudar a qualquer momento.';

export function legendas(o, link, marca) {
  const tags = ['#ofertas', '#promocao', '#achadinhos', '#mercadolivre', hashtag(o.categoria), '#publi'].join(' ');
  return {
    instagram: [
      ...corpo(o),
      '',
      `👉 Link na bio! No site, procure a OFERTA #${o.numero}.`,
      '',
      aviso,
      '',
      tags,
    ].join('\n'),
    facebook: [...corpo(o), '', `👉 Compre aqui: ${link}`, '', aviso, '', tags].join('\n'),
    whatsapp: [
      `*🔥 OFERTA #${o.numero} DO DIA*`,
      '',
      o.titulo,
      '',
      `~De ${reais(o.precoAntigo)}~`,
      `*Por ${reais(o.preco)}${o.soPix ? ' no Pix' : ''}* (${o.desconto}% OFF)`,
      o.freteGratis ? '🚚 Frete grátis' : null,
      o.terminaEm ? `⏰ *Termina ${fimBR(o.terminaEm)}*` : null,
      '',
      `👉 ${link}`,
      '',
      `_${aviso.slice(3)}_`,
      `Mais ofertas: ${marca.siteUrl}`,
    ].filter((l) => l !== null).join('\n'),
  };
}
