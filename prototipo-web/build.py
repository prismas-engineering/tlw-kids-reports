"""Embute as imagens de ./assets em page.html (placeholder /*ASSETS*/{}) e gera index.html autocontido."""
import base64, io, json
from pathlib import Path
from PIL import Image
D = Path(__file__).parent
LARG = {**{f"c{i}": 300 for i in range(1, 11)}, "carimbo": 420, "logo_grande": 347, "logo_topo": 320,
        "coruja": 330, "passaro_vermelho": 330, "passaro_azul": 330}
out = {}
for nome, w in LARG.items():
    f = next(D.glob(f"assets/{nome}.*"))
    im = Image.open(f).convert("RGBA")
    if im.width > w:
        im = im.resize((w, int(im.height * w / im.width)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, "WEBP", quality=88, method=6)
    out[nome] = "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()
html = (D / "page.html").read_text(encoding="utf-8")
(D / "index.html").write_text(html.replace("/*ASSETS*/{}", json.dumps(out).replace("<", "\\u003c")), encoding="utf-8")
print("index.html gerado")
