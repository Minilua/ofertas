// Gera as artes das ofertas: feed (1080x1350) e story (1080x1920).
import sharp from 'sharp';
import { escapar, reais, fimBR } from './comum.js';

const FONTE = "font-family=\"Arial, Helvetica, 'DejaVu Sans', sans-serif\"";

/** Quebra o texto em linhas de até `largura` caracteres, no máximo `max` linhas. */
function quebrar(texto, largura, max) {
  const linhas = [];
  let atual = '';
  for (const palavra of texto.split(/\s+/)) {
    if ((atual + ' ' + palavra).trim().length > largura && atual) {
      linhas.push(atual);
      atual = palavra;
    } else atual = (atual + ' ' + palavra).trim();
  }
  if (atual) linhas.push(atual);
  if (linhas.length > max) {
    linhas.length = max;
    linhas[max - 1] = linhas[max - 1].replace(/\s*\S*$/, '') + '…';
  }
  return linhas;
}

/** Baixa a foto do produto; se falhar, devolve uma imagem neutra. */
export async function fotoDoProduto(oferta) {
  const cor = oferta.imagem?.startsWith('exemplo:') ? oferta.imagem.slice(8) : null;
  if (!cor && oferta.imagem) {
    try {
      const resp = await fetch(oferta.imagem);
      if (resp.ok) return sharp(Buffer.from(await resp.arrayBuffer())).flatten({ background: '#fff' }).jpeg({ quality: 88 }).toBuffer();
    } catch { /* usa a imagem neutra */ }
  }
  const letra = escapar((oferta.titulo || '?').trim()[0].toUpperCase());
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800">
    <rect width="800" height="800" fill="${cor || '#e8e8e8'}"/>
    <text x="400" y="470" text-anchor="middle" ${FONTE} font-size="300" font-weight="700" fill="#ffffff" fill-opacity="0.85">${letra}</text>
  </svg>`;
  return sharp(Buffer.from(svg)).jpeg({ quality: 88 }).toBuffer();
}

export async function gerarArte(oferta, foto, marca, formato) {
  const story = formato === 'story';
  const L = 1080;
  const A = story ? 1920 : 1350;
  const topoCartao = story ? 260 : 150;
  const altCartao = story ? 900 : 600;
  const fotoMax = altCartao - 80;

  const linhas = quebrar(oferta.titulo, 34, 2);
  let y = topoCartao + altCartao + (story ? 110 : 70);
  const textos = [];
  for (const l of linhas) {
    textos.push(`<text x="70" y="${y}" ${FONTE} font-size="44" font-weight="700" fill="#222">${escapar(l)}</text>`);
    y += 56;
  }
  y += story ? 40 : 20;
  const de = `De ${reais(oferta.precoAntigo)}`;
  textos.push(`<text x="70" y="${y}" ${FONTE} font-size="40" fill="#666">${escapar(de)}</text>`);
  textos.push(`<line x1="70" y1="${y - 13}" x2="${70 + de.length * 20.5}" y2="${y - 13}" stroke="#666" stroke-width="4"/>`);
  y += story ? 130 : 115;
  textos.push(`<text x="66" y="${y}" ${FONTE} font-size="${story ? 120 : 104}" font-weight="800" fill="${marca.corDestaque}">${escapar(reais(oferta.preco))}</text>`);
  if (oferta.soPix) {
    y += story ? 70 : 56;
    textos.push(`<text x="70" y="${y}" ${FONTE} font-size="38" font-weight="700" fill="#00a650">NO PIX</text>`);
  }
  if (oferta.freteGratis) {
    y += story ? 90 : 70;
    textos.push(`<text x="70" y="${y}" ${FONTE} font-size="40" font-weight="700" fill="#00a650">FRETE GRÁTIS</text>`);
  }

  const rodape = story ? 'Toque no link para ver a oferta' : `Link na bio · ${marca.instagram}`;
  const base = `<svg xmlns="http://www.w3.org/2000/svg" width="${L}" height="${A}">
    <rect width="${L}" height="${A}" fill="${marca.corPrincipal}"/>
    <text x="70" y="${story ? 170 : 95}" ${FONTE} font-size="46" font-weight="800" fill="${marca.corDestaque}">${escapar(marca.nome.toUpperCase())}</text>
    <text x="${L - 70}" y="${story ? 170 : 95}" text-anchor="end" ${FONTE} font-size="40" font-weight="700" fill="${marca.corDestaque}">OFERTA #${oferta.numero}</text>
    <rect x="50" y="${topoCartao}" width="${L - 100}" height="${A - topoCartao - (story ? 200 : 110)}" rx="36" fill="#ffffff"/>
    ${textos.join('\n    ')}
    <text x="${L / 2}" y="${A - (story ? 110 : 42)}" text-anchor="middle" ${FONTE} font-size="38" font-weight="700" fill="${marca.corDestaque}">${escapar(rodape)}</text>
  </svg>`;

  const prazo = oferta.terminaEm ? `TERMINA ${fimBR(oferta.terminaEm).toUpperCase()}` : '';
  const faixa = prazo && `<svg xmlns="http://www.w3.org/2000/svg" width="${prazo.length * 23 + 60}" height="70">
    <rect width="100%" height="70" rx="35" fill="#e4002b"/>
    <text x="50%" y="47" text-anchor="middle" ${FONTE} font-size="34" font-weight="800" fill="#fff">${escapar(prazo)}</text>
  </svg>`;

  const selo = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240">
    <circle cx="120" cy="120" r="112" fill="#e4002b"/>
    <text x="120" y="135" text-anchor="middle" ${FONTE} font-size="76" font-weight="800" fill="#fff">-${oferta.desconto}%</text>
    <text x="120" y="182" text-anchor="middle" ${FONTE} font-size="32" font-weight="700" fill="#fff">OFF</text>
  </svg>`;

  const img = await sharp(foto).resize(fotoMax, fotoMax, { fit: 'contain', background: '#ffffff' }).toBuffer();
  return sharp(Buffer.from(base))
    .composite([
      { input: img, left: Math.round((L - fotoMax) / 2), top: topoCartao + 40 },
      { input: Buffer.from(selo), left: L - 300, top: topoCartao + 20 },
      ...(faixa ? [{ input: Buffer.from(faixa), left: 70, top: topoCartao + 24 }] : []),
    ])
    .jpeg({ quality: 90 })
    .toBuffer();
}
