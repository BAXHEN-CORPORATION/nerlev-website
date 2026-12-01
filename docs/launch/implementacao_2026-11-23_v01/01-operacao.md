# Operação da versão implementada

23/11/2026. Esta instrução descreve código construído localmente. Não foi executada no banco compartilhado nem no domínio público.

## Preparar o ambiente

1. Usar Node 24.22.3 e pnpm 10.13.1, instalar com lockfile e configurar as variáveis de `.env.local.example` no ambiente correto. Não guardar valores no git.
2. Fazer backup e ensaiar restauração do produto antes de migrar um banco existente. Conferir o endpoint e os schemas. Aplicar as migrações Supabase na ordem dos arquivos, incluindo `20261123213000_restrict_legacy_leads.sql`, `20261123213100_launch_commerce.sql` e `20261123213200_restrict_legacy_sessions.sql`. As restrições atuam apenas nos objetos da NerLev. Implantar primeiro os repositórios de servidor; depois aplicar as restrições, para preservar o funcionamento do quiz/feedback.
3. Configurar `PAYLOAD_DATABASE_URL` e `PAYLOAD_SECRET` (32 ou mais caracteres) e executar `pnpm cms:migrate`. `push` e criação automática de banco estão desativados. A migração Payload versionada cria somente `nerlev_cms`.
4. Executar `pnpm cms:seed -- --confirm`, após conferir o destino. O seed é idempotente, preserva registros existentes e prepara Unanimis/configurações/campanha em rascunho. Não cria pedidos fictícios nem disponibiliza exemplares.
5. Definir temporariamente `NERLEV_BOOTSTRAP_ADMIN_EMAIL` e `NERLEV_BOOTSTRAP_ADMIN_PASSWORD`, executar `pnpm cms:bootstrap-admin -- --confirm` e remover essas variáveis do ambiente habitual. O primeiro administrador só é criado pelo comando explícito. Cadastro público inicial está bloqueado.
6. Entrar em `/admin` com a conta real. As contas `example.invalid` pertencem exclusivamente ao banco temporário usado na validação e não são instaladas pelo seed.

O schema `nerlev` precisa estar configurado na Data API Supabase usada pela aplicação, mantendo tabelas/RPCs transacionais acessíveis somente ao serviço. Essa configuração e seu transporte PostgREST precisam de homologação no ambiente de teste. Não conceder acesso anónimo às tabelas de compradores.

### TLS do PostgreSQL usado pelo Payload

O template é `.env.local.example`. Quando o provedor exigir uma CA própria, configurar `PAYLOAD_DATABASE_CA` com o certificado **público** PEM completo fornecido por ele, mantendo os delimitadores `BEGIN CERTIFICATE` e `END CERTIFICATE`. A variável aceita várias linhas ou quebras escapadas como `\n`; não recebe caminho de arquivo, chave privada ou certificado em base64 sem os delimitadores PEM. Não colocar a URI de conexão nem certificados reais no git.

Com essa CA definida, o pool usa `ssl: { ca, rejectUnauthorized: true }`. Antes de entregar a URI ao `pg`, o código remove os parâmetros `ssl*` e `uselibpqcompat` da query para que `sslmode=require`, `sslmode=verify-full` ou uma opção de desativação não substituam a CA e a validação explícitas. Host, porta, credenciais, banco e parâmetros que não são de SSL são preservados. [Comportamento do node-postgres](https://node-postgres.com/features/ssl).

Sem CA, a configuração anterior é preservada, incluindo PostgreSQL local sem TLS. Em produção, usar a CA correta e manter a verificação de certificado e nome do servidor; não corrigir erros com `rejectUnauthorized: false` ou `NODE_TLS_REJECT_UNAUTHORIZED=0`. Os testes unitários conferem a configuração depois da análise pelo driver real, sem abrir conexões. A conexão e a cadeia do certificado do provedor ainda precisam ser conferidas no ambiente autorizado antes de executar migrações.

## Adicionar uma igreja e gerar a campanha

Em `/admin`, criar a igreja com chave estável, nome, slug, país/localidade e participação confirmada. Registrar separadamente se divulga, recebe livros, ou ambos. Para levantamento, criar um ponto associado com endereço confirmado, contacto público, instruções e modalidade de agendamento. Publicar/ativar somente os dados combinados.

Criar a campanha associando igreja de origem, S01 e, quando aplicável, ponto sugerido. O painel gera a ligação `/pt/igrejas/{slug}/natal` e o QR. O link identifica a origem da divulgação; não autoriza acesso a pedidos. O comprador pode escolher outro ponto sem perder essa origem. Não alterar slugs que já tenham sido divulgados.

Na Unanimis, o endereço confirmado é Estrada da Graça, 192, Setúbal. O agendamento é feito com Leonardo/NerLev por email ou WhatsApp depois do aviso de disponibilidade. Ainda não foi atribuída uma pessoa da igreja como responsável no ambiente real.

Um utilizador `pickup_operator` recebe somente os pontos explicitamente atribuídos. O administrador mantém gestão financeira e de cadastro. A área de entregas é `/{locale}/igreja/entregas`; o console administrativo é `/{locale}/gestao/pedidos`.

## Interesse e pedidos

Interesse gratuito é uma intenção sem garantia de exemplar ou data. Formulários de interesse, parceria e ajuda só apresentam sucesso depois de persistir. A publicação de configurações/privacidade é necessária para receber dados reais. Marketing é facultativo e separado do acompanhamento do pedido. A interface não oferece edição de um interesse histórico por email; o recibo e o preenchimento recente podem auxiliar a conversão no mesmo navegador.

O acompanhamento do pedido usa ligação privada. Referência, ID Stripe ou QR público não permitem abrir os dados. A recuperação por email tem resposta neutra. Não enviar códigos/links privados em relatórios ou grupos de divulgação.

Para abastecer: criar lote, informar origem interna do fornecimento, alocar pedidos pagos e confirmar recebimento físico. Depois, marcar o pedido integral como pronto. Essa ação gera código e aviso. No ponto, conferir o código pela sessão do responsável e confirmar a entrega. Uma repetição consulta o estado existente e não baixa novamente.

Suspender um ponto bloqueia novas compras/entregas nesse local. Pedidos existentes são preservados. Mudança de ponto é administrativa, invalida o código anterior e cria comunicação própria; origem da campanha e histórico permanecem. Reembolso começa no Stripe e volta por sincronização. Nunca corrigir integração marcando um pedido como pago manualmente.

## Stripe e tarefas

Configurar Stripe de teste e os segredos de acesso/código, conferir valor/moeda/conta e testar o webhook `/api/stripe/webhook`. O SDK usa API `2026-11-18.endive`; conferir versão/eventos do destino. O conjunto tratado está em `src/modules/commerce/README.md`.

Configurar `RESEND_API_KEY`, `EMAIL_FROM` próprio verificado e `PAYLOAD_EMAIL_FROM` para emails de autenticação. O Gmail confirmado é atendimento e Reply-To. Sem remetente válido, o worker não simula envio. [Domínios Resend](https://resend.com/docs/dashboard/domains/introduction).

Definir `NERLEV_MAINTENANCE_SECRET` (32 ou mais caracteres). A função Netlify `commerce-maintenance` chama o endpoint protegido da própria implantação a cada cinco minutos, em pequenos lotes. Não usa o domínio de produção como fallback de uma prévia. Tarefas automáticas só correm em deploy publicado; em homologação, usar o botão administrativo ou invocar a tarefa protegida no ambiente certo. [Agendamento Netlify](https://docs.netlify.com/build/functions/scheduled-functions/).

No console, acompanhar eventos/avisos pendentes e falhas. Depois de corrigir a causa, «Reabrir tarefas falhadas» recupera tentativas esgotadas com confirmação explícita. A execução posterior é separada. Leases ativos, mensagens enviadas e avisos cancelados não são reabertos. Avisos de pronto obsoletos são cancelados, sem serem registrados como enviados.

## Abertura e recuperação

Antes de abrir: concluir faturação/conta Stripe, condições finais de cancelamento/reembolso/não levantamento/terceiros, privacidade, hora exata do fecho e tratamento das sessões em curso. Atualizar os textos públicos correspondentes, não apenas os indicadores do CMS. Conferir exemplar/edição, responsáveis, entrega física e domínio remetente. Publicar os destinos internacionais apenas depois de conferir cada edição e país.

No CMS, publicar configurações, ativar a oferta, registrar versões e confirmar prontidão jurídica/comercial somente após esse trabalho. `NERLEV_CHECKOUT_ENABLED` abre checkout configurado; chaves live exigem também `NERLEV_LIVE_PAYMENTS_ENABLED=true` e HTTPS. Ambos ficam desligados na entrega. A data 25/12/2026 não garante levantamento antes do Natal.

Em incidente, desligar novas compras e manter webhook, tarefas e acompanhamento. Preservar backups de `nerlev` e `nerlev_cms`, assets e segredos do produto. Ao migrar futuramente, restaurar e conferir pedidos, vínculos, estados, códigos e entrega única; atualizar endpoints e reprocessar filas sem duplicar efeitos. Não reverter destrutivamente tabelas que já receberam compras. O ensaio PGlite não substitui uma restauração real Supabase/PostgreSQL.
