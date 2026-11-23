# Protótipo NerLev · Natal de Davi (v03)

Data: 23 de novembro de 2026. Ajustes finais pedidos em
[`natal-davi_validacao-v02_2026-11-23_v01`](../natal-davi_validacao-v02_2026-11-23_v01/00-validacao.md).
A v02 fica intacta em [`natal-davi_prototipo_2026-11-23_v02`](../natal-davi_prototipo_2026-11-23_v02/README.md) e mantém toda a
direção visual e as regras descritas no seu README. Continua a ser protótipo: sem banco, cobrança, envio de mensagens nem publicação.

## Como abrir

```powershell
python -m http.server 4519 --bind 127.0.0.1 --directory docs/design/natal-davi_prototipo_2026-11-23_v03
```

Depois abrir `http://127.0.0.1:4519/`. No painel do Claude: configuração `prototipo-natal-v03` em `.claude/launch.json`
(`prototipo-natal-v02` continua na porta 4518 e `prototipo-natal` na 4517).

## 1. O mesmo pedido no acompanhamento e na entrega

- Nova fonte única de pedidos simulados em `js/orders.js`. A pré-venda cria o pedido (nome de quem levanta, quantidade, igreja,
  origem da campanha, interesse de onde veio) e o prestador simulado, P07, P19 e P20 leem e atualizam **esse mesmo registo**.
- Cada pedido recebe referência `P-DEMO-02NN` e código de levantamento `DEMO-XXXX-NN` próprios; códigos e referências não colidem
  entre si nem com os pedidos fixos.
- P19 mostra o código **do próprio pedido** apenas quando está pronto. Os estados de P19 no painel de revisão simulam a operação sobre
  o pedido em foco.
- P20 procura o código nessa fonte. A sessão representa um responsável autorizado de **um** ponto; muda-se só no painel de revisão
  (“Sessão da área de entregas: A ou B”). Não existe seletor público de pontos.
- Código de outro ponto: “Este código pertence a outro ponto de levantamento”, sem dados do pedido e sem ação de entrega.
- Confirmar a entrega marca o mesmo pedido como entregue (data, responsável). P19 passa a “Pedido entregue” e uma nova consulta em P20
  mostra “já foi entregue”. Falha de rede nunca marca entrega.
- Bloqueios mantidos com pedidos fixos próprios: pagamento pendente (`DEMO-R2PD-02`), produção em curso (`DEMO-A3PR-03`),
  cancelado/reembolsado (`DEMO-P6CA-06`), já entregue (`DEMO-C5EN-05`), código inválido. Outro ponto: `DEMO-L4BX-04` (igreja B).
- O painel de revisão lista os pedidos simulados e permite repô-los.

## 2. Campanha internacional sem instruções de levantamento

- P18 só mostra “Levantamento nesta igreja”, a sugestão de igreja e o “Como funciona” do levantamento com **Portugal** escolhido.
- Brasil e outros países: a igreja aparece apenas como origem (“Campanha divulgada por …”), com amostra, Amazon quando houver destino,
  novidades no país e ajuda.
- Sem país escolhido: a oferta pede o país antes de qualquer informação de levantamento.

## Outros acertos

- Barra de revisão e título identificam “Protótipo v03”.
- P19 entregue ou cancelado deixa de mostrar “Avisamos quando estiver pronto” e o pedido de mudança de igreja.

## Validação feita

Percurso pedido, automatizado num navegador sem interface (25/25):

1. Campanha A → interesse de 3 exemplares (Joana Demonstração) → compra a partir do interesse → levantamento na igreja B.
2. Nome, quantidade, igreja e referência iguais na revisão, no prestador simulado, em P07 e em P19.
3. Pago mas não pronto: sem código.
4. Pronto: código do próprio pedido.
5. Sessão A com esse código: “outro ponto”, sem dados nem ação.
6. Sessão B: Joana Demonstração, 3 exemplares, mesma referência.
7. Confirmar entrega: P20 e P19 do mesmo pedido em “Entregue”.
8. Nova consulta: “já foi entregue”, sem nova entrega.

Também: bloqueios (pendente, produção, cancelado, já entregue, inválido), unicidade de referências/códigos, P18 com Brasil, sem país,
Portugal e inglês + Brasil. Varrimento de todas as telas e estados em PT/EN com países por escolher, Portugal, Brasil e Suíça a 360,
390 e 1440 px: sem deslocamento horizontal, chaves em falta, erros de consola, controlos aninhados ou Amazon com Portugal.

Capturas em [`evidencias/`](evidencias): P18 Brasil (1440, 390, 360), P18 sem país (390), P19 pronto e entregue (390),
P20 sessão A “outro ponto” (390, 360), P20 sessão B encontrado e entregue (1440).

As artes do livro não foram alteradas e a capa continua candidata. A conferência real dos destinos Amazon continua pendente antes de
ativar o site; as restantes decisões pendentes estão em `#pt-revisao`.
