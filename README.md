# Site do Santo Antônio Supermercado

Catálogo de preços com carrinho; o cliente envia o pedido pelo WhatsApp.

- **Preços e produtos:** editados na planilha Google "Produtos — Santo Antônio Supermercado (site)".
  A automação (`.github/workflows/site.yml`) copia a planilha para `dados/` de hora em hora e republica o site.
- **Fotos dos produtos:** em `fotos/`, com o nome escrito na coluna `foto` da planilha.
- **Plano do projeto:** `PLANO.md`. **Notas técnicas:** `NOTAS-PARA-CLAUDE.md`.

Para testar no computador: `python3 -m http.server` nesta pasta e abrir http://localhost:8000.
