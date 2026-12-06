"""Gerador de Kids Reports e certificados TLW (protótipo).

Lê alunos.xlsx e gera, para cada aluno:
  - saida/<Nome> - Kids Report (capa e gráfico).pdf
  - saida/<Nome> - Certificado.pdf
  - saida/previews/*.png (prints para conferência)

Uso: python3 gerar.py [alunos.xlsx]
"""
import sys
from dataclasses import dataclass
from pathlib import Path

import openpyxl
from jinja2 import Environment, FileSystemLoader
from playwright.sync_api import sync_playwright

BASE = Path(__file__).resolve().parent
TURMAS = ["Berçário 2", "Maternal 1", "Maternal 2", "Pré 1", "Pré 2"]
MESES_EN = {1: "July", 2: "December"}  # entrega ao fim de cada semestre
MASCOTES = {"coruja", "passaro_vermelho", "passaro_azul"}

# Cor da faixa da capa: um tom por módulo (claro, médio, escuro)
TOM_MODULO = {
    1: "#a9c6e6", 2: "#78a5d6", 3: "#2f5f98",
    4: "#6dbb63", 5: "#3f9a46", 6: "#2b6a2b",
    7: "#e8656d", 8: "#d41b22", 9: "#9a0d12",
    10: "linear-gradient(90deg,#4a7cc0 0 33%,#3f9a46 33% 66%,#d41b22 66%)",
}
# Certificado: cores por família (faixa, título, horas)
FAMILIA = {
    "azul": dict(faixa="#6b9ccb", titulo="#1f5a96", horas="#6b9ccb"),
    "verde": dict(faixa="#449944", titulo="#62ae62", horas="#1c6b2c"),
    "vermelho": dict(faixa="#d71f26", titulo="#e84d57", horas="#a8191f"),
    "completo": dict(
        faixa="linear-gradient(90deg,#4a7cc0 0 33%,#449944 33% 66%,#d71f26 66%)",
        titulo="#1f5a96", horas="#1f5a96"),
}


class ErroDados(Exception):
    pass


@dataclass
class Aluno:
    nome: str
    genero: str
    turma: str
    semestre: int
    ano: int
    horas: int
    teacher: str
    mascote: str
    aproveitamento: list

    # ---- regras de negócio -------------------------------------------
    @property
    def modulo(self) -> int:
        return self.horas // 100

    @property
    def familia(self) -> str:
        if self.modulo == 10:
            return "completo"
        return ["azul", "verde", "vermelho"][(self.modulo - 1) // 3]

    @property
    def ponto_atual(self) -> int:
        """Semestres da jornada completa (0 = início do Berçário 2, 10 = fim do Pré 2)."""
        return 2 * TURMAS.index(self.turma) + self.semestre

    @property
    def ponto_entrada(self) -> int:
        return self.ponto_atual - self.modulo

    @property
    def projecao(self) -> int:
        return self.horas + 100 * (10 - self.ponto_atual)

    @property
    def horas_aproveitadas(self) -> int:
        return round(sum(self.aproveitamento))

    @property
    def ordinal(self) -> str:
        n = self.modulo
        suf = "th" if 10 <= n % 100 <= 20 else {1: "st", 2: "nd", 3: "rd"}.get(n % 10, "th")
        return f"{n}{suf}"

    @property
    def mes(self) -> str:
        return MESES_EN[self.semestre]

    @property
    def primeiro_nome(self) -> str:
        return self.nome.split()[0]

    @property
    def artigo(self) -> str:
        return "a" if self.genero == "F" else "o"


def validar(a: Aluno, linha: int):
    erros = []
    if a.turma not in TURMAS:
        erros.append(f"turma '{a.turma}' não reconhecida")
    if a.semestre not in (1, 2):
        erros.append("semestre deve ser 1 ou 2")
    if a.horas % 100 or not 100 <= a.horas <= 1000:
        erros.append("horas devem ser múltiplo de 100, entre 100 e 1000")
    if a.genero not in ("M", "F"):
        erros.append("gênero deve ser M ou F")
    if a.mascote not in MASCOTES:
        erros.append(f"mascote '{a.mascote}' não reconhecido")
    if not erros:
        if a.ponto_entrada < 0:
            erros.append(f"{a.horas}h não cabem até o {a.semestre}º semestre do {a.turma}")
        if len(a.aproveitamento) != a.modulo:
            erros.append(f"informe {a.modulo} percentuais de aproveitamento "
                         f"(um por semestre); vieram {len(a.aproveitamento)}")
        if any(not 0 <= p <= 100 for p in a.aproveitamento):
            erros.append("aproveitamento deve estar entre 0 e 100")
    if erros:
        raise ErroDados(f"Linha {linha} ({a.nome}): " + "; ".join(erros))


def ler_planilha(caminho: Path) -> list[Aluno]:
    ws = openpyxl.load_workbook(caminho, data_only=True)["Alunos"]
    alunos = []
    for i, r in enumerate(ws.iter_rows(min_row=2, values_only=True), start=2):
        if not r or not r[0]:
            continue
        aprov = [float(x.replace(",", ".")) for x in str(r[8] or "").split(";") if x.strip()]
        a = Aluno(nome=str(r[0]).strip(), genero=str(r[1]).strip().upper(),
                  turma=str(r[2]).strip(), semestre=int(r[3]), ano=int(r[4]),
                  horas=int(r[5]), teacher=str(r[6]).strip(),
                  mascote=str(r[7]).strip(), aproveitamento=aprov)
        validar(a, i)
        alunos.append(a)
    return alunos


# ---- gráfico (SVG desenhado à mão, para usar as mesmas fontes do relatório) --
def grafico_svg(a: Aluno) -> str:
    W, H = 640, 330
    L, R, T, B = 52, 16, 14, 46
    w, h = W - L - R, H - T - B
    x = lambda i: L + w * i / 10
    y = lambda v: T + h * (1 - v / 1000)

    def area(pontos, cor, extra=""):
        pts = " ".join(f"{x(i):.1f},{y(v):.1f}" for i, v in pontos)
        base = f"{x(pontos[-1][0]):.1f},{y(0):.1f} {x(pontos[0][0]):.1f},{y(0):.1f}"
        return f'<polygon points="{pts} {base}" fill="{cor}" {extra}/>'

    e, n = a.ponto_entrada, a.ponto_atual
    metodo = [(i, 100 * i) for i in range(11)]
    jornada_real = [(i, 100 * (i - e)) for i in range(e, n + 1)]
    jornada_proj = [(i, 100 * (i - e)) for i in range(n, 11)]
    acum, aprov = 0.0, [(e, 0)]
    for k, p in enumerate(a.aproveitamento, start=1):
        acum += p
        aprov.append((e + k, acum))

    s = [f'<svg viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" class="grafico">',
         '<defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" '
         'patternTransform="rotate(45)"><rect width="6" height="6" fill="#bfe3c2"/>'
         '<line x1="0" y1="0" x2="0" y2="6" stroke="#3f9a46" stroke-width="1.4"/></pattern></defs>']
    # faixas das turmas
    for k, nome in enumerate(TURMAS):
        if k % 2 == 0:
            s.append(f'<rect x="{x(2*k):.1f}" y="{T}" width="{w/5:.1f}" height="{h}" fill="#f4f2ec"/>')
        s.append(f'<text x="{x(2*k+1):.1f}" y="{H-24}" class="eixo-turma">{nome}</text>')
    for v in range(0, 1001, 200):
        s.append(f'<line x1="{L}" x2="{W-R}" y1="{y(v):.1f}" y2="{y(v):.1f}" stroke="#d9d6cc" stroke-width="0.7"/>')
        s.append(f'<text x="{L-8}" y="{y(v)+4:.1f}" class="eixo-y">{v}</text>')
    s.append(f'<text transform="translate(14 {T+h/2}) rotate(-90)" class="eixo-titulo">Horas de imersão</text>')
    s.append(area(metodo, "#d41b22", 'fill-opacity="0.88"'))
    if n < 10:
        s.append(area(jornada_proj, "url(#hatch)", 'fill-opacity="0.95"'))
    s.append(area(jornada_real, "#3f9a46"))
    s.append(area(aprov, "#4a7cc0"))
    # marcador "hoje"
    s.append(f'<line x1="{x(n):.1f}" x2="{x(n):.1f}" y1="{T-2}" y2="{y(0):.1f}" stroke="#333" '
             'stroke-width="1" stroke-dasharray="3 3"/>')
    anc = "end" if n >= 9 else "middle"
    s.append(f'<text x="{x(n)-(4 if anc=="end" else 0):.1f}" y="{T+10}" class="hoje" text-anchor="{anc}">'
             f'{a.mes} {a.ano}</text>')
    s.append(f'<circle cx="{x(n):.1f}" cy="{y(a.horas):.1f}" r="4" fill="#fff" stroke="#1c6b2c" stroke-width="2"/>')
    s.append(f'<circle cx="{x(n):.1f}" cy="{y(a.horas_aproveitadas):.1f}" r="4" fill="#fff" stroke="#2f5f98" stroke-width="2"/>')
    s.append(f'<line x1="{L}" x2="{W-R}" y1="{y(0):.1f}" y2="{y(0):.1f}" stroke="#888" stroke-width="1"/>')
    s.append(f'<text x="{L + w/2:.1f}" y="{H-4}" class="eixo-titulo">Jornada na Educação Infantil (18 meses aos 6 anos)</text>')
    s.append("</svg>")
    return "\n".join(s)


def render(alunos: list[Aluno], saida: Path):
    env = Environment(loader=FileSystemLoader(BASE / "templates"), autoescape=True)
    saida.mkdir(exist_ok=True)
    prev = saida / "previews"
    prev.mkdir(exist_ok=True)
    tmp = BASE / "_build"
    tmp.mkdir(exist_ok=True)
    ctx_base = dict(base=BASE.as_uri(), tom=TOM_MODULO, familia=FAMILIA, rng=range(1, 11))
    with sync_playwright() as p:
        nav = p.chromium.launch()
        pg = nav.new_page(device_scale_factor=2)
        for a in alunos:
            slug = a.nome
            for tipo, tpl, nomepdf, land in [
                ("relatorio", "relatorio.html", f"{slug} - Kids Report (capa e gráfico).pdf", False),
                ("certificado", "certificado.html", f"{slug} - Certificado.pdf", True),
            ]:
                html = env.get_template(tpl).render(a=a, grafico=grafico_svg(a), **ctx_base)
                arq = tmp / f"{tipo}.html"
                arq.write_text(html, encoding="utf-8")
                pg.goto(arq.as_uri())
                pg.wait_for_load_state("networkidle")
                pg.evaluate("document.fonts.ready")
                pg.pdf(path=str(saida / nomepdf), format="A4", landscape=land,
                       print_background=True, margin=dict(top="0", bottom="0", left="0", right="0"))
                for k, el in enumerate(pg.query_selector_all(".pagina"), start=1):
                    el.screenshot(path=str(prev / f"{slug} - {tipo} {k}.png"))
        nav.close()


if __name__ == "__main__":
    planilha = Path(sys.argv[1]) if len(sys.argv) > 1 else BASE / "alunos.xlsx"
    try:
        alunos = ler_planilha(planilha)
    except ErroDados as e:
        sys.exit(f"Corrija a planilha: {e}")
    render(alunos, BASE / "saida")
    print(f"{len(alunos)} aluno(s) gerado(s) em {BASE / 'saida'}")
