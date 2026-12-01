# Aprendizados da construção NerLev

## Patterns

Contratos de domínio e fronteiras de arquivos explícitas permitiram três frentes paralelas. Separar cadastros do CMS e transações de comércio evitou estados financeiros editáveis como conteúdo. Fonte de preço/condições no servidor, snapshots do pedido, inbox/outbox e entrega atómica limitaram os efeitos de repetição e falha de rede. Flags e ausência de integração mantêm a oferta fechada de forma verificável.

## Lessons

Conferir peers e engine antes de instalar CMS: a combinação inicial de Node/Next/React exigiu atualização local compatível. ESM corrigiu execução do CLI sem contornar classes internas. Migrações geradas precisam de revisão de nomes PostgreSQL e imports de tipo. O socket PGlite tem limite inicial de uma conexão; o fixture precisou de multiplexação para o pool do CMS, sem alterar produção.

Privacidade exige revisão dos defaults de SDK e permissões antigas: sobrescrever apenas a URL do evento não remove referrer e propriedades iniciais. A fronteira final de analytics agora reconstrói o payload permitido. Negar leitura de leads sem proteger consentimentos/sessões deixava relações expostas; toda a cadeia foi fechada e os casos de uso legados passaram pelo servidor. Origem de igreja precisa ser testada também em idioma, rodapé, cards e formulários, não só na CTA principal.

## Improvements

Manter testes de regressão de negócio para avisos obsoletos, tarefas esgotadas, permissões e navegação. Acrescentar ao próximo ciclo a homologação externa com conta de teste, transporte PostgREST, domínio remetente e restauração nativa do ambiente escolhido. Conservar os relatórios com limites da ferramenta: um teste serializado em memória não comprova concorrência multissessão nem recuperação de um provedor hospedado. Preferir preparar configurações concretas antes de propor a abertura comercial.

## Limitations

Estes aprendizados descrevem esta execução. Não foram publicados como mudança de método ou de skill global e não autorizam novos serviços, gastos, mensagens ou publicação. Configuração comercial/fiscal e aprovação editorial continuam dependentes de evidência própria. O catálogo de skills Mastermind estava vazio; o fluxo usou o fallback declarado e as instruções locais oficiais.
