# Migrações da gestão NerLev

Diretório reservado às migrações explícitas do Payload. O adaptador usa somente `nerlev_cms`, com `push: false` e `disableCreateDatabase: true`. Nenhuma migração foi aplicada ao banco compartilhado nesta implementação.

Configure uma base de desenvolvimento isolada e um papel restrito ao schema. Use o Node portátil 24.22.3 validado ou outro runtime suportado. Defina `PAYLOAD_DATABASE_URL` e `PAYLOAD_SECRET` somente no ambiente desse processo. A conexão de comércio/Supabase não é usada como fallback automático do CMS.

1. Para uma alteração futura, execute `pnpm run cms:migrate:create <nome>` e revise os arquivos produzidos neste diretório. A migração inicial `20261123_212047_initial_launch` já está versionada.
2. Confira objetos, schema, privilégios e ausência de alterações a `public`, `nerlev` e schemas de outros produtos.
3. Execute `pnpm run cms:migrate` apenas no ambiente de desenvolvimento explicitamente conferido.
4. Teste criação, publicação, suspensão, autenticação, acesso por ponto e restauração.
5. Registre o resultado antes de preparar a migração para o ambiente compartilhado.

Os scripts de seed e bootstrap exigem `--confirm` e não são chamados por build, inicialização, request ou migração automática. Depois das tabelas existirem, `pnpm run cms:bootstrap-admin --confirm` prepara a primeira conta e `pnpm run cms:seed --confirm` cria somente os registros iniciais ausentes, em rascunho. Nenhum deles substitui registros existentes, cria estoque ou habilita cobrança.

O bootstrap exige NERLEV_BOOTSTRAP_ADMIN_EMAIL e NERLEV_BOOTSTRAP_ADMIN_PASSWORD (mínimo de 14 caracteres). Não registre valores em comandos compartilhados, logs ou arquivos versionados. O endpoint público de primeiro registo fica bloqueado; novas contas são criadas por administrador autenticado.

Em 23/11/2026, a migração, bootstrap e seed foram ensaiados em Postgres PGlite descartável no endereço `127.0.0.1:55432`, sem conexão remota, email ou pagamento. A prova manual `tests/integration/launch-cms.local-proof.ts` passou 27 verificações de CRUD, publicação, autenticação, proteção do último administrador, escopo de operador e preço confirmado. As assinaturas dos schemas `public` e `nerlev` permaneceram idênticas. A evidência sanitizada foi guardada fora do repositório em `nerlev-build-tools/cms-local-proof.json`; não contém tokens nem senhas. Os 12 testes unitários de ACL/projeção pública e o lint dos módulos CMS também passaram.

A prova manual é destrutiva apenas para os seus próprios registros de teste. Ela recusa execução sem `NERLEV_CMS_LOCAL_PROOF=true`, o endpoint local exato e uma senha de QA explícita. Não a execute em bases compartilhadas. O servidor PGlite de QA precisa permitir mais de uma conexão simultânea para exercitar o painel Next/Payload.

Os tipos de argumentos gerados em migrações devem usar `import type`; o comando de migração executa no Node ESM. Não substitua esse import por uma importação de valor durante a regeneração. Nunca execute `migrate:down` ou `migrate:reset` no banco compartilhado sem plano e autorização próprios.
