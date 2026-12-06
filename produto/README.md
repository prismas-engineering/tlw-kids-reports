# Kids Reports TLW: app

Base do produto descrito em `../docs/diagnostico-e-proposta.md`: um app Next.js só (App Router, TypeScript).

**Estado atual: protótipo navegável das 3 telas, sem backend.** Os dados são fictícios (`src/data/turma-exemplo.ts`) e nada é salvo: recarregar a página volta ao estado inicial. Os textos do rascunho da avaliação são simulados; ainda não há chamada de IA.

## Rodar

```bash
pnpm install
pnpm dev        # http://localhost:3000 → abre a turma Pré 1 B
pnpm build      # build de produção
pnpm lint
```

## Estrutura

```
src/app/turmas/[turma]/                      Tela 1: turma
src/app/turmas/[turma]/alunos/[aluno]/       Tela 2: ficha do aluno (BNCC e checklists)
src/app/turmas/[turma]/alunos/[aluno]/avaliacao/   Tela 3: revisão da Avaliação Geral
src/components/                              Cabeçalho do aluno (navegação e etapas)
src/domain/                                  Regras puras em TS (módulo/cubo, checagens do texto)
src/data/                                    BNCC (EI03), checklists e a turma fictícia
```

`src/domain/` não importa nada do Next nem do React: é onde as regras de negócio vão crescer, com testes (Vitest).

> Nunca use dados de `../referencias/` aqui. Eles são de crianças reais.
