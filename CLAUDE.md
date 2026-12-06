# TLW Kids Reports

Ferramenta para a **TLW – The Learning Way** (escola de imersão em inglês na Educação Infantil, do Daniel Adour, irmão do William) gerar automaticamente os **Kids Reports** semestrais e os **certificados de conclusão de módulo**, que hoje são montados à mão no Word.

Projeto da Prismas. Stakeholder: William Lucas. Usuário final: Daniel Adour e as teachers da TLW.

## O problema

- Cada aluno recebe, a cada semestre, um Kids Report (.docx → PDF, ~11 páginas) e um certificado.
- Quase tudo o que é personalizado entra no Word **como print**: as tabelas da BNCC com marcações I/D/C, os checklists (características pessoais, entendimento do idioma, produção sonora) e o gráfico de horas. A única tabela "de verdade" é a de Temas e Atividades.
- O gráfico vem de uma planilha Excel com **83 abas (uma por aluno)**, fórmulas e intervalos ajustados à mão. O próprio Daniel não lembra mais como montou.
- Isso gera erros de copiar e colar. No relatório do Gabriel, por exemplo, uma seção diz "da aluna".
- O que ele quer: atualizar os relatórios de forma automática **sem perder a profundidade**, porque é pelo relatório que os pais acompanham as dinâmicas, as atividades, o comportamento, a participação e os resultados.

> **Leia também `docs/conversas-daniel.md`**: os textos e as transcrições de todos os áudios do Daniel, na íntegra. Atenção: o protótipo atual automatiza só a montagem visual (capa, cubo, gráfico e certificado), e o William observou que **não é aí que o Daniel gasta tempo**. O mais provável é que o tempo vá para o conteúdo por aluno (marcações BNCC, checklists e Avaliação Geral). Confirme com o William antes de priorizar.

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
- Existem planilhas por faixa etária (bebês, crianças bem pequenas e crianças pequenas). Só recebemos a de 4 a 5 anos e 11 meses (códigos EI03). A faixa pode ser deduzida da turma ou da data de nascimento.
- As tabelas dos 5 campos de experiência usam a marcação I / D / C (Iniciada, em Desenvolvimento, Consolidada).

**Certificado**
- Assinaturas: "Daniel Adour – TLW – The Learning Way" e "{teacher} – Teacher".
- O mascote no canto inferior esquerdo varia: coruja, pássaro vermelho ou pássaro azul. Provavelmente depende da escola parceira; **a confirmar**.

## O que já existe

1. **`prototipo-web/`**: a versão atual, publicada como artifact no claude.ai (https://claude.ai/artifact/JEjEYSoCApWCD2rq7nifUL).
   - Página única e autocontida. Formulário do aluno, prévia ao vivo em três abas (Capa, Gráfico, Certificado) e download em PDF (html2canvas + jsPDF, via capability `downloads` do artifact).
   - Botões com 4 exemplos (Elisa 200h, Isabel 400h, Ayla 600h, Enzo 800h), com **aproveitamentos ilustrativos**.
   - Valida as inconsistências (ex.: 1.000h no Pré 1) e bloqueia o download.
   - Fonte: `page.html` + `assets/`. Rode `python3 build.py` para gerar o `index.html` com as imagens embutidas.
   - Também publicado no Railway (workspace Prismas Engineering, projeto "TLW Kids Reports", serviço `prototipo-web`): https://prototipo-web-production-cff4796d.up.railway.app. A URL é pública (com `noindex`), e os exemplos mostram os nomes reais dos alunos. Para republicar, rode `python3 build.py` e depois `railway up --service prototipo-web`, dentro de `prototipo-web/`. O `Dockerfile` (Caddy) e o `.railwayignore` enviam só o `index.html`.
2. **`prototipo-python/`**: o primeiro protótipo, um script (planilha `alunos.xlsx` → PDFs via Playwright). Serve só de referência para as regras e os templates; **não é o caminho do produto**.
3. **`referencias/`**:
   - Os .docx/.pdf originais (Gabriel 300h; Elisa, Isabel, Ayla e Enzo, KR2 2026).
   - A planilha atual do gráfico e a planilha BNCC.
   - Prints dos certificados atuais.
   - As imagens extraídas do .docx: os 10 cubos, o carimbo e os logos.

> ⚠️ `referencias/` contém dados reais de crianças (nomes e avaliações). O repositório deve ser **privado**, e esses dados nunca podem ir para ambientes públicos nem para seeds de produção.

## Limitações conhecidas do protótipo

- Não guarda alunos nem histórico. Cada relatório é digitado do zero.
- Cobre só a capa, o gráfico e o certificado. As tabelas BNCC, os checklists, os Temas e Atividades e a Avaliação Geral ainda ficam no Word.
- Os PDFs são imagens (rasterizados pelo html2canvas). O texto não é selecionável.
- As fontes são aproximações: Barlow Condensed no lugar da Frutiger 57 Condensed, Fredoka nos títulos do certificado. Os mascotes foram recortados de prints em baixa resolução.
- O gráfico era 3D no original e virou 2D plano, com as turmas no eixo. É uma sugestão; o Daniel ainda não validou.

## Pendências com o Daniel

1. **Como medir o aproveitamento (azul):** nota da teacher por semestre, cálculo a partir das marcações I/D/C e checklists, ou as duas coisas.
2. Quantos alunos e quantas teachers há por semestre. A planilha sugere cerca de 80 alunos, com escolas parceiras (ex.: Corujinha).
3. Se o mascote do certificado depende da escola, e quais são as escolas.
4. As planilhas da BNCC das outras faixas etárias.
5. Os arquivos originais de logo, mascotes e fontes, em alta resolução.
6. A validação visual do gráfico 2D e do novo layout da capa (régua com 10 cubos e horas embaixo).

## Próximos passos sugeridos

- Transformar o protótipo em produto, com cadastro de alunos e turmas, histórico por semestre (que permite mostrar a evolução I→D→C aos pais) e geração em lote da turma inteira.
- Trazer para dentro da ferramenta as tabelas BNCC (geradas da planilha, não como print), os checklists, os Temas e Atividades e a Avaliação Geral. Opcional: uma IA que sugere o rascunho da avaliação a partir das marcações e de notas da teacher, com revisão humana.
- Gerar PDF vetorial no servidor (ex.: Playwright/Chromium headless), com texto selecionável.
- Concordância de gênero automática em todos os textos.

## Como trabalhar neste projeto

Siga o fluxo padrão da Prismas: definir a feature e validar com o William → protótipo/print da tela e validar → desenvolver → code review por outro agente → testes que testam de verdade → rodar local e validar ponta a ponta, inclusive o visual → commit/push/PR → validar o deploy e fazer o smoke test.

Os textos de interface devem soar profissionais e polidos. Em cada tela, deixe clara a ação principal e confira a hierarquia sem rolar.
