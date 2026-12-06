// Regras puras da jornada TLW (sem dependência de Next, React ou banco).

export type Familia = "azul" | "verde" | "vermelho" | "completo";

const TONS = ["claro", "médio", "completo"] as const;

/** Módulo concluído (1 a 10) a partir das horas concluídas (múltiplos de 100). */
export function moduloDeHoras(horas: number): number {
  if (!Number.isInteger(horas) || horas < 100 || horas > 1000 || horas % 100 !== 0) {
    throw new Error(`Horas inválidas: ${horas}`);
  }
  return horas / 100;
}

export function familiaDoModulo(modulo: number): Familia {
  if (modulo === 10) return "completo";
  return (["azul", "verde", "vermelho"] as const)[Math.floor((modulo - 1) / 3)];
}

/** Ex.: "azul claro", "verde completo", "logo completa TLW". */
export function nomeDoCubo(modulo: number): string {
  if (modulo === 10) return "logo completa TLW";
  return `${familiaDoModulo(modulo)} ${TONS[(modulo - 1) % 3]}`;
}

export function imagemDoCubo(modulo: number): string {
  return `/cubos/c${modulo}.png`;
}
