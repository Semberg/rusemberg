# Telas explicativas dos destaques do @rusembergadv (20/12/2026).
# Cada destaque ganha uma sequência curta (passo a passo) depois da tela de apresentação.
# Toda lei citada foi conferida (CPC, Código Civil, Lei 6.858/1980, Lei 6.015/1973, Res. CNJ 35/2007 e 571/2024).
# Uso: python3 scripts/instagram/destaques_telas.py <pasta de saída>   (env SO=inventario,heranca para filtrar)
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from arte import _b64  # noqa: E402
from destaques import BASE, OURO, svg  # noqa: E402
from playwright.async_api import async_playwright

SELO = _b64("badge-on-dark-transparent.png", "image/png")

# tema -> lista de telas (titulo, lead, itens, fonte)
TELAS = {
    "inventario": [
        ("O que é", "É o procedimento que levanta os bens, as dívidas e os herdeiros de quem faleceu e faz a partilha.",
         ["Sem ele, os bens não podem ser vendidos nem transferidos", "Vale para imóveis, veículos, contas e participação em empresas"], ""),
        ("Prazo", "O inventário deve ser aberto em até 2 meses do falecimento.",
         ["Atrasar pode gerar multa no imposto de transmissão (ITCMD), conforme a lei do estado", "Quanto antes, menos custo e menos desgaste para a família"], "CPC, art. 611"),
        ("Cartório ou Justiça", "Com herdeiros de acordo, pode ser feito por escritura em cartório, mais rápido.",
         ["Mesmo com herdeiro menor ou com testamento, em certas condições", "Havendo conflito, o caminho é a Justiça", "O advogado é obrigatório nos dois casos"], "CPC, art. 610; Res. CNJ 35/2007, alterada pela 571/2024"),
        ("Documentos", "O começo é reunir os papéis da família e dos bens.",
         ["Certidão de óbito e documentos do falecido", "Documentos dos herdeiros e certidões de casamento ou nascimento", "Matrículas dos imóveis, documentos dos veículos e extratos"], ""),
    ],
    "heranca": [
        ("Quem herda", "A lei define uma ordem: primeiro os filhos e netos, depois os pais e avós, junto com o cônjuge conforme o regime de bens.",
         ["Sem eles, o cônjuge herda sozinho", "Depois, irmãos, sobrinhos, tios e primos"], "Código Civil, arts. 1.829 e 1.839"),
        ("Dinheiro do falecido", "Alguns valores podem ser recebidos sem inventário.",
         ["FGTS, PIS/PASEP e restituição de Imposto de Renda", "Pequenos saldos em conta e poupança, conforme a lei", "Seguro de vida vai direto ao beneficiário indicado"], "Lei 6.858/1980; Código Civil, art. 794"),
        ("Imóvel no nome do falecido", "O imóvel só passa para o nome dos herdeiros com a partilha registrada no cartório de imóveis.",
         ["Vender antes da partilha traz risco para quem compra e para quem vende", "Regularizar valoriza o imóvel e evita conflitos"], ""),
        ("E as dívidas?", "O herdeiro não paga dívida do falecido com o próprio bolso.",
         ["As dívidas são pagas com a herança, até o limite do que foi deixado", "Se a dívida for maior que a herança, o herdeiro não responde pelo resto"], "Código Civil, art. 1.792"),
    ],
    "testamento": [
        ("Tipos", "O testamento pode ser público (no cartório), cerrado ou particular.",
         ["O público é o mais seguro e o mais usado", "Pode ser mudado a qualquer momento enquanto a pessoa viver"], "Código Civil, art. 1.862"),
        ("A metade reservada", "Quem tem filhos, pais ou cônjuge só pode dispor livremente de metade dos bens.",
         ["A outra metade (a legítima) é dos herdeiros necessários", "Com a parte livre, é possível beneficiar quem você quiser"], "Código Civil, arts. 1.789, 1.845 e 1.846"),
        ("Doação em vida", "Doar em vida é outra forma de organizar a sucessão.",
         ["Doação a filho é adiantamento da herança e pode precisar ser compensada depois", "É possível doar e manter o usufruto, morando ou recebendo o aluguel"], "Código Civil, arts. 544 e 2.002"),
        ("Holding familiar", "Uma empresa que reúne os bens da família para organizar a gestão e a passagem entre gerações.",
         ["Pode reduzir conflitos e custos do inventário", "Precisa de análise do caso: nem sempre compensa"], ""),
    ],
    "usucapiao": [
        ("Prazos", "O tempo de posse exigido muda conforme o caso.",
         ["2 anos: imóvel do casal, depois que o ex-cônjuge abandonou o lar", "5 anos: moradia urbana de até 250 m² ou área rural de até 50 ha", "Demais casos: em regra de 10 a 15 anos, conforme haja justo título, moradia ou obras"], "Código Civil, arts. 1.238 a 1.242"),
        ("Em cartório", "Sem oposição dos vizinhos e do antigo dono, a usucapião pode ser feita direto no cartório de imóveis.",
         ["Ata notarial, planta e memorial descritivo do imóvel", "Certidões negativas e provas da posse", "O advogado é obrigatório"], "Lei 6.015/1973, art. 216-A"),
        ("Provas da posse", "Quanto mais provas do tempo em que você usa o imóvel como dono, melhor.",
         ["Contas de água e luz, IPTU e recibos antigos", "Fotos, contratos de compra informais e declarações de vizinhos"], ""),
    ],
    "sobre": [
        ("Da gestão à advocacia", "Antes da advocacia, dirigi e gerenciei empresas na indústria aeronáutica, na distribuição e no varejo.",
         ["Conheço por dentro a rotina de quem empreende", "Por isso começo pelo objetivo do cliente e pelos documentos"], ""),
        ("Formação", "Pós-graduações e MBA voltados ao que atendo hoje.",
         ["Direito Civil e Processual Civil", "Direito Imobiliário e Condominial", "MBA Executivo em Gestão de Pessoas e RH"], ""),
    ],
    "guias": [
        ("Herança e sucessão", "Guias gratuitos no site, para ler antes da consulta.",
         ["Inventário extrajudicial", "Dinheiro do falecido: banco, FGTS, previdência e precatórios", "Imóvel no nome de quem já faleceu", "Testamento e planejamento sucessório"], ""),
        ("Imóveis e empresas", "Também no site, sem custo.",
         ["Usucapião: como regularizar o seu imóvel", "Holding familiar: quando vale a pena", "Morte de sócio: o que acontece com a empresa"], ""),
    ],
    "atendimento": [
        ("Passo 1 · Contato", "Você conta o caso pelo WhatsApp ou pelo formulário do site.",
         ["Recebe retorno para combinar o horário", "Presencial em Campina Grande ou João Pessoa, ou por videochamada"], ""),
        ("Passo 2 · Consulta", "Os documentos são analisados e você sai sabendo os caminhos, os riscos e os prazos.",
         ["Sem promessa de resultado", "Linguagem simples, sem juridiquês"], ""),
        ("Passo 3 · Contrato", "Proposta e contrato de honorários por escrito antes de qualquer providência.",
         ["Valores conforme a tabela da OAB/PB", "Retorno a cada andamento relevante e sigilo profissional"], ""),
    ],
}
TITULO_TEMA = {"inventario": "Inventário", "heranca": "Herança", "testamento": "Testamento", "usucapiao": "Usucapião",
               "sobre": "Sobre", "guias": "Guias", "atendimento": "Atendimento"}


def tela(k, i, n, tit, lead, itens, fonte):
    li = "".join(f"<div style='display:flex;gap:26px;margin-top:36px'><span style='flex:none;width:18px;height:18px;margin-top:20px;border:2px solid {OURO};transform:rotate(45deg)'></span><span style='font-size:44px;line-height:1.35'>{t}</span></div>" for t in itens)
    fon = f"<div style='font-size:30px;color:#B9B2A2;margin-top:40px;font-style:italic'>{fonte}</div>" if fonte else ""
    return (f"<html><head><style>{BASE}</style></head><body><div class='w' style='padding:200px 96px 0'>"
            f"<div style='display:flex;align-items:center;gap:26px'>{svg(k, 110)}<div style='font:600 30px Barlow;letter-spacing:6px;color:{OURO};text-transform:uppercase'>{TITULO_TEMA[k]}</div>"
            f"<div style='margin-left:auto;font:600 30px Barlow;color:#B9B2A2'>{i}/{n}</div></div>"
            f"<h1 style='font-size:112px;margin-top:70px'>{tit}</h1>"
            f"<p style='font-size:50px;line-height:1.35;margin-top:44px;color:#fff'>{lead}</p>{li}{fon}"
            f"<div style='position:absolute;left:96px;right:96px;bottom:250px;border-top:2px solid rgba(220,182,81,.4);padding-top:40px'>"
            f"<div style='font:600 42px Barlow;color:#E7C766'>Guias grátis no link da bio</div>"
            f"<div style='font-size:34px;margin-top:12px'>WhatsApp (83) 99606-9271 · rusemberg.adv.br</div>"
            f"<div style='display:flex;align-items:center;gap:22px;margin-top:34px'><img src='{SELO}' style='width:100px;height:100px'><span style='font-size:30px;line-height:1.4'><b style='color:#fff'>Rusemberg Fernandes</b><br>Advogado · OAB/PB 30.070</span></div></div>"
            "</div></body></html>")


async def main(out):
    os.makedirs(out, exist_ok=True)
    so = os.environ.get("SO", "").split(",") if os.environ.get("SO") else list(TELAS)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for k in so:
            telas = TELAS[k]
            for i, (tit, lead, itens, fonte) in enumerate(telas, 1):
                pg = await b.new_page(viewport={"width": 1080, "height": 1920})
                await pg.set_content(tela(k, i, len(telas), tit, lead, itens, fonte))
                await pg.evaluate("document.fonts.ready")
                await pg.screenshot(path=os.path.join(out, f"tela-{k}-{i}.jpg"), type="jpeg", quality=92)
                await pg.close()
        await b.close()

asyncio.run(main(sys.argv[1] if len(sys.argv) > 1 else "telas"))
