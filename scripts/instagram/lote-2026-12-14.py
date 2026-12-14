# Semana de 14 a 18/12/2026 do @rusembergadv (preparada em 14/12/2026, a pedido do
# Rusemberg, porque a primeira pauta automática só começava em 21/12).
# Segunda 14/12: 13º salário (empresas, prazo da semana). Sexta 18/12: doação em vida (sucessão).
# Fontes de cada afirmação estão na própria arte (classe lei) ou na legenda.
import asyncio, os
from arte import *

OUT = os.path.join(os.path.dirname(__file__), "..", "..", "ig")

posts = {
"2026-12-18": [
 capa("Planejamento sucessório", "Vai doar um bem <em>ainda em vida?</em> 4 cuidados"),
 page("<span class='tag'>1 · Adiantamento de herança</span>"
      "<h1 style='font-size:78px;margin-top:56px'>Doação de pai para filho é <em>herança antecipada</em>.</h1>"
      "<p style='margin-top:40px'>A mesma regra vale entre marido e mulher. O bem doado entra na conta quando a herança for dividida.</p>"
      "<p class='lei'>Código Civil, art. 544</p>" + SWIPE),
 page("<span class='tag'>2 · Igualdade entre os filhos</span>"
      "<h1 style='font-size:78px;margin-top:56px'>No inventário, o valor <em>volta para a conta</em>.</h1>"
      "<p style='margin-top:40px'>Quem recebeu a doação precisa informá-la (colação), para que todos os filhos recebam partes iguais.</p>"
      "<div class='box'><p>O doador pode dispensar a colação, desde que diga isso por escrito na própria doação ou em testamento, dentro da parte disponível.</p></div>"
      "<p class='lei'>Código Civil, arts. 2.002, 2.005 e 2.006</p>" + SWIPE),
 page("<span class='tag'>3 e 4 · Os limites</span>"
      + li([("Metade é dos herdeiros necessários", "Tendo filhos, pais ou cônjuge, a pessoa só pode doar livremente até a parte de que poderia dispor em testamento."),
            ("Ninguém pode ficar sem nada", "É nula a doação de todos os bens sem reservar o suficiente para o próprio sustento.")], 3)
      + "<p class='lei'>Código Civil, arts. 548, 549 e 1.846</p>" + SWIPE),
 page("<span class='tag'>Uma saída comum</span>"
      "<h1 style='font-size:80px;margin-top:56px'>Doar com <em>reserva de usufruto</em>.</h1>"
      "<p style='margin-top:40px'>Os filhos passam a ser donos, mas os pais continuam morando no imóvel ou recebendo o aluguel enquanto viverem.</p>"
      "<p style='margin-top:30px'>Atenção: a doação paga o imposto de transmissão (ITCD) e precisa de escritura e registro.</p>" + SWIPE),
 cta("Pensando em <em>organizar a herança?</em>", "Doação, testamento ou holding: cada família tem um caminho. Vale comparar os custos e os riscos antes de assinar."),
],
"2026-12-14": [
 capa("Empresas", "13º salário: a 2ª parcela vence <em>nesta sexta, 18/12</em>"),
 page("<span class='tag'>O prazo de 2026</span>"
      "<h1 style='font-size:84px;margin-top:56px'>Pague até <em>18 de dezembro</em>.</h1>"
      "<p style='margin-top:40px'>A lei fixa o dia 20 de dezembro, mas em 2026 ele cai num domingo. Por isso, o pagamento deve ser feito até o último dia útil antes dele.</p>"
      "<p class='lei'>Lei nº 4.749/1965, art. 1º</p>" + SWIPE),
 page("<span class='tag'>Como calcular</span>"
      + li([("Um doze avos por mês", "O 13º corresponde a 1/12 da remuneração de dezembro por mês trabalhado no ano."),
            ("15 dias contam como mês", "A fração igual ou maior que 15 dias de trabalho conta como mês inteiro."),
            ("Desconte a 1ª parcela", "O adiantamento pago até 30 de novembro é abatido agora.")])
      + "<p class='lei'>Lei nº 4.090/1962, art. 1º · Lei nº 4.749/1965, arts. 2º e 3º</p>" + SWIPE),
 page("<span class='tag'>Os descontos</span>"
      "<h1 style='font-size:80px;margin-top:56px'>INSS e Imposto de Renda saem <em>na 2ª parcela</em>.</h1>"
      "<p style='margin-top:40px'>Na primeira parcela não há esses descontos. Na segunda, eles incidem sobre o valor total do 13º.</p>"
      "<div class='box'><p>O FGTS também é devido sobre o 13º e deve ser recolhido pela empresa.</p></div>" + SWIPE),
 cta("Fechando o ano <em>na sua empresa?</em>", "Atraso no 13º gera multa administrativa e pode virar ação trabalhista. Organize a folha de dezembro com antecedência."),
],
}

if __name__ == "__main__":
    asyncio.run(render(posts, OUT))
