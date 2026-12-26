# 06/01/2027 (preparado em 26/12/2026): precatório de parente falecido, mesmo texto do
# lote de dezembro, em tema grafite com o retrato de terno azul, para não repetir a
# foto e o layout da capa do carrossel de 30/12.
import asyncio, importlib.util, os
AQUI = os.path.dirname(os.path.abspath(__file__))
def mod(nome):
    s = importlib.util.spec_from_file_location("m", os.path.join(AQUI, nome)); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
v2, dez = mod("lote-2026-12-14-usucapiao-v2.py"), mod("lote-2026-12.py")
paginas = [h.replace("<body>", "<body>" + v2.ESCURO, 1).replace(v2.BADGE, v2.BADGE_D) for h in dez.posts["2027-01-04"][1:]]
posts = {"2027-01-06b": [v2.capa_foto("Precatórios", "Parente faleceu antes de receber o <em>precatório?</em>")] + paginas}
if __name__ == "__main__":
    asyncio.run(v2.render(posts, v2.OUT))
