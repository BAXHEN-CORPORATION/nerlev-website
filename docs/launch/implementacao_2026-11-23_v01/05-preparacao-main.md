# Preparação da integração na main

Em 01/12/2026, o usuário autorizou fazer os commits e atualizar a `main` com as alterações do site. A referência remota conferida foi `99e23b9`; a branch de trabalho tinha os oito commits anteriores de planejamento e protótipos, sem divergência da `main`.

A aplicação foi registrada no commit `30fac87` (`feat(nerlev): build Christmas launch and church pickup commerce`). Inclui a recomendação corrigida para **3 a 7 anos**, nos quatro idiomas. Os documentos e registros de execução acompanham a aplicação em commit próprio.

Verificações repetidas antes da integração: tipos, lint, traduções, **90 testes unitários** e build passaram. Os serviços externos foram explicitamente desativados nesses comandos. A comparação com o manifesto da construção anterior encontrou somente a correção de idade no conteúdo da aplicação. As provas SQL/CMS de novembro foram preservadas; não houve motivo para reaplicar migrações nem testar contra o banco compartilhado.

A revisão de inclusão não encontrou credenciais reais, compradores reais ou dumps nos arquivos selecionados. Ferramentas locais do Mastermind, o registro de instalação vinculado à máquina e logs transitórios ficam fora do commit. Os cinco logs sanitizados citados pelo manifesto final de verificação foram mantidos. Os registros Mastermind usam atributos Git que preservam seus bytes e hashes, incluindo finais de linha. A documentação antiga de clientes Supabase foi corrigida para descrever os repositórios de servidor atuais.

O envio da `main` não configura pagamentos, domínio remetente ou banco. Migrações, seed e bootstrap continuam comandos explícitos; o build não os executa. Os controles de cobrança permanecem fechados por padrão. A confirmação do envio depende da igualdade entre o commit local e a referência `refs/heads/main` devolvida pelo remoto.

Resultados dos comandos desta preparação: `.mastermind-work/evidence/integration-main_2026-12-01/results.json`. Logs completos locais em `C:/Users/Leonardo/.codex/visualizations/2026/11/16/01a1e1df-fad3-78a2-b40c-f816838512fd/nerlev-main-integration_2026-12-01/`.
