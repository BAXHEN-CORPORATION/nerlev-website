# Validação de produção — 01/12/2026

## Deploy e versão observada

A API pública Netlify confirmou o site `nerlev-website`, domínio `nerlev.com`, branch `main`, commit `62b23f6bc106e8b417bbcb8929af29fdf147b43a`, estado `ready` e publicação em 01/12/2026 às 21:19:39 UTC. A interface pública foi conferida somente pelo navegador interno.

A home e a ficha do S01 apresentam a recomendação **3 a 7 anos**, edição portuguesa e 36 páginas. Foram conferidos catálogo S01/B01, amostra em página/dupla/texto, ampliação e Escape, navegação de telemóvel a390px e desktop a1440px, países Portugal/Brasil, idioma inglês preservando o país, campanha Unanimis e seus links, atendimento, termos, privacidade e preferências de cookies.

Não foram observadas imagens quebradas ou rolagem horizontal nos estados medidos. Gestão de pedidos e entregas exigiram autenticação. Um acesso de pedido inválido mostrou recuperação, sem dados de comprador. Retorno de pagamento sem sessão não confirmou compra e orientou a não pagar novamente enquanto pendente.

## Problemas encontrados e correção

O canonical e os quatro hreflang da produção apontavam para `http://localhost:3000`. A causa era o default de origem usado também no build de produção, com fallbacks separados em CMS, QR e comércio. A correção centraliza a origem, usa `https://nerlev.com` como fallback somente em produção e declara a variável pública no build Netlify. Desenvolvimento mantém localhost, e overrides HTTP(S) explícitos continuam válidos. Os links de pedidos, assets, metadados, QR e origem do CMS passam a usar a mesma configuração. Os controles de abertura de cobrança não foram reduzidos.

O formulário de interesse e novidades também usava uma dica de email sobre “informações do pedido”, embora o registo gratuito não seja compra. O texto foi separado por finalidade, nos quatro idiomas, preservando a mensagem específica do checkout.

Foram acrescentados10 testes de origem, canonical, hreflang, assets e overrides. A suíte total passou com100 testes; tipos, lint e traduções também passaram. O build e o import CLI do Payload também passaram, com a variável pública deliberadamente vazia e integrações externas desativadas.

## Pendências de abertura

Esta entrega publica o site, sem ativar a operação comercial. Em produção, `/admin` mostrou configuração pendente e a pré-venda permaneceu fechada. Cadastros, pagamentos, emails e destinos Amazon internacionais precisam da configuração e homologação previstas no runbook. Não foi submetido email, interesse, pedido de parceria, atendimento ou checkout real nesta validação. A submissão com email vazio foi bloqueada pela validação nativa do navegador.

A confirmação da correção no deploy posterior é registrada nas evidências locais de `nerlev-production-validation_2026-12-01`, incluindo metadados públicos do Netlify, capturas e observações do navegador. Não foram lidas credenciais de hospedagem nem aplicadas migrações no banco compartilhado.
