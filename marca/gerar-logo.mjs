// Gera a identidade visual: logo completa, ícone (perfil do Instagram) e versão 512px.
// Rode: node marca/gerar-logo.mjs
import sharp from 'sharp';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const pasta = path.dirname(fileURLToPath(import.meta.url));
const FONTE = "font-family=\"'Arial Black', 'Segoe UI Black', Arial, Helvetica, sans-serif\"";

const defs = `
  <defs>
    <linearGradient id="fundo" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2B2F8F"/>
      <stop offset="0.55" stop-color="#1D2066"/>
      <stop offset="1" stop-color="#120F45"/>
    </linearGradient>
    <linearGradient id="ouro" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFF15A"/>
      <stop offset="0.5" stop-color="#FFE600"/>
      <stop offset="1" stop-color="#FFB300"/>
    </linearGradient>
    <radialGradient id="lente" cx="0.38" cy="0.32" r="0.75">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.22"/>
      <stop offset="1" stop-color="#FFFFFF" stop-opacity="0.04"/>
    </radialGradient>
    <radialGradient id="brilho" cx="0.5" cy="0.35" r="0.6">
      <stop offset="0" stop-color="#4A4FD0" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#4A4FD0" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="quadrado"><rect width="1024" height="1024" rx="200"/></clipPath>
    <clipPath id="circulo"><circle cx="512" cy="512" r="512"/></clipPath>
  </defs>`;

// Estrela de 4 pontas (brilho), centro (x,y), tamanho s.
const estrela = (x, y, s, cor = 'url(#ouro)') =>
  `<path d="M ${x} ${y - s} C ${x + s * 0.12} ${y - s * 0.12} ${x + s * 0.12} ${y - s * 0.12} ${x + s} ${y}
    C ${x + s * 0.12} ${y + s * 0.12} ${x + s * 0.12} ${y + s * 0.12} ${x} ${y + s}
    C ${x - s * 0.12} ${y + s * 0.12} ${x - s * 0.12} ${y + s * 0.12} ${x - s} ${y}
    C ${x - s * 0.12} ${y - s * 0.12} ${x - s * 0.12} ${y - s * 0.12} ${x} ${y - s} Z" fill="${cor}"/>`;

// Lupa com % dentro. (cx,cy) = centro da lente, r = raio.
function lupa(cx, cy, r) {
  const k = r / 190;
  const a = Math.SQRT1_2;
  const ini = r + 20 * k;
  const fim = r + 190 * k;
  return `
  <line x1="${cx + ini * a}" y1="${cy + ini * a}" x2="${cx + fim * a}" y2="${cy + fim * a}"
        stroke="#0B0930" stroke-opacity="0.35" stroke-width="${84 * k}" stroke-linecap="round" transform="translate(${8 * k} ${10 * k})"/>
  <circle cx="${cx + 6 * k}" cy="${cy + 9 * k}" r="${r}" fill="none" stroke="#0B0930" stroke-opacity="0.35" stroke-width="${54 * k}"/>
  <line x1="${cx + ini * a}" y1="${cy + ini * a}" x2="${cx + fim * a}" y2="${cy + fim * a}"
        stroke="url(#ouro)" stroke-width="${84 * k}" stroke-linecap="round"/>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#lente)"/>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="url(#ouro)" stroke-width="${54 * k}"/>
  <path d="M ${cx - r * 0.62} ${cy - r * 0.25} A ${r * 0.68} ${r * 0.68} 0 0 1 ${cx - r * 0.2} ${cy - r * 0.64}"
        fill="none" stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="${16 * k}" stroke-linecap="round"/>
  <line x1="${cx - 68 * k}" y1="${cy + 92 * k}" x2="${cx + 68 * k}" y2="${cy - 92 * k}" stroke="#FFFFFF" stroke-width="${30 * k}" stroke-linecap="round"/>
  <circle cx="${cx - 62 * k}" cy="${cy - 58 * k}" r="${33 * k}" fill="none" stroke="#FFFFFF" stroke-width="${24 * k}"/>
  <circle cx="${cx + 62 * k}" cy="${cy + 58 * k}" r="${33 * k}" fill="none" stroke="#FFFFFF" stroke-width="${24 * k}"/>
  ${estrela(cx + r * 1.12, cy - r * 0.98, 58 * k)}
  ${estrela(cx + r * 1.5, cy - r * 0.45, 26 * k)}
  ${estrela(cx - r * 1.2, cy - r * 0.85, 20 * k, '#FFFFFF')}`;
}

const logo = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">${defs}
  <rect width="1024" height="1024" rx="200" fill="url(#fundo)"/>
  <circle cx="470" cy="300" r="420" fill="url(#brilho)" clip-path="url(#quadrado)"/>
  ${lupa(452, 340, 170)}
  <text x="512" y="790" text-anchor="middle" ${FONTE} font-size="104" font-weight="900" letter-spacing="2" fill="#FFFFFF">ACHADINHOS</text>
  <rect x="352" y="828" width="320" height="92" rx="46" fill="url(#ouro)"/>
  <text x="512" y="895" text-anchor="middle" ${FONTE} font-size="62" font-weight="900" letter-spacing="6" fill="#1D2066">DO DIA</text>
</svg>`;

const icone = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">${defs}
  <circle cx="512" cy="512" r="512" fill="url(#fundo)"/>
  <circle cx="470" cy="420" r="460" fill="url(#brilho)" clip-path="url(#circulo)"/>
  ${lupa(470, 470, 210)}
</svg>`;

// Capa do Facebook (1640x624). O conteúdo fica no centro, que aparece no celular e no computador.
const capa = `<svg xmlns="http://www.w3.org/2000/svg" width="1640" height="624" viewBox="0 0 1640 624">${defs}
  <rect width="1640" height="624" fill="url(#fundo)"/>
  <radialGradient id="brilhoCapa" gradientUnits="userSpaceOnUse" cx="470" cy="260" r="900"><stop offset="0" stop-color="#4A4FD0" stop-opacity="0.5"/><stop offset="1" stop-color="#4A4FD0" stop-opacity="0"/></radialGradient>
  <rect width="1640" height="624" fill="url(#brilhoCapa)"/>
  ${estrela(1450, 110, 26)}
  ${estrela(1420, 520, 16, '#FFFFFF')}
  ${estrela(230, 480, 18)}
  ${lupa(470, 285, 135)}
  <text x="715" y="272" ${FONTE} font-size="80" font-weight="900" letter-spacing="2" fill="#FFFFFF">ACHADINHOS</text>
  <rect x="715" y="296" width="266" height="78" rx="39" fill="url(#ouro)"/>
  <text x="848" y="353" text-anchor="middle" ${FONTE} font-size="52" font-weight="900" letter-spacing="5" fill="#1D2066">DO DIA</text>
  <text x="717" y="432" font-family="Arial, Helvetica, sans-serif" font-size="32" fill="#FFFFFF" fill-opacity="0.9">As melhores ofertas do dia, escolhidas a dedo.</text>
</svg>`;
await sharp(Buffer.from(capa)).png().toFile(path.join(pasta, 'capa-facebook.png'));

await sharp(Buffer.from(logo)).png().toFile(path.join(pasta, 'logo.png'));
await sharp(Buffer.from(logo)).resize(512, 512).png().toFile(path.join(pasta, 'logo-512.png'));
await sharp(Buffer.from(icone)).png().toFile(path.join(pasta, 'icone-perfil.png'));
console.log('Gerados: marca/logo.png, marca/logo-512.png, marca/icone-perfil.png');
