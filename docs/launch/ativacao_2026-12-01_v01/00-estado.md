# Estado da preparação para ativação — NerLev

01/12/2026. Este registro consolida a preparação do banco e do CMS. **As reservas gratuitas e a pré-venda paga ainda não foram ativadas no site público.** A preparação técnica descrita aqui não representa abertura da campanha nem homologação de pagamento.

## Banco, backup e migrações

O backup lógico SQL v02, produzido com instruções `INSERT`, tem **199.875 bytes**. Foi restaurado em PostgreSQL WASM/PGlite; as contagens das **nove tabelas** conferidas coincidiram com a origem. Cinco migrações SQL foram ensaiadas sobre essa restauração. A [prova sanitizada de restauração](<C:/Users/Leonardo/.codex/visualizations/2026/11/16/01a1e1df-fad3-78a2-b40c-f816838512fd/nerlev-activation_2026-12-01/backup-restoration.json>) registra tamanho, hash, contagens e arquivos ensaiados.

O dump original em formato custom, com aproximadamente 68 KB, foi preservado. Sua restauração não foi comprovada: o percurso `pg_restore` → socket PGlite falhou no transporte `COPY`. A alternativa com `--inserts --no-owner` é documentada no [issue do PGlite](https://github.com/electric-sql/pglite/issues/911). A prova do SQL v02 não deve ser apresentada como restauração bem-sucedida do dump custom nem como ensaio de restauração em PostgreSQL nativo ou no Supabase.

No banco remoto, foram aplicadas as três migrações aditivas:

| Migração | Finalidade | Estado |
| --- | --- | --- |
| [20261123213100_launch_commerce.sql](../../../supabase/migrations/20261123213100_launch_commerce.sql) | Estrutura transacional do lançamento | Aplicada |
| [20261201220000_resolve_closed_disputes.sql](../../../supabase/migrations/20261201220000_resolve_closed_disputes.sql) | Resolução de disputas encerradas | Aplicada |
| [20261201221000_checkout_expiry.sql](../../../supabase/migrations/20261201221000_checkout_expiry.sql) | Encerramento de sessões de checkout | Aplicada |
| [20261123213000_restrict_legacy_leads.sql](../../../supabase/migrations/20261123213000_restrict_legacy_leads.sql) | Restrição de acesso direto aos leads legados | Pendente |
| [20261123213200_restrict_legacy_sessions.sql](../../../supabase/migrations/20261123213200_restrict_legacy_sessions.sql) | Restrição do quiz, feedback, consentimentos e cliques legados | Pendente |

As duas restrições permanecem pendentes até conferir o funcionamento dos repositórios com `service-role` no runtime publicado da Netlify. Não foram reaplicadas migrações históricas para reconstruir o banco existente.

A [verificação final do banco](<C:/Users/Leonardo/.codex/visualizations/2026/11/16/01a1e1df-fad3-78a2-b40c-f816838512fd/nerlev-activation_2026-12-01/database-final-verification.json>) confirma no histórico remoto as três migrações aplicadas e a migração inicial Payload, em lote 1. Foram conferidas **21 tabelas em `nerlev` e 16 em `nerlev_cms`**. A consulta de pedidos pela Data API retornou HTTP 200 para o serviço e 401 para acesso anónimo. O schema CMS não está exposto nessa API, com resposta 406 na tentativa, e `anon`, `authenticated` e `service_role` não têm `USAGE` em `nerlev_cms`. A assinatura do catálogo dos outros produtos permaneceu igual à referência anterior à preparação.

Essa verificação final é a referência do estado remoto. O resultado de uma tentativa anterior de provisionamento, encerrada por timeout de conexão e sobrescrita no arquivo de execução, não representa reversão das migrações aplicadas.

## CMS e administração

O papel dedicado `nerlev_payload` e o schema `nerlev_cms` foram criados. A conexão foi verificada com TLS e a CA oficial do Supabase. O papel tem permissão de criação em `nerlev_cms`; os testes de criação em `nerlev` e `public` retornaram falso. Foram criadas **16 tabelas**. Esses resultados constam na [inspeção sanitizada do CMS](<C:/Users/Leonardo/.codex/visualizations/2026/11/16/01a1e1df-fad3-78a2-b40c-f816838512fd/nerlev-activation_2026-12-01/cms-db-inspection.json>).

Em 01/12/2026 às **22:27:18 UTC**, foi confirmada a preparação de **um administrador**, vinculado ao Gmail autorizado pelo usuário, com autenticação validada. O seed persistiu **uma igreja, um ponto de levantamento e uma campanha**, correspondentes à Unanimis Setúbal. As configurações continuam em **rascunho**. O runtime CMS foi validado pela porta **6543**; migrações usam a conexão de sessão pela porta **5432**. Ver [prova sanitizada de provisionamento do CMS](<C:/Users/Leonardo/.codex/visualizations/2026/11/16/01a1e1df-fad3-78a2-b40c-f816838512fd/nerlev-activation_2026-12-01/cms-provisioning.json>).

A chave do papel, o segredo do CMS e a credencial inicial do administrador permanecem em armazenamento local protegido, fora do Git. Não estão reproduzidos nem vinculados neste documento. A recuperação da conta por email ainda não foi ensaiada porque o remetente não está operacional.

O certificado público e sua origem foram conferidos no código oficial do Studio; a [evidência da CA](<C:/Users/Leonardo/.codex/visualizations/2026/11/16/01a1e1df-fad3-78a2-b40c-f816838512fd/nerlev-activation_2026-12-01/public-ca/certificate-verification.json>) registra fingerprint e validade. O formato de acesso por papel personalizado ao pooler está descrito na [documentação do Supabase](https://supabase.com/kb/troubleshooting/tenant-or-user-not-found).

## Definições confirmadas e controles ativos

| Item | Estado nesta preparação |
| --- | --- |
| Produto e preço | S01, edição física portuguesa, €10 por exemplar |
| Mercado e entrega | Pré-venda somente em Portugal; levantamento na igreja, sem envio postal nesta fase |
| Primeiro ponto | Unanimis Setúbal, Estrada da Graça, 192, Setúbal; agendamento com Leonardo/NerLev após o aviso |
| Encerramento | 25/12/2026 às 23:59, Europe/Lisbon; `closingAt` registrado como `2026-12-25T23:59:00Z` |
| Novas sessões de pagamento | Limite técnico calculado: 25/12/2026 às 23:28, Europe/Lisbon |
| Conta Stripe | O usuário confirmou uma conta existente vinculada à entidade brasileira; configuração e métodos ainda não homologados |
| Publicação CMS | `draft` |
| Condições finais conferidas | `legalReady=false` |
| Compra habilitada na oferta | `paymentEnabled=false` |
| Abertura por ambiente | Checkout e pagamentos live permanecem desligados |

As datas comerciais não garantem levantamento antes do Natal. A produção pode demorar até cinco dias úteis após confirmação da gráfica; o fornecimento continua sendo compromisso do vendedor, sem depender de meta mínima de vendas.

## Integrações que ainda impedem a abertura

- **Publicação:** não foram alterados `.env.local` nem as variáveis da Netlify nesta etapa. As sessões do navegador interno para Netlify, Stripe e Resend não estavam autenticadas na verificação; a existência da conta Stripe foi confirmada pelo usuário, sem substituir a homologação técnica da conta.
- **Email:** o acesso local ao Resend retornou HTTP 401. Credencial válida, domínio remetente e verificação DNS no Cloudflare continuam pendentes. Não houve envio de emails; o reset de senha por email também permanece por testar.
- **Interesse gratuito:** publicar os dados reais e a versão efetiva da privacidade, configurar o ambiente publicado e comprovar persistência/recibo e atendimento sem sucesso simulado. O rascunho atual mantém o fluxo indisponível para reservas reais.
- **Pré-venda paga:** concluir faturação, termos finais e métodos de pagamento. Conferir os textos públicos antes de registrar as versões e habilitar os indicadores da oferta.
- **Homologação:** usar Stripe em modo de teste e banco isolado para conferir checkout, webhook, repetição de eventos, encerramento, falhas, reembolso, acompanhamento e comunicação. Não misturar dados de teste com pedidos reais.
- **Legado:** conferir o runtime `service-role` da Netlify e só então aplicar as duas migrações de restrição pendentes, verificando a continuidade dos percursos existentes.

**Nenhuma cobrança ou email foi enviado nesta preparação.** O site público não deve ser tratado como aberto para reservas ou pré-venda até a publicação e a homologação correspondentes.

## Evidências e continuidade

As ligações de prova deste registro apontam somente para metadados sanitizados no pacote local de ativação, fora do repositório. Backups brutos, diretórios privados, arquivos de ambiente e credenciais não foram anexados ou vinculados. Essas provas locais não equivalem a autenticação dos provedores no navegador nem a validação do runtime publicado.

O próximo passo é configurar os acessos legítimos aos provedores, resolver remetente/DNS e finalizar os conteúdos e métodos comerciais. Depois, executar a homologação isolada, conferir o runtime publicado e publicar os cadastros necessários. As reservas e a cobrança serão abertas ao concluir essas dependências; nesta etapa, continuam desligadas.
