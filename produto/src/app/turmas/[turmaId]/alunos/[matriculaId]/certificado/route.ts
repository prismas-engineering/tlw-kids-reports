import { usuarioAtual } from "@/server/sessao";
import { carregarDadosRelatorio } from "@/report/dados";
import { htmlCertificado } from "@/report/html";
import { cabecalhoDownload, gerarPdf } from "@/report/pdf";

export async function GET(_: Request, { params }: { params: Promise<{ turmaId: string; matriculaId: string }> }) {
  const { matriculaId } = await params;
  const usuario = await usuarioAtual();
  if (!usuario) return new Response("Entre de novo para baixar o certificado.", { status: 401 });
  const r = await carregarDadosRelatorio(usuario, matriculaId);
  if (!r.ok) return new Response(r.erro, { status: r.status });
  const pdf = await gerarPdf(htmlCertificado(r.dados), { paisagem: true });
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": cabecalhoDownload(`Certificado - ${r.dados.aluno.nome} - ${r.dados.horas}h.pdf`),
      "Cache-Control": "private, no-store",
    },
  });
}
