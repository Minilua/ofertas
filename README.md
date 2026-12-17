# Ofertas do Dia: Mercado Livre (afiliados)

Todo dia o sistema:

1. busca os **mais vendidos** de cada categoria pela API oficial do Mercado Livre;
2. separa os que estão **com desconto de verdade** (preço antigo maior que o atual) e escolhe os melhores, com pontos extras para desconto, frete grátis e posição no ranking;
3. gera o **site público** com as ofertas e o seu link de afiliado;
4. gera os **posts prontos**: arte de feed (1080x1350), arte de story (1080x1920) e legendas para Instagram, Facebook e WhatsApp/Telegram.

## O que você precisa fazer uma vez

### 1. Programa de Afiliados
Cadastre-se no Programa de Afiliados do Mercado Livre. Na Central de Afiliados, gere um link de qualquer produto e veja os parâmetros `matt_tool` e `matt_word` no final dele. Coloque esses dois valores em `config.json` → `afiliado`.

> Confira no painel de afiliados se os cliques estão sendo contados. Se algum produto precisar do link curto (meli.la), coloque-o em `dados/links-manuais.json` no formato `{ "MLB123456": "https://meli.la/xxxx" }`. O link manual tem prioridade.

### 2. App no Mercado Livre Developers
Em developers.mercadolivre.com.br → *Minhas aplicações* → *Criar aplicação*:
- **URL de redirecionamento**: o endereço do seu site, por exemplo `https://seusite.com.br/`
- **Escopos**: leitura (read) e offline_access, para o token se renovar sozinho

Copie `.env.example` para `.env` e preencha `ML_CLIENT_ID`, `ML_CLIENT_SECRET` e `ML_REDIRECT_URI`.

### 3. Instalar e autorizar
```powershell
npm install
```
```powershell
npm run autorizar
```
O comando mostra um endereço. Abra, autorize e cole de volta o endereço para onde o navegador foi levado.

### 4. Personalizar
Em `config.json` → `marca`, coloque o nome, o @ do Instagram, o endereço do site e as cores. Em `coleta`, escolha as categorias, o desconto mínimo, quantas ofertas por dia e por quantos dias a mesma oferta não deve se repetir.

## Uso diário
```powershell
npm run diario
```
```powershell
npm run ver
```
- Site: http://localhost:8080
- Posts prontos: http://localhost:8080/posts/ (baixe a arte, copie a legenda, publique)

Para ver só o visual, sem API: `npm run exemplo` (dados fictícios, não publique).

## Como a publicação funciona
- **Instagram**: legenda sem link (o Instagram não deixa clicar), com "link na bio". O link da bio aponta para o site, onde cada oferta tem o número que aparece na arte.
- **Facebook, WhatsApp e Telegram**: a legenda já leva o link de afiliado.
- As legendas incluem `#publi`, porque divulgação de afiliado é publicidade e precisa ser sinalizada (regras do CONAR).

## Pastas
- `src/coletar.js`: coleta pela API (`/highlights`, `/products`, `/items`)
- `src/gerar.js`: monta o site e a página de posts em `publico/`
- `src/arte.js` e `src/legendas.js`: visual das artes e texto das legendas
- `dados/`: ofertas do dia, histórico (para não repetir) e token (não compartilhe)
- `publico/`: é isto que vai para a hospedagem

## Colocar no ar (GitHub Pages + coleta automática todo dia)

O site fica de graça no GitHub Pages, e o GitHub Actions roda a coleta **todo dia às 07:00** (horário de Brasília): coleta, gera o site e os posts, e publica. Seu computador não precisa ficar ligado.

1. **Crie uma conta no GitHub** (se ainda não tiver) e um **repositório novo**, por exemplo `ofertas`. Pode ser público ou privado. Para usar o Pages de graça num repositório privado, é preciso o plano pago; o público funciona no gratuito. O token do ML **não** fica no código, fica nos segredos.
2. **Suba este projeto** para o repositório:
   ```powershell
   git init -b main; git add .; git commit -m "Projeto de ofertas"
   ```
   ```powershell
   git remote add origin https://github.com/SEU_USUARIO/ofertas.git; git push -u origin main
   ```
3. **Ligue o Pages:** no repositório, vá em *Settings → Pages → Build and deployment → Source* e escolha **GitHub Actions**.
4. **Crie o token que deixa o robô renovar o acesso ao ML:** em *github.com → Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token*. Escolha só o repositório `ofertas` e, em *Repository permissions*, dê a permissão **Secrets: Read and write**. Copie o token e salve-o no repositório em *Settings → Secrets and variables → Actions → New repository secret* com o nome **`GH_PAT_SEGREDOS`**.
5. **Envie os dados do Mercado Livre** (depois de ter feito `npm run autorizar`). Precisa do [GitHub CLI](https://cli.github.com) logado (`gh auth login`):
   ```powershell
   npm run enviar-segredos
   ```
   Isso grava `ML_CLIENT_ID`, `ML_CLIENT_SECRET` e `ML_REFRESH_TOKEN` nos segredos do repositório e apaga o token do seu computador. O token do ML só vale uma vez a cada renovação; se o computador e o servidor usarem o mesmo, um dos dois para de funcionar.
6. **Primeira rodada:** em *Actions → Ofertas do dia → Run workflow*. Em poucos minutos o site aparece em `https://SEU_USUARIO.github.io/ofertas/` e os posts em `.../ofertas/posts/`.
7. **Ajuste o endereço:** coloque esse endereço em `config.json → marca.siteUrl` e no app do Mercado Livre (URL de redirecionamento), e ponha o link no bio do Instagram.

**Domínio próprio (opcional):** coloque o domínio em `config.json → marca.dominioProprio` (ex.: `ofertas.seusite.com.br`), crie no seu DNS um registro CNAME apontando para `SEU_USUARIO.github.io` e preencha o mesmo domínio em *Settings → Pages → Custom domain*.

**Se a coleta falhar:** o GitHub manda e-mail. O site continua com as ofertas do dia anterior. Se o erro for de token do ML (`invalid_grant`), rode `npm run autorizar` e `npm run enviar-segredos` de novo.

## Pendências
- [ ] Testar a coleta com o app e o token reais. Os nomes de campos da API foram escritos com base no formato conhecido e ainda não foram conferidos com uma resposta de verdade.

## Hospedagem própria (domínio seu)
O site é só arquivos prontos, sem banco de dados e sem PHP. Serve qualquer hospedagem (Hostinger, HostGator, Locaweb, etc.).

1. No `config.json`, troque `marca.siteUrl` pelo endereço novo, com `/` no final (ex.: `https://achadinhosdodia.com.br/`). Ele é usado no sitemap e na prévia do link nas redes.
2. Rode `npm run diario` (ou `npm run gerar`) para montar a pasta `publico/`.
3. Envie **o conteúdo** da pasta `publico/` para a pasta pública da hospedagem (geralmente `public_html`), pelo gerenciador de arquivos ou por FTP.
4. Ative o HTTPS (SSL grátis) no painel da hospedagem.

Páginas geradas: `index.html` (ofertas do dia, busca e filtros), `sobre.html`, `privacidade.html`, `404.html`, `sitemap.xml`, `robots.txt` e `posts/` (uso interno, fora do Google).

**Cores do site** (iguais à logo, cada uma com um papel):
- Azul-marinho: confiança e segurança (topo, rodapé, selos).
- Amarelo: atenção e otimismo (botão de compra, destaques).
- Vermelho: urgência, só no selo de desconto.
- Verde: economia e garantia (frete grátis, "você economiza").

## Plano B: ofertas pelo painel de afiliado (sem a API)
Se o Mercado Livre não aprovar o app (ou enquanto não aprova), as ofertas podem vir da lista
"Produtos selecionados para você" da **Central de afiliados**. O painel mostra preço, desconto,
nota, vendas e a **sua comissão** em cada produto.

**Uma vez só:** rode `npm run favorito` e crie no Chrome um favorito chamado "Ler painel" com o
conteúdo do arquivo `painel-favorito.txt` como endereço (Ctrl+Shift+O → ⋮ → Adicionar novo favorito).

**Todo dia (uns 2 minutos):**
1. Abra https://www.mercadolivre.com.br/afiliados/hub logado na sua conta.
2. Clique no favorito **Ler painel**. Ele rola a lista, lê até 120 produtos e baixa `painel-AAAA-MM-DD.json`.
   Só lê a página: não clica em nada e não muda nada na conta.
3. Rode `npm run painel-diario`. Ele pega o arquivo mais novo da pasta Downloads, escolhe as ofertas e monta o site e os posts.
4. Confira em `npm run ver` e publique (envie para o GitHub e rode a rotina **Publicar site**, ou envie `publico/` para a hospedagem).

**Como as ofertas são escolhidas:** desconto mínimo, no máximo 3 por categoria e sem repetir os
últimos dias (os mesmos ajustes do `config.json`). A pontuação soma o desconto, a comissão, as
vendas e a nota. A categoria é deduzida pelo título (`src/painel/categorias.js`).

**Limites:** o painel não informa frete nem fim da promoção, então essas ofertas saem sem
"frete grátis" e sem contagem regressiva. A lista do painel muda ao longo do dia.
