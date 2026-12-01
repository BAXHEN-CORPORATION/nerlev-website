# Dependencias e riscos do plano NerLev

## Objetivo

Verificacao de dependencias por metadados npm oficiais encontrou incompatibilidade do Node/Next atuais com Payload3.94.1. Mitigar com runtime portatil24.22.3 e Next16.4.6, sem alterar Node global. Fixar GraphQL16, pois latest17 nao satisfaz o peer do Payload. Isolar testes de banco e nao reutilizar permissao aberta de leads. Prazos comerciais em falta nao impedem construcao local; impedem abertura de cobranca. Resultado warn ate implementacao e testes reais.

## Entradas

- docs/launch/plano-atualizacao_2026-11-23_v01/00-plano-geral.md SHA256 e6a7629c6ebcd27a78517400de2ceaf2e726e8f7f767bc3239dbab36c291c776
- docs/launch/plano-atualizacao_2026-11-23_v01/01-paginas-e-painel.md SHA256 eee25e2310464a4ab85c3b0492deffd0a545bf033344704fc3804651122f318a
- docs/launch/plano-atualizacao_2026-11-23_v01/02-dados-stripe-e-operacao.md SHA256 738b80a9b21f2de509980ad93e414643e77906837af171de1e118bafac3c9930
- docs/launch/plano-atualizacao_2026-11-23_v01/03-backlog-e-validacao.md SHA256 38a0e197920fa756c3d6386eeabf1dedb3914e7c464a9d2bec40dd6e3431d3fb
- docs/launch/dados-e-backoffice_2026-11-23_v01/02-dados-iniciais.json SHA256 7c793a2874ed346ad8191f30be8370669ec416454708a718cf0f59cfda66eff5
- docs/design/natal-davi_prototipo_2026-11-23_v04/README.md SHA256 970fff7632ac31a331dbb35614492bcba82b9c837107916bfd5e529c836219e6
- docs/design/natal-davi_prototipo_2026-11-23_v04/evidencias/validacao.json SHA256 2764ce5ef244dc3a622b043af084c0ff1bb1924952838a2d2bcbc38792b6b41d
- .mastermind-work/evidence/user-build-authorization_2026-11-23.json SHA256 69ad04ffdd585519238b368699c9679d440e680c325c60eebbc78aae8ef3259d

## Resultado

Verificacao de dependencias por metadados npm oficiais encontrou incompatibilidade do Node/Next atuais com Payload3.94.1. Mitigar com runtime portatil24.22.3 e Next16.4.6, sem alterar Node global. Fixar GraphQL16, pois latest17 nao satisfaz o peer do Payload. Isolar testes de banco e nao reutilizar permissao aberta de leads. Prazos comerciais em falta nao impedem construcao local; impedem abertura de cobranca. Resultado warn ate implementacao e testes reais.

## Limites

Registro de contexto e planejamento. Nenhum teste de aplicacao, integracao Stripe, migracao ou publicacao e declarado concluido por este artefato. Aprovar livros, capas ou ativar producao nao faz parte desta importacao.

## Verificacao

Hashes das entradas e skills conferidos pelo comando registrado no envelope. Evidencias anteriores sao citadas com sua proveniencia, sem simular nova execucao.
