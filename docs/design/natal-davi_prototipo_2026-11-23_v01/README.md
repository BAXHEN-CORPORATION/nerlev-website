# Protótipo NerLev · Natal de Davi (v01)

Data: 23 de novembro de 2026. Protótipo navegável e responsivo feito a partir do pacote
[`natal-davi_2026-11-18_v01`](../natal-davi_2026-11-18_v01/00-leia-primeiro.md). É a entrega de design para aprovação:
não liga banco, pagamentos, email nem publicação. A implementação no site Next.js só começa depois da aprovação.

## Como abrir

Qualquer servidor estático na pasta funciona. Na raiz do repositório:

```powershell
python -m http.server 4517 --bind 127.0.0.1 --directory docs/design/natal-davi_prototipo_2026-11-23_v01
```

Depois abrir `http://127.0.0.1:4517/`. Também abre com duplo clique em `index.html` (as pranchas com molduras funcionam melhor pelo servidor).
A configuração `prototipo-natal` em `.claude/launch.json` faz o mesmo no painel de pré-visualização do Claude.

## O que está no protótipo

- **P01–P17** completos em português (PT-PT) e inglês, desktop 1440 px e telemóvel 390/360 px, com o mesmo código responsivo.
- **Barra do protótipo** (topo, grafite): idioma, pré-venda aberta/fechada, índice de telas, pranchas e o painel **Notas e estados**.
  Nada dessa camada faz parte do site público.
- **Painel de observações** por tela: rota proposta por idioma, estados clicáveis, decisões de design, conteúdo a confirmar e a decisão da capa.
- **Índice de telas** (`#pt-telas`), **Componentes** (`#pt-componentes`), **Pranchas 1440/390/360** (`#pt-pranchas--p-p02`) e
  **Decisões pendentes e alterações** (`#pt-revisao`).
- Percursos funcionais: amostra (dupla, página, texto, ampliação, fim), reserva gratuita → confirmação, pré-venda → ecrã do prestador
  anotado → resultado do pagamento (5 regressos), pedidos de instituições, ajuda, questionário → resultado, cookies, menu móvel.
- Simulações no painel: falha de rede nos envios, imagens a carregar, aviso de cookies.

Ligações diretas a estados seguem o formato `#<idioma>-<tela>--st-<estado>`, por exemplo `#pt-p07--st-pending` ou `#en-p04--st-errors`.

## Conteúdo e regras respeitadas

- Capa candidata (selo à direita) em todo o percurso; a aprovada v01 só aparece no painel de revisão.
- Amostra = duplas 1–3 (páginas 4–9), imagens reais redimensionadas para web, sem alteração da arte. Transcrição literal por página.
- Nenhum preço além da referência de 10 €, nenhum prazo de entrega, NIF, email público, depoimento, parceiro ou número de vendas.
  O que falta aparece como marcação tracejada **A confirmar**, no lugar que vai ocupar.
- Cinco dias úteis sempre descritos como impressão após liberação, com envio à parte.
- Formulários só para adultos, sem dados de crianças; novidades sempre desmarcadas e separadas do pedido.
- Questionário: as 7 perguntas, opções, pesos e temas foram copiados do código atual (`src/modules/quiz/definitions/v1`) sem alterações.
- Dados de demonstração identificados: `familia@example.com`, referências `R-DEMO`, `P-DEMO`, `I-DEMO`, `M-DEMO`.

## Idiomas

- `locales/pt.js` é a referência; `locales/en.js` tem as mesmas chaves (verificado). Cada ficheiro define `meta`, `routes` (rotas públicas propostas) e `t` (textos).
- **Acrescentar um idioma:** copiar `locales/en.js`, traduzir `t`, ajustar `meta` (código, `htmlLang`, `intl`) e `routes`, e carregar o ficheiro em `index.html`.
  Chaves em falta caem para o português e aparecem como aviso na consola. O questionário precisa também dos textos nesse idioma em `js/quiz-data.js`
  (o site atual já tem ES e FR).
- A interface EN apresenta a **edição portuguesa** do livro, com nota explícita. O título inglês do S01 fica marcado como a confirmar.
- A estrutura de textos por chave foi pensada para passar diretamente para `src/lib/i18n/messages/*.json` (next-intl) na implementação.

## Estrutura

| Caminho | Conteúdo |
| --- | --- |
| `index.html` | Página única do protótipo |
| `css/nerlev.css` | Sistema visual (tokens, componentes, adaptação 1440 → 360) |
| `css/prototipo.css` | Camada de revisão e marcações “a confirmar” |
| `js/core.js` | Idiomas, rotas no hash, estado, ícones |
| `js/data.js`, `js/quiz-data.js` | Livros, amostra, transcrição, questionário existente |
| `js/ui.js` | Componentes reutilizáveis |
| `js/pages-a.js`, `js/pages-b.js` | P01–P07 e P08–P17 |
| `js/proto.js` | Painel de revisão, índice, componentes, pranchas, decisões |
| `js/main.js` | Render, ações, foco, teclado e diálogos |
| `assets/` | Derivados web (capa, duplas, logo original, ícone reduzido) |

## Decisões pendentes (resumo)

A lista completa, com as alterações em relação ao brief, está em `#pt-revisao`. As principais:

1. Capa final do S01 (candidata com selo à direita ou aprovada v01).
2. Recorte da amostra (duplas 1–3).
3. Preço final, impostos, portes, regiões de entrega e recolha.
4. Prestador de pagamentos, vendedor, NIF/morada e contacto público.
5. Modelo da campanha, meta, prazo, cancelamento e reembolso; calendário completo da gráfica e da entrega.
6. Publicação do progresso de financiamento.
7. Textos jurídicos finais (termos e privacidade).
8. Título e edição inglesa do S01; dados e capa EN do B01.
9. Rotas traduzidas em EN e o texto PT-BR do questionário.
