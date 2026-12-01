# NerLev — construção local do lançamento

23/11/2026. Branch `codex/nerlev-christmas-launch`. Fluxo Mastermind `exec-1795466862002-wmfcyt`, sessão `nerlev-launch-20261123`.

A versão do site foi construída a partir do protótipo v04 e do plano consolidado. O domínio público e o banco compartilhado não foram atualizados. Checkout live permanece desligado. Esta é uma entrega de código e prévia local para revisão, com integrações externas ainda sujeitas à homologação.

## Entregue

- Layout de Natal, catálogo S01/B01, página do livro, amostra de três duplas com leitura por página/dupla/texto e ampliação, missão, parceria, ajuda, termos e privacidade.
- Interesse gratuito, pré-venda, resultado de pagamento, acompanhamento e recuperação privada do pedido. Formulários retornam sucesso apenas após persistência; integrações ausentes retornam indisponibilidade.
- País separado do idioma, interface PT/EN/ES/FR, edição portuguesa explícita, €10 por exemplar no servidor e pré-venda exclusivamente em Portugal. Amazon aparece somente em destinos internacionais conferidos no CMS.
- Campanhas por igreja com URL/QR, origem distinta do ponto escolhido e preservação da origem na navegação de lançamento.
- Payload para igrejas, pontos, campanhas, responsáveis, parceria, ajuda e configurações. Unanimis preparada pelo seed, sem dados fictícios de compradores ou estoque.
- Pedidos e snapshots, Stripe Checkout por tentativa, webhook assinado, inbox/outbox duráveis, conciliação, estados de reembolso/exceção e recuperação administrativa de tarefas esgotadas.
- Lotes, alocações, recebimento físico, marcação explícita de pronto, aviso e código de levantamento; entrega integral única e limitada aos pontos do responsável.
- Consentimento antes de analytics, filtro final de propriedades permitidas, páginas privadas excluídas e restrição do acesso direto aos dados legados do quiz/leads/feedback. Pontuação do questionário preservada.

## Mapa técnico atual

| Área | Local |
| --- | --- |
| Páginas públicas e privadas localizadas | `src/app/(frontend)/[locale]` |
| Layout e administração Payload | `src/app/(payload)` e `/admin` |
| API CMS | `/api/cms` |
| Conteúdo, UI e gestão do lançamento | `src/modules/launch` |
| Domínio, casos de uso, filas e repositório de comércio | `src/modules/commerce` |
| Webhook Stripe | `src/app/api/stripe/webhook/route.ts` |
| Manutenção autenticada | `src/app/api/commerce/maintenance/route.ts` |
| Agenda da hospedagem | `netlify/functions/commerce-maintenance.ts` |
| Dados transacionais | schema `nerlev`, migrações Supabase versionadas |
| Gestão | schema `nerlev_cms`, migração Payload explícita |

Os dois schemas podem partilhar o servidor PostgreSQL existente com conexões configuradas no servidor. Nenhum objeto de outros produtos é usado como tabela da NerLev. A prova de migração CMS preservou assinaturas de `public` e `nerlev`; os testes transacionais também preservaram uma tabela sentinela externa.

## Estado perante o plano

O núcleo de interface, cadastro e operação foi implementado e verificado localmente. N23 depende ainda do domínio remetente real; N31 depende das condições comerciais/faturação finais; N32 precisa de homologação Stripe/Supabase/Netlify e restauração do ambiente real de teste; N33 tem runbook pronto, mas configuração externa pendente. N34, publicação e abertura de cobrança, não foi executado.

O interesse guarda recibo durável e evita duplicar demanda. Sua edição histórica por ligação autenticada não faz parte da interface entregue; esse trecho de N17 permanece identificado como evolução. A recuperação implementada é a do pedido comprado. O painel lista os 500 pedidos e lotes mais recentes e informa o limite; os totais financeiros são globais, sem representar taxas, lucro ou saldo Stripe.

Não foi criada garantia de levantamento até o Natal. A data 25/12/2026 mantém hora exata pendente. A impressão de até cinco dias úteis começa após confirmação da gráfica; abastecimento alternativo permanece informação interna. Capa e assets foram copiados sem nova aprovação editorial ou alteração dos livros.

## Conferir e continuar

Ver `02-homologacao.md` para comandos/resultados e limites das provas. O procedimento de cadastro, migração, lotes, entrega, tarefas e abertura está em `01-operacao.md`. A decisão técnica está em `docs/architecture/ADR-010-launch-commerce-and-cms.md`.

A prévia usa exclusivamente `http://127.0.0.1:4521`; o CMS local tem contas e registros de QA em banco efêmero. Eles não são o seed de produção. A documentação e os manifests não contêm credenciais reais.
