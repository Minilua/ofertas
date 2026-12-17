// PLANO B: leitor do painel de afiliado do Mercado Livre.
// Roda NO NAVEGADOR, na página https://www.mercadolivre.com.br/afiliados/hub
// (logado na sua conta). Só lê a lista "Produtos selecionados para você":
// não clica em nada e não muda nada na conta.
//
// Como usar: veja "Plano B" no README (favorito no navegador ou console).
// Resultado: baixa o arquivo painel-AAAA-MM-DD.json com os produtos lidos.
(async () => {
  const LIMITE = 120; // produtos no máximo
  const pausa = (ms) => new Promise((r) => setTimeout(r, ms));
  const cartoes = () => [...document.querySelectorAll('button,a')].filter((b) => b.textContent.trim() === 'Compartilhar');

  if (!/\/afiliados\/hub/.test(location.pathname)) {
    alert('Abra a Central de afiliados (mercadolivre.com.br/afiliados/hub) e rode de novo.');
    return;
  }

  // Rola a página para carregar mais produtos (a lista carrega aos poucos).
  let antes = -1;
  for (let i = 0; i < 25 && cartoes().length < LIMITE && cartoes().length !== antes; i++) {
    antes = cartoes().length;
    window.scrollTo(0, document.body.scrollHeight);
    await pausa(1500);
  }
  window.scrollTo(0, 0);

  const valor = (n) => {
    if (!n) return null;
    const f = (n.querySelector('.andes-money-amount__fraction')?.textContent || '0').replace(/\./g, '');
    const c = n.querySelector('.andes-money-amount__cents')?.textContent || '0';
    return Number(f) + Number(c) / 100;
  };
  const num = (t) => {
    const m = (t || '').match(/\+?([\d.,]+)\s*(mil)?/i);
    if (!m) return null;
    return Math.round(parseFloat(m[1].replace(/\./g, '').replace(',', '.')) * (m[2] ? 1000 : 1));
  };

  const vistos = new Set();
  const produtos = [];
  for (const b of cartoes().slice(0, LIMITE)) {
    let el = b;
    for (let i = 0; i < 10 && el.parentElement; i++) {
      el = el.parentElement;
      if (el.querySelector('img') && el.querySelector('a[href]')) break;
    }
    const link = [...el.querySelectorAll('a[href]')].map((a) => a.href.split('?')[0].split('#')[0])
      .find((h) => /mercadolivre\.com\.br\//.test(h) && /MLB/i.test(h));
    if (!link || vistos.has(link)) continue;
    vistos.add(link);
    const txt = el.textContent.replace(/\s+/g, ' ');
    const imagem = [...el.querySelectorAll('img')].map((i) => (i.currentSrc || i.src || '').split('?')[0]).find((s) => /mlstatic/.test(s)) || '';
    produtos.push({
      titulo: (el.querySelector('h3,h2,[class*="title"]')?.textContent || '').trim(),
      link,
      imagem,
      preco: valor(el.querySelector('.poly-price__current .andes-money-amount')),
      precoAntigo: valor(el.querySelector('.poly-price__previous')),
      soPix: /OFF no Pix/i.test(txt),
      freteGratis: /frete grátis/i.test(txt),
      comissao: Number((txt.match(/GANHOS(?: EXTRAS)? (\d+)%/) || [])[1]) || null,
      ganhosExtras: /GANHOS EXTRAS/.test(txt),
      nota: Number((txt.match(/(\d[.,]\d) \|/) || [])[1]?.replace(',', '.')) || null,
      vendidos: num((txt.match(/\+[\d.,]+\s*(?:mil)?\s*vendidos/i) || [])[0]),
      selo: (txt.match(/MAIS VENDIDO|OFERTA IMPERDÍVEL|MAIS BUSCADO|OFERTA DO DIA|OFERTA RELÂMPAGO/) || [])[0] || null,
    });
  }

  const hoje = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
  const arquivo = { fonte: 'painel-afiliado', lidoEm: new Date().toISOString(), data: hoje, produtos };
  const blob = new Blob([JSON.stringify(arquivo, null, 2)], { type: 'application/json' });
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `painel-${hoje}.json` });
  document.body.appendChild(a); a.click(); a.remove();
  alert(`${produtos.length} produtos lidos. Arquivo painel-${hoje}.json baixado.`);
  return `${produtos.length} produtos`;
})();
