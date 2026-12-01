# Work Package: Registrar verification da construcao local NerLev com evidencias reais e limites de producao

## Objective
Registrar verification da construcao local NerLev com evidencias reais e limites de producao

## User Instruction
Nao simular provas externas, aprovacoes editoriais ou publicacao. Distinguir construcao local de abertura comercial.

## Expected Output
- **Artifact Type:** document
- **Artifact ID:** verification-report
- **Output Path:** .mastermind-work/outbox/nerlev-verification-20261123/artifact.md

### Required Sections
- `Checks`
- `Results`
- `Deviations`
- `Limitations`

## Context
- **Method:** 120x-plus@0.1.0
- **Flow Instance:** exec-1795466862002-wmfcyt
- **Node:** id-1795470693941-8my8vyv0
- **Scope:** default
- **Work Package ID:** nerlev-verification-20261123

## Instructions
1. Read the context manifest and skill lock files in this directory.
2. Produce the artifact as specified under Expected Output.
3. Write output to `.mastermind-work/outbox/<work-package-id>/artifact.md`.
4. Complete the Artifact Envelope with verification results.
5. Run `/mastermind-complete-work` when done.
6. Do NOT edit files under `.mastermind/` directly.

## Package Files
- `work-package.json` — This contract
- `prompt.md` — This prompt
- `context-manifest.json` — Context entries for the worker
- `skills.lock.json` — Exact skill versions to use
- `expected-output.schema.json` — Schema for the expected artifact
- `resume-instructions.md` — How to resume if interrupted

---
Work Package hash: `cdb9faeb420e303353e827d76d7571430a538ba578965d055e6144555a16050e`