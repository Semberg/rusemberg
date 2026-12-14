# Substitui o carrossel do 13º de 14/12/2026, reprovado pelo Rusemberg por não ter
# ligação com o nicho. Usucapião passa a fazer parte dos temas (pedido de 14/12/2026).
# Pasta nova (2026-12-14b) para não sobrescrever arquivos já publicados.
import asyncio, os
from arte import *

OUT = os.path.join(os.path.dirname(__file__), "..", "..", "ig")

posts = {
"2026-12-14b": [
 capa("Usucapião", "Imóvel <em>sem escritura?</em> A usucapião pode resolver"),
 page("<span class='tag'>O que é</span>"
      "<h1 style='font-size:80px;margin-top:56px'>Quem usa o imóvel como dono, por tempo suficiente, <em>pode virar dono</em>.</h1>"
      "<p style='margin-top:40px'>A posse precisa ser contínua, sem oposição e com intenção de dono. O prazo depende da modalidade.</p>"
      "<p class='lei'>Código Civil, arts. 1.238 a 1.244</p>" + SWIPE),
 page("<span class='tag'>Os prazos mais comuns</span>"
      + li([("15 anos", "Sem documento e sem boa-fé exigida. Cai para 10 anos se a pessoa mora no imóvel ou fez nele obras produtivas."),
            ("10 anos", "Com documento de compra (justo título) e boa-fé."),
            ("5 anos", "Imóvel urbano de até 250 m², usado como moradia, por quem não tem outro imóvel.")])
      + "<p class='lei'>Código Civil, arts. 1.238, 1.240 e 1.242</p>" + SWIPE),
 page("<span class='tag'>Herança e usucapião</span>"
      "<h1 style='font-size:78px;margin-top:56px'>O herdeiro pode <em>somar</em> o tempo de posse.</h1>"
      "<p style='margin-top:40px'>Quem herda continua a posse de quem faleceu. Assim, o tempo dos pais pode contar para completar o prazo.</p>"
      "<p class='lei'>Código Civil, arts. 1.207 e 1.243</p>" + SWIPE),
 page("<span class='tag'>Sem processo judicial</span>"
      "<h1 style='font-size:80px;margin-top:56px'>Dá para pedir <em>no cartório</em>.</h1>"
      "<p style='margin-top:40px'>O pedido é feito no registro de imóveis, com advogado, ata notarial, planta e memorial descritivo do imóvel e provas do tempo de posse.</p>"
      "<p class='lei'>Lei nº 6.015/1973, art. 216-A</p>" + SWIPE),
 cta("Tem imóvel <em>sem documento?</em>", "Casa herdada sem inventário, terreno comprado só com recibo: vale entender qual caminho regulariza o seu caso."),
],
}

if __name__ == "__main__":
    asyncio.run(render(posts, OUT))
