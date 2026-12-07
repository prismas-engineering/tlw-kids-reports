# Kids Reports TLW: diagnóstico, perguntas para o Daniel e proposta de produto

> Documento para validação com o William, antes de qualquer código.
> Fontes: `CLAUDE.md`, `docs/conversas-daniel.md` (mensagens e áudios de 01 a 03/12/2026), os 5 relatórios em `referencias/relatorios/` (Gabriel KR1 jul/2026; Elisa, Isabel, Ayla e Enzo KR2 dez/2026), o PDF final do Gabriel, a planilha da BNCC, a planilha do gráfico e os prints dos certificados.
> Os exemplos citam alunos só pelo primeiro nome. Nenhum dado de `referencias/` deve sair do repositório privado.

## Decisões do William (06/12/2026)

- **Contexto:** é uma ajuda ao irmão, não um projeto pago da Prismas. Menor custo de infraestrutura e de manutenção possível, e nada que o William precise operar depois.
- **Aprovados:** o diagnóstico (o gargalo é o conteúdo individual; capa, gráfico e certificado ficam na última etapa), a hipótese dos dois papéis, o MVP "uma turma, um semestre, do preenchimento ao PDF" com piloto de uma teacher e as checagens automáticas antes de aprovar o texto.
- **Ajustes**, já incorporados abaixo:
  1. Arquitetura enxuta: um app Next.js, Postgres com Prisma, PDF numa rota com Playwright, um serviço no Railway mais o banco, e as regras num módulo puro de TS com Vitest (seção 4).
  2. Os tempos por etapa são hipóteses internas e não devem ser usados como argumento com o Daniel. As respostas dele substituem a tabela.
  3. IA: começar pelo modelo menor e mais barato e só subir se a qualidade não servir, mantendo a anonimização.
  4. Autenticação simples (link mágico ou Google) e dois papéis.
  5. Prazo: relatórios de julho de 2027. O William viaja de 23/04 a 12/05/2027, então a validação com o Daniel e com a teacher piloto fecha até meados de abril (seção 5).
  6. Mostrar o protótipo da ficha do aluno a uma teacher cedo, não só ao Daniel.

---

## 1. Diagnóstico

### 1.1 Como o relatório é montado (PDF do Gabriel, 11 páginas)

| Pág. | Conteúdo | Como entra no Word hoje |
|---|---|---|
| 1 | Capa: nome, mês/ano, horas, cubo do módulo, faixa com carimbo e régua de cubos | Tabela com texto e imagens trocadas à mão |
| 2 | Gráfico de horas (vermelho, verde e azul) | **Print** da aba do aluno na planilha (83 abas) |
| 2–3 | BNCC: os 6 direitos de aprendizagem | Texto fixo |
| 3 | Os 5 campos de experiência | Texto fixo |
| 4 | Características pessoais (≈30 opções) | **Print**. Só no relatório da Elisa é uma tabela de verdade, com caixas de seleção |
| 4 | Parágrafo "Baseamos as nossas estratégias…" | Texto fixo, **sempre no feminino** ("da aluna… ela esteve conosco"), inclusive no do Gabriel e no do Enzo |
| 5–7 | 5 tabelas BNCC, 32 itens com marcação I/D/C e a coluna "Proporcionar" | **5 prints** do Excel |
| 7 | Quanto ao entendimento do idioma (≈45 opções) | **Print** |
| 8 | Quanto à produção sonora (8 itens) | **Print** |
| 8 | Temas e Atividades (12 temas e 12 ações) | Tabela de verdade, **idêntica nos 5 relatórios** |
| 9–11 | Avaliação Geral: abertura fixa, de 3 a 12 parágrafos individuais e um fecho por módulo | Texto digitado |
| 11 | Assinaturas (Gabriela Catão – TLW e a teacher) | Imagens |
| — | Certificado (arquivo à parte) | Montado à mão |

### 1.2 O que é fixo, o que é da turma e o que é do aluno

| Seção | Fixo | Da turma | Do aluno | Esforço estimado por aluno* |
|---|---|---|---|---|
| Capa | layout | mês/ano | nome, horas (cubo, faixa e régua derivam das horas) | 3–5 min |
| Gráfico | rampa vermelha | — | entrada, horas, aproveitamento (azul) | 8–12 min (achar a aba, ajustar os intervalos, print, colar) |
| Direitos e campos BNCC | tudo | — | — | 0 |
| Características pessoais | lista de opções | — | ≈30 marcações | 4–7 min (marcar, print, colar) |
| 5 tabelas BNCC (32 itens) | descrições e "Proporcionar" | **qual tabela** (faixa etária) | 32 marcações I/D/C | 15–22 min (5–10 para decidir, 8–12 para print, recorte e colagem de 5 imagens) |
| Entendimento do idioma e produção sonora | lista de opções | — | ≈55 marcações | 6–9 min |
| Temas e Atividades | — | **deveria** ser por turma e semestre | — | ~1 min (hoje é copiado igual para todos) |
| Avaliação Geral | abertura de 3 parágrafos | texto do módulo (azul, verde ou vermelho) | 3–12 parágrafos sobre a criança | **20–45 min** |
| Revisão, PDF e certificado | — | — | conferência | 8–10 min |
| **Total** | | | | **≈65–110 min por aluno** |

\* **Hipóteses internas**, a partir do volume de conteúdo e do processo de print e colagem. Servem só para orientar a investigação: **não usar como argumento com o Daniel**. As respostas dele (seção 2) substituem esta tabela. Com cerca de 80 alunos, a hipótese dá algo como 85 a 145 horas por semestre.

### 1.3 O que os arquivos mostram (evidência de onde dói)

Os erros se concentram no conteúdo individual, não no layout:

1. **Texto de outra criança.** O relatório da Elisa chama a criança de "Bella" do começo ao fim e abre com "Prezada Beatriz". O texto foi reaproveitado de outro relatório e nunca foi trocado.
2. **Semestre errado.** O relatório da Ayla é o KR2 (dezembro), mas o texto diz "Durante o primeiro semestre de 2026" e "Para o segundo semestre, seria interessante…". O do Enzo (dezembro) diz "o resto do ano será repleto…".
3. **Parágrafo duplicado.** Na Elisa, o parágrafo "Lembro, contudo, que o envolvimento…" aparece duas vezes seguidas.
4. **Gênero.** O texto fixo está no feminino para todos ("da aluna", "ela esteve conosco"), inclusive nos relatórios do Gabriel e do Enzo. No da Isabel aparece "quando está cercado".
5. **Fecho do módulo que não combina com o aluno.** Ayla (600h, terminando o verde) e Isabel (400h) recebem o texto "Todo o módulo azul… Somente no módulo verde…", que é o fecho de quem está no azul.
6. **Nomes dos módulos inconsistentes.** No Gabriel, na Isabel e na Ayla aparecem azul = *Foundations* e verde = *Exploration*. Na Elisa aparecem *awareness*, *perception* e *understanding*. No Enzo, vermelho = *Growth*.
7. **Temas e Atividades genéricos.** A tabela é idêntica em julho e em dezembro, em todas as turmas (Halloween num relatório de julho). O texto da Ayla cita temas que não estão na tabela (Valentine's, St. Patrick's, Easter, 4th of July).
8. **Códigos da BNCC trocados.** A planilha que o Daniel mandou é a de crianças pequenas (4 a 5a11m, como ele disse no áudio 7), com as descrições oficiais de **EI03**, mas os códigos estão rotulados **EI02**. O mesmo rótulo errado aparece nos relatórios do Gabriel e do Enzo. Os da Ayla e da Isabel usam outra tabela, com as descrições verdadeiras de EI02 (crianças bem pequenas). Isso combina com a idade delas: a Ayla entrou em 2024, provavelmente no Berçário 2, e agora está no fim do Maternal 2. Ou seja, a faixa certa parece estar sendo usada, e o problema é só o rótulo. **Boa notícia:** os objetivos da BNCC são públicos. Dá para montar as 3 faixas a partir do documento oficial, e só a coluna "Proporcionar", que é da TLW, depende do Daniel.
9. **Formato misto.** Os checklists da Elisa são uma tabela de Word com caixas de seleção, e os dos outros são prints. Cada relatório tem 5 a 10 imagens coladas.

As marcações I/D/C e os checklists **variam de verdade entre os alunos** (comparei Ayla, Isabel e Enzo lado a lado). Não são cópia da turma. Então são cerca de 32 decisões de BNCC e 85 de checklist por criança: **mais de 9.000 marcações por semestre**.

### 1.4 Onde acho que está o gargalo

**O gargalo é o conteúdo individual, em duas camadas:**

1. **A Avaliação Geral é o maior bloco isolado (≈35–45% do tempo) e a origem dos erros mais graves.** É texto longo, pessoal e escrito sob prazo para 80 crianças. Os sinais (nome de outra criança, semestre errado, fecho de módulo trocado) mostram que, na prática, ela é escrita **copiando o relatório anterior ou o de outro aluno e editando por cima**. Isso é exatamente o trabalho que um rascunho bem alimentado elimina.
2. **Marcar e transportar as marcações (BNCC e checklists) é a segunda camada (≈30–40%).** Decidir I/D/C é rápido para quem conhece a criança. O tempo vai para **transportar**: marcar no Excel ou no Word, fazer 5 a 8 prints, recortar, colar e redimensionar, para cada aluno. É trabalho mecânico e 100% automatizável.

A capa, o gráfico e o certificado (o que o protótipo já resolve) somam ≈15–20% do tempo. É real, mas não é a dor principal.

**Ponto a confirmar, que muda o desenho:** *quem* faz cada parte. As conversas indicam **dois papéis**:
- **O Daniel monta.** "Eu os faço por etapas. Começo pela capa…", "Atualizamos no Excel, faço o print e colo no arquivo", "estou preparando os certificados". Quando ele descreve o trabalho dele, fala de capa, cubo, régua, gráfico e prints da BNCC.
- **As teachers escrevem.** Os textos falam em "orgulho para a professora" e "a professora faz explicações exclusivas", e o relatório é assinado pela teacher.

Isso refina a hipótese do William. **Para as teachers, o gargalo é a Avaliação Geral. Para o Daniel, é a montagem**, e a parte dela que o protótipo **não** cobre (os prints da BNCC e dos checklists) é a maior. O Daniel também nunca reclamou de escrever, o que reforça que a escrita não fica com ele. O produto precisa resolver as duas pontas. As perguntas 1 e 2 decidem qual vem primeiro.

---

## 2. Perguntas para levar ao Daniel

Curtas, para confirmar o gargalo e fechar as regras:

1. **Quem faz o quê?** Você disse que faz os relatórios "por etapas", começando pela capa. A Avaliação Geral é a teacher quem escreve? E as marcações da BNCC e dos checklists, quem decide e quem passa para o Excel? Quantas teachers são e quantos alunos cada uma tem?
2. **Quanto tempo, por aluno, em cada etapa?** Marcar BNCC, marcar checklists, escrever a avaliação, montar (prints, gráfico, capa), revisar e certificado. *Se pudesse eliminar uma só etapa, qual seria?*
3. **Como a avaliação é escrita hoje?** Do zero, a partir do relatório anterior da criança ou de um modelo? A teacher anota algo ao longo do semestre ou escreve tudo no fim?
4. **As marcações mudam de um semestre para o outro**, ou costumam ser copiadas do anterior e ajustadas?
5. **Quem revisa antes de enviar, e o que costuma pegar?** (Mostrar os casos "Bella" e "primeiro semestre" num relatório de dezembro.)
6. **Padrões oficiais:** confirmar que a tabela de crianças pequenas vale para o Pré 1 e o Pré 2 e a de crianças bem pequenas para os Maternais (e o que vale no Berçário 2), mandar as colunas "Proporcionar" das outras faixas, e definir os nomes oficiais dos módulos (*Foundations/Exploration/Growth* ou *awareness/perception/understanding*) e o texto padrão de cada um.
7. **Temas e Atividades** deveriam variar por turma e semestre?
8. **Entrega:** como o relatório chega aos pais (PDF por WhatsApp, impresso, reunião) e quantos dias há entre o fim do semestre e a entrega? Quem é a Gabriela Catão, que assina o relatório no lugar dele?

---

## 3. Proposta de produto

**Ideia central:** a teacher só registra o que só ela sabe (marcações e fatos sobre a criança). Todo o resto (texto fixo, gênero, módulo, gráfico, layout, PDF) a ferramenta faz sozinha.

### 3.1 Fluxo da teacher

**0. A coordenação prepara o semestre (uma vez).** Turmas, teachers e alunos (importados de planilha), a tabela BNCC de cada turma, os textos padrão de cada módulo e a lista de checklists. No semestre seguinte, tudo isso é herdado.

**1. Abrir a turma.** "Pré 1 · 2º semestre 2026", com a lista de alunos e o progresso de cada um (marcações, notas, avaliação, aprovado). A ação principal é **"Continuar de onde parei"**.

**2. Preencher o que é comum, uma vez.** Temas e Atividades da turma (pré-preenchidos do semestre anterior), o que a turma trabalhou no semestre (histórias TLW, datas comemorativas) e a teacher responsável. Isso entra em todos os relatórios da turma.

**3. Aluno por aluno, com poucos cliques.** Uma ficha por criança, com navegação "anterior/próximo":
- **BNCC:** os 32 itens com um seletor I · D · C por linha, **pré-preenchidos com a marcação do semestre anterior**. A teacher só mexe no que mudou, e a ficha mostra a evolução (I→D→C), que também pode entrar no relatório para os pais.
- **Checklists** como chips clicáveis (características, idioma, produção sonora).
- **Notas rápidas:** 3 a 6 tópicos curtos com fatos concretos ("gosta de Hello Kitty", "mais solta quando a amiga está junto", "dificuldade fonética também no português"). Pode ser digitado ou ditado.
- **Aproveitamento do semestre** (%), que alimenta a área azul do gráfico. Pode ser sugerido a partir das marcações, conforme a pendência 1 do `CLAUDE.md`.
- Atalhos de teclado e autosave. Meta: **3 a 5 minutos por aluno**.

**4. Rascunho da Avaliação Geral pela IA, com revisão da teacher.** Com um clique ("Gerar rascunho", por aluno ou para a turma toda), a IA escreve **só os parágrafos individuais**, a partir das marcações, das notas, do módulo, do gênero e da avaliação do semestre anterior. A abertura e o fecho do módulo vêm dos textos padrão, não da IA. A teacher edita direto no texto e aprova. Antes de aprovar, a ferramenta confere automaticamente: o nome e o apelido certos, o gênero, o semestre, o módulo e a ausência de nomes de outros alunos. É isso que evita o caso "Bella".

**5. Revisão da coordenação (opcional).** Uma fila de "prontos para revisão", com comentário e aprovação. O Daniel vê a turma inteira sem abrir 80 arquivos de Word.

**6. Gerar a turma de uma vez.** Relatório completo (capa, gráfico, BNCC e checklists como tabelas de verdade, Temas e Atividades, Avaliação Geral e assinaturas) e certificado, em **PDF vetorial**, um por aluno, mais um ZIP da turma. A capa, o gráfico e o certificado do protótipo entram aqui, nesta última etapa.

### 3.2 O que isso elimina

- Todos os prints e as colagens (BNCC, checklists, gráfico): 0 minutos.
- A planilha de 83 abas: o gráfico sai dos dados do aluno.
- Erros de nome, gênero, semestre e módulo: o texto fixo é gerado, e o texto da IA é conferido.
- Escrever do zero ou copiar de outra criança: a teacher parte de um rascunho com os fatos *dela* sobre *aquela* criança.

Hipótese interna, a medir no piloto: algo como **15–25 min por aluno**, dos quais a maior parte é a teacher lendo e ajustando a avaliação.

---

## 4. Arquitetura e stack (enxuta)

Diretriz: menor custo de infraestrutura e de manutenção, e nada que precise ser operado depois.

### 4.1 Visão geral

```
Um app Next.js (App Router, TypeScript), num único serviço do Railway
├─ app/                 telas: turma, ficha do aluno, avaliação e geração
├─ server actions       salvar marcações e notas, gerar rascunho, aprovar texto
├─ app/api/pdf/...      rota que gera o PDF com Playwright/Chromium
├─ src/domain/          regras puras em TS (cubos, jornada, projeção, gráfico, gênero, checagens), com Vitest
└─ src/report/          templates do relatório e do certificado (React → HTML), usados na prévia e no PDF
Postgres do Railway, com Prisma
```

- **Um serviço só**, com um Dockerfile baseado na imagem oficial do Playwright (que já traz o Chromium), mais o Postgres. Um ambiente só (produção). O desenvolvimento e os testes são locais, com dados fictícios.
- **Regras isoladas em `src/domain/`**, portadas do protótipo, que já foi validado contra a planilha do Daniel (os 4 alunos bateram). Não importam nada do Next nem do Prisma, então dá para crescer depois sem refatorar. Os testes (Vitest) ficam ali, porque é ali que um erro vira um relatório errado.
- **PDF vetorial gerado na hora, sem armazenamento.** O mesmo template serve para a prévia na tela, então o que a teacher vê é o que sai. Para a turma inteira, a tela chama a rota aluno por aluno, mostra o progresso e junta tudo num ZIP no navegador. Assim não há fila, nenhuma requisição fica longa e o servidor renderiza um PDF por vez (o Chromium usa algumas centenas de MB enquanto renderiza).
- **Imagens fixas** (cubos, logos, mascotes e assinaturas) ficam no repositório.
- **Autenticação:** Auth.js com link mágico por e-mail (um provedor de e-mail no plano gratuito, ex.: Resend), só para os e-mails que a coordenação cadastrou. Se todas as teachers tiverem conta Google, o login com Google dispensa até o provedor de e-mail. Dois papéis: coordenação (tudo) e teacher (as turmas dela).
- **Backup sem operação:** os PDFs entregues são o registro definitivo. No fim do semestre, a tela de geração também oferece um export da turma (JSON), que o Daniel guarda junto com os PDFs.
- **Custo esperado:** o plano Hobby do Railway (US$ 5/mês, com uso incluído) deve comportar o app e o banco com poucos usuários. A IA custa centavos por turma com um modelo pequeno.

**O que ficou de fora, e por quê:**

| Peça | Por que não precisa no MVP |
|---|---|
| Monorepo, API e worker separados | Um app só atende poucos usuários. As regras isoladas em `src/domain/` permitem separar depois, se precisar. |
| Fila (pg-boss, Redis) | A geração em lote é feita aluno a aluno pela tela. |
| S3 / armazenamento de arquivos | O PDF é gerado sob demanda e baixado na hora. |
| PostHog / analytics | O tempo por aluno no piloto sai de dois carimbos de data no banco (ficha aberta e ficha concluída). |
| Ambiente de staging | Testes locais com dados fictícios. |

Não vejo peça indispensável além das pedidas. O único ponto de atenção é a memória do Chromium, resolvido gerando um PDF por vez.

### 4.2 Modelo de dados (resumo)

`Escola` · `Usuario` (e-mail, papel) · `Turma` (série, ano, semestre, tabela BNCC, teacher) · `Aluno` (nome, apelido, gênero, nascimento) · `Matricula` (aluno × turma × semestre: horas, aproveitamento, início e fim da ficha) · `ItemBncc` (código, campo, faixa, descrição, proporcionar) · `MarcacaoBncc` (matrícula × item → I/D/C) · `ItemChecklist` / `RespostaChecklist` · `ConteudoTurma` (temas, ações, resumo do semestre) · `TextoPadrao` (abertura, fecho por módulo) · `Relatorio` (status, avaliação, data de aprovação).

O histórico por `Matricula` é o que permite pré-preencher o semestre seguinte e mostrar a evolução I→D→C.

### 4.3 IA do rascunho

> **Em espera (06/12/2026):** por decisão de custo, a IA fica desligada. A teacher começa de um texto montado a partir da ficha, sem IA, ou do zero, e a conferência automática continua valendo. O que está abaixo vale quando a IA for ligada (basta a chave no Railway).

- **Modelo:** começar pelo menor e mais barato, Claude Haiku 5.5 (`claude-haiku-5-5`), chamado pelo SDK oficial `@anthropic-ai/sdk` numa server action. O modelo fica na variável `AI_MODEL`. Se a qualidade não servir no teste com a teacher piloto, sobe para o Claude Sonnet 5.5 (`claude-sonnet-5-5`) sem mexer no código.
- **Saída estruturada** (`output_config.format` com JSON Schema): `{ paragrafos: [{ assunto, texto }], alertas: [] }`. A ferramenta monta o texto final com a abertura e o fecho padrão, e a IA nunca escreve as partes fixas.
- **Prompt:** guia de estilo da TLW e 3 a 5 avaliações aprovadas e anonimizadas como exemplo. Por aluno, entram só as marcações, as notas, o módulo, o gênero e o semestre.
- **Privacidade (dados de crianças, LGPD art. 14):** o aluno vai como `[ALUNO]`, sem sobrenome nem escola, e o nome é trocado depois, no servidor. Pelos termos comerciais da API, os dados não são usados para treinar modelos. O consentimento dos responsáveis fica no contrato da escola.
- **Checagens antes de aprovar** (em `src/domain/`, com testes): o nome e o apelido certos, nenhum nome de outro aluno da turma, a concordância de gênero, o semestre e o módulo coerentes com as horas.

---

## 5. MVP: a menor fatia que ataca a maior dor

**"Uma turma, um semestre, do preenchimento ao PDF", com piloto de uma teacher.**

**Entra:**
1. Cadastro mínimo: uma escola, os usuários (coordenação e teachers) e uma turma com alunos importados de CSV.
2. Ficha do aluno: BNCC (uma tabela, a da faixa confirmada) e os 3 checklists, com autosave e atalhos.
3. Notas rápidas e rascunho da Avaliação Geral pela IA, com edição e as checagens de nome, gênero, semestre e módulo.
4. Conteúdo comum da turma (Temas e Atividades) e textos padrão por módulo.
5. Geração do relatório completo e do certificado em PDF vetorial, por aluno e para a turma (ZIP montado no navegador), reaproveitando o layout do protótipo.

**Fica para depois:** a fila de revisão da coordenação (no MVP, o Daniel revisa pelos PDFs), o histórico e a evolução I→D→C (passam a existir a partir do 2º semestre de uso), as outras faixas da BNCC, várias escolas e mascotes, o envio aos pais e o ditado por voz.

**Se a resposta do Daniel mostrar que a dor é a montagem e não a escrita,** a ordem inverte: primeiro a ficha com as marcações e o PDF completo (itens 2, 4 e 5), e a IA (item 3) entra logo em seguida. O desenho não muda, só a sequência.

### Calendário

| Quando | O quê |
|---|---|
| Dez/2026 | Protótipo navegável das 3 telas, com dados fictícios. Mensagem com as perguntas ao Daniel. |
| Jan/2027 | Respostas do Daniel. Mostrar o protótipo ao Daniel **e a uma teacher**, que testa a ficha do aluno com as próprias mãos. Ajustar. |
| Fev–mar/2027 | Desenvolver o MVP. |
| **Até 15/04/2027** | **Validação ponta a ponta com o Daniel e a teacher piloto**: preencher alguns alunos e gerar os PDFs. Correções. |
| 23/04–12/05/2027 | William viajando. Sistema congelado, sem deploy. O Daniel cadastra a turma piloto. |
| Segunda quinzena de maio | Ajustes finais, se houver. |
| Junho/2027 | A teacher piloto preenche a turma. O Daniel revisa e gera os PDFs. |
| Julho/2027 | Entrega dos relatórios e dos certificados aos pais. |

**Como medimos o sucesso no piloto:** os minutos por aluno (dos carimbos de data da ficha), os erros encontrados na revisão (meta: zero de nome, gênero e semestre) e se a teacher prefere o novo fluxo ao Word.

---

## 6. Próximos passos (fluxo Prismas)

1. Mandar as perguntas ao Daniel (mensagem curta, para responder por áudio).
2. Protótipo navegável das 3 telas (turma, ficha do aluno e revisão da avaliação), com prints para o William validar. Depois, mostrar ao Daniel e a uma teacher.
3. Ajustar a ordem do MVP com as respostas do Daniel.
4. Desenvolver, fazer o code review com outro agente, escrever testes que testam de verdade, validar ponta a ponta (inclusive o visual do PDF), abrir o PR, fazer o deploy e o smoke test.
