# Controle Santa Jantinha

Fichas técnicas, custos, preço sugerido e estoque. Site estático (GitHub Pages) com login Google e banco Firebase (plano grátis).

- `index.html` + `app.js` (gerado de `src/main.js` com esbuild, firebase 13.4.0) + `config.js` (configuração pública do Firebase).
- `src/buzina.js`: som da buzina que toca enquanto houver pedido do cardápio online esperando.
- `src/impressora.js`: impressão direta na térmica Bematech MP-4200 TH pelo USB (Web Serial, Chrome ou Edge no computador). `src/logo-imp.js`: logo em preto e branco para o papel.
- Para regerar `app.js`: `npx esbuild src/main.js --bundle --format=esm --minify --target=es2020 --external:./config.js --define:__EMU__=false --define:__VER__='"AAAAMMDDHHMMSS"' --outfile=app.js` (com `npm i firebase@13.4.0`).
- `src/loja.js`: endereço, WhatsApp, horário e mapa usados enquanto a aba Cardápio estiver vazia. `cardapio.js` é gerado de `src/cardapio.js` com o mesmo comando.
- `ponte/worker.js`: serviço (Cloudflare Workers, plano grátis) que recebe os pedidos do iFood e grava em `delivery` no banco; o app transforma o pedido aceito em venda. Segredos ficam só na Cloudflare: `IFOOD_CLIENT_ID`, `IFOOD_CLIENT_SECRET`, `FIREBASE_CONTA`. Variável opcional `PRESENCA=sim`: a ponte também mantém a loja online (sem ela, quem mantém é o Gestor de Pedidos).
- `hosting/`: endereço dos clientes, https://santa-jantinha.web.app (Firebase Hosting, plano grátis). É só uma página que carrega o `cardapio.html` daqui, então publicar no GitHub Pages atualiza os dois. Só publique de novo se mudar algo em `hosting/`: `cd hosting && firebase deploy --only hosting`.
