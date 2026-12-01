# Protótipo NerLev · Natal de Davi (v04)

23 de novembro de 2026. Dados confirmados aplicados sobre uma cópia da v03, que permanece intacta. A direção visual e a lógica de pedidos simulados da v03 foram preservadas. Continua a ser um protótipo: sem banco, pagamento real, envio de mensagens ou publicação.

## Abrir

```powershell
python -m http.server 4520 --bind 127.0.0.1 --directory docs/design/natal-davi_prototipo_2026-11-23_v04
```

Abrir `http://127.0.0.1:4520/#pt-p02--pais-PT`. Configuração `prototipo-natal-v04` em `.claude/launch.json`.

## Dados aplicados

- €10 por exemplar como preço final; quantidade de três exemplares resulta em €30.
- Pré-venda até 25/12/2026, interpretando o Natal informado pelo usuário no ano corrente. A disponibilidade para levantamento é comunicada separadamente, sem garantia de entrega até ao Natal.
- Fornecimento assegurado pelo vendedor, sem condição de meta mínima de vendas. Retirado o progresso de financiamento.
- Transporte até à igreja por conta da NerLev, sem portes ao comprador; levantamento por marcação após o aviso.
- Primeiro ponto: **Unanimis Setúbal, Estrada da Graça, 192, Setúbal**.
- Agendamento/atendimento: **baxhentech@gmail.com** e **WhatsApp +351 932 529 986**.
- Vendedor Baxhen, com razão social, CNPJ e endereço cadastral no Brasil. Esses campos são distintos do ponto português.
- Identificação do vendedor, produto, preço, oferta e disponibilidade preenchidos também na estrutura dos termos. Textos jurídicos ainda incompletos permanecem assinalados.
- Amazon continua apenas no percurso internacional; a escolha de país é independente do idioma. Não há informação de abastecimento ou custo interno neste protótipo.

Os dados públicos atualizados ficam em `js/launch-data.js`; os templates usam esses dados nos cartões, condições e contactos. A amostra e as artes não foram alteradas. A capa continua candidata, sem nova aprovação.

## Igrejas reais e cenários de teste

A lista normal oferece somente a Unanimis. Os pontos fictícios B/C e os pedidos de demonstração continuam disponíveis para testar bloqueios e permissões. Em **Notas e estados**, “Incluir pontos fictícios de teste” habilita a lista de teste; o cenário “Origem A + levantamento B” também a habilita. Desligar a opção ou recarregar a página devolve a lista real.

O identificador interno `ex-a` foi preservado apenas para compatibilidade dos pedidos do protótipo. A importação real usa os identificadores estáveis do [pacote de dados](../../launch/dados-e-backoffice_2026-11-23_v01/02-dados-iniciais.json), com uma única igreja e nenhum pedido fictício. A campanha real proposta é `/pt/igrejas/unanimis-setubal/natal`; no protótipo, `#pt-p18--c-unanimis-setubal--pais-PT`.

## Gestão e pendências

O [parecer técnico](../../launch/dados-e-backoffice_2026-11-23_v01/01-payload-e-cadastro-igrejas.md) recomenda Payload para igrejas, pontos, campanhas e configurações. O cadastro e as permissões estão especificados; o painel ainda não foi implementado, e o Payload não foi instalado.

O prestador de cobrança escolhido é o **Stripe**. Faltam configuração da conta e integração, faturação/impostos, regras de cancelamento/devolução/reembolso e não levantamento, disponibilidade física do lote, autenticação dos responsáveis, domínio remetente e destinos internacionais conferidos. Esses itens devem ser concluídos antes da cobrança pública. A v04 não equivale a aprovação final do design pelo usuário.

## Validação

Resultados e capturas em `evidencias/`. A validação desta versão cobre os dados novos e a preservação dos percursos essenciais; os detalhes constam em `evidencias/validacao.json`.
