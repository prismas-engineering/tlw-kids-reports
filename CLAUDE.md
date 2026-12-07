# TLW Kids Reports

Ferramenta para a **TLW – The Learning Way** (escola de imersão em inglês na Educação Infantil, do Daniel Adour, irmão do William) gerar os **Kids Reports** semestrais e os **certificados de conclusão de módulo**, que hoje são montados à mão no Word.

Stakeholder: William Lucas. Usuários: Daniel Adour (monta e revisa) e as teachers da TLW (preenchem e escrevem).

## Status e decisões (dez/2026)

- **É uma ajuda do William ao irmão, não um projeto pago da Prismas.** Tudo deve ter o menor custo de infraestrutura e de manutenção possível, e nada que o William precise ficar operando depois.
- **Arquitetura enxuta:** um app Next.js só (App Router, com server actions ou route handlers), Postgres com Prisma e o PDF gerado numa rota com Playwright/Chromium. Deploy no Railway, num serviço só, mais o banco. **Sem** monorepo, worker, fila, S3 ou analytics no MVP. As regras de negócio ficam num módulo puro de TypeScript, com testes (Vitest). Qualquer peça a mais precisa de justificativa ao William.
- **IA em espera (dez/2026):** o William não quer custo de IA por enquanto. Sem `ANTHROPIC_API_KEY`, a Avaliação Geral começa de um texto montado a partir da ficha (`src/domain/modeloAvaliacao.ts`, sem custo) ou do zero; a conferência automática continua valendo. Para ligar a IA no futuro: configurar a chave no Railway (modelo em `AI_MODEL`, padrão Claude Haiku 5.5; `IA_ATIVA=false` desliga mesmo com chave). A anonimização dos nomes antes do envio já está pronta.
- **Autenticação:** a mais simples possível para poucos usuários (link mágico por e-mail ou login com Google). Dois papéis bastam: coordenação e teacher.
- **MVP aprovado:** "uma turma, um semestre, do preenchimento ao PDF", com piloto de uma teacher. Inclui as checagens automáticas de nome, gênero, semestre e módulo antes de aprovar o texto.
- **Prazo:** o alvo são os relatórios de **julho de 2027**. O William viaja de **23/04 a 12/05/2027**, então a validação com o Daniel e com a teacher piloto tem que acontecer **até meados de abril**, e o protótipo das telas antes disso.
- **Validar com uma teacher cedo:** o plano depende de elas aceitarem preencher num sistema novo. O protótipo da ficha do aluno deve ser mostrado a uma teacher, não só ao Daniel.
- Os tempos por etapa em `docs/diagnostico-e-proposta.md` são **hipóteses internas**. Não use esses números como argumento com o Daniel; as respostas dele substituem a tabela.

## Diagnóstico (resumo)

O diagnóstico completo, a proposta de produto e o MVP estão em **`docs/diagnostico-e-proposta.md`**. Leia também **`docs/conversas-daniel.md`**, com as mensagens e as transcrições dos áudios do Daniel, na íntegra.

- O relatório tem ~11 páginas: capa, gráfico, direitos e campos da BNCC (texto fixo), características pessoais, 5 tabelas BNCC (32 itens I/D/C), entendimento do idioma, produção sonora, Temas e Atividades, Avaliação Geral e assinaturas. O certificado é um arquivo à parte.
- Quase tudo o que é personalizado entra no Word **como print**: as tabelas da BNCC, os checklists e o gráfico. O gráfico vem de uma planilha com **83 abas (uma por aluno)** que o próprio Daniel não lembra mais como montou.
- **O gargalo está no conteúdo individual**, não no layout. A capa, o gráfico e o certificado (o que o protótipo já resolve) ficam na última etapa do produto.
- **Dois papéis (hipótese aprovada):** o Daniel **monta** ("eu os faço por etapas, começo pela capa", "atualizo no Excel, faço o print e colo") e as teachers **escrevem** a Avaliação Geral. Para as teachers, a dor é escrever. Para o Daniel, é montar, principalmente os prints da BNCC e dos checklists. A resposta do Daniel às perguntas 1 e 2 (abaixo) decide a ordem do MVP.
- As marcações I/D/C e os checklists variam de verdade entre os alunos (≈32 + ≈85 marcações por criança).

### Achados nos arquivos de `referencias/`

- **Textos copiados entre relatórios.** Há texto de outra criança (outro nome e outro responsável), semestre errado em relatório de dezembro e parágrafo duplicado. Não cite esses casos ao Daniel.
- **Texto fixo no feminino para todos** ("da aluna", "ela esteve conosco"), inclusive nos relatórios de meninos.
- **Fecho do módulo que não combina com o aluno:** alunos de 400h e 600h recebem o texto de quem está no módulo azul.
- **Nomes de módulo inconsistentes:** azul = *Foundations* / *awareness*; verde = *Exploration* / *perception*; vermelho = *Growth* / *understanding*. Falta definir os nomes oficiais.
- **BNCC (EI02/EI03):** a planilha recebida é a de crianças pequenas (4 a 5a11m) e tem as descrições oficiais de **EI03**, mas os códigos estão rotulados **EI02**. Alguns relatórios usam outra tabela, com as descrições verdadeiras de EI02 (crianças bem pequenas), o que parece coerente com a idade dos alunos. Os objetivos da BNCC são públicos; só a coluna "Proporcionar", que é da TLW, depende do Daniel.
- **Temas e Atividades** são idênticos em todos os relatórios, em julho e em dezembro (inclui Halloween num relatório de julho).
- **Assinaturas do relatório:** "Gabriela Catão – TLW – The Learning Way" e a teacher. No certificado, assina o Daniel. Falta confirmar quem é a Gabriela e quem deve assinar cada documento.

## Regras de negócio (confirmadas com o Daniel)

**Jornada e módulos**
- O método vai do **Berçário 2 (18 meses) ao fim do Pré 2 (6 anos)**: 5 turmas (Berçário 2, Maternal 1, Maternal 2, Pré 1, Pré 2) com 2 semestres cada, ou seja, 10 semestres.
- **1 semestre = 1 módulo = 100 horas.** O total possível é 1.000 horas.
- O relatório e o certificado são entregues **na conclusão do módulo**: julho (1º semestre) ou dezembro (2º semestre).
- As horas da capa e do certificado são as **horas concluídas**, e o cubo mostra o **módulo que o aluno acabou de concluir**.

**Cubos (como as faixas do judô)**
| Horas | Módulo | Cubo |
|---|---|---|
| 100 / 200 / 300 | 1–3 | azul claro / médio / completo |
| 400 / 500 / 600 | 4–6 | verde claro / médio / completo |
| 700 / 800 / 900 | 7–9 | vermelho claro / médio / completo |
| 1000 | 10 | logo completa (azul, verde e vermelho) |

- O cubo, a cor da faixa atrás do carimbo da capa, a régua de cubos e o "Nth semester" do certificado **derivam só das horas**.
- No certificado, a cor (faixa, título e horas) segue a família (azul, verde ou vermelho). Na capa, a faixa usa o tom do módulo (claro, médio ou escuro).

**Ponto da jornada e projeção** (validado contra a planilha do Daniel: os 4 alunos de referência bateram)
- `ponto_atual = 2 × índice_turma + semestre` (0 = início do Berçário 2; 10 = fim do Pré 2)
- `ponto_entrada = ponto_atual − horas/100` (se for menor que 0, os dados estão inconsistentes)
- `projeção = horas + 100 × (10 − ponto_atual)`: as horas que o aluno terá ao concluir o Pré 2.

**Gráfico (página 2), o item que o Daniel considera mais importante.** Ele serve para equilibrar as expectativas dos pais: quem entra aos 18 meses aproveita o método inteiro, e quem entra aos 5 anos recebe muito menos.
- **Vermelho**: o método TLW completo, uma rampa de 0 a 1.000h.
- **Verde**: a jornada do aluno, da entrada até a projeção no fim do Pré 2.
- **Azul**: o aproveitamento do aluno (engajamento e participação).
- **Achado:** na planilha atual, o azul é digitado à mão e copiado entre alunos. São só 35 curvas diferentes para 83 alunos, e uma mesma curva aparece em 16 deles. Nos protótipos, o azul vem de um **% de aproveitamento por semestre**, e a área azul é a soma acumulada de `100h × %` de cada semestre.

**BNCC**
- Existem três faixas etárias: bebês (EI01), crianças bem pequenas (EI02) e crianças pequenas (EI03). A faixa pode ser deduzida da turma ou da data de nascimento; a correspondência turma → faixa ainda precisa ser confirmada.
- As tabelas dos 5 campos de experiência usam a marcação I / D / C (Iniciada, em Desenvolvimento, Consolidada), com a coluna "Proporcionar" da TLW.

**Certificado**
- Assinaturas: "Daniel Adour – TLW – The Learning Way" e "{teacher} – Teacher".
- O mascote no canto inferior esquerdo varia: coruja, pássaro vermelho ou pássaro azul. Provavelmente depende da escola parceira; **a confirmar**.

## O que já existe

0. **`produto/`**: o MVP (Next.js 16 + Prisma 7 + Postgres + Playwright). Ficha do aluno com salvamento automático, rascunho da Avaliação Geral por IA com anonimização e conferência no servidor, PDF vetorial do relatório completo e do certificado (por aluno e em ZIP), área da coordenação (turmas, importação de alunos, usuários, textos padrão) e login por link mágico. Como rodar, testar e publicar: `produto/README.md`. Regras puras em `produto/src/domain/`, com testes; integração com Postgres real em `produto/src/server/*.test.ts`.
1. **`prototipo-web/`**: protótipo da capa, do gráfico e do certificado, publicado como artifact no claude.ai (https://claude.ai/artifact/JEjEYSoCApWCD2rq7nifUL).
   - Página única e autocontida. Formulário do aluno, prévia ao vivo em três abas (Capa, Gráfico, Certificado) e download em PDF (html2canvas + jsPDF, via capability `downloads` do artifact).
   - Botões com 4 exemplos (Elisa 200h, Isabel 400h, Ayla 600h, Enzo 800h), com **aproveitamentos ilustrativos**.
   - Valida as inconsistências (ex.: 1.000h no Pré 1) e bloqueia o download.
   - Fonte: `page.html` + `assets/`. Rode `python3 build.py` para gerar o `index.html` com as imagens embutidas.
   - Também publicado no Railway (workspace Prismas Engineering, projeto "TLW Kids Reports", serviço `prototipo-web`): https://prototipo-web-production-cff4796d.up.railway.app. A URL é pública (com `noindex`), e os exemplos mostram os nomes reais dos alunos. Para republicar, rode `python3 build.py` e depois `railway up --service prototipo-web`, dentro de `prototipo-web/`. O `Dockerfile` (Caddy) e o `.railwayignore` enviam só o `index.html`.
2. **`prototipo-python/`**: o primeiro protótipo, um script (planilha `alunos.xlsx` → PDFs via Playwright). Serve só de referência para as regras e os templates; **não é o caminho do produto**.
3. **`docs/`**: `conversas-daniel.md` (o que o Daniel escreveu e falou) e `diagnostico-e-proposta.md` (diagnóstico, proposta, arquitetura e MVP).
4. **`referencias/`**:
   - Os .docx/.pdf originais (Gabriel 300h; Elisa, Isabel, Ayla e Enzo, KR2 2026).
   - A planilha atual do gráfico e a planilha BNCC.
   - Prints dos certificados atuais.
   - As imagens extraídas do .docx: os 10 cubos, o carimbo e os logos.

> ⚠️ `referencias/` contém dados reais de crianças (nomes e avaliações). O repositório deve ser **privado**, e esses dados nunca podem ir para ambientes públicos, seeds de desenvolvimento, testes ou protótipos. Use sempre dados fictícios nesses casos.
>
> **Exceção decidida pelo William (dez/2026):** a produção (Railway, protegida por login) recebeu uma carga única dos dados reais, para o Daniel ver o sistema com os próprios alunos: os 79 alunos da planilha antiga (só o nome; gênero em branco) e as 3 turmas e 5 matrículas dos relatórios (horas, Avaliação Geral como rascunho e os checklists que eram tabela). A carga roda por `produto/prisma/carga-real.ts` a partir de um `carga-real.json` gerado dos `referencias/`, que **nunca entra no Git** e é removido do deploy depois da carga. A turma do Gabriel (1º sem/2026) foi criada como "Pré 1 (série a confirmar)".

## Limitações conhecidas do protótipo

- Não guarda alunos nem histórico. Cada relatório é digitado do zero.
- Cobre só a capa, o gráfico e o certificado. As tabelas BNCC, os checklists, os Temas e Atividades e a Avaliação Geral ainda ficam no Word.
- Os PDFs são imagens (rasterizados pelo html2canvas). O texto não é selecionável.
- As fontes são aproximações: Barlow Condensed no lugar da Frutiger 57 Condensed, Fredoka nos títulos do certificado. Os mascotes foram recortados de prints em baixa resolução.
- O gráfico era 3D no original e virou 2D plano, com as turmas no eixo. É uma sugestão; o Daniel ainda não validou.

## Perguntas em aberto para o Daniel

1. **Quem faz o quê:** quem decide e lança as marcações (BNCC e checklists), quem escreve a Avaliação Geral, quem monta e quem revisa. Quantas teachers e quantos alunos por teacher.
2. **Onde vai o tempo:** quanto leva cada etapa por aluno e qual ele eliminaria primeiro. (Define a ordem do MVP.)
3. Como a teacher escreve a avaliação hoje (do zero, a partir do relatório anterior, de um modelo, com anotações ao longo do semestre).
4. Se as marcações mudam muito de um semestre para o outro.
5. Padrões: qual tabela BNCC vale para cada turma, as colunas "Proporcionar" das outras faixas, os nomes oficiais dos módulos e o texto padrão de cada um, e se os Temas e Atividades variam por turma.
6. Entrega e assinaturas: como o relatório chega aos pais, o prazo, quem é a Gabriela Catão e quem assina cada documento.
7. **Como medir o aproveitamento (azul):** nota da teacher por semestre, cálculo a partir das marcações e dos checklists, ou as duas coisas.
8. Se o mascote do certificado depende da escola, e quais são as escolas (a planilha concentra tudo na Corujinha).
9. Os arquivos originais de logo, mascotes e fontes, em alta resolução.
10. A validação visual do gráfico 2D e do novo layout da capa (régua com 10 cubos e horas embaixo).

## Como trabalhar neste projeto

Siga o fluxo padrão da Prismas: definir a feature e validar com o William → protótipo/print da tela e validar → desenvolver → code review por outro agente → testes que testam de verdade → rodar local e validar ponta a ponta, inclusive o visual → commit/push/PR → validar o deploy e fazer o smoke test.

Os textos de interface devem soar profissionais e polidos. Em cada tela, deixe clara a ação principal e confira a hierarquia sem rolar.
