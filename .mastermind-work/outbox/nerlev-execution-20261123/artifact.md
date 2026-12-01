# Construção local do lançamento NerLev

## Implementation

Aplicação Next integrada ao design v04: Natal de Davi, amostra, catálogo preservado, interesse gratuito, pré-venda Portugal, Stripe, acompanhamento e gestão por igreja. Payload gere cadastros/configurações; commerce gere transações e entrega. País e idioma independentes, edição portuguesa explícita e preço fixo EUR10. Integrações ausentes não geram sucesso fictício. Flags live permanecem falsas. O domínio público e o banco compartilhado não foram modificados.

## Files

Fonte e hashes de141 arquivos em `.mastermind-work/evidence/source-manifest.json`. Módulos `launch` e `commerce`, grupos de rotas frontend/Payload, três migrações de lançamento/privacidade, agendamento Netlify, scripts explícitos de CMS e testes. Assets copiados do protótipo com hashes preservados; nenhum livro ou arte original alterado. A arquitetura e a operação estão em `docs/launch/implementacao_2026-11-23_v01` e ADR-010.

## Verification

Tipos, lint, traduções e build passaram.90 testes unitários;130 verificações SQL com11 migrações, permissões e backup/restauração nativo PGlite;27 verificações CMS em localhost com cadastro/publicação/RBAC. Revisão no navegador interno de desktop/telemóvel, amostra, país, origem e cadastro de igreja persistido. Evidência consolidada em `.mastermind-work/evidence/final-checks.json`, sem dados reais de clientes. Achados de revisão corrigidos: origem descartada, estados financeiros, avisos de pronto obsoletos, recuperação de filas esgotadas, metadados automáticos de analytics e permissões legadas amplas.

## Limitations

Construção local para revisão, sem abertura comercial. Homologação externa Stripe/Supabase/PostgREST/Resend/Netlify e restauração de produção não executadas. Condições fiscais/comerciais, hora de fecho, disponibilidade física, responsáveis reais e destinos internacionais conferidos continuam requisitos de abertura. N17 não inclui edição histórica do interesse por ligação autenticada. Listagem de gestão limitada aos500 registros recentes. A matriz visual de todos os estados privados não foi percorrida. O último ajuste de links preserva estrutura/props e foi validado por testes de URL, lint, tipos e build após a revisão visual. Catálogo de skills Mastermind vazio: foram usadas instruções locais oficiais lidas e pinadas, sem simular um catálogo registrado.
