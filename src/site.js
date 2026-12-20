// Páginas públicas do site: início (ofertas do dia), sobre, privacidade, sitemap.
// Todos os links são relativos, então a pasta publico/ funciona em qualquer hospedagem.
import fs from 'node:fs';
import path from 'node:path';
import { RAIZ, PUBLICO, escapar, reais, fimBR } from './comum.js';

const ANO = new Date().getFullYear();

function estilo(m) {
  return `
:root{--amarelo:${m.corPrincipal};--azul:${m.corDestaque};--azul-esc:#120F45;--fundo:#F4F5FB;--texto:#1F2133;--suave:#6B6F86;--verde:#00A650;--vermelho:#E4002B}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;background:var(--fundo);color:var(--texto);line-height:1.5}
a{color:inherit}img{max-width:100%}
.cx{max-width:1160px;margin:0 auto;padding:0 18px}
/* topo */
.topo{background:var(--azul-esc);position:sticky;top:0;z-index:10;box-shadow:0 2px 12px rgba(0,0,0,.25)}
.topo .cx{display:flex;align-items:center;gap:16px;height:64px}
.marca{display:flex;align-items:center;gap:10px;text-decoration:none;color:#fff;font-weight:900;letter-spacing:.5px}
.marca img{width:40px;height:40px;border-radius:50%}
.marca b{color:var(--amarelo)}
.menu{margin-left:auto;display:flex;gap:4px}
.menu a{color:#fff;text-decoration:none;padding:8px 12px;border-radius:8px;font-weight:600;font-size:15px;opacity:.9}
.menu a:hover,.menu a.ativo{background:rgba(255,255,255,.12);opacity:1}
@media(max-width:640px){.menu a.some{display:none}.marca span{display:none}}
/* hero */
.hero{background:radial-gradient(circle at 25% 10%,#3B40B8 0,#2B2F8F 40%,var(--azul-esc) 100%);color:#fff;padding:44px 0 72px}
.hero h1{font-size:clamp(28px,5vw,44px);line-height:1.15;margin:0 0 10px}
.hero h1 em{font-style:normal;color:var(--amarelo)}
.hero p{margin:0;opacity:.9;font-size:17px;max-width:620px}
.numeros{display:flex;flex-wrap:wrap;gap:12px;margin-top:24px}
.numeros div{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.15);border-radius:14px;padding:10px 16px}
.numeros b{display:block;font-size:22px;color:var(--amarelo)}.numeros span{font-size:13px;opacity:.85}
/* barra de busca e filtros */
.ferramentas{background:#fff;border-radius:16px;box-shadow:0 8px 30px rgba(18,15,69,.12);padding:16px;margin-top:-44px;position:relative}
.busca{display:flex;gap:10px;flex-wrap:wrap}
.busca input,.busca select{font:inherit;padding:12px 14px;border:1.5px solid #DADCEB;border-radius:12px;background:#fff;color:var(--texto)}
.busca input{flex:1;min-width:200px}.busca input:focus,.busca select:focus{outline:none;border-color:var(--azul)}
.chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.chip{font:inherit;font-size:14px;border:1.5px solid #DADCEB;background:#fff;border-radius:999px;padding:6px 14px;cursor:pointer;color:var(--texto)}
.chip.ativo{background:var(--azul);border-color:var(--azul);color:#fff}
/* grade */
.secao{padding:28px 0}
.secao h2{font-size:24px;margin:0 0 4px}.secao .sub{color:var(--suave);margin:0 0 18px}
.grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(232px,1fr));gap:18px}
.card{background:#fff;border-radius:16px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 1px 3px rgba(18,15,69,.08);position:relative;transition:transform .15s,box-shadow .15s}
.card:hover{transform:translateY(-3px);box-shadow:0 10px 28px rgba(18,15,69,.14)}
.card.destaque{outline:3px solid var(--amarelo)}
.card .foto{aspect-ratio:1;background:#fff;display:flex;align-items:center;justify-content:center;padding:14px}
.card .foto img{width:100%;height:100%;object-fit:contain}
.num{position:absolute;top:12px;left:12px;background:var(--azul);color:#fff;font-weight:800;border-radius:10px;padding:3px 10px;font-size:14px}
.off{position:absolute;top:12px;right:12px;background:var(--vermelho);color:#fff;font-weight:800;border-radius:10px;padding:3px 10px;font-size:14px}
.info{padding:4px 16px 18px;display:flex;flex-direction:column;gap:4px;flex:1}
.cat{font-size:12px;color:var(--suave);text-transform:uppercase;letter-spacing:.05em}
.tit{font-size:15px;line-height:1.35;margin:0 0 4px;font-weight:600;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;min-height:61px}
.de{color:var(--suave);text-decoration:line-through;font-size:14px}
.por{font-size:26px;font-weight:900;color:var(--azul);line-height:1.1}
.eco{font-size:13px;color:var(--verde);font-weight:700}
.frete{display:inline-block;color:var(--verde);font-weight:700;font-size:13px}
.btn{margin-top:12px;display:block;text-align:center;background:var(--amarelo);color:var(--azul);text-decoration:none;padding:12px;border-radius:12px;font-weight:800;font-size:15px}
.btn:hover{filter:brightness(.95)}
.vazio{text-align:center;color:var(--suave);padding:40px 0;display:none}
.aviso{background:#FFF3CD;color:#664D03;padding:10px 14px;border-radius:10px;margin:0 0 16px;font-size:14px}
/* como funciona */
.passos{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:18px}
.passo{background:#fff;border-radius:16px;padding:22px}
.passo i{font-style:normal;display:inline-flex;width:40px;height:40px;border-radius:12px;background:var(--amarelo);color:var(--azul);font-weight:900;align-items:center;justify-content:center;font-size:18px}
.passo h3{margin:12px 0 6px;font-size:18px}.passo p{margin:0;color:var(--suave);font-size:15px}
/* redes */
.redes{background:var(--azul);color:#fff;border-radius:20px;padding:28px;display:flex;flex-wrap:wrap;align-items:center;gap:18px;justify-content:space-between}
.redes h2{margin:0;font-size:22px}.redes p{margin:4px 0 0;opacity:.85}
.redes .botoes{display:flex;gap:10px;flex-wrap:wrap}
.redes a{background:#fff;color:var(--azul);text-decoration:none;font-weight:800;padding:12px 18px;border-radius:12px}
.redes a.ig{background:var(--amarelo)}
/* selos de confiança (azul = segurança, verde = garantia) */
.selos{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin-top:18px}
.selo{display:flex;gap:12px;align-items:center;background:#fff;border-radius:14px;padding:14px 16px;box-shadow:0 1px 3px rgba(18,15,69,.08)}
.selo .ic{flex:none;width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:#E8E9F8;color:var(--azul)}
.selo .ic.v{background:#E3F6EC;color:var(--verde)}
.selo b{display:block;font-size:14.5px}.selo span{font-size:13px;color:var(--suave)}
.btn .cad{display:block;font-size:11.5px;font-weight:600;opacity:.75;margin-top:2px}
/* contagem regressiva: só para promoções com data de fim informada pelo Mercado Livre */
.relogio{display:flex;align-items:center;gap:6px;background:#FFE8EC;color:var(--vermelho);font-weight:800;font-size:13.5px;border-radius:10px;padding:6px 10px;margin:2px 0 6px}
.relogio b{font-variant-numeric:tabular-nums;font-size:15px}
.card.urgente .relogio{background:var(--vermelho);color:#fff}
.card.encerrada{opacity:.55}.card.encerrada .relogio{background:#EEE;color:var(--suave)}
.card.encerrada .btn{background:#E6E6EE;color:var(--suave);pointer-events:none}
.card.encerrada .cad{display:none}
.tag-relampago{position:absolute;top:44px;right:12px;background:var(--azul-esc);color:var(--amarelo);font-weight:800;font-size:11.5px;border-radius:8px;padding:3px 8px;letter-spacing:.03em}
.pix{font-size:14px;font-weight:700;color:var(--verde)}
/* textos */
.texto{background:#fff;border-radius:16px;padding:28px;max-width:820px;margin:28px auto}
.texto h1{margin-top:0;font-size:30px}.texto h2{font-size:20px;margin-top:28px}
.texto p,.texto li{color:#3A3D52}
/* rodapé */
.rodape{background:var(--azul-esc);color:#C9CBE0;margin-top:40px;padding:36px 0 28px;font-size:14px}
.rodape .cols{display:grid;grid-template-columns:2fr 1fr 1fr;gap:24px}
@media(max-width:720px){.rodape .cols{grid-template-columns:1fr}}
.rodape h4{color:#fff;margin:0 0 10px;font-size:15px}
.rodape a{display:block;text-decoration:none;padding:3px 0}.rodape a:hover{color:#fff}
.rodape .legal{border-top:1px solid rgba(255,255,255,.12);margin-top:24px;padding-top:16px;font-size:12.5px;opacity:.8}`;
}

function pagina(m, { titulo, descricao, ativo, corpo, script = '', urlCanonica = '' }) {
  const insta = m.instagram.replace(/^@/, '');
  const menu = [['index.html', 'Ofertas', 'ofertas'], ['index.html#como-funciona', 'Como funciona', 'como', 'some'], ['sobre.html', 'Sobre', 'sobre']]
    .map(([href, txt, id, cls = '']) => `<a href="${href}" class="${cls} ${ativo === id ? 'ativo' : ''}">${txt}</a>`).join('');
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapar(titulo)}</title>
<meta name="description" content="${escapar(descricao)}">
${urlCanonica ? `<link rel="canonical" href="${escapar(urlCanonica)}">` : ''}
<link rel="icon" href="icone.png">
<meta name="theme-color" content="#120F45">
<meta property="og:type" content="website">
<meta property="og:title" content="${escapar(titulo)}">
<meta property="og:description" content="${escapar(descricao)}">
<meta property="og:image" content="${escapar((m.siteUrl || '') + 'logo.png')}">
<style>${estilo(m)}body{background:#f6f7fb;color:#141937;font-family:"Segoe UI",Arial,sans-serif}
.cx{max-width:1210px}.topo{background:white;box-shadow:0 1px 0 #e5e6ef}.topo .cx{height:76px;gap:36px}
.marca{color:#141937;letter-spacing:-.55px;font-size:18px;font-weight:900}.marca b{color:#4936d9}
.menu a{color:#404462;font-size:14px}.menu a.ativo,.menu a:hover{background:#f0efff;color:#442dc4}
.find{display:flex;align-items:center;gap:10px;padding:0 15px;background:#f5f6fa;border:1px solid #e3e4ed;border-radius:12px;flex:1;color:#686f88}
.find input{background:none;border:0;font:inherit;font-size:15px;height:42px;min-width:0;width:100%;outline:0}.find:focus-within{outline:2px solid #5245db}
.palco{position:relative;border-radius:24px;overflow:hidden;margin-top:22px;background:linear-gradient(110deg,#16144d,#3e2acc 70%,#7964ff);color:white}
.slide{position:relative;isolation:isolate;padding:26px 4%;display:flex;align-items:center;min-height:276px}
[hidden],.filtrado .palco{display:none!important}
.copy{width:52%;z-index:2}.label{display:flex;align-items:center;gap:10px;color:#ffe846;font-size:12px;font-weight:800;letter-spacing:1.8px}.label span{opacity:.55}
.copy h2{font-size:clamp(24px,2.55vw,34px);line-height:1.12;letter-spacing:-1px;margin:12px 0;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.precos{display:flex;gap:12px;align-items:baseline;font-size:14px}.precos s{color:#d4d0ff;font-size:17px}.precos strong{font-size:32px;letter-spacing:-1px}
.copy a{display:inline-flex;align-items:center;gap:25px;background:#ffe535;color:#131442;padding:9px 22px;margin-top:12px;border-radius:10px;text-decoration:none;font-weight:750}.copy a span{font-size:19px}
.produto{position:absolute;right:6%;top:50%;transform:translateY(-50%);width:35%;aspect-ratio:1;border-radius:50%;background:radial-gradient(white 33%,#e4e4ff);box-shadow:0 0 0 18px #ffffff20,0 0 0 43px #ffffff10,0 0 0 76px #ffffff09;display:grid;place-items:center}
.produto img{width:83%;height:225px;object-fit:contain;mix-blend-mode:multiply}
.badge{position:absolute;right:3%;top:10%;transform:rotate(9deg);background:#ffe535;color:#181749;width:88px;height:88px;border-radius:50%;display:grid;align-content:center;text-align:center;line-height:1;font-weight:900;font-size:30px;box-shadow:0 7px 15px #1b13572b}.badge small{font-size:15px;letter-spacing:2px;margin-top:4px}
.pontos{position:absolute;left:calc(4% + 170px);bottom:35px;display:flex}.ponto{padding:10px 4px;cursor:pointer;background:none;border:none}.ponto:before{content:"";display:block;width:8px;height:8px;background:#ffffff73;border-radius:6px}.ponto[aria-pressed=true]:before{width:25px;background:white}
#ofertas{padding-top:0;scroll-margin-top:85px}.meta{font-size:12px;color:#5c627b;margin:10px 0 17px}.chips{margin:0;gap:7px}.chip{font-size:14px;padding:8px 14px;font-weight:600;border-color:#dfe1ed}.chip.ativo,.chip:hover{background:#282064;border-color:#282064;color:white}
.barra{display:flex;justify-content:space-between;align-items:center;margin:21px 0 14px}.barra h2{letter-spacing:-.8px;margin:0;font-size:27px}.barra small{font-size:14px;color:#5145ca;background:#eae8ff;padding:3px 9px;border-radius:8px;vertical-align:middle}.barra select{background:white;border:1px solid #dfe1ed;padding:8px;border-radius:9px;color:inherit;font:inherit;font-size:14px}
.grade{grid-template-columns:repeat(4,minmax(0,1fr))}.card{border:1px solid #e6e7f0;box-shadow:0 3px 10px #14193705}.card .foto{aspect-ratio:auto;height:205px;padding:32px 22px 10px}.off,.num{font-size:13px;border-radius:7px;z-index:1}.off{background:#dbf7eb;color:#076640}.num{background:#efedff;color:#4234aa}.por{color:#171847;font-weight:800}.cat{font-size:11px}.eco,.frete{color:#087750}.btn{background:#33289f;color:white;margin-top:auto}.info{gap:7px}.tit{min-height:0}.eco{margin-bottom:8px}
@media(max-width:1000px){.topo .cx{gap:12px}.menu a.some{display:none}.grade{grid-template-columns:repeat(3,minmax(0,1fr))}.produto img{height:175px}.badge{width:64px;height:64px;font-size:22px}}
@media(max-width:760px){.cx{padding:0 13px}.topo .cx{height:auto;flex-wrap:wrap;gap:8px;padding-top:9px;padding-bottom:9px}.marca span{display:inline}.marca{font-size:15px;gap:6px}.marca img{width:32px;height:32px}.menu a{padding:6px;font-size:13px}.find{order:3;flex-basis:100%}.find input{height:36px;font-size:16px}.palco{margin-top:12px;border-radius:17px}.slide{min-height:222px;padding:16px 4% 33px}.copy{width:56%}.copy h2{font-size:19px;letter-spacing:-.4px;-webkit-line-clamp:3;margin:8px 0}.label{font-size:9px;gap:4px;letter-spacing:.5px}.precos{flex-wrap:wrap;gap:0 6px;line-height:1.25;font-size:11px}.precos s{width:100%;font-size:12px}.precos strong{font-size:23px}.copy a{padding:5px 14px;font-size:13px;margin-top:8px}.produto{width:49%;right:-10%}.produto img{height:112px;width:75%;margin-right:12%}.badge{font-size:17px;width:49px;height:49px;top:5%}.badge small{font-size:10px}.pontos{left:4%;bottom:1px}.meta{font-size:11px;margin:8px 0}.chips{flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px}.chip{white-space:nowrap;font-size:13px;padding:7px 12px}.barra{margin:9px 0}.barra h2{font-size:20px}.barra select{font-size:12px;padding:6px}.grade{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.card .foto{height:152px;padding:34px 9px 6px}.card .info{padding:8px 10px 12px}.card .off,.num{top:7px;font-size:11px;padding:2px 6px}.tit{font-size:13px}.por{font-size:20px}.cat{font-size:9px}.btn{font-size:12px;padding:10px 3px}.eco{font-size:11px}#ofertas{scroll-margin-top:105px}}
@media(max-width:380px){.menu a.ativo{display:none}.barra small{display:none}.label svg{display:none}}
@media(min-width:761px){.topo .cx,.marca,.menu{white-space:nowrap}}
.find{min-width:0}.slide:first-child .produto img{max-width:94%}.produto img{width:90%}.tit{min-height:4.05em}.chips{scrollbar-width:thin}.card[hidden]{display:none!important}
@media(max-width:760px){.produto{right:-7%;width:46%}.produto img{width:77%;margin-right:10%}.chips{scrollbar-width:none}.barra select{max-width:42%}}
.produto{overflow:hidden}.btn{font-weight:700}@media(max-width:760px){.card .btn{font-size:12px}}
</style>
</head>
<body>
<header class="topo"><div class="cx">
  <a class="marca" href="index.html"><img src="icone.png" alt=""><span>ACHADINHOS <b>DO DIA</b></span></a>
  ${ativo==='ofertas'?'<label class="find"><svg viewBox="0 0 24 24" width="21" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><input id="busca" type="search" placeholder="Buscar produto ou número da oferta" aria-label="Buscar ofertas"></label>':''}<nav class="menu">${menu}</nav>
</div></header>
${corpo}
<footer class="rodape"><div class="cx">
  <div class="cols">
    <div><h4>${escapar(m.nome)}</h4><p>As melhores ofertas do dia, escolhidas a dedo. Todo dia a gente garimpa produtos do Mercado Livre com desconto de verdade.</p></div>
    <div><h4>Site</h4><a href="index.html">Ofertas do dia</a><a href="index.html#como-funciona">Como funciona</a><a href="sobre.html">Sobre nós</a><a href="privacidade.html">Privacidade</a></div>
    <div><h4>Siga a gente</h4><a href="https://www.instagram.com/${escapar(insta)}/" rel="noopener" target="_blank">Instagram</a>${m.facebook ? `<a href="${escapar(m.facebook)}" rel="noopener" target="_blank">Facebook</a>` : ''}</div>
  </div>
  <div class="legal">Participamos do Programa de Afiliados do Mercado Livre: ao comprar pelos nossos links você paga o mesmo preço e nós podemos receber uma comissão. Preços, estoque e frete são do Mercado Livre no momento da atualização e podem mudar a qualquer momento. A compra, a entrega e o atendimento são feitos pelo Mercado Livre e pelo vendedor. Não somos o Mercado Livre nem temos vínculo com ele além do programa de afiliados. © ${ANO} ${escapar(m.nome)}.</div>
</div></footer>
${script}
</body>
</html>
`;
}

export function gerarSite({ ofertas, dataBR, exemplo, cfg }) {
  const m = cfg.marca;
  const insta = m.instagram.replace(/^@/, '');
  fs.copyFileSync(path.join(RAIZ, 'marca', 'logo-512.png'), path.join(PUBLICO, 'logo.png'));
  fs.copyFileSync(path.join(RAIZ, 'marca', 'icone-perfil.png'), path.join(PUBLICO, 'icone.png'));

  const categorias = [...new Set(ofertas.map((o) => o.categoria))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const maiorDesc = ofertas.reduce((x, o) => Math.max(x, o.desconto), 0);
  const economia = ofertas.reduce((s, o) => s + (o.precoAntigo - o.preco), 0);

  const cards = ofertas.map((o) => `
    <article class="card" id="oferta-${o.numero}" data-num="${o.numero}" data-cat="${escapar(o.categoria)}" data-preco="${o.preco}" data-desc="${o.desconto}" data-busca="${escapar((o.titulo + ' ' + o.categoria).toLowerCase())}"${o.terminaEm ? ` data-fim="${escapar(o.terminaEm)}"` : ''}>
      <span class="num">#${o.numero}</span><span class="off">-${o.desconto}%</span>${o.terminaEm ? '<span class="tag-relampago">⚡ TEMPO LIMITADO</span>' : ''}
      <div class="foto"><img src="img/${escapar(o.id)}.jpg" alt="${escapar(o.titulo)}" loading="lazy" width="400" height="400"></div>
      <div class="info">
        <span class="cat">${escapar(o.categoria)}</span>
        ${o.terminaEm ? `<div class="relogio">⏰ <span class="rot">Termina ${fimBR(o.terminaEm)}</span> <b></b></div>` : ''}
        <h3 class="tit">${escapar(o.titulo)}</h3>
        <span class="de">${reais(o.precoAntigo)}</span>
        <span class="por">${reais(o.preco)}${o.soPix ? '<small class="pix"> no Pix</small>' : ''}</span>
        <span class="eco">Você economiza ${reais(o.precoAntigo - o.preco)}</span>
        ${o.freteGratis ? '<span class="frete">✓ Frete grátis</span>' : ''}
        <a class="btn" href="${escapar(o.linkAfiliado)}" target="_blank" rel="sponsored nofollow noopener">Ver no Mercado Livre ↗</a>
      </div>
    </article>`).join('');

  const destaques = ofertas.filter(o=>!o.terminaEm).sort((a,b)=>b.desconto-a.desconto).slice(0,3);
  const corpoInicio = `
<main class="cx"><h1 style="position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden">Achadinhos do Dia · Ofertas do Mercado Livre</h1>
${destaques.length ? `<section class="palco" aria-label="Ofertas em destaque">
${destaques.map((o,i)=>`<div class="slide" ${i?'hidden':''}>
<div class="copy"><div class="label"><svg width="15" height="17" viewBox="0 0 16 18" fill="currentColor"><path d="M8 0 1 11h6l-1 7 9-12H9l2-6z"/></svg> DESTAQUE DO DIA <span> / </span> #${o.numero}</div>
<h2>${escapar(o.titulo)}</h2>
<div class="precos"><s>${reais(o.precoAntigo)}</s><strong>${reais(o.preco)}</strong>${o.soPix?' no Pix':''}</div>
<a href="${escapar(o.linkAfiliado)}" rel="sponsored nofollow noopener" target="_blank">Ver oferta <span>↗</span></a></div>
<div class="produto"><img src="img/${escapar(o.id)}.jpg" alt="${escapar(o.titulo)}"></div>
<div class="badge">${o.desconto}%<small>OFF</small></div></div>`).join('')}
${destaques.length>1?`<div class="pontos">${destaques.map((o,i)=>`<button class="ponto" aria-label="Destaque ${i+1}" aria-pressed="${!i}"></button>`).join('')}</div>`:''}
</section>`:''}
<section class="secao" id="ofertas">
<div class="meta">Seleção de ${dataBR} · Preços e estoque sujeitos a alteração no Mercado Livre. Podemos receber comissão pelas compras.</div>
    <div class="chips" id="chips"><button class="chip ativo" data-cat="">Todas</button>${categorias.map((c) => `<button class="chip" data-cat="${escapar(c)}">${escapar(c)}</button>`).join('')}</div>
<div class="barra"><h2>Ofertas do dia <small id="total" aria-live="polite">${ofertas.length}</small></h2>      <select id="ordem" aria-label="Ordenar">
        <option value="num">Ordem do dia</option>
        <option value="desc">Maior desconto</option>
        <option value="menor">Menor preço</option>
        <option value="maior">Maior preço</option>
      </select></div>
    ${exemplo ? '<p class="aviso">Ofertas de EXEMPLO, só para ver o visual. Com o app do Mercado Livre aprovado, aqui entram as ofertas reais.</p>' : ''}
    <div class="grade" id="grade">${cards}</div>
    <p class="vazio" id="vazio">Nenhuma oferta encontrada. Tente outra palavra ou escolha "Todas".</p>
  </section>
  <section class="secao" id="como-funciona">
    <h2>Como funciona</h2>
    <p class="sub">Simples assim, e você não paga nada a mais por isso.</p>
    <div class="passos">
      <div class="passo"><i>1</i><h3>A gente garimpa</h3><p>Todo dia olhamos as categorias mais procuradas do Mercado Livre e separamos só os produtos com desconto de verdade.</p></div>
      <div class="passo"><i>2</i><h3>Você escolhe</h3><p>As ofertas ficam numeradas aqui e nas nossas redes. Achou uma no Instagram? Busque pelo número.</p></div>
      <div class="passo"><i>3</i><h3>Compra no Mercado Livre</h3><p>O botão leva direto ao anúncio. Pagamento, entrega e garantia são do Mercado Livre, com toda a segurança dele.</p></div>
    </div>
  </section>
  <section class="secao">
    <div class="redes">
      <div><h2>Não perca nenhuma oferta</h2><p>Ofertas novas todo dia no feed e nos stories.</p></div>
      <div class="botoes"><a class="ig" href="https://www.instagram.com/${escapar(insta)}/" target="_blank" rel="noopener">Instagram @${escapar(insta)}</a>${m.facebook ? `<a href="${escapar(m.facebook)}" target="_blank" rel="noopener">Facebook</a>` : ''}</div>
    </div>
  </section>
</main>`;

  const script = `<script>
(() => {
  const grade = document.getElementById('grade'), cards = [...grade.children];
  const busca = document.getElementById('busca'), ordem = document.getElementById('ordem'), vazio = document.getElementById('vazio');
  let cat = '';
  const sem = (s) => s.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase();
  function aplicar() {
    const q = sem(busca.value.trim().replace(/^#/, ''));
    let vis = 0;
    for (const c of cards) {
      const ok = (!cat || c.dataset.cat === cat) && (!q || (/^\\d+$/.test(q) ? c.dataset.num === q : sem(c.dataset.busca).includes(q)));
      c.hidden = !ok; if (ok) vis++;
    }
    document.getElementById('total').textContent=vis;
    document.body.classList.toggle('filtrado',Boolean(q||cat));
    vazio.style.display = vis ? 'none' : 'block';
    const f = { num: (a, b) => a.dataset.num - b.dataset.num, desc: (a, b) => b.dataset.desc - a.dataset.desc,
      menor: (a, b) => a.dataset.preco - b.dataset.preco, maior: (a, b) => b.dataset.preco - a.dataset.preco }[ordem.value];
    cards.slice().sort((a, b) => a.classList.contains('encerrada') - b.classList.contains('encerrada') || f(a, b)).forEach((c) => grade.appendChild(c));
  }
  busca.addEventListener('input', aplicar); ordem.addEventListener('change', aplicar);
  document.getElementById('chips').addEventListener('click', (e) => {
    const b = e.target.closest('.chip'); if (!b) return;
    document.querySelectorAll('.chip').forEach((x) => x.classList.toggle('ativo', x === b));
    cat = b.dataset.cat; aplicar();
  });
  document.querySelectorAll('.ponto').forEach((btn,i)=>btn.onclick=()=>{
    document.querySelectorAll('.slide').forEach((el,j)=>el.hidden=i!==j);
    document.querySelectorAll('.ponto').forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
  });
  // Contagem regressiva: usa a data de fim vinda do Mercado Livre. Ao zerar, a oferta aparece como encerrada.
  const comFim = cards.filter((c) => c.dataset.fim);
  const dois = (n) => String(n).padStart(2, '0');
  function relogio() {
    const agora = Date.now();
    for (const c of comFim) {
      const falta = Date.parse(c.dataset.fim) - agora, rot = c.querySelector('.rot'), b = c.querySelector('.relogio b');
      if (falta <= 0) {
        if (!c.classList.contains('encerrada')) {
          c.classList.add('encerrada'); c.classList.remove('urgente');
          rot.textContent = 'Promoção encerrada'; b.textContent = '';
          c.querySelector('.btn').firstChild.textContent = 'Oferta encerrada';
          const t = c.querySelector('.tag-relampago'); if (t) t.remove();
          grade.appendChild(c);
        }
        continue;
      }
      const s = Math.floor(falta / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
      if (d >= 1) continue; // mais de um dia: fica só a data ("Termina 19/12 às 23h59")
      rot.textContent = 'Termina em';
      b.textContent = dois(h) + ':' + dois(m) + ':' + dois(s % 60);
      c.classList.toggle('urgente', falta < 3 * 3600 * 1000);
    }
  }
  if (comFim.length) { relogio(); setInterval(relogio, 1000); }
  // Link direto para uma oferta: site.com/#oferta-3 destaca o card.
  const alvo = location.hash.match(/^#oferta-(\\d+)$/);
  if (alvo) { const c = document.getElementById('oferta-' + alvo[1]); if (c) { c.classList.add('destaque'); c.scrollIntoView({ block: 'center' }); } }
})();
</script>`;

  const url = m.siteUrl || '';
  fs.writeFileSync(path.join(PUBLICO, 'index.html'), pagina(m, {
    titulo: `${m.nome} · Ofertas do dia no Mercado Livre`,
    descricao: `As melhores ofertas do dia no Mercado Livre, escolhidas a dedo. ${ofertas.length} ofertas com até ${maiorDesc}% de desconto.`,
    ativo: 'ofertas', corpo: corpoInicio, script, urlCanonica: url,
  }));

  fs.writeFileSync(path.join(PUBLICO, 'sobre.html'), pagina(m, {
    titulo: `Sobre · ${m.nome}`, descricao: `Quem somos e como escolhemos as ofertas do ${m.nome}.`, ativo: 'sobre',
    urlCanonica: url && url + 'sobre.html',
    corpo: `<main class="cx"><article class="texto">
<h1>Sobre o ${escapar(m.nome)}</h1>
<p>O ${escapar(m.nome)} nasceu para poupar o seu tempo: em vez de você passar horas procurando promoção, a gente faz isso todo dia e entrega só o que vale a pena.</p>
<h2>Como escolhemos as ofertas</h2>
<ul>
  <li>Olhamos todos os dias os produtos mais vendidos e procurados de várias categorias do Mercado Livre.</li>
  <li>Só entram produtos com desconto real de pelo menos ${cfg.coleta.descontoMinimo}% em relação ao preço anterior.</li>
  <li>Damos preferência a anúncios com frete grátis e bem colocados no Mercado Livre.</li>
  <li>Evitamos repetir a mesma oferta por vários dias seguidos.</li>
</ul>
<h2>Transparência</h2>
<p>Participamos do Programa de Afiliados do Mercado Livre. Quando você compra a partir de um link nosso, o Mercado Livre pode nos pagar uma pequena comissão. <strong>O preço para você é exatamente o mesmo.</strong> É isso que mantém o site e as nossas redes funcionando.</p>
<p>Nas redes sociais, as publicações com links de afiliado são marcadas como publicidade (#publi).</p>
<h2>Quem vende e entrega</h2>
<p>Nós não vendemos nada diretamente. A compra, o pagamento, a entrega, as trocas e a garantia são feitos pelo Mercado Livre e pelo vendedor do anúncio. Em caso de problema com um pedido, fale com o Mercado Livre pela sua conta de comprador.</p>
<p>Os preços mostrados aqui são os do Mercado Livre no momento da nossa atualização e podem mudar. Sempre confira o valor final no anúncio antes de comprar.</p>
<h2>Fale com a gente</h2>
<p>Mande uma mensagem no Instagram <a href="https://www.instagram.com/${escapar(insta)}/" target="_blank" rel="noopener">@${escapar(insta)}</a>${m.facebook ? ` ou na nossa <a href="${escapar(m.facebook)}" target="_blank" rel="noopener">Página no Facebook</a>` : ''}${m.email ? ` ou por e-mail: <a href="mailto:${escapar(m.email)}">${escapar(m.email)}</a>` : ''}.</p>
</article></main>`,
  }));

  fs.writeFileSync(path.join(PUBLICO, 'privacidade.html'), pagina(m, {
    titulo: `Política de privacidade · ${m.nome}`, descricao: `Como o ${m.nome} trata os seus dados.`, ativo: '',
    urlCanonica: url && url + 'privacidade.html',
    corpo: `<main class="cx"><article class="texto">
<h1>Política de privacidade</h1>
<p><em>Última atualização: ${dataBR}</em></p>
<h2>Que dados coletamos</h2>
<p>Este site não tem cadastro, login nem formulário. Não pedimos nem guardamos o seu nome, e-mail, telefone ou qualquer dado pessoal.</p>
<p>A busca e os filtros de ofertas funcionam no seu próprio navegador: o que você digita não é enviado para nós.</p>
<p>O servidor que hospeda o site pode registrar dados técnicos de acesso (como endereço IP, data e hora e o navegador usado), como faz qualquer site, para segurança e funcionamento.</p>
<h2>Links para o Mercado Livre</h2>
<p>Os botões de oferta levam ao site do Mercado Livre com um código de afiliado. Esse código serve para o Mercado Livre saber que a visita veio daqui. Ao entrar no Mercado Livre, vale a política de privacidade dele, que você encontra no próprio site do Mercado Livre.</p>
<h2>Cookies</h2>
<p>Este site não usa cookies próprios nem ferramentas de rastreamento de terceiros. Se isso mudar (por exemplo, para medir visitas), esta página será atualizada antes.</p>
<h2>Seus direitos</h2>
<p>Pela Lei Geral de Proteção de Dados (LGPD), você pode pedir informações sobre dados tratados por nós. Como não coletamos dados pessoais pelo site, normalmente não haverá nada guardado. Para qualquer dúvida, fale com a gente pelo Instagram <a href="https://www.instagram.com/${escapar(insta)}/" target="_blank" rel="noopener">@${escapar(insta)}</a>${m.email ? ` ou pelo e-mail <a href="mailto:${escapar(m.email)}">${escapar(m.email)}</a>` : ''}.</p>
</article></main>`,
  }));

  // Página para endereços que não existem (a maioria das hospedagens usa 404.html).
  fs.writeFileSync(path.join(PUBLICO, '404.html'), pagina(m, {
    titulo: `Página não encontrada · ${m.nome}`, descricao: 'Página não encontrada.', ativo: '',
    corpo: `<main class="cx"><article class="texto" style="text-align:center"><h1>Ops, essa página não existe</h1><p>Mas as ofertas de hoje estão esperando por você.</p><p><a class="btn" style="display:inline-block;padding:12px 24px" href="index.html">Ver as ofertas do dia</a></p></article></main>`,
  }).replace(/(href|src)="(?!https?:|mailto:|#|\/)([^"]+)"/g, '$1="/$2"'));

  fs.writeFileSync(path.join(PUBLICO, 'robots.txt'), `User-agent: *\nDisallow: /posts/\n${url ? `Sitemap: ${url}sitemap.xml\n` : ''}`);
  if (url) {
    const hoje = new Date().toISOString().slice(0, 10);
    fs.writeFileSync(path.join(PUBLICO, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['', 'sobre.html', 'privacidade.html'].map((p) => `  <url><loc>${url}${p}</loc><lastmod>${hoje}</lastmod>${p ? '' : '<changefreq>daily</changefreq>'}</url>`).join('\n')}
</urlset>
`);
  }
}
