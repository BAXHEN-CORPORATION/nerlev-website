# Homologação da construção local

23/11/2026. As provas abaixo pertencem à aplicação construída nesta sessão, não ao protótipo anterior.

| Verificação | Resultado | Evidência |
| --- | --- | --- |
| pnpm typecheck | pass | .mastermind-work/outbox/nerlev-execution-20261123/final-typecheck.log |
| pnpm lint | pass | .mastermind-work/outbox/nerlev-execution-20261123/final-lint.log |
| pnpm translations:check | pass | .mastermind-work/outbox/nerlev-execution-20261123/final-translations-check.log |
| pnpm test | pass — 90 verificações | .mastermind-work/outbox/nerlev-execution-20261123/final-test.log |
| pnpm build | pass | .mastermind-work/outbox/nerlev-execution-20261123/build.log |
| node scripts/test-launch-sql.mjs | pass — 130 verificações | .mastermind-work/evidence/sql-in-memory.json |
| Payload migrate/bootstrap/seed and localhost CMS/RBAC proof | pass — 27 verificações | .mastermind-work/evidence/cms-local-proof.json |
| Internal browser visual and interaction review at360/390/1440px | pass | .mastermind-work/evidence/browser-observations.json |

## Cobertura e limites

Os90 testes unitários cobrem regressão do quiz/atribuição, domínio financeiro, assinatura Stripe gerada pelo SDK sem rede, avisos obsoletos, tarefas falhadas, autorização da manutenção, projeção CMS, privacidade e origem da campanha. O ensaio SQL aplica11 migrações numa base nova em memória, verifica ACLs e operações legadas e restaura um backup nativo PGlite numa segunda instância, preservando pedido/histórico e entrega única.

A prova CMS usa somente localhost55432 com migração real do Payload, bootstrap/seed, publicação, RBAC por ponto e autenticação. As assinaturas dos schemas public e nerlev são preservadas pela migração CMS. A limpeza posterior apenas devolveu fixtures públicas fictícias a rascunho, registrada separadamente.

No navegador interno: home1440/390, amostra360 com ampliação/Escape, países PT/BR, inglês com Portugal, origem por igreja/idioma, dashboard e criação persistida de igreja QA em rascunho. Sem Supabase isolado conectado à Data API, o formulário retornou indisponibilidade e não inventou confirmação. As últimas substituições de âncoras públicas foram verificadas por tipos, lint, testes de URL e build; não foi repetida a matriz visual inteira depois dessa alteração sem mudança de layout.

Não foram executados os E2E antigos que gravam no Supabase configurado. Nenhuma integração externa é marcada como aprovada por estes testes.

- External Stripe test checkout/payment/refund, Supabase/PostgREST transport, real email and hosted Netlify runtime not exercised.
- No migration applied to the shared database, no live charge, no outgoing email and no public deployment.
- PGlite SQL/backup tests are isolated PostgreSQL semantics, not native multisession concurrency or a Supabase/pg_dump restore.
- Commercial/fiscal terms, exact cutoff, real staff and physical availability, verified sender and international destinations remain release prerequisites.
- Historical interest editing by authenticated email link is not implemented; recovery is for purchased orders.
- Admin order/batch lists are limited to500 recent records; full private-order visual state matrix was not exercised.
- Mastermind catalog was empty; official local skill files were read and pinned separately, no registered catalog skill execution claimed.

## Capturas e reprodução

Capturas em C:/Users/Leonardo/.codex/visualizations/2026/11/16/01a1e1df-fad3-78a2-b40c-f816838512fd/nerlev-live-qa. Manifesto SHA256 da fonte em .mastermind-work/evidence/source-manifest.json. Resultados e logs em .mastermind-work/evidence e .mastermind-work/outbox/nerlev-execution-20261123.

Com runtime suportado e dependências instaladas: pnpm typecheck, pnpm lint, pnpm translations:check, pnpm test, pnpm build e pnpm test:sql. A prova CMS manual recusa qualquer endpoint diferente do localhost descartável e não pertence à suíte padrão. Consultar01-operacao.md antes de preparar outro ambiente.
