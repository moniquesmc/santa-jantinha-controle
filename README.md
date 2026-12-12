# Controle Santa Jantinha

Fichas técnicas, custos, preço sugerido e estoque. Site estático (GitHub Pages) com login Google e banco Firebase (plano grátis).

- `index.html` + `app.js` (gerado de `src/main.js` com esbuild, firebase 13.4.0) + `config.js` (configuração pública do Firebase).
- Para regerar `app.js`: `npx esbuild src/main.js --bundle --format=esm --minify --target=es2020 --external:./config.js --outfile=app.js` (com `npm i firebase@13.4.0`).
