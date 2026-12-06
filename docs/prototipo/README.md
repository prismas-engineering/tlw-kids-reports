# Protótipo das 3 telas (dez/2026)

Protótipo navegável, **sem backend e com dados fictícios**, feito no Next.js que será a base do produto (`produto/`). O objetivo é validar o fluxo com o William, depois com o Daniel e com **uma teacher**, antes de desenvolver.

Para rodar: `cd produto && pnpm install && pnpm dev`, e abrir http://localhost:3000.

O que dá para fazer no protótipo:
- Filtrar a lista de alunos da turma.
- Na ficha, marcar I/D/C, usar "Repetir o 1º semestre", marcar os checklists, adicionar e remover notas e ajustar o aproveitamento. O botão da avaliação libera quando a ficha fica completa (teste com o Bernardo).
- Na avaliação do Lucas, corrigir o alerta de gênero com um clique, aprovar e seguir para o próximo aluno.
- Na avaliação da Sofia, gerar o rascunho (simulado).

Nada é salvo: recarregar a página volta ao início.

---

## Tela 1: Turma

![Turma](1-turma.png)

**Ação principal: "Continuar de onde parei".** A teacher preenche 12 a 20 fichas ao longo de vários dias. O que ela mais precisa ao abrir o sistema é voltar exatamente para o aluno em que parou, sem procurar. O botão fica no canto superior direito, em azul cheio, e é o único botão primário da tela. Embaixo dele, a linha "Bernardo · 20 de 32 marcações da BNCC" diz para onde ele leva.

**Hierarquia, de cima para baixo:**
1. **Nome da turma e contexto** (semestre, entrega em dezembro, número de alunos e teacher), para não haver dúvida de qual turma e qual entrega.
2. **Dois indicadores de progresso**: "Fichas preenchidas" (azul) e "Avaliações aprovadas" (verde). São as duas metades do trabalho da teacher, e a mesma cor aparece na lista.
3. **Conteúdo comum da turma**: Temas e Atividades e o resumo do semestre, preenchidos uma vez e usados em todos os relatórios. O "Editar" é um link discreto, porque isso se mexe uma vez por semestre.
4. **Lista de alunos**, com filtros pelas etapas do trabalho ("Ficha a preencher", "Avaliação a revisar", "Aprovados"), em vez de status técnicos.

**Por que cada elemento:**
- **Coluna "Módulo concluído" com o cubo:** é o mesmo símbolo que os pais veem na capa e no certificado. Ajuda a teacher a lembrar em que ponto da jornada cada criança está, e a revisora a conferir se as horas estão certas.
- **Coluna "Ficha":** um selo quando está completa, e uma barra com "BNCC 20/32 · checklists 1/3" quando está pela metade, que mostra quanto falta.
- **Botão de cada linha com verbo da próxima ação** ("Preencher ficha", "Continuar ficha", "Gerar rascunho", "Revisar avaliação", "Ver"). A teacher não precisa interpretar o status para saber o que fazer.
- **"Gerar PDFs dos aprovados (4)":** secundário e no canto, porque é a última etapa e, na prática, é mais da coordenação do que da teacher. O número entre parênteses deixa claro que só os aprovados entram.

## Tela 2: Ficha do aluno

![Ficha do aluno](2-ficha-aluno.png)

Ficha completa, com as tabelas da BNCC: [2b-ficha-completa.png](2b-ficha-completa.png).

**Ação principal: marcar, com poucos cliques.** A tela é para registrar o que só a teacher sabe. O botão primário "Ir para a Avaliação Geral" fica no painel da direita, sempre visível (o painel acompanha a rolagem), e só libera quando a ficha está completa. Embaixo, ele explica o que falta ("Faltam 14 itens para liberar o rascunho"). Assim a IA nunca escreve com uma ficha pela metade.

**Hierarquia:**
1. **Cabeçalho do aluno:** nome, gênero, horas e o cubo do módulo, para a teacher ter certeza de quem está avaliando. À direita, as duas etapas ("1 Ficha do aluno", "2 Avaliação Geral") mostram onde ela está no processo.
2. **Atalhos das seções**, presos no topo durante a rolagem e marcados em verde quando completos. Seguem a ordem do relatório que o Daniel já usa: características, os 5 campos da BNCC, idioma e produção sonora.
3. **Instrução curta em azul ("Comece pelo que mudou")** com a legenda I/D/C. É a única explicação da tela, e diz como usar a referência do semestre anterior.
4. **As seções**, uma abaixo da outra.
5. **Painel lateral:** progresso, notas, aproveitamento e a ação principal.

**Por que cada elemento:**
- **"1º sem.: D" ao lado de cada item:** a marcação do semestre anterior aparece como referência, mas **não vem marcada**. A teacher confirma item a item (um clique), o que mantém a profundidade que o Daniel quer e evita copiar sem olhar. Quando a marcação evolui, aparece "↑ D → C" em verde. É a evolução que, no futuro, pode ir para os pais.
- **"Repetir o 1º semestre" em cada campo:** atalho para quando nada mudou naquele campo. Confirma de uma vez só os itens ainda pendentes, sem apagar o que a teacher já mudou.
- **Itens pendentes com uma faixa amarela à esquerda:** dá para ver de longe o que falta, sem ler.
- **Seletor I / D / C com cores fixas** (âmbar, azul e verde, as mesmas da legenda). Cada letra tem o nome completo no passar do mouse.
- **Checklists como caixas de seleção e chips:** reproduzem os checklists atuais do relatório, item por item, para a teacher reconhecer o que já conhece. Clicar numa opção marca o item automaticamente.
- **"Notas para a avaliação":** a pergunta é "o que aconteceu com esta criança no semestre?", em fatos curtos. O texto de ajuda diz que o rascunho parte daqui, para a teacher entender por que vale a pena escrever.
- **"Aproveitamento no semestre":** o controle deslizante com a frase "Forma a área azul do gráfico" liga o número ao resultado que os pais veem.
- **"✓ Salvo automaticamente":** não existe botão Salvar. A teacher pode parar a qualquer momento.
- **"Deixar para depois e ir para Manuela":** saída secundária para quando a teacher quer pular um aluno sem perder o ritmo.

## Tela 3: Revisão da Avaliação Geral

![Revisão da avaliação](3-revisao-avaliacao.png)

Antes do rascunho existir: [3b-gerar-rascunho.png](3b-gerar-rascunho.png).

**Ação principal: "Aprovar avaliação".** Fica no painel da direita, embaixo da conferência, e **só libera quando todos os alertas estão resolvidos**. A frase embaixo diz por quê ("Resolva o alerta da conferência para aprovar"). Antes do rascunho existir, a ação principal é "Gerar rascunho da avaliação", no centro da tela.

**Hierarquia:**
1. **O texto sobre a criança**, no centro e em destaque, com a borda azul e o rótulo "Sobre Lucas · editável". É ali que a teacher trabalha, e ela edita direto no texto, sem trocar de tela.
2. **Os textos fixos recolhidos** ("Abertura padrão da TLW" e "Fecho padrão do módulo verde"). Ficam visíveis como uma linha, para a teacher saber que existem e como a carta fica no PDF, mas não ocupam a tela. Abrem com um clique.
3. **Painel lateral: a conferência automática primeiro, depois a base do rascunho e a aprovação.**

**Por que cada elemento:**
- **Conferência automática com 5 itens** (nome do aluno, nomes de outros alunos, gênero, semestre e módulo). São exatamente os tipos de erro que acontecem quando se copia de um relatório para o outro. Cada item diz o que foi conferido ("Lucas" aparece 5 vezes), não só "ok".
- **O alerta aparece no próprio parágrafo** (fundo amarelo) com o botão **"Trocar por 'atento'"**. A teacher resolve com um clique, sem procurar a palavra. No exemplo, o rascunho simulado tem esse erro de propósito, para mostrar a conferência funcionando.
- **"Base do rascunho"**: as contagens C/D/I e as notas da teacher. Mostra que o texto não veio do nada e de onde a IA tirou cada fato. "Ajustar a ficha" volta para a etapa 1 se algo estiver errado na origem.
- **"Gerar outro rascunho"**: secundário, no topo do texto. Para quando o primeiro não ficou bom.
- **Depois de aprovar:** "✓ Avaliação aprovada" e o botão "Próximo: Sofia", que já leva para o próximo aluno com avaliação pendente.
- **A assinatura "Ms. Ana – Teacher" no fim** lembra que o texto sai em nome dela.

---

## O que este protótipo não faz (ainda)

- Não salva nada, não tem login e não chama IA (o rascunho é um texto pronto).
- Não gera PDF. A capa, o gráfico e o certificado continuam no `prototipo-web/` e entram no produto na etapa final.
- Mostra só a tabela BNCC de crianças pequenas (EI03), que é a que vale para o Pré 1.
- Foi pensado para computador (1366 px ou mais). Se as teachers preenchem pelo celular ou pelo tablet, é uma pergunta para a validação.
