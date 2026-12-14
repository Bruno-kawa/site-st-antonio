# Plano: site do Santo Antônio Supermercado pronto para uso

Atualizado em 10/12/2026.

## Onde estamos

| Item | Situação |
|---|---|
| Site de teste (catálogo, carrinho, pedido pelo WhatsApp) | Pronto e testado no celular e no computador |
| Foto da fachada no topo | Pronto (foto pequena; ver Etapa 2) |
| Site lê produtos, preços, bairros e WhatsApp de arquivos de dados | Pronto (`dados/*.csv`) |
| Planilha Google para o funcionário atualizar | Criada no seu Drive: "Produtos — Santo Antônio Supermercado (site)" |
| Cópia automática planilha → site | Script e automação escritos, **ainda não testados** (precisa da Etapa 4) |
| Número real de WhatsApp, bairros, taxas, horários | Falta (Etapa 1) |
| Hospedagem definitiva e endereço próprio | Falta (Etapas 4 e 5) |

## Passo a passo

Legenda: **[Você]** = você ou o dono do mercado · **[Claude]** = eu faço na próxima sessão.

### Etapa 1: Dados reais da loja (1 a 2 dias) [Você]
- [ ] Número do WhatsApp Business do mercado (com DDD)
- [ ] Bairros atendidos e taxa de entrega de cada um
- [ ] Pedido mínimo para entrega? Entrega grátis acima de quanto?
- [ ] Horário da loja e horário das entregas
- [ ] Formas de pagamento aceitas na entrega (Pix, dinheiro, cartão)
- [ ] Endereço da loja (para o mapa e o Google)
- [ ] Confirmar o nome: "Santo Antônio Supermercado" (como na placa)?
- [ ] Logo em arquivo (foto da placa serve, mas o arquivo original é melhor)

Tudo isso vai direto nas abas **config** e **bairros** da planilha.

### Etapa 2: Fotos (1 semana, em paralelo) [Você]
- [ ] Foto da fachada **na resolução original da câmera**, tirada na horizontal se possível
- [ ] Fotos dos 30 a 50 produtos mais vendidos: fundo claro, produto centralizado, celular na horizontal
- [ ] Nome de cada arquivo = `id` do produto (ex.: `arroz.jpg`)

[Claude] reduz e otimiza as fotos para carregarem rápido.

### Etapa 3: Lista completa de produtos (1 semana) [Você + Claude]
- [ ] Conseguir a lista de produtos do sistema do caixa (Excel/CSV), se existir. É o caminho mais rápido
- [ ] [Claude] converte essa lista para o formato da planilha (cerca de 300 produtos)
- [ ] Funcionário revisa nomes, preços e categorias na planilha

### Etapa 4: Hospedagem gratuita (1 sessão) [Você + Claude]
Recomendado: **GitHub Pages** (grátis, sem limite de visitas relevante para um mercado).
- [ ] [Você] criar uma conta no GitHub (github.com) e conectar ao Claude Code
- [ ] [Claude] criar o repositório, enviar o site e ligar o GitHub Pages
- [ ] [Você] na planilha: Compartilhar → "Qualquer pessoa com o link" → **Leitor**
- [ ] [Claude] testar a automação que copia a planilha para o site de hora em hora
- [ ] Teste completo: mudar um preço na planilha e ver mudar no site em até 1 hora

Alternativas, se preferir: Netlify ou Cloudflare Pages (também grátis).

### Etapa 5: Endereço próprio (opcional, ~R$ 40/ano)
- [ ] [Você] registrar o domínio em registro.br (ex.: `santoantoniosupermercado.com.br`). Precisa de CPF ou CNPJ
- [ ] [Claude] apontar o domínio para o site e ligar o HTTPS

### Etapa 6: Testes com pessoas reais (2 a 3 dias)
- [ ] 3 a 5 clientes, de preferência alguns mais velhos, fazem um pedido de teste no próprio celular
- [ ] Anotar onde travaram. [Claude] corrige
- [ ] Testar em Android e iPhone, e no WhatsApp normal e no Business

### Etapa 7: Lançamento
- [ ] Link no perfil do WhatsApp Business e no Instagram
- [ ] QR Code impresso no caixa, na porta e nas sacolas ([Claude] gera o QR Code e o cartaz)
- [ ] Cadastrar ou atualizar o Google Meu Negócio com o link do site
- [ ] No WhatsApp Business: etiquetas (Novo, Separando, Saiu para entrega, Entregue), respostas rápidas e mensagem de ausência

### Etapa 8: Rotina
- [ ] Funcionário revisa os preços **uma vez por mês** na planilha e atualiza `atualizado_em`
- [ ] Ofertas e "em falta" podem ser mudados a qualquer hora pelo celular
- [ ] A aba **COMO USAR** da planilha explica tudo isso em 1 página

## Melhorias que podem vir depois
- Cores do site iguais às da placa (verde e dourado)
- Selo de "Fechado agora" fora do horário
- Página de ofertas para compartilhar no status do WhatsApp
- Contador simples de visitas e cliques no WhatsApp (sem coletar dados pessoais)

## Decisões já tomadas
- Pedido sempre pelo WhatsApp (link `wa.me`, gratuito). Sem pagamento online nem cadastro
- Carrinho com vários itens (opção B). Itens por quilo variam de 0,5 em 0,5 kg
- Preços atualizados por um funcionário, mensalmente, numa planilha Google
- O site não guarda dados do cliente em servidor: nome e endereço ficam só no celular da pessoa
