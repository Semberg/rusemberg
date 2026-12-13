# Gerador das artes do Instagram do escritório, @rusembergadv (1080x1350, JPEG).
# Identidade do site rusemberg.adv.br: fundo claro (creme e branco), títulos em
# Cormorant Garamond, texto em Barlow, dourado nos destaques e a foto oficial
# na capa (o rosto nunca pode ser cortado pela borda nem coberto por texto).
# Uso: um script de lote (como lote-2026-12.py) monta as páginas com page(),
# capa(), li() e cta() e chama render(posts, OUT).
import asyncio, base64, os
from playwright.async_api import async_playwright

A = os.path.join(os.path.dirname(__file__), "assets")


def _b64(name, mime):
    return f"data:{mime};base64," + base64.b64encode(open(os.path.join(A, name), "rb").read()).decode()


def _font(fam, f, wt, style="normal"):
    return f"@font-face{{font-family:'{fam}';src:url({_b64(f, 'font/woff2')}) format('woff2');font-weight:{wt};font-style:{style}}}"


FONTS = (_font("Cormorant", "cormorant-garamond-latin-600-normal.woff2", 600)
         + _font("Cormorant", "cormorant-garamond-latin-500-italic.woff2", 500, "italic")
         + _font("Barlow", "barlow-latin-400-normal.woff2", 400)
         + _font("Barlow", "barlow-latin-500-normal.woff2", 500)
         + _font("Barlow", "barlow-latin-600-normal.woff2", 600))
BADGE = _b64("badge-on-light-transparent.png", "image/png")
FOTO = _b64("rusemberg-escritorio-real.jpg", "image/jpeg")

CSS = FONTS + """*{margin:0;box-sizing:border-box}
body{font-family:Barlow,sans-serif;color:#3d4046;background:#F5F2EA}
.wrap{position:relative;width:1080px;height:1350px;padding:92px 88px 72px;display:flex;flex-direction:column;overflow:hidden;background:#F5F2EA}
.wrap.branco{background:#fff}
.wrap::before{content:"";position:absolute;left:88px;top:0;width:120px;height:8px;background:#DCB651}
h1{font-family:Cormorant;font-weight:600;line-height:1.02;color:#26292e;letter-spacing:-.5px}
h1 em,.d{font-style:italic;font-weight:500;color:#9a7a2c}
p{font-size:44px;line-height:1.45}
b{color:#26292e;font-weight:600}
.tag{align-self:flex-start;font:600 26px Barlow;letter-spacing:3px;text-transform:uppercase;color:#9a7a2c;display:flex;align-items:center;gap:18px}
.tag::before{content:"";width:56px;height:2px;background:#DCB651}
.foot{margin-top:auto;padding-top:28px;border-top:1px solid #e5e3df;display:flex;align-items:center;gap:22px}
.foot img{width:84px;height:84px}
.foot span{font-size:24px;line-height:1.35;color:#6b6f76}.foot span b{font-size:26px}
.swipe{margin-top:auto;font:500 28px Barlow;color:#9a7a2c}
.step{display:flex;gap:30px;align-items:flex-start;margin-top:60px}
.n{flex:none;font:600 64px/1 Cormorant;color:#DCB651;width:80px}
.step b{display:block;font:600 46px/1.2 Barlow;color:#26292e;margin-bottom:10px}
.step p{font-size:38px;color:#6b6f76}
.box{margin-top:44px;background:#fff;border-left:6px solid #DCB651;padding:34px 38px}
.box p{font-size:38px}
.lei{font-size:27px;color:#6b6f76;margin-top:34px}
"""

FOOT = ("<div class='foot'><img src='" + BADGE + "'><span><b>Rusemberg Fernandes</b> · Advogado · OAB/PB nº 30.070"
        "<br>Inventário, herança e empresas · rusemberg.adv.br</span></div>")
SWIPE = "<div class='swipe'>Arrasta para o lado →</div>"


def page(body, branco=False):
    cls = "wrap branco" if branco else "wrap"
    return f"<html><head><style>{CSS}</style></head><body><div class='{cls}'>{body}</div></body></html>"


def capa(tag, titulo, sub=""):
    """Capa com a foto oficial à direita, recortada da cintura para cima (rosto inteiro, sem texto por cima)."""
    foto = (f"<div style='position:absolute;right:0;top:0;width:470px;height:1350px;"
            f"background:url({FOTO}) 46% 0/auto 1500px no-repeat'></div>"
            "<div style='position:absolute;right:470px;top:0;width:6px;height:1350px;background:#DCB651'></div>")
    corpo = (f"<div style='width:470px;display:flex;flex-direction:column;flex:1'>"
             f"<span class='tag'>{tag}</span><h1 style='font-size:80px;margin-top:70px'>{titulo}</h1>"
             + (f"<p style='margin-top:44px;font-size:36px'>{sub}</p>" if sub else "")
             + f"{SWIPE}<div class='foot' style='border:0;padding-top:24px'><img src='{BADGE}'><span><b>Rusemberg Fernandes</b><br>Advogado · OAB/PB nº 30.070</span></div></div>")
    return page(foto + corpo)


def li(items, start=1):
    return "".join(f"<div class='step'><div class='n'>{i + start:02d}</div><div><b>{t}</b><p>{d}</p></div></div>"
                   for i, (t, d) in enumerate(items))


def cta(h, s):
    return page(f"<span class='tag'>Fale com o escritório</span><h1 style='font-size:92px;margin-top:64px'>{h}</h1>"
                f"<p style='margin-top:50px'>{s}</p>"
                "<p style='margin-top:30px;color:#9a7a2c;font-weight:600'>Atendimento presencial e online · link na bio</p>"
                f"{FOOT}", branco=True)


async def render(posts, out):
    """posts = {"AAAA-MM-DD": [html, ...]} -> out/AAAA-MM-DD/c1.jpg ..."""
    async with async_playwright() as p:
        exe = os.environ.get("CHROME")
        b = await p.chromium.launch(**({"executable_path": exe} if exe else {}))
        for day, pgs in posts.items():
            os.makedirs(f"{out}/{day}", exist_ok=True)
            for i, html in enumerate(pgs, 1):
                pg = await b.new_page(viewport={"width": 1080, "height": 1350})
                await pg.set_content(html)
                await pg.evaluate("document.fonts.ready")
                await pg.wait_for_timeout(200)
                await pg.screenshot(path=f"{out}/{day}/c{i}.jpg", type="jpeg", quality=90)
                await pg.close()
        await b.close()
