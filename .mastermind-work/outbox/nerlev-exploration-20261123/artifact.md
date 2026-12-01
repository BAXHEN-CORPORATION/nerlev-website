# Base existente e prova tecnica requerida

## Objetivo

Auditoria de leitura: Next16.3.6, React19.2.8, Node24.16.0 e quatro idiomas. Aplicacao contem B01, quiz/leads e redirect Amazon; nao contem S01, CMS ou Stripe. Payload3.94.1 exige Next>=16.4.5 e Node24.22.3 no ramo24; @payloadcms/ui exige React19.2.9 na serie19.2. Node portatil24.22.3 foi baixado do nodejs.org e validado por SHA256, sem mudar o global. Selecionar Next16.4.6, React/ReactDOM19.2.9, Payload3.94.1 e GraphQL16.15.0. Rever leads com permissao anon ampla, analytics com query strings, remetente sandbox e E2E que escrevem no banco compartilhado. Nao executar esses E2E contra producao.

## Entradas

- docs/launch/plano-atualizacao_2026-11-23_v01/00-plano-geral.md SHA256 e6a7629c6ebcd27a78517400de2ceaf2e726e8f7f767bc3239dbab36c291c776
- docs/launch/plano-atualizacao_2026-11-23_v01/01-paginas-e-painel.md SHA256 eee25e2310464a4ab85c3b0492deffd0a545bf033344704fc3804651122f318a
- docs/launch/plano-atualizacao_2026-11-23_v01/02-dados-stripe-e-operacao.md SHA256 738b80a9b21f2de509980ad93e414643e77906837af171de1e118bafac3c9930
- docs/launch/plano-atualizacao_2026-11-23_v01/03-backlog-e-validacao.md SHA256 38a0e197920fa756c3d6386eeabf1dedb3914e7c464a9d2bec40dd6e3431d3fb
- docs/launch/dados-e-backoffice_2026-11-23_v01/02-dados-iniciais.json SHA256 7c793a2874ed346ad8191f30be8370669ec416454708a718cf0f59cfda66eff5
- docs/design/natal-davi_prototipo_2026-11-23_v04/README.md SHA256 970fff7632ac31a331dbb35614492bcba82b9c837107916bfd5e529c836219e6
- docs/design/natal-davi_prototipo_2026-11-23_v04/evidencias/validacao.json SHA256 2764ce5ef244dc3a622b043af084c0ff1bb1924952838a2d2bcbc38792b6b41d

## Resultado

Auditoria de leitura: Next16.3.6, React19.2.8, Node24.16.0 e quatro idiomas. Aplicacao contem B01, quiz/leads e redirect Amazon; nao contem S01, CMS ou Stripe. Payload3.94.1 exige Next>=16.4.5 e Node24.22.3 no ramo24; @payloadcms/ui exige React19.2.9 na serie19.2. Node portatil24.22.3 foi baixado do nodejs.org e validado por SHA256, sem mudar o global. Selecionar Next16.4.6, React/ReactDOM19.2.9, Payload3.94.1 e GraphQL16.15.0. Rever leads com permissao anon ampla, analytics com query strings, remetente sandbox e E2E que escrevem no banco compartilhado. Nao executar esses E2E contra producao.

## Limites

Registro de contexto e planejamento. Nenhum teste de aplicacao, integracao Stripe, migracao ou publicacao e declarado concluido por este artefato. Aprovar livros, capas ou ativar producao nao faz parte desta importacao.

## Verificacao

Hashes das entradas e skills conferidos pelo comando registrado no envelope. Evidencias anteriores sao citadas com sua proveniencia, sem simular nova execucao.
