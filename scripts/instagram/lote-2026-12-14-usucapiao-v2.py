# Usucapião (14/12/2026), versão 2: pedido do Rusemberg para variar fotos e layouts
# entre os posts. Tema escuro (grafite e dourado) e o retrato de terno azul na capa,
# em faixa larga no alto (rosto inteiro, sem texto por cima). Pasta nova 2026-12-14c.
import asyncio, os
from arte import *
from arte import _b64

OUT = os.path.join(os.path.dirname(__file__), "..", "..", "ig")
RETRATO = _b64("rusemberg-retrato.jpg", "image/jpeg")
BADGE_D = _b64("badge-on-dark-transparent.png", "image/png")

ESCURO = """<style>
.wrap,.wrap.branco{background:#1E2227;color:#cfcac0}
h1{color:#fff} p{color:#cfcac0} b{color:#fff}
.tag{color:#DCB651}.lei{color:#9c978d}.swipe{color:#DCB651}
.step p{color:#b5b0a6}.step b{color:#fff}
.box{background:#272c32}.box p{color:#e2ddd3}
.foot{border-top-color:#3a3f45}.foot span{color:#b5b0a6}
.big{font:600 230px/0.9 Cormorant;color:#DCB651}
</style>"""
FOOT_D = FOOT.replace(BADGE, BADGE_D)
SW = SWIPE

def dark(body):
    return page(ESCURO + body)

def capa_foto(tag, titulo):
    foto = (f"<div style='position:absolute;left:165px;top:90px;width:750px;height:640px;overflow:hidden;background:linear-gradient(#141210,#1b1915 60px);outline:2px solid #DCB651;outline-offset:14px'>"
            f"<img src='{RETRATO}' style='width:750px;display:block;margin-top:44px;-webkit-mask-image:linear-gradient(transparent,#000 46px)'></div>"
            "<div style='position:absolute;left:88px;top:-10px;width:0px;height:6px;background:#DCB651'></div>")
    corpo = (f"<div style='margin-top:720px;display:flex;flex-direction:column;flex:1'>"
             f"<span class='tag'>{tag}</span><h1 style='font-size:86px;margin-top:30px'>{titulo}</h1>"
             f"<div style='margin-top:auto;display:flex;justify-content:space-between;align-items:center'>"
             f"<span class='swipe' style='margin:0'>Arrasta para o lado →</span>"
             f"<span style='font:500 24px Barlow;color:#9c978d'>Rusemberg Fernandes · OAB/PB nº 30.070</span></div></div>")
    return dark(foto + corpo)

def prazo(n, unid, txt):
    return (f"<div style='display:flex;gap:40px;align-items:center;margin-top:44px;padding-bottom:36px;border-bottom:1px solid #3a3f45'>"
            f"<div style='flex:none;width:250px;text-align:right'><span class='big' style='font-size:150px'>{n}</span>"
            f"<div style='font:600 26px Barlow;letter-spacing:3px;color:#DCB651;text-transform:uppercase'>{unid}</div></div>"
            f"<p style='font-size:36px'>{txt}</p></div>")

posts = {
"2026-12-14c": [
 capa_foto("Usucapião", "Imóvel <em>sem escritura?</em> A usucapião pode resolver."),
 dark("<span class='tag'>O que é</span>"
      "<h1 style='font-size:84px;margin-top:70px'>Quem usa o imóvel como dono, por tempo suficiente, <em>pode virar dono</em>.</h1>"
      "<div class='box'><p>A posse precisa ser contínua, sem oposição e com intenção de dono. O prazo depende da modalidade.</p></div>"
      "<p class='lei'>Código Civil, arts. 1.238 a 1.244</p>" + SW),
 dark("<span class='tag'>Os prazos mais comuns</span>"
      + prazo("15", "anos", "Sem documento. Cai para <b>10 anos</b> se a pessoa mora no imóvel ou fez nele obras produtivas.")
      + prazo("10", "anos", "Com documento de compra (justo título) e boa-fé.")
      + prazo("5", "anos", "Imóvel urbano de até 250 m², usado como moradia, por quem não tem outro imóvel.")
      + "<p class='lei'>Código Civil, arts. 1.238, 1.240 e 1.242</p>" + SW),
 dark("<span class='tag'>Herança e usucapião</span>"
      "<div class='big' style='margin-top:80px'>+</div>"
      "<h1 style='font-size:84px;margin-top:10px'>O herdeiro pode <em>somar</em> o tempo de posse.</h1>"
      "<p style='margin-top:40px'>Quem herda continua a posse de quem faleceu. Assim, o tempo dos pais pode contar para completar o prazo.</p>"
      "<p class='lei'>Código Civil, arts. 1.207 e 1.243</p>" + SW),
 dark("<span class='tag'>Sem processo judicial</span>"
      "<h1 style='font-size:84px;margin-top:70px'>Dá para pedir <em>no cartório</em>.</h1>"
      + li([("Advogado", "O pedido é assinado por advogado."),
            ("Ata notarial", "O tabelião registra o tempo e a forma da posse."),
            ("Planta e memorial", "Feitos por profissional habilitado."),
            ("Provas da posse", "Contas, IPTU, fotos, recibos e testemunhas.")])
      + "<p class='lei'>Lei nº 6.015/1973, art. 216-A</p>" + SW),
 dark("<span class='tag'>Fale com o escritório</span><h1 style='font-size:96px;margin-top:80px'>Tem imóvel <em>sem documento?</em></h1>"
      "<p style='margin-top:50px'>Casa herdada sem inventário, terreno comprado só com recibo: vale entender qual caminho regulariza o seu caso.</p>"
      "<p style='margin-top:30px;color:#DCB651;font-weight:600'>Atendimento presencial e online · link na bio</p>" + FOOT_D),
],
}

if __name__ == "__main__":
    asyncio.run(render(posts, OUT))
