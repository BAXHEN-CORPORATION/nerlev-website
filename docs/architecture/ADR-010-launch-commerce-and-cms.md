# ADR-010 — Lançamento S01, Payload e operação separada

Data: 23/11/2026. Estado: implementado localmente; produção não ativada.

O lançamento precisa de cadastro de igrejas, campanhas por igreja, interesse gratuito, pagamento integral e entrega controlada. A primeira oferta é S01 em português, €10 por exemplar, somente Portugal e levantamento presencial.

Payload 3.94.1 gere utilizadores, igrejas, pontos, campanhas, pedidos de parceria/ajuda e configurações. O catálogo editorial e os assets permanecem versionados no repositório. O módulo commerce gere o domínio transacional por RPCs PostgreSQL, sem tornar os pedidos coleções editáveis do CMS. As duas responsabilidades partilham o servidor Next e a identidade de responsáveis.

Os schemas são `nerlev_cms` e `nerlev`. Podem usar o mesmo servidor PostgreSQL dos outros produtos por configuração explícita. As migrações não modificam schemas dos outros produtos. `PAYLOAD_DATABASE_URL` é independente das variáveis Supabase: o CMS nunca se liga automaticamente a uma base existente por encontrar credenciais. Migração futura inclui os dois schemas, assets e segredos de autenticação/códigos transferidos por canal seguro.

As rotas públicas estão no grupo `(frontend)`, mantendo os URLs. O grupo `(payload)` tem layout próprio em `/admin` e API `/api/cms`. O site conserva PT/EN/ES/FR e o idioma padrão EN. País de compra é uma escolha explícita independente do idioma. O S01 continua identificado como edição portuguesa em qualquer idioma da interface. Destinos internacionais exigem verificação por livro, país e edição; Portugal não apresenta Amazon.

Stripe Checkout é criado a partir do pedido e preço do servidor. O webhook verifica assinatura e persiste eventos antes do sucesso. Inbox/outbox, conciliação e idempotência suportam repetição. Pagamento, disponibilidade e entrega são estados distintos. Lote recebido não envia automaticamente um aviso; o administrador confirma disponibilidade integral. A entrega é única e restrita ao ponto atribuído ao responsável.

O runtime foi fixado em Node 24.22.3, Next 16.4.6, React 19.2.9, Payload 3.94.1 e GraphQL 16.15.0. O projeto usa ESM, também necessário à execução consistente do CLI Payload. A versão global de Node do computador não foi alterada. A API Stripe do SDK fixado é `2026-11-18.endive`.

Consequências: infraestrutura e migrações adicionais; conexão PostgreSQL de servidor para Payload; Data API Supabase para commerce; domínio remetente próprio e tarefa periódica. Pagamentos permanecem fechados até configuração, condições finais e homologação das integrações. A adoção técnica do CMS não aprova capa, miolo, publicação nem condições comerciais ainda pendentes.

Fontes: [Payload instalação](https://payloadcms.com/docs/getting-started/installation), [Postgres](https://payloadcms.com/docs/database/postgres), [Local API e permissões](https://payloadcms.com/docs/local-api/access-control), [Stripe fulfillment](https://docs.stripe.com/checkout/fulfillment), [Webhooks](https://docs.stripe.com/webhooks).
