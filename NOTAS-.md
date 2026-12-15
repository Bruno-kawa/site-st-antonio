# Notas para retomar o projeto (leia primeiro)

Projeto: site-catálogo do **Santo Antônio Supermercado**, mercado de bairro.
Objetivo: mostrar ~300 produtos com preço e mandar o pedido (carrinho) pelo WhatsApp.
O usuário fala português. Público do site: pessoas com pouca familiaridade com internet → botões grandes, palavras simples.

## Onde está tudo (o computador da sessão é apagado; estes lugares persistem)
- **Artifact do site** (fonte principal do código): slug `a8c19eec-8046-4636-af28-de7117403582`
  URL https://claude.ai/artifact/MqeZRv2UJ1o5Mvv3Pk19gV
  Arquivos: `index.html`, `fachada.webp`, `dados/*.csv`, `scripts/baixar-planilha.mjs`,
  `.github/workflows/site.yml`, `PLANO.md`, este arquivo.
  Para recuperar: `list_files` / `read_file` do servidor claude-artifacts.
- **Planilha Google** (fonte dos dados): id `18IDHtgAUwM5OHHDo0rH-0nDGxQk2ayb0cP8KJDTz8uY`
  Abas: `COMO USAR`, `produtos`, `config` (inclui `endereco`, `mapa`), `bairros`. Locale pt_BR (preços com vírgula).
- **Backup** do projeto inteiro (.zip) no Google Drive: "santo-antonio-site-backup.zip" (o mais recente vale;
  o zip é a fonte mais atual, à frente do artifact).

## Arquitetura
- Site estático, um único `index.html` (CSS + JS embutidos), sem build.
- Na carga, `fetch('dados/produtos.csv' | 'config.csv' | 'bairros.csv')`. Parser CSV próprio,
  aceita número com vírgula ou ponto. Se falhar, mostra "Tentar de novo".
- Colunas de produtos: id, nome, descricao, categoria, unidade (un|kg), preco, preco_antigo,
  disponivel (SIM|NÃO), destaque (SIM|NÃO), foto (arquivo em `fotos/`, opcional).
  limite (opcional): máximo daquele produto por pedido (unidades, ou kg se unidade=kg).
  Sem foto → desenho SVG por id (10 produtos) ou por categoria.
- `config`: whatsapp, whatsapp_exibir, horario (| = quebra de linha), pedido_minimo_entrega,
  entrega_gratis_acima, atualizado_em, aviso, limite_itens_carrinho (0 = sem limite;
  produto por unidade conta cada unidade, produto por kg conta 1 item).
- Carrinho em localStorage (`msa-cart`), dados do cliente em `msa-cliente`. Não mudar as chaves.
- Mensagem do WhatsApp: `https://wa.me/<numero>?text=<pedido>`; totais arredondados por linha.
- Planilha → site: `scripts/baixar-planilha.mjs` usa o endpoint gviz CSV (planilha precisa estar
  "qualquer pessoa com o link: leitor"); GitHub Action roda de hora em hora e commita `dados/`.
  Escolhido no servidor, e não no navegador, porque o CORS do Google para CSV publicado é instável.
  **Ainda não testado** (sem rede para docs.google.com nesta sessão e sem repositório).
- No artifact, só funcionam arquivos do próprio artifact (CSP bloqueia outros hosts), por isso
  o artifact é só para teste; a versão final vai para GitHub Pages.

## Testar localmente
```
cd mercado-santo-antonio && python3 -m http.server 8765
# abrir http://localhost:8765 (file:// não carrega os CSV)
```
Playwright já vem instalado no container; testar em 390×844 e 1280×800.

## Contexto importante (10/12/2026)
- É um **mercado real**: Santo Antônio Supermercado, no centro de uma cidade "Santo Antônio" (cidade/UF a confirmar).
  Google Maps: https://maps.app.goo.gl/KLi7SPoLWD5sCfed9 (host bloqueado na rede da sessão; não deu para ler).
- Pendente: o usuário confirmar que o dono está de acordo. Até lá, nada de publicar versões novas
  no artifact; trabalhar em arquivos + backup no Drive. Versão final vai para a hospedagem combinada com o dono.
- Trocar os dados de exemplo (WhatsApp 5511900000000, bairros, horário) pelos reais antes de qualquer divulgação.
- Já feito, só nos arquivos (ainda não publicado no artifact): botão "Como chegar" + endereço (config `mapa`, `endereco`),
  meta description, prévia de link para WhatsApp (og:*; trocar og:image por URL absoluta no site final),
  ícone da aba, preload da foto.
- Quando tiver o endereço real: adicionar JSON-LD `GroceryStore` (nome, endereço, telefone, horário) para o Google.

## Próximos passos
Ver `PLANO.md`. O que bloqueia agora: dados reais (Etapa 1) e conta no GitHub (Etapa 4).
Para republicar o artifact: `publish_files` com slug acima, `base_version` do `get_artifact`.
