# Kids Reports TLW: app

O produto descrito em `../docs/diagnostico-e-proposta.md`: um app Next.js só (App Router, TypeScript), Postgres com Prisma e PDF gerado no servidor com Playwright/Chromium.

**O que faz:**
- **Teacher:** abre a turma, preenche a ficha de cada aluno (BNCC I/D/C com a referência do semestre anterior, checklists, notas e aproveitamento, tudo com salvamento automático), começa a Avaliação Geral de um texto montado a partir da ficha (ou do zero, ou pela IA, se ligada), revisa com a conferência automática (nome, outros alunos, gênero, semestre e módulo) e aprova.
- **Relatórios:** relatório completo (capa, gráfico, BNCC, checklists, Temas e Atividades e Avaliação Geral) e certificado em PDF vetorial, por aluno ou da turma inteira num ZIP.
- **Coordenação:** cria turmas, importa alunos colando de uma planilha (com prévia), define a teacher, gerencia usuários, edita os textos padrão e o mascote do certificado.

## Rodar localmente

```bash
# Postgres local (uma vez)
docker run -d --name tlw-kids-pg -e POSTGRES_USER=tlw -e POSTGRES_PASSWORD=tlw -e POSTGRES_DB=kids -p 127.0.0.1:5442:5432 postgres:17-alpine

cp .env.example .env      # ajuste SESSION_SECRET e CHROMIUM_PATH (Edge ou Chrome instalado)
pnpm install
pnpm db:migrate           # cria as tabelas
pnpm db:seed              # turma fictícia "Pré 1 B" com 12 alunos
pnpm dev
```

Para entrar, use `ana@exemplo.com` (teacher) ou `coordenacao@exemplo.com` (coordenação). Sem `RESEND_API_KEY`, o link de acesso aparece no terminal do `pnpm dev`. Sem `ANTHROPIC_API_KEY`, a IA fica desligada: a avaliação começa de um texto montado a partir da ficha, sem custo.

## Testes

```bash
docker exec tlw-kids-pg psql -U tlw -d kids -c "CREATE DATABASE kids_test"   # uma vez
pnpm test
```

- `src/domain/*.test.ts`: regras puras (jornada, cubos, gráfico, checagens do texto, gênero, anonimização, importação).
- `src/server/*.test.ts`: integração com um Postgres de verdade (banco `kids_test`, recriado a cada execução): login por link, permissões, ficha, anonimização do que vai para a IA, aprovação com checagens no servidor e ações da coordenação.

## Estrutura

```
src/app/                      Telas e rotas (turmas, ficha, avaliação, PDFs, coordenação, login)
src/server/                   Banco, sessão, login, permissões, server actions e IA
src/report/                   HTML do relatório e do certificado, gráfico SVG e geração do PDF
src/domain/                   Regras puras em TS (sem Next nem banco), com testes
src/data/                     Catálogo BNCC, checklists, textos padrão e dados fictícios
prisma/                       Schema, migrações, seed fictício e script de usuário
```

## Produção (Railway)

Um serviço com o `Dockerfile` (imagem oficial do Playwright, que já traz o Chromium) e um Postgres. Ao subir, o container aplica as migrações (`prisma migrate deploy`) e inicia o app.

Variáveis: `DATABASE_URL`, `SESSION_SECRET` (aleatório, 32+ caracteres), `APP_URL`, `RESEND_API_KEY` e `EMAIL_FROM`. Em produção, o app recusa enviar o link de acesso sem `RESEND_API_KEY`.

IA (opcional, desligada por decisão de custo): `ANTHROPIC_API_KEY` liga o rascunho por IA; `AI_MODEL` escolhe o modelo (padrão `claude-haiku-5-5`); `IA_ATIVA=false` desliga mesmo com a chave.

Primeiro acesso da coordenação: defina `COORDENACAO_INICIAL_EMAIL` e `COORDENACAO_INICIAL_NOME` no serviço. Ao subir, o container cria esse usuário se o e-mail ainda não existir (nunca altera quem já existe). Os demais usuários são cadastrados pela tela da coordenação.

> Nunca use dados de `../referencias/` aqui: são de crianças reais. Seed e testes usam só dados fictícios.
