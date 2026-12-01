# Comércio do lançamento NerLev

O módulo separa interesse gratuito, pedido, tentativa de pagamento, estado financeiro, disponibilidade e entrega. O preço do S01 é calculado no servidor em cêntimos. Uma confirmação financeira não libera levantamento sem lote recebido, alocação integral e ação administrativa de marcação de pronto.

## Configuração

As operações persistentes precisam das configurações Supabase de servidor e de `ORDER_ACCESS_SECRET` / `PICKUP_CODE_SECRET` com pelo menos 32 caracteres. As páginas públicas e o catálogo não precisam dessas configurações para renderizar. As chaves não são incluídas neste repositório nem nos logs.

Stripe usa `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_ACCOUNT_ID` opcional e `STRIPE_PRICE_ID` opcional. A versão de API vem explicitamente do SDK fixado; para Stripe 23.2.0 é `2026-11-18.endive`. O destino de webhook deve ser compatível. A abertura exige `NERLEV_CHECKOUT_ENABLED=true`, oferta ativa com termos/privacidade publicados, `legalReady`, `paymentEnabled`, cutoff futuro e ponto ativo. Chaves live exigem também `NERLEV_LIVE_PAYMENTS_ENABLED=true` e URL do site HTTPS. Ambos os flags ficam desligados por padrão.

`POST /api/stripe/webhook` verifica o corpo original, assinatura e ambiente e só responde sucesso após persistir o evento na inbox. Repetições não sobrescrevem eventos existentes. O processador de manutenção sincroniza o estado atual do Stripe e trata reembolsos, impedindo entrega incompatível. Eventos de outros produtos são ignorados sem modificar pedidos NerLev.

Eventos iniciais: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`, `refund.created`, `refund.updated`, `refund.failed`, `charge.refunded` e os eventos de contestação relevantes. Selecionar somente os necessários no destino, com versão conferida. Nenhum ID Stripe dá acesso ao pedido; o retorno requer o token privado do cookie HttpOnly.

Disputas são reconciliadas pelo estado atual de todos os objetos Stripe, não pelo indicador histórico `Charge.disputed`. Apenas `won` e `warning_closed` removem o bloqueio financeiro quando não há outro impedimento. Disputas abertas/perdidas/desconhecidas ou falha da consulta mantêm o pedido bloqueado. A resolução favorável devolve o pedido à preparação, invalida o código anterior e exige nova confirmação administrativa de pronto; não cria uma entrega ou um aviso de pronto automaticamente. Reembolsos continuam a bloquear entrega incompatível.

A criação de Checkout exige pelo menos 31 minutos até `closingAt`: mínimo Stripe de 30 minutos mais 60 segundos de margem técnica. O valor enviado é `min(now + 24h, closingAt)`, arredondado para segundos e persistido na tentativa antes da chamada externa, para manter retries idempotentes. O fecho confirmado é 25/12/2026 às 23:59 em Europe/Lisbon (UTC nessa data); novos Checkout ficam indisponíveis na janela técnica final. Sessões abertas expiram no máximo nesse instante. Essa expiração não cancela uma liquidação assíncrona que já esteja em processamento; métodos e tratamento desse caso devem estar conferidos antes de live.

As migrações incrementais `20261201220000_resolve_closed_disputes.sql` e `20261201221000_checkout_expiry.sql` precisam ser ensaiadas e aplicadas antes de ativar o gateway/worker atualizado no ambiente real. Nenhum build ou deploy executa essas migrações automaticamente. Tentativas históricas continuam legíveis; uma sessão antiga sem expiração registrada exige reconciliação, sem inventar um prazo local.

## Operação administrativa

`getAdminCommerceOverview` apresenta estatísticas globais, os 500 pedidos mais recentes e os 500 lotes mais recentes. `recentLimit` sinaliza esse limite; não é um relatório paginado completo. Valores confirmados e reembolsados não representam saldo disponível, taxas ou lucro.

Sequência: criar lote com ponto e quantidade; alocar pedidos pagos; confirmar recebimento físico; marcar cada pedido integral como pronto; processar avisos; agendar com o atendimento; conferir e entregar pelo código. Receber o lote não envia avisos automaticamente. Cada ação administrativa autentica novamente e exige perfil admin. P20 usa o mesmo controle de identidade, mas sua projeção não inclui emails, outros pontos ou gestão financeira.

O código de levantamento é derivado por HMAC de pedido/versão e pode ser mostrado novamente ao comprador autorizado. O banco guarda hash indexável. Mudar ponto invalida o código anterior, preserva a origem e registra o histórico. Não trocar os segredos de códigos durante a campanha sem um plano de rotação: eles fazem parte da recuperação/migração do produto.

## Tarefas e emails

`processCommerceJobs(createCommerceServices(), 3)` processa pequenos lotes de eventos, conciliação e outbox. É chamado por tarefa de hospedagem ou pela ação admin `runCommerceMaintenance`. Inbox/outbox têm leases recuperáveis, limites de tentativas e campos de erro genéricos. Um operador pode repetir a manutenção sem editar estados financeiros manualmente.

Avisos de levantamento pendentes são cancelados e o payload privado é limpo quando uma troca de ponto ou exceção financeira os torna obsoletos. Antes do envio, o worker confere novamente estado pago/pronto, ponto e versão do código. Um diretório suspenso ou indisponível impede o envio e mantém a falha recuperável. Cancelar um aviso não conta como email enviado.

Após 20 tentativas Stripe ou 12 tentativas de email, a manutenção não insiste automaticamente. `retryFailedCommerceJobs` exige administrador e reabre explicitamente apenas os itens esgotados com falha ou lease vencido; a resposta contém somente contagens. A ação não altera jobs em processamento com lease ativo, enviados ou cancelados. Corrija a causa antes de reabrir e depois execute a manutenção, sem criar um ciclo de reabertura automática. O resumo apresenta os volumes esgotados.
Resend exige `RESEND_API_KEY` e `EMAIL_FROM` próprio. O remetente sandbox `@resend.dev` não é utilizado pelo worker; mensagens permanecem na fila até configuração. Atendimento e Reply-To: `baxhentech@gmail.com`. O envio usa chave de idempotência por registro. Falha de envio não apaga o interesse/pagamento; o payload privado é removido da outbox depois do envio confirmado.

## Migrações e limites

`20261123213100_launch_commerce.sql` cria objetos somente no schema `nerlev`. Não altera `public` ou `nerlev_cms` nem usa defaults globais de privilégios. Tabelas novas possuem RLS sem acesso anónimo; RPCs e permissões explícitas pertencem ao `service_role`. A autorização de responsáveis é feita no servidor antes da chamada, e a transação confere novamente ponto, pagamento, disponibilidade e unicidade da entrega.

A migração precisa de ensaio isolado antes de ser aplicada ao banco compartilhado. Sucesso de um teste PostgreSQL local não comprova configuração Data API/PostgREST ou integração real Supabase. A configuração de faturação, condições comerciais, cutoff/hora e tratamento de sessões iniciadas antes do fecho permanecem requisitos de abertura. Não há cobrança real ou publicação efetuada por este módulo.

Interesse repetido gera um recibo durável, sem devolver ou sobrescrever dados anteriores por conhecimento de email. A conversão pode reaproveitar os dados que o próprio navegador acabou de preencher; os números de interesse e venda são métricas distintas. Edição de uma intenção anterior por link autenticado não é uma interface desta entrega.
