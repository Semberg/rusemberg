# Gerador dos e-books do nicho (13/12/2026): herança, sucessão e empresas.
# Gera assets/ebooks/<id>.pdf (A4) e assets/ebooks/capas/<id>.webp (420x594).
# Conteúdo em conteudo.py. Regra: só fatos conferidos em fonte; sem promessa de resultado.
# Uso: python3 scripts/ebooks/gerar.py [id ...]
import asyncio, base64, os, sys
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(__file__))
from conteudo import EBOOKS  # noqa: E402

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))


def b64(rel, mime):
    return f"data:{mime};base64," + base64.b64encode(open(os.path.join(RAIZ, rel), "rb").read()).decode()


def font(fam, f, wt, st="normal"):
    return f"@font-face{{font-family:'{fam}';src:url({b64('assets/fonts/' + f, 'font/woff2')}) format('woff2');font-weight:{wt};font-style:{st}}}"


FONTS = (font("Cormorant", "cormorant-garamond-latin-600-normal.woff2", 600)
         + font("Cormorant", "cormorant-garamond-latin-500-italic.woff2", 500, "italic")
         + font("Barlow", "barlow-latin-400-normal.woff2", 400)
         + font("Barlow", "barlow-latin-500-normal.woff2", 500)
         + font("Barlow", "barlow-latin-600-normal.woff2", 600))
SELO = b64("assets/badge-on-light-transparent.png", "image/png")
SELO_ESC = b64("assets/badge-on-dark-transparent.png", "image/png")

CSS = FONTS + """
@page{size:A4;margin:0}
*{box-sizing:border-box;margin:0}
body{font-family:Barlow,sans-serif;color:#33363b;font-size:14pt;line-height:1.66}
.pg{width:210mm;height:297mm;position:relative;overflow:hidden;page-break-after:always;padding:24mm 22mm 26mm}
.pg:last-child{page-break-after:auto}
h1,h2,h3{font-family:Cormorant;font-weight:600;color:#1e2227;line-height:1.08}
h2{font-size:32pt;margin:2mm 0 8mm}
h3{font-size:18pt;margin:8mm 0 3mm}
p{margin:0 0 4.2mm}
b{color:#1e2227;font-weight:600}
.num{font:600 34pt/1 Cormorant;color:var(--c)}
.kick{font:600 8pt Barlow;letter-spacing:2.4px;text-transform:uppercase;color:var(--c)}
ul{margin:0 0 3mm;padding-left:5mm}li{margin-bottom:2.4mm}
.box{background:#f5f2ea;border-left:3px solid #c9a646;padding:4mm 5mm;margin:4mm 0}
.box p:last-child{margin:0}
.lei{font-size:9.5pt;color:#7a7e85;margin-top:4mm}
table{width:100%;border-collapse:collapse;margin:3mm 0 4mm;font-size:12pt}
th{background:var(--c);color:#fff;text-align:left;padding:2.2mm 3mm;font-weight:500}
td{border-bottom:1px solid #e3ddd0;padding:2.2mm 3mm;vertical-align:top}
.rod{position:absolute;left:20mm;right:20mm;bottom:10mm;display:flex;justify-content:space-between;font-size:7.5pt;color:#9a9ea5;border-top:1px solid #ece7dc;padding-top:2.5mm}
.check li{list-style:none;position:relative;padding-left:7mm}
.check li::before{content:"";position:absolute;left:0;top:1.3mm;width:3.4mm;height:3.4mm;border:1.2px solid var(--c)}
/* capa */
.capa{padding:0;background:#fff}
.capa .topo{height:150mm;background:var(--c);position:relative;display:flex;align-items:center;justify-content:center}
.capa .topo svg{width:78mm;height:78mm}
.capa .selo{position:absolute;left:20mm;top:16mm;width:26mm;height:26mm}
.capa .tx{padding:14mm 20mm 0}
.capa h1{font-size:40pt;margin:4mm 0 4mm}
.capa h1 em{font-style:italic;font-weight:500;color:var(--c)}
.capa .sub{font:italic 500 15pt/1.35 Cormorant;color:#55595f}
.capa .barra{width:24mm;height:2px;background:#c9a646;margin:8mm 0 5mm}
.capa .base{position:absolute;left:20mm;right:20mm;bottom:14mm;font-size:8.5pt;color:#6b6f76;line-height:1.5}
.capa .base b{letter-spacing:1.5px}
/* contato */
.fim{background:#1e2227;color:#d9dce0;display:flex;flex-direction:column;justify-content:center;text-align:center;padding:30mm}
.fim h2{color:#fff;font-size:30pt}
.fim img{width:34mm;height:34mm;margin:0 auto 8mm}
.fim .ct{margin-top:8mm;font-size:12pt;line-height:2}
.fim .ct b{color:#e7c766;font-weight:500;letter-spacing:1.5px;font-size:8.5pt;text-transform:uppercase;margin-right:3mm}
.fim .ct span{color:#fff}
.fim .aviso{position:absolute;left:30mm;right:30mm;bottom:16mm;font-size:8pt;color:#8f949b}
"""


def rodape(n):
    return f"<div class='rod'><span>Rusemberg Fernandes · Advogado · OAB/PB 30.070</span><span>{n}</span></div>"


def html(e):
    pgs = []
    pgs.append(f"""<section class='pg capa'><div class='topo'><img class='selo' src='{SELO_ESC}'>{e['icone']}</div>
<div class='tx'><div class='kick'>E-book · {e['grupo']}</div><h1>{e['titulo_html']}</h1><p class='sub'>{e['subtitulo']}</p><div class='barra'></div>
<p style='font-size:9pt;color:#6b6f76'>{e['bases']}</p></div>
<div class='base'><i>"Inteligência jurídica: resultados para as questões que impactam sua vida."</i><br><b>RUSEMBERG FERNANDES</b> · ADVOGADO · OAB/PB 30.070 · Campina Grande e João Pessoa/PB</div></section>""")
    sumario = "".join(f"<tr><td style='width:12mm;color:var(--c);font-weight:600'>{i + 1:02d}</td><td>{c['titulo']}</td></tr>" for i, c in enumerate(e['capitulos']))
    pgs.append(f"""<section class='pg'><div class='kick'>Apresentação</div><h2>Por que este guia</h2>{e['apresentacao']}
<div class='box'><div class='kick' style='margin-bottom:2mm'>Atualização</div><p>Conteúdo elaborado em dezembro de 2026, com base na legislação e nas decisões vigentes nessa data. Material informativo, que <b>não substitui a análise do caso concreto</b>.</p></div>
<div class='kick' style='margin-top:8mm'>Sumário</div><table>{sumario}</table>{rodape(2)}</section>""")
    n = 3
    for i, c in enumerate(e['capitulos']):
        pgs.append(f"<section class='pg'><div class='num'>{i + 1:02d}</div><h2>{c['titulo']}</h2>{c['html']}{rodape(n)}</section>")
        n += 1
    pgs.append(f"""<section class='pg fim'><img src='{SELO_ESC}'><h2>{e['cta']}</h2><p style='font-size:12pt'>{e['cta_sub']}</p>
<div class='ct'><div><b>WhatsApp</b><span>(83) 99606-9271</span></div><div><b>Instagram</b><span>@rusembergadv</span></div><div><b>Site</b><span>www.rusemberg.adv.br</span></div><div><b>Atendimento</b><span>Campina Grande e João Pessoa/PB · presencial e online</span></div></div>
<p class='aviso'>Material informativo, elaborado com base na legislação vigente em dezembro de 2026. Não substitui a consulta a um advogado sobre o seu caso. Rusemberg Tavares Fernandes · Advogado · OAB/PB 30.070.</p></section>""")
    return f"<html><head><meta charset='utf-8'><title>{e['titulo']} | Rusemberg Fernandes Advogado</title><style>{CSS}</style></head><body style='--c:{e['cor']}'>{''.join(pgs)}</body></html>", len(pgs)


async def main(ids):
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for e in EBOOKS:
            if ids and e['id'] not in ids:
                continue
            h, total = html(e)
            pg = await b.new_page()
            await pg.set_content(h)
            await pg.evaluate("document.fonts.ready")
            await pg.pdf(path=f"{RAIZ}/assets/ebooks/{e['id']}.pdf", format="A4", print_background=True)
            await pg.set_viewport_size({"width": 794, "height": 1123})
            await pg.screenshot(path=f"/tmp/capa-{e['id']}.png", clip={"x": 0, "y": 0, "width": 794, "height": 1123})
            await pg.close()
            from PIL import Image
            Image.open(f"/tmp/capa-{e['id']}.png").resize((420, 594), Image.LANCZOS).save(f"{RAIZ}/assets/ebooks/capas/{e['id']}.webp", "WEBP", quality=86)
            print(e['id'], total, "páginas")
        await b.close()

asyncio.run(main(sys.argv[1:]))
