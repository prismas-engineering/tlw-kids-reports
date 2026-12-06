// Importação de alunos colados de uma planilha (Excel, Google Sheets) ou CSV.
// Uma linha por aluno: Nome completo; Apelido (opcional); Gênero (F/M); Horas concluídas no fim do semestre.

import { validarHoras, type Semestre, type Serie } from "./jornada";

export type AlunoImportado = { nome: string; apelido: string; genero: "F" | "M"; horas: number; linha: number };
export type ErroImportacao = { linha: number; mensagem: string };

const GENEROS: Record<string, "F" | "M"> = {
  f: "F", feminino: "F", menina: "F", fem: "F",
  m: "M", masculino: "M", menino: "M", masc: "M",
};

function separar(linha: string): string[] {
  const sep = linha.includes("\t") ? "\t" : linha.includes(";") ? ";" : ",";
  return linha.split(sep).map((c) => c.trim().replace(/^"(.*)"$/, "$1").trim());
}

const normalizarNome = (s: string) => s.replace(/\s+/g, " ").trim();

export function importarAlunos(
  texto: string,
  turma: { serie: Serie; semestre: Semestre },
): { alunos: AlunoImportado[]; erros: ErroImportacao[] } {
  const alunos: AlunoImportado[] = [];
  const erros: ErroImportacao[] = [];
  const vistos = new Set<string>();

  texto.split(/\r?\n/).forEach((bruta, i) => {
    const linha = i + 1;
    if (!bruta.trim()) return;
    const c = separar(bruta);
    if (i === 0 && /nome/i.test(c[0] ?? "")) return; // cabeçalho

    // Aceita 3 colunas (sem apelido) ou 4.
    const [nomeBruto, apelidoBruto, generoBruto, horasBruto] = c.length >= 4 ? c : [c[0], "", c[1], c[2]];
    const nome = normalizarNome(nomeBruto ?? "");
    if (nome.split(" ").length < 2) {
      erros.push({ linha, mensagem: `Informe o nome completo ("${nome || "vazio"}").` });
      return;
    }
    const genero = GENEROS[(generoBruto ?? "").toLowerCase()];
    if (!genero) {
      erros.push({ linha, mensagem: `Gênero não reconhecido para ${nome}: use F ou M.` });
      return;
    }
    const horas = Number((horasBruto ?? "").replace(/[^\d]/g, ""));
    const problemas = validarHoras(turma.serie, turma.semestre, horas);
    if (problemas.length) {
      erros.push({ linha, mensagem: `${nome}: ${problemas[0]}` });
      return;
    }
    const chave = nome.toLowerCase();
    if (vistos.has(chave)) {
      erros.push({ linha, mensagem: `${nome} aparece mais de uma vez.` });
      return;
    }
    vistos.add(chave);
    alunos.push({ nome, apelido: normalizarNome(apelidoBruto ?? "") || nome.split(" ")[0], genero, horas, linha });
  });

  return { alunos, erros };
}
