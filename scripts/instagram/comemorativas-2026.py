# Artes temáticas das datas comemorativas (13/12/2026): Natal e Ano-Novo.
# Pedido do Rusemberg: post de data especial tem de ser temático, com a cara da
# data, e não um cartão neutro igual aos posts informativos.
# Uso: python3 scripts/instagram/comemorativas-2026.py  (gera em ig/<data>/)
import asyncio, math, os, random, sys
sys.path.insert(0, os.path.dirname(__file__))
from arte import FONTS, _b64, render  # noqa: E402

OUT = os.path.join(os.path.dirname(__file__), "..", "..", "ig")
BADGE_ESC = _b64("badge-on-dark-transparent.png", "image/png")

BASE = FONTS + """*{margin:0;box-sizing:border-box}
body{margin:0}
.w{position:relative;width:1080px;height:1350px;overflow:hidden;font-family:Barlow,sans-serif;color:#F5F2EA}
.cx{position:absolute;inset:0}
h1{font-family:Cormorant;font-weight:600;line-height:.95;letter-spacing:-1px}
h1 em{font-style:italic;font-weight:500;color:#E7C766}
.tag{font:600 26px Barlow;letter-spacing:5px;text-transform:uppercase;color:#E7C766}
.txt{font-size:40px;line-height:1.45;color:#EFE9DA}
.foot{position:absolute;left:88px;right:88px;bottom:64px;display:flex;align-items:center;gap:22px;padding-top:26px;border-top:1px solid rgba(231,199,102,.35)}
.foot img{width:84px;height:84px}
.foot span{font-size:24px;line-height:1.35;color:#d9d2bf}.foot b{color:#fff;font-size:26px}
"""
FOOT = (f"<div class='foot'><img src='{BADGE_ESC}'><span><b>Rusemberg Fernandes</b> · Advogado · OAB/PB nº 30.070"
        "<br>Campina Grande e João Pessoa · rusemberg.adv.br</span></div>")


def estrela(cx, cy, r, cor, op=1.0):
    pts = []
    for i in range(10):
        a = math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * 0.42
        pts.append(f"{cx + rr * math.cos(a):.1f},{cy - rr * math.sin(a):.1f}")
    return f"<polygon points='{' '.join(pts)}' fill='{cor}' opacity='{op}'/>"


def brilhos(rng, n, area, cor, livre=()):
    """Pontos e estrelinhas; nada cai dentro das caixas de 'livre' (onde fica o texto)."""
    x0, y0, x1, y1 = area
    s = ""
    for _ in range(n):
        x, y = rng.uniform(x0, x1), rng.uniform(y0, y1)
        if any(a <= x <= c and b <= y <= d for a, b, c, d in livre):
            continue
        r = rng.choice([2, 2, 3, 3, 4, 6])
        op = rng.uniform(.35, .9)
        s += (estrela(x, y, r * 2.4, cor, op) if r >= 6 else f"<circle cx='{x:.0f}' cy='{y:.0f}' r='{r}' fill='{cor}' opacity='{op:.2f}'/>")
    return s


def natal():
    rng = random.Random(25)
    svg = ["<svg class='cx' viewBox='0 0 1080 1350'>",
           "<defs><radialGradient id='g' cx='50%' cy='38%' r='75%'><stop offset='0' stop-color='#1d5a43'/>"
           "<stop offset='.6' stop-color='#0f3b2c'/><stop offset='1' stop-color='#082419'/></radialGradient>"
           "<radialGradient id='luz' cx='50%' cy='50%' r='50%'><stop offset='0' stop-color='#F6DD8A' stop-opacity='.55'/>"
           "<stop offset='1' stop-color='#F6DD8A' stop-opacity='0'/></radialGradient></defs>",
           "<rect width='1080' height='1350' fill='url(#g)'/>",
           brilhos(rng, 80, (20, 20, 1060, 1170), '#E7C766', [(120, 320, 960, 630)])]
    # enfeites pendurados no alto
    for x, comp, r, cor in [(150, 170, 46, '#B3262C'), (300, 260, 34, '#E7C766'), (780, 230, 40, '#E7C766'),
                            (930, 150, 50, '#B3262C'), (560, 120, 28, '#B3262C')]:
        svg.append(f"<line x1='{x}' y1='0' x2='{x}' y2='{comp}' stroke='#E7C766' stroke-width='2' opacity='.8'/>")
        svg.append(f"<rect x='{x - 9}' y='{comp - 6}' width='18' height='14' rx='3' fill='#C9A646'/>")
        svg.append(f"<circle cx='{x}' cy='{comp + r + 6}' r='{r}' fill='{cor}'/>")
        svg.append(f"<circle cx='{x - r * .35:.0f}' cy='{comp + r * .65 + 6:.0f}' r='{r * .28:.0f}' fill='#fff' opacity='.28'/>")
    # árvore estilizada de luzes douradas
    cx, topo, base = 540, 720, 1146
    svg.append(f"<ellipse cx='{cx}' cy='960' rx='330' ry='300' fill='url(#luz)'/>")
    for i in range(7):
        y = topo + 40 + i * 52
        half = 34 + i * 38
        svg.append(f"<path d='M{cx - half},{y + 30} Q{cx},{y + 62} {cx + half},{y + 30}' fill='none' stroke='#E7C766' stroke-width='3' opacity='.9'/>")
        for k in range(i + 2):
            t = (k + .5) / (i + 2)
            px = cx - half + 2 * half * t
            py = y + 30 + (1 - (2 * t - 1) ** 2) * 16
            svg.append(f"<circle cx='{px:.0f}' cy='{py:.0f}' r='7' fill='{['#F6DD8A', '#E04A4F', '#FFFFFF'][(i + k) % 3]}'/>")
    svg.append(f"<rect x='{cx - 20}' y='{base - 18}' width='40' height='26' fill='#7a5a2a'/>")
    svg.append(estrela(cx, topo + 10, 40, '#F6DD8A'))
    svg.append("</svg>")
    corpo = ("<div style='position:absolute;left:88px;right:88px;top:330px;text-align:center'>"
             "<div class='tag'>25 de dezembro</div>"
             "<h1 style='font-size:150px;margin-top:26px'>Feliz <em>Natal</em></h1>"
             "<p class='txt' style='margin-top:30px'>Que a sua casa esteja cheia de quem você ama.</p></div>")
    return f"<html><head><style>{BASE}</style></head><body><div class='w'>{''.join(svg)}{corpo}{FOOT}</div></body></html>"


def ano_novo():
    rng = random.Random(2027)
    svg = ["<svg class='cx' viewBox='0 0 1080 1350'>",
           "<defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#0a1424'/>"
           "<stop offset='.65' stop-color='#13284a'/><stop offset='1' stop-color='#1c2f4f'/></linearGradient></defs>",
           "<rect width='1080' height='1350' fill='url(#g)'/>",
           brilhos(rng, 100, (10, 10, 1070, 1160), '#F6DD8A', [(150, 630, 930, 1100)])]
    # fogos de artifício dourados
    for cx, cy, r, raios, cor in [(220, 260, 170, 22, '#E7C766'), (860, 200, 140, 18, '#F6DD8A'),
                                  (760, 520, 95, 16, '#ffffff'), (300, 600, 80, 14, '#E7C766')]:
        for i in range(raios):
            a = 2 * math.pi * i / raios
            x1, y1 = cx + r * .25 * math.cos(a), cy + r * .25 * math.sin(a)
            x2, y2 = cx + r * math.cos(a), cy + r * math.sin(a)
            svg.append(f"<line x1='{x1:.0f}' y1='{y1:.0f}' x2='{x2:.0f}' y2='{y2:.0f}' stroke='{cor}' stroke-width='4' stroke-linecap='round' opacity='.85'/>")
            svg.append(f"<circle cx='{cx + r * 1.08 * math.cos(a):.0f}' cy='{cy + r * 1.08 * math.sin(a):.0f}' r='5' fill='{cor}'/>")
    svg.append("</svg>")
    corpo = ("<div style='position:absolute;left:88px;right:88px;top:640px;text-align:center'>"
             "<div class='tag'>Feliz Ano-Novo</div>"
             "<h1 style='font-size:260px;margin-top:6px;color:#E7C766;letter-spacing:4px'>2027</h1>"
             "<p class='txt' style='margin-top:70px'>Que o novo ano traga saúde, paz<br>e coragem para recomeçar.</p></div>")
    return f"<html><head><style>{BASE}</style></head><body><div class='w'>{''.join(svg)}{corpo}{FOOT}</div></body></html>"


async def main():
    await render({"2026-12-25": [natal()], "2027-01-01": [ano_novo()]}, OUT + "/_tmp")
    for dia, nome in [("2026-12-25", "natal"), ("2027-01-01", "ano-novo")]:
        os.replace(f"{OUT}/_tmp/{dia}/c1.jpg", f"{OUT}/{dia}/{nome}.jpg")
        os.rmdir(f"{OUT}/_tmp/{dia}")
    os.rmdir(f"{OUT}/_tmp")

asyncio.run(main())
