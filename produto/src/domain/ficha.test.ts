import { describe, expect, it } from "vitest";
import { codigosDaFaixa } from "@/data/bncc";
import { evoluiu, progressoFicha, validarResposta, type Marca } from "./ficha";

const todos = Object.fromEntries(codigosDaFaixa("EI03").map((c) => [c, "D" as Marca]));
const listas = {
  "caracteristicas.interesse": { marcado: true, opcoes: [] },
  "idioma.fonemas": { marcado: true, opcoes: [] },
  "sonora.imita": { marcado: true, opcoes: [] },
};

describe("progresso da ficha", () => {
  it("conta 32 itens da BNCC e 3 checklists no Pré", () => {
    const p = progressoFicha("EI03", {}, {});
    expect(p.bncc).toEqual({ feitos: 0, total: 32 });
    expect(p.checklists).toEqual({ feitos: 0, total: 3 });
    expect(p.faltam).toBe(35);
    expect(p.completa).toBe(false);
  });

  it("fica completa com todas as marcações e um item marcado em cada checklist", () => {
    expect(progressoFicha("EI03", todos, listas).completa).toBe(true);
  });

  it("um item desmarcado no checklist não conta", () => {
    const p = progressoFicha("EI03", todos, { ...listas, "sonora.imita": { marcado: false, opcoes: [] } });
    expect(p.checklists.feitos).toBe(2);
    expect(p.faltam).toBe(1);
  });

  it("recusa faixa sem tabela cadastrada", () => {
    expect(() => progressoFicha("EI01", {}, {})).toThrow(/ainda não foi cadastrada/);
  });
});

describe("evolução", () => {
  it("só conta quando a marcação avança", () => {
    expect(evoluiu("I", "D")).toBe(true);
    expect(evoluiu("D", "C")).toBe(true);
    expect(evoluiu("C", "D")).toBe(false);
    expect(evoluiu("D", "D")).toBe(false);
    expect(evoluiu(null, "C")).toBe(false);
  });
});

describe("validarResposta", () => {
  it("aceita opções do catálogo", () => {
    expect(validarResposta("caracteristicas.acata", ["Sempre", "Rapidamente", "Com interesse"])).toBeNull();
  });
  it("recusa item, opção desconhecida ou duas opções de um grupo de escolha única", () => {
    expect(validarResposta("caracteristicas.nao-existe", [])).toMatch(/desconhecido/);
    expect(validarResposta("caracteristicas.acata", ["Talvez"])).toMatch(/inválida/);
    expect(validarResposta("caracteristicas.acata", ["Sempre", "Nunca"])).toMatch(/Só uma opção/);
  });
});
