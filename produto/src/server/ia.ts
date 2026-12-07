import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { modeloAPartirDaFicha, type EntradaRascunho, type SaidaRascunho } from "@/domain/modeloAvaliacao";

export type { EntradaRascunho, SaidaRascunho } from "@/domain/modeloAvaliacao";

const SaidaSchema = z.object({
  paragrafos: z.array(z.string()).describe("De 3 a 5 parágrafos sobre a criança, em português do Brasil."),
  alertas: z.array(z.string()).describe("Avisos para a teacher, ex.: poucas informações sobre algum aspecto."),
});

const INSTRUCOES = `Você ajuda as teachers da TLW – The Learning Way, uma escola de imersão em inglês na Educação Infantil, a escrever o rascunho da Avaliação Geral do Kids Report semestral. O relatório é lido pelos pais e responsáveis.

Escreva só os parágrafos sobre a criança. A saudação, a abertura e o fecho do módulo já existem e são acrescentados depois; não os escreva.

Regras:
- Use apenas os fatos recebidos: as marcações da BNCC (I = iniciada, D = em desenvolvimento, C = consolidada), os checklists, as notas da teacher, o aproveitamento e o resumo da turma. Não invente episódios, preferências, falas ou dificuldades.
- Chame a criança sempre de [ALUNO], exatamente assim. Se aparecer [COLEGA], mantenha [COLEGA] ou fale de forma genérica ("os colegas").
- Respeite o gênero informado em todas as palavras (menino: ele, atento, o aluno; menina: ela, atenta, a aluna).
- Fale do semestre informado e de nenhum outro. Não cite códigos da BNCC.
- Tom acolhedor e profissional, em terceira pessoa, dirigido aos pais. Valorize os avanços concretos (as marcações que evoluíram) e trate os pontos a desenvolver com cuidado e com o que a escola está fazendo a respeito, quando as notas disserem.
- Evite exageros e frases genéricas que serviriam para qualquer criança. Prefira poucos parágrafos com fatos a muitos sem conteúdo.
- De 3 a 5 parágrafos, cada um com 2 a 4 frases.
- Se as informações forem poucas para algum aspecto, escreva menos e registre um aviso em "alertas".`;

export class ErroIA extends Error {}

/**
 * A IA fica desligada até alguém decidir pagar por ela: basta configurar ANTHROPIC_API_KEY
 * (e não ter IA_ATIVA=false). Desligada, o texto inicial é montado a partir da ficha, sem custo.
 */
export function iaAtiva(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY) && process.env.IA_ATIVA !== "false";
}

export function modeloConfigurado(): string {
  return iaAtiva() ? (process.env.AI_MODEL || "claude-haiku-5-5") : "modelo-da-ficha";
}

export async function gerarRascunho(entrada: EntradaRascunho): Promise<SaidaRascunho> {
  if (!iaAtiva()) return modeloAPartirDaFicha(entrada);
  const client = new Anthropic();
  try {
    const resposta = await client.messages.parse({
      model: modeloConfigurado(),
      max_tokens: 4000,
      system: INSTRUCOES,
      messages: [{ role: "user", content: `Dados da criança e do semestre (JSON):\n${JSON.stringify(entrada, null, 2)}` }],
      output_config: { format: zodOutputFormat(SaidaSchema), effort: "medium" },
    });
    if (resposta.stop_reason === "refusal") throw new ErroIA("A IA não conseguiu escrever este rascunho. Tente de novo ou escreva o texto à mão.");
    if (resposta.stop_reason === "max_tokens") throw new ErroIA("O rascunho ficou longo demais e foi cortado. Tente de novo.");
    const saida = resposta.parsed_output;
    if (!saida || saida.paragrafos.length === 0) throw new ErroIA("A IA devolveu um rascunho vazio. Tente de novo.");
    return { paragrafos: saida.paragrafos.map((p) => p.trim()).filter(Boolean).slice(0, 6), alertas: saida.alertas };
  } catch (e) {
    if (e instanceof ErroIA) throw e;
    if (e instanceof Anthropic.RateLimitError) throw new ErroIA("Muitos pedidos ao mesmo tempo. Espere um minuto e tente de novo.");
    if (e instanceof Anthropic.AuthenticationError) throw new ErroIA("A chave da IA é inválida. Fale com a coordenação.");
    if (e instanceof Anthropic.APIConnectionError) throw new ErroIA("Não foi possível falar com a IA agora. Tente de novo em instantes.");
    if (e instanceof Anthropic.APIError) throw new ErroIA(`A IA respondeu com erro (${e.status}). Tente de novo em instantes.`);
    throw e;
  }
}
