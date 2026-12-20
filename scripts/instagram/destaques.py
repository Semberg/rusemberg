# Capas e stories dos destaques do @rusembergadv (13/12/2026):
# Inventário, Herança, Testamento e Empresas. Capa 1080x1920 com o ícone no centro
# (o Instagram mostra um círculo do meio da imagem) e um story de apresentação por tema.
# Uso: python3 scripts/instagram/destaques.py <pasta de saída>
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from arte import FONTS, _b64  # noqa: E402
from playwright.async_api import async_playwright

SELO = _b64("badge-on-dark-transparent.png", "image/png")
OURO = "#DCB651"
BASE = FONTS + """*{margin:0;box-sizing:border-box}
.w{width:1080px;height:1920px;position:relative;overflow:hidden;background:radial-gradient(70% 45% at 50% 50%,#2a2f36,#16191d);font-family:Barlow,sans-serif;color:#EFE9DA}
h1{font-family:Cormorant;font-weight:600;color:#fff;line-height:1}
h1 em{font-style:italic;font-weight:500;color:#E7C766}
"""

ICONES = {
    "inventario": "<rect x='60' y='40' width='120' height='160' rx='8'/><path d='M90 85h60M90 115h60M90 145h35'/><circle cx='160' cy='170' r='26' stroke='#E7C766'/><path d='M149 170l8 8 15-16' stroke='#E7C766'/>",
    "heranca": "<path d='M120 40 200 105H40Z'/><path d='M55 105v95h130v-95'/><circle cx='100' cy='150' r='14'/><circle cx='140' cy='150' r='14'/><path d='M80 200c0-20 40-20 40 0M120 200c0-20 40-20 40 0' stroke='#E7C766'/>",
    "testamento": "<path d='M70 40h80l30 30v130H70Z'/><path d='M150 40v30h30'/><path d='M90 95h70M90 120h70M90 145h45'/><path d='M100 178c15-14 25 10 40-4s25 4 30-2' stroke='#E7C766'/>",
    "sobre": "<circle cx='120' cy='85' r='38'/><path d='M55 200c0-40 30-62 65-62s65 22 65 62'/><path d='M100 165l20 16 20-16' stroke='#E7C766'/>",
    "guias": "<path d='M40 60c30-12 60-12 80 6v134c-20-18-50-18-80-6Z'/><path d='M200 60c-30-12-60-12-80 6v134c20-18 50-18 80-6Z'/><path d='M150 95h28M150 125h28' stroke='#E7C766'/>",
    "atendimento": "<path d='M40 60h160v100H105l-40 32v-32H40Z'/><path d='M80 100h80M80 128h50' stroke='#E7C766'/>",
    "usucapiao": "<path d='M120 40 200 105H40Z'/><path d='M55 105v95h130v-95'/><rect x='100' y='140' width='40' height='60'/><path d='M150 60v-20h20v36' stroke='#E7C766'/><circle cx='190' cy='190' r='26' stroke='#E7C766'/><path d='M190 176v14l9 6' stroke='#E7C766'/>",
    "empresas": "<rect x='50' y='75' width='140' height='115' rx='8'/><path d='M50 112h140'/><rect x='95' y='45' width='50' height='30' rx='5'/><circle cx='120' cy='112' r='10' stroke='#E7C766' fill='#16191d'/>",
}

STORIES = {
    "sobre": ("Sobre", "Rusemberg Tavares Fernandes, advogado inscrito na OAB/PB sob o nº 30.070.",
              ["Mais de 20 anos dirigindo e gerenciando empresas antes da advocacia", "Pós-graduado em Direito Civil e Processual Civil e em Direito Imobiliário", "Foco em inventário, herança, sucessão e empresas"]),
    "guias": ("Guias", "Guias gratuitos, em linguagem simples, para ler antes da consulta.",
              ["Inventário extrajudicial e imóvel no nome do falecido", "Dinheiro do falecido: banco, FGTS e precatórios", "Holding familiar e morte de sócio"]),
    "atendimento": ("Atendimento", "Presencial em Campina Grande e João Pessoa, ou online para todo o Brasil.",
                    ["Você conta o caso pelo WhatsApp e combinamos o horário", "Na consulta, caminhos, riscos e prazos explicados com clareza", "Honorários e contrato sempre por escrito"]),
    "inventario": ("Inventário", "Quando alguém falece, os bens só podem ser vendidos ou transferidos depois do inventário.",
                   ["Pode ser feito em cartório, quando os herdeiros estão de acordo", "Na Justiça, quando há conflito ou exigência legal", "Deve ser aberto em até 2 meses do óbito (CPC, art. 611)"]),
    "heranca": ("Herança", "Dinheiro em banco, imóvel no nome do falecido, FGTS, precatório: cada um tem um caminho.",
                ["Alguns valores dispensam inventário (Lei 6.858/1980)", "Imóvel só muda de nome com a partilha registrada", "Seguro de vida vai direto ao beneficiário"]),
    "testamento": ("Testamento", "Planejar a sucessão em vida evita conflitos e surpresas para a família.",
                   ["Testamento, doação em vida e holding familiar", "Com herdeiros necessários, metade é reservada a eles", "Cada família tem a solução que cabe nela"]),
    "usucapiao": ("Usucapião", "Quem usa um imóvel como dono há anos, sem escritura, pode regularizar.",
                  ["Em cartório, quando não há oposição (Lei 6.015/1973, art. 216-A)", "Prazos de 2 a 15 anos, conforme o caso (Código Civil, arts. 1.238 a 1.242)", "Com o registro, o imóvel passa para o seu nome"]),
    "empresas": ("Empresas", "Assessoria jurídica para pequenas e médias empresas, com experiência em gestão.",
                 ["Contrato social e acordo de sócios", "O que fazer quando um sócio falece", "Defesa trabalhista do empregador e escala 5x2"]),
}


def svg(k, tam):
    return (f"<svg width='{tam}' height='{tam}' viewBox='0 0 240 240' fill='none' stroke='{OURO}' stroke-width='7' "
            f"stroke-linecap='round' stroke-linejoin='round'>{ICONES[k]}</svg>")


def capa(k):
    return (f"<html><head><style>{BASE}</style></head><body><div class='w' style='display:flex;align-items:center;justify-content:center'>"
            f"<div style='width:620px;height:620px;border-radius:50%;border:4px solid {OURO};display:flex;align-items:center;justify-content:center'>{svg(k, 380)}</div>"
            "</div></body></html>")


def story(k):
    tit, lead, itens = STORIES[k]
    li = "".join(f"<div style='display:flex;gap:26px;margin-top:40px'><span style='flex:none;width:18px;height:18px;margin-top:20px;border:2px solid {OURO};transform:rotate(45deg)'></span><span style='font-size:44px;line-height:1.35'>{t}</span></div>" for t in itens)
    return (f"<html><head><style>{BASE}</style></head><body><div class='w' style='padding:230px 96px 0'>"
            f"<div style='display:flex;align-items:center;gap:30px'>{svg(k, 150)}<div style='font:600 30px Barlow;letter-spacing:6px;color:{OURO};text-transform:uppercase'>Rusemberg Advocacia</div></div>"
            f"<h1 style='font-size:150px;margin-top:60px'>{tit}</h1>"
            f"<p style='font-size:50px;line-height:1.35;margin-top:46px;color:#fff'>{lead}</p>{li}"
            f"<div style='position:absolute;left:96px;right:96px;bottom:250px;border-top:2px solid rgba(220,182,81,.4);padding-top:44px'>"
            f"<div style='font:600 44px Barlow;color:#E7C766'>Guias grátis no link da bio</div>"
            f"<div style='font-size:36px;margin-top:14px'>WhatsApp (83) 99606-9271 · rusemberg.adv.br</div>"
            f"<div style='display:flex;align-items:center;gap:22px;margin-top:40px'><img src='{SELO}' style='width:110px;height:110px'><span style='font-size:30px;line-height:1.4'><b style='color:#fff'>Rusemberg Fernandes</b><br>Advogado · OAB/PB 30.070</span></div></div>"
            "</div></body></html>")


async def main(out):
    os.makedirs(out, exist_ok=True)
    so = os.environ.get("SO", "").split(",") if os.environ.get("SO") else list(ICONES)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for k in so:
            for nome, html in ((f"Capa destaque - {STORIES[k][0]}.jpg", capa(k)), (f"Story destaque - {STORIES[k][0]}.jpg", story(k))):
                pg = await b.new_page(viewport={"width": 1080, "height": 1920})
                await pg.set_content(html)
                await pg.evaluate("document.fonts.ready")
                await pg.screenshot(path=os.path.join(out, nome), type="jpeg", quality=92)
                await pg.close()
        await b.close()

if __name__ == "__main__":
    asyncio.run(main(sys.argv[1] if len(sys.argv) > 1 else "destaques"))
