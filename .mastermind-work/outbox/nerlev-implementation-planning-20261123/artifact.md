# Plano existente de implementacao NerLev

## Objetivo

Plano com9 fases,21 telas e34 entregas. Executar em blocos independentes apos fixar contratos: nucleo/infra, interface publica, operacao/persistencia, Stripe/notificacoes. Preservar quiz/B01 e documentos anteriores. Nao migrar banco compartilhado ou ativar cobranca sem configuracao e verificacao concretas.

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

# Backlog e validação da atualização NerLev

Sequência para executar o plano depois do aceite do design. Cada entrega deve incluir comportamento verificável e documentação atualizada. Este backlog ainda não está implementado. Os códigos servem para acompanhar dependências e dividir mudanças revisáveis.

## Backlog de implementação

| ID | Entrega | Dependência | Pronto quando |
| --- | --- | --- | --- |
| N01 | Fechar referência visual v04 e matriz país/idioma/edição | — | Aceite do usuário registrado, com os itens ainda pendentes discriminados |
| N02 | Conferir versões Next, React, Node, Payload e Netlify | — | Combinação fixada e build/rotas/quiz funcionando em ambiente separado |
| N03 | Provar isolamento Payload/Postgres | N02 | Migração restrita ao schema proposto, sem alterar objetos de outros produtos |
| N04 | Registrar ADR de gestão e atualizar mapa técnico | N01 a N03 | Limites CMS/operação e idiomas atuais documentados |
| N05 | Criar modelos de oferta, pedido e estados | N04 | Invariantes de preço, pagamento e entrega verificáveis sem depender da interface |
| N06 | Criar migrações operacionais e permissões | N05 | Nova base restaurável; dados de compradores inacessíveis ao papel anónimo |
| N07 | Configurar ambientes, variáveis e flags | N04 | Desenvolvimento/staging usam teste; produção tem abertura controlada e segredos separados |
| N08 | Integrar autenticação e perfis administrativos | N03, N06 | Administrador e responsável limitado ao ponto, com acesso revogável |
| N09 | Cadastrar igrejas e pontos | N08 | Criar/editar/publicar/suspender/arquivar e validar campos no servidor |
| N10 | Cadastrar campanhas e gerar ligação/QR | N09 | Uma campanha por cadastro, sem código manual por igreja e sem dados do comprador no link |
| N11 | Cadastrar oferta, vendedor e condições versionadas | N05, N08 | Oferta S01 de €10, mercado PT e prazo registrados; alterações não reescrevem pedidos |
| N12 | Importar Unanimis e dados reais | N09 a N11 | Apenas o ponto confirmado na base inicial; nenhum pedido/igreja de demonstração |
| N13 | Implementar layout, navegação e componentes públicos | N01, N02 | Design aplicado a 360/390/1440 px, teclado, menu, rodapé e país |
| N14 | Adicionar S01 ao catálogo e preservar B01 | N13 | Títulos/edições corretos, páginas e capa conferidas; links antigos funcionam |
| N15 | Implementar leitor de amostra | N14 | Páginas legíveis, modo texto e falhas recuperáveis sem registo obrigatório |
| N16 | Implementar ofertas por país e destino internacional | N10, N11, N14 | Portugal sem Amazon; exterior sem checkout NerLev; destino não conferido não é anunciado |
| N17 | Implementar interesse e confirmação | N06, N12, N13 | Persistência real, deduplicação, consentimento separado e recuperação segura |
| N18 | Implementar formulários de parceria e ajuda | N08, N13 | Solicitações duráveis, proteção contra abuso e fluxo de gestão definido |
| N19 | Implementar pedido e conversão do interesse | N05, N06, N12, N17 | Quantidade, ponto, origem e cópia comercial coerentes do início ao fim |
| N20 | Criar sessão Stripe por tentativa | N07, N19 | Duplo clique/timeout não duplicam sessão pagável; preço vem do servidor |
| N21 | Implementar entrada de eventos e sincronização | N20 | Assinatura, persistência, repetição e concorrência tratadas, com reconciliação |
| N22 | Implementar retorno do pagamento e acompanhamento | N19, N21 | Mesmo pedido/total/ponto; estados pendentes e falhas não geram falsas confirmações |
| N23 | Configurar domínio e mensagens transacionais | N07, N17, N19 | Remetente verificado, outbox com repetição segura e mensagens de teste conferidas |
| N24 | Implementar lotes e alocações | N12, N19, N21 | Quantidades pagas por ponto; recebimento e estoque alocado comprováveis |
| N25 | Implementar pedido pronto e código | N22 a N24 | Código só após pagamento e disponibilidade integral; aviso inclui agendamento correto |
| N26 | Implementar área de entregas | N08, N25 | Apenas ponto autorizado, baixa atómica única e histórico |
| N27 | Implementar exceções operacionais | N21, N24, N26 | Ponto suspenso, mudança autorizada, reembolso e correção não apagam histórico |
| N28 | Concluir PT/EN/ES/FR e metadados públicos | N13 a N18, N22 | Todas as chaves e conteúdos novos revistos, sem trocar edição pelo idioma |
| N29 | Corrigir consentimento e excluir dados privados da medição | N13, N22 | Sem SDK opcional antes da escolha e sem tokens/referências nas capturas |
| N30 | Implementar SEO, partilha e desempenho | N14 a N16, N28 | Sitemap/canonical/hreflang corretos, áreas privadas excluídas e amostra eficiente |
| N31 | Fechar textos e configuração comercial | N11, N22, N27 | Faturação, termos, privacidade, cancelamento e levantamento correspondem à operação |
| N32 | Ensaiar homologação e restauração | N01 a N31 | Critérios abaixo passam, com evidência e dados de teste isolados |
| N33 | Preparar produção e runbook | N32 | Conta/webhook/envios e procedimentos de recuperação conferidos |
| N34 | Publicar e abrir campanha | N33 | Revisão final concluída e abertura executada no escopo autorizado |

N13 a N15 podem avançar enquanto N08 a N12 são preparados, desde que consumam contratos de dados estáveis. N20 não substitui N21; a cobrança não abre com a confirmação ainda simulada.

## Cenários obrigatórios de homologação

| Cenário | Resultado exigido |
| --- | --- |
| PT + país não escolhido | História e amostra disponíveis; escolha de país antes da oferta local |
| EN/ES/FR + Portugal | Mesma pré-venda PT e edição portuguesa explícita; sem Amazon |
| PT + Brasil | Compra internacional conferida ou novidades; sem checkout, preço ou endereço de levantamento português |
| S01 e B01 | Campanha e preço próprios do S01; B01 preservado |
| Interesse repetido | Sem duplicar a demanda; marketing continua separado |
| Interesse de 3 convertido em compra de 3 | Pedido de três, total €30; intenção não conta como mais três vendas |
| Campanha de A e levantamento B | Origem A mantida; ponto B no pedido, Stripe, resultado e acompanhamento |
| Ponto suspenso no preenchimento | Criação de checkout bloqueada até resolver a escolha |
| Ponto suspenso depois de pagar | Pedido preservado, tratamento administrativo e comunicação; sem pagamento duplicado |
| Preço/quantidade adulterados no cliente | Servidor rejeita ou recalcula a partir da oferta válida |
| Duplo clique e timeout ao iniciar pagamento | Uma tentativa/sessão ativa recuperável, sem cobrança duplicada |
| Webhook inválido | Nenhuma transição de pedido ou entrega |
| Evento repetido, simultâneo ou fora de ordem | Uma aplicação de negócio; estado financeiro não regride |
| Pagou e fechou o navegador | Pedido confirmado por evento e recuperável por email |
| Pagamento pendente | Sem código; sem convite a pagar novamente enquanto incerto |
| Pagamento falhou ou sessão expirou | Tentativa encerrada corretamente; nova tentativa só após conferência |
| Reembolso/exceção | Estado financeiro sincronizado e entrega incompatível impedida |
| Pago sem livros no ponto | Acompanhamento mostra preparação, sem autorização para levantar |
| Lote recebido e pedido completo | Pedido pronto, código próprio e aviso/agendamento |
| Responsável de outro ponto | Sem dados pessoais do pedido e sem ação de entrega |
| Duas confirmações simultâneas de entrega | Uma baixa; segunda recebe estado já entregue |
| Falha de rede durante entrega | Nova consulta resolve o estado do servidor; não simular sucesso |
| Email indisponível | Compra/interesse preservados; tarefa repetível sem duplicar mensagens |
| Link perdido ou expirado | Recuperação neutra; referência sozinha não abre dados |
| Segunda igreja criada pelo painel | Aparece depois de publicada, sem alteração de código/deploy de conteúdo |
| Fecho da pré-venda | Não aceita novas compras; pedidos pagos, eventos e acompanhamento continuam |
| Exportação/restauração NerLev | Vínculos, pagamentos, acessos e entregas preservados sem dados de outros produtos |

Os pontos A/B são criados apenas na base de teste para essa validação. A abertura começa com a Unanimis real.

## Verificações técnicas

Usar os comandos existentes conforme a alteração: `pnpm typecheck`, `pnpm lint`, `pnpm translations:check`, `pnpm test`, `pnpm build` e os cenários pertinentes de `pnpm test:e2e`. As alterações de Next/Payload exigem também regressão do questionário, catálogo e idiomas existentes. Após as verificações passarem, repetir apenas quando uma mudança ou falha justificar.

Testes novos devem demonstrar riscos de negócio: concorrência, idempotência, autorização, valor, transições, isolamento e recuperação. Evitar testes que apenas repitam o texto ou espelhem componentes. Integração Stripe usa sandbox/modo de teste; testes não devem cobrar cartões reais ou escrever pedidos de demonstração na produção.

Conferência visual e funcional manual no navegador interno, conforme preferência do usuário. Guardar capturas dos estados relevantes e um relatório que distinga testes automatizados, revisão visual e itens ainda pendentes.

## Condições para abrir a cobrança

Design aceito; vendedor/atendimento corretos; termos/privacidade e configuração de faturação concluídos; conta Stripe pronta; preço e moeda conferidos; confirmação por evento validada; domínio remetente pronto; ponto e operação de entrega habilitados; código somente para pedido pronto; monitorização e recuperação ensaiadas.

A publicação pode ser dividida: site e amostra; interesse gratuito quando o tratamento dos dados estiver concluído; cobrança depois de toda a operação estar pronta. Essa divisão mantém a oferta honesta e permite começar a divulgação enquanto a integração financeira termina.

## Rotina depois da abertura

Leonardo/NerLev acompanha pedidos pagos, tentativas pendentes, exceções Stripe, emails falhados e quantidades por ponto. A igreja participa apenas do que foi combinado e com conta própria quando designada. A operação confirma produção/abastecimento e transporte; após recebimento, avisa e agenda o levantamento.

Se ocorrer falha de cobrança ou autorização, desativar novas compras pela configuração e manter acesso aos pedidos existentes. Reprocessar eventos e mensagens pelas filas duráveis; não editar “pago” manualmente para corrigir um problema de integração. Restaurar código e configuração sem desfazer destrutivamente as tabelas que já receberam compras.

## Preparação de publicação e handoff

Entregar instruções de cadastrar nova igreja, ativar/suspender ponto, gerar QR, preparar lote, confirmar disponibilidade, entregar por código e resolver falhas. Documentar as variáveis necessárias sem valores secretos, o processo de migração, o ambiente de teste e a forma de fechar a campanha.

Publicação e abertura não são executadas por este plano. A revisão final deve apresentar a versão concreta, os testes e as pendências resolvidas. A implementação não deve transformar uma recomendação de framework em aprovação de design, texto editorial ou livro.


## Limites

Registro de contexto e planejamento. Nenhum teste de aplicacao, integracao Stripe, migracao ou publicacao e declarado concluido por este artefato. Aprovar livros, capas ou ativar producao nao faz parte desta importacao.

## Verificacao

Hashes das entradas e skills conferidos pelo comando registrado no envelope. Evidencias anteriores sao citadas com sua proveniencia, sem simular nova execucao.
