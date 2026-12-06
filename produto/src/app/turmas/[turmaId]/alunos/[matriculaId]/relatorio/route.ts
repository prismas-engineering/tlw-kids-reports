import { usuarioAtual } from "@/server/sessao";
import { carregarDadosRelatorio } from "@/report/dados";
import { cabecalhoRelatorio, htmlRelatorio, MARGENS_RELATORIO, rodapeRelatorio } from "@/report/html";
import { cabecalhoDownload, gerarPdf } from "@/report/pdf";

export async function GET(_: Request, { params }: { params: Promise<{ turmaId: string; matriculaId: string }> }) {
  const { matriculaId } = await params;
  const usuario = await usuarioAtual();
  if (!usuario) return new Response("Entre de novo para baixar o relatório.", { status: 401 });
  const r = await carregarDadosRelatorio(usuario, matriculaId);
  if (!r.ok) return new Response(r.erro, { status: r.status });
  const pdf = await gerarPdf(htmlRelatorio(r.dados), {
    cabecalho: cabecalhoRelatorio(),
    rodape: rodapeRelatorio(),
    margens: MARGENS_RELATORIO,
  });
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": cabecalhoDownload(`Kids Report - ${r.dados.aluno.nome} - ${r.dados.horas}h.pdf`),
      "Cache-Control": "private, no-store",
    },
  });
}
