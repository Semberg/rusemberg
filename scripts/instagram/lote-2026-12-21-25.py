# Semana de 21 a 25/12/2026 do @rusembergadv (preparado em 20/12/2026).
# Regra de variedade do Rusemberg (14/12 e 19/12): fundo e modelo de capa
# diferentes entre os posts da semana e das 2 semanas anteriores.
#  - 21/12 (refeito, pasta nova 2026-12-21b): fundo azul-petróleo sólido, sem foto,
#    capa com número grande e ilustração vetorial de escritura com carimbo.
#  - 25/12 19h (novo, pasta 2026-12-25b): fundo branco limpo com bloco azul-marinho,
#    retrato de terno azul em moldura redonda, comparativo em duas colunas.
# Fontes de cada afirmação estão na própria arte (classe lei) ou na legenda.
import asyncio, os
from arte import *
from arte import _b64

OUT = os.path.join(os.path.dirname(__file__), "..", "..", "ig")
BADGE_D = _b64("badge-on-dark-transparent.png", "image/png")
RETRATO = _b64("rusemberg-retrato.jpg", "image/jpeg")

# ---------------- 21/12: azul-petróleo ----------------
PET = """<style>
.wrap,.wrap.branco{background:#0E3F4A;color:#d6e3e4;background-image:radial-gradient(70% 50% at 100% 0%,rgba(255,255,255,.07),transparent 70%)}
.wrap::before{background:#DCB651}
h1{color:#fff} h1 em{color:#E8C46A} p{color:#cfdfe0} b{color:#fff}
.tag{color:#E8C46A}.tag::before{background:#E8C46A}.lei{color:#8fb0b4}.swipe{color:#E8C46A}
.step{background:rgba(255,255,255,.06);border-radius:18px;padding:30px 34px;margin-top:30px}
.step p{color:#bcd0d2}.step b{color:#fff}.n{color:#E8C46A}
.box{background:#F5F2EA;border-left-color:#DCB651;border-radius:0 14px 14px 0}.box p{color:#26292e}.box b{color:#0E3F4A}
.foot{border-top-color:rgba(255,255,255,.18)}.foot span{color:#bcd0d2}.foot span b{color:#fff}
</style>"""
FOOT_D = FOOT.replace(BADGE, BADGE_D)


def pet(body):
    return page(PET + body)


ESCRITURA = """<svg viewBox='0 0 420 520' style='position:absolute;right:70px;top:150px;width:420px;height:520px'>
 <g transform='rotate(6 210 260)'>
  <rect x='40' y='30' width='330' height='440' rx='10' fill='#F5F2EA'/>
  <rect x='40' y='30' width='330' height='70' rx='10' fill='#E9E3D3'/>
  <text x='205' y='76' text-anchor='middle' font-family='Cormorant' font-weight='600' font-size='34' fill='#26292e'>Escritura pública</text>
  <g fill='#cfc8b6'>
   <rect x='80' y='140' width='250' height='10' rx='5'/><rect x='80' y='170' width='220' height='10' rx='5'/>
   <rect x='80' y='200' width='240' height='10' rx='5'/><rect x='80' y='230' width='180' height='10' rx='5'/>
   <rect x='80' y='280' width='250' height='10' rx='5'/><rect x='80' y='310' width='200' height='10' rx='5'/>
  </g>
  <path d='M85 420 q30 -40 60 0 t60 -6' stroke='#26292e' stroke-width='4' fill='none'/>
  <line x1='80' y1='432' x2='230' y2='432' stroke='#9a9384' stroke-width='2'/>
 </g>
 <g transform='translate(300 400) rotate(-14)'>
  <circle r='78' fill='none' stroke='#DCB651' stroke-width='8'/>
  <circle r='60' fill='none' stroke='#DCB651' stroke-width='3'/>
  <text y='-8' text-anchor='middle' font-family='Barlow' font-weight='600' font-size='15' letter-spacing='2' fill='#DCB651'>TABELIONATO</text>
  <text y='26' text-anchor='middle' font-family='Cormorant' font-weight='600' font-size='30' fill='#DCB651'>de Notas</text>
 </g>
</svg>"""

capa21 = pet(
    ESCRITURA
    + "<span class='tag'>Inventário</span>"
    "<div style='margin-top:90px;font:600 380px/1 Cormorant;color:#E8C46A;height:330px'>5</div>"
    "<h1 style='font-size:88px;margin-top:70px;width:660px'>coisas sobre o <em>inventário em cartório</em></h1>"
    "<p style='margin-top:30px;font-size:36px;width:600px'>que a família precisa saber antes de começar.</p>"
    "<div style='margin-top:auto;display:flex;justify-content:space-between;align-items:center'>"
    "<span class='swipe' style='margin:0'>Arrasta para o lado →</span>"
    f"<span style='display:flex;align-items:center;gap:16px;font:500 24px Barlow;color:#bcd0d2'><img src='{BADGE_D}' style='width:64px;height:64px'>Rusemberg Fernandes · OAB/PB nº 30.070</span></div>")

posts = {
"2026-12-21b": [
 capa21,
 pet("<span class='tag'>1 · Quando dá para usar</span>"
     "<h1 style='font-size:78px;margin-top:56px'>Herdeiros capazes e <em>de acordo</em> com a partilha.</h1>"
     "<p style='margin-top:40px'>Sem conflito, o inventário pode ser feito por escritura pública, sem processo judicial.</p>"
     "<div class='box'><p>Desde 2024, também é possível em alguns casos com herdeiro menor ou incapaz, ou com testamento, cumpridos os requisitos.</p></div>"
     "<p class='lei'>CPC, art. 610, § 1º · Resolução CNJ nº 571/2024</p>" + SWIPE),
 pet("<span class='tag'>2 e 3 · Advogado e cartório</span>"
     + li([("O advogado é obrigatório", "A escritura só é lavrada com a assistência de advogado, que pode ser comum a todos os herdeiros."),
           ("Qualquer cartório de notas", "A família escolhe o tabelionato. Não precisa ser o da cidade onde a pessoa faleceu nem onde estão os bens.")], 2)
     + "<p class='lei'>CPC, art. 610, § 2º · Resolução CNJ nº 35/2007, art. 1º</p>" + SWIPE),
 pet("<span class='tag'>4 · Prazo e imposto</span>"
     "<h1 style='font-size:84px;margin-top:56px'>Dois meses a partir do <em>falecimento</em>.</h1>"
     "<p style='margin-top:36px'>É o prazo para abrir o inventário. O atraso pode gerar multa sobre o ITCD, conforme a lei de cada estado.</p>"
     "<div class='box'><p><b>Novidade:</b> desde agosto de 2026, o cartório pode lavrar a escritura antes do pagamento do ITCD. O imposto continua devido.</p></div>"
     "<p class='lei'>CPC, art. 611 · Resolução CNJ nº 695/2026</p>" + SWIPE),
 pet("<span class='tag'>5 · Documentos</span>"
     "<h1 style='font-size:76px;margin-top:56px'>Comece reunindo <em>os papéis</em>.</h1>"
     + li([("Do falecido", "Certidão de óbito, documentos pessoais e, se houver, testamento."),
           ("Dos herdeiros", "Documentos pessoais e certidões de casamento ou nascimento."),
           ("Dos bens", "Matrículas de imóveis, documentos de veículos e extratos.")]) + SWIPE),
 pet("<span class='tag'>Fale com o escritório</span><h1 style='font-size:92px;margin-top:64px'>Tem um inventário <em>para resolver?</em></h1>"
     "<p style='margin-top:50px'>Converse com o escritório para entender se o caso cabe no cartório e quais são os custos antes de começar.</p>"
     "<p style='margin-top:30px;color:#E8C46A;font-weight:600'>Atendimento presencial e online · link na bio</p>" + FOOT_D),
],
}

# ---------------- 25/12 19h: branco com bloco azul-marinho ----------------
NAVY = "#15233F"
BR = """<style>
.wrap,.wrap.branco{background:#fff}
.wrap::before{display:none}
h1{color:#15233F} h1 em{color:#9a7a2c}
.col{flex:1;border-radius:20px;padding:40px 36px}
.col h2{font:600 58px/1.05 Cormorant;margin-bottom:20px}
.col p{font-size:36px;line-height:1.4}
.ck{display:flex;gap:22px;align-items:flex-start;margin-top:34px}
.ck i{flex:none;width:46px;height:46px;border-radius:50%;background:#15233F;color:#E8C46A;font:600 30px/46px Barlow;text-align:center;font-style:normal}
.ck p{font-size:38px}
</style>"""


def br(body):
    return page(BR + body, branco=True)


def topo(tag):
    return (f"<div style='position:absolute;left:0;top:0;right:0;height:150px;background:{NAVY}'></div>"
            f"<div style='position:relative;margin-top:-40px;height:100px;display:flex;align-items:center'>"
            f"<span class='tag' style='color:#E8C46A'>{tag}</span></div>")


capa25 = br(
    f"<div style='position:absolute;left:0;top:0;right:0;height:640px;background:{NAVY}'></div>"
    "<div style='position:absolute;left:88px;top:604px;width:120px;height:8px;background:#DCB651'></div>"
    "<div style='position:absolute;right:88px;top:150px;width:400px;height:400px;border-radius:50%;overflow:hidden;"
    f"border:8px solid #DCB651;background:#141210 url({RETRATO}) 50% 8%/150% auto no-repeat'></div>"
    "<div style='position:relative;width:480px;margin-top:40px'><span class='tag' style='color:#E8C46A'>Herança</span>"
    "<p style='margin-top:60px;font:500 40px/1.35 Barlow;color:#d7dceb'>Seguro de vida<br>e previdência<br>privada (VGBL e PGBL)</p></div>"
    "<div style='position:relative;margin-top:300px'><h1 style='font-size:112px'>Entram na <em>herança?</em></h1>"
    "<p style='margin-top:30px;font-size:40px;color:#5b616b'>O que a lei e o STF dizem, em 3 cartões.</p></div>"
    "<div style='margin-top:auto;display:flex;justify-content:space-between;align-items:center'>"
    "<span class='swipe' style='margin:0'>Arrasta para o lado →</span>"
    f"<span style='display:flex;align-items:center;gap:16px;font:500 24px Barlow;color:#6b6f76'><img src='{BADGE}' style='width:64px;height:64px'>Rusemberg Fernandes · OAB/PB nº 30.070</span></div>")

posts["2026-12-25b"] = [
 capa25,
 br(topo("Lado a lado")
    + "<h1 style='font-size:76px;margin-top:70px'>Dois produtos, <em>duas regras</em>.</h1>"
    "<div style='display:flex;gap:28px;margin-top:56px'>"
    f"<div class='col' style='background:{NAVY};color:#d7dceb'><h2 style='color:#fff'>Seguro de vida</h2>"
    "<p>O valor vai direto para quem foi indicado como beneficiário.</p>"
    "<p style='margin-top:22px'><b style='color:#E8C46A'>Não é herança</b> e não paga as dívidas de quem faleceu.</p></div>"
    "<div class='col' style='background:#F3F0E8;color:#3d4046'><h2 style='color:#15233F'>VGBL e PGBL</h2>"
    "<p>Planos de previdência privada aberta com beneficiário indicado.</p>"
    "<p style='margin-top:22px'><b>Sem ITCD</b> no repasse aos beneficiários quando o titular morre.</p></div></div>"
    "<p class='lei'>Código Civil, art. 794 · STF, RE 1.363.013 (Tema 1.214)</p>" + SWIPE),
 br(topo("Sem beneficiário indicado")
    + "<h1 style='font-size:78px;margin-top:70px'>Se ninguém foi indicado no <em>seguro de vida</em>:</h1>"
    "<div class='ck'><i>½</i><p><b>Metade</b> vai para o cônjuge não separado judicialmente.</p></div>"
    "<div class='ck'><i>½</i><p><b>A outra metade</b> vai para os herdeiros, na ordem da lei.</p></div>"
    "<p style='margin-top:40px;font-size:36px;color:#5b616b'>A mesma regra vale quando a indicação feita não puder prevalecer.</p>"
    "<p class='lei'>Código Civil, art. 792</p>" + SWIPE),
 br(topo("Cuidados práticos")
    + "<h1 style='font-size:78px;margin-top:70px'>Revise a apólice e o plano <em>de tempos em tempos</em>.</h1>"
    "<div class='ck'><i>✓</i><p>Confira quem está indicado como beneficiário. Casamento, divórcio e filhos mudam o cenário.</p></div>"
    "<div class='ck'><i>✓</i><p>Guarde em lugar conhecido da família o número da apólice e do plano.</p></div>"
    "<div class='ck'><i>✓</i><p>Os outros bens continuam dependendo de inventário.</p></div>" + SWIPE),
 br(f"<div style='position:absolute;left:0;top:0;bottom:0;width:26px;background:{NAVY}'></div>"
    "<span class='tag'>Fale com o escritório</span><h1 style='font-size:92px;margin-top:64px'>Organizando o <em>futuro da família?</em></h1>"
    "<p style='margin-top:50px'>Seguro, previdência, doação e testamento podem fazer parte de um planejamento sucessório. Vale entender o que se aplica ao seu caso.</p>"
    "<p style='margin-top:30px;color:#9a7a2c;font-weight:600'>Atendimento presencial e online · link na bio</p>" + FOOT),
]

if __name__ == "__main__":
    asyncio.run(render(posts, OUT))
