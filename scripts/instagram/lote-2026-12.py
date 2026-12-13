# Lote 1 do @rusembergadv (13/12/2026): carrosséis de segunda e cartões de datas.
# Fontes de cada afirmação estão na própria arte (classe lei) ou na legenda.
import asyncio, os
from arte import *

OUT = os.path.join(os.path.dirname(__file__), "..", "..", "ig")

posts = {
"2026-12-21": [
 capa("Inventário", "Inventário em cartório: <em>5 coisas</em> que a família precisa saber"),
 page("<span class='tag'>1 · Quando dá para usar</span>"
      "<h1 style='font-size:76px;margin-top:56px'>Herdeiros capazes e <em>de acordo</em> com a partilha.</h1>"
      "<p style='margin-top:40px'>Sem conflito, o inventário pode ser feito por escritura pública, sem processo judicial.</p>"
      "<div class='box'><p>Desde 2024, também é possível em alguns casos com herdeiro menor ou incapaz, ou com testamento, cumpridos os requisitos.</p></div>"
      "<p class='lei'>CPC, art. 610, § 1º · Resolução CNJ nº 571/2024</p>" + SWIPE),
 page("<span class='tag'>2 e 3 · Advogado e cartório</span>"
      + li([("O advogado é obrigatório", "A escritura só é lavrada com a assistência de advogado, que pode ser comum a todos os herdeiros."),
            ("Qualquer cartório de notas", "A família escolhe o tabelionato. Não precisa ser o da cidade onde a pessoa faleceu nem onde estão os bens.")], 2)
      + "<p class='lei'>CPC, art. 610, § 2º · Resolução CNJ nº 35/2007, art. 1º</p>" + SWIPE),
 page("<span class='tag'>4 · Prazo</span>"
      "<h1 style='font-size:84px;margin-top:56px'>Dois meses a partir do <em>falecimento</em>.</h1>"
      "<p style='margin-top:40px'>É o prazo para abrir o inventário. O atraso pode gerar multa sobre o imposto de transmissão (ITCD), conforme a lei de cada estado.</p>"
      "<p class='lei'>CPC, art. 611</p>" + SWIPE),
 page("<span class='tag'>5 · Documentos</span>"
      "<h1 style='font-size:76px;margin-top:56px'>Comece reunindo <em>os papéis</em>.</h1>"
      + li([("Do falecido", "Certidão de óbito, documentos pessoais e, se houver, testamento."),
            ("Dos herdeiros", "Documentos pessoais e certidões de casamento ou nascimento."),
            ("Dos bens", "Matrículas de imóveis, documentos de veículos e extratos.")]) + SWIPE),
 cta("Tem um inventário <em>para resolver?</em>", "Converse com o escritório para entender se o caso cabe no cartório e quais são os custos antes de começar."),
],
"2026-12-25": [
 page("<span class='tag'>Feliz Natal</span><h1 style='font-size:120px;margin-top:120px'>Feliz <em>Natal</em>.</h1>"
      "<p style='margin-top:60px'>Que a data seja de paz, saúde e boas conversas em família.</p>"
      "<p style='margin-top:30px'>Um abraço do escritório Rusemberg Fernandes.</p>" + FOOT),
],
"2026-12-28": [
 capa("Herança", "Quem tem <em>direito</em> à herança?"),
 page("<span class='tag'>A ordem da lei</span>"
      + li([("Descendentes", "Filhos, netos, bisnetos. Podem concorrer com o cônjuge, conforme o regime de bens."),
            ("Ascendentes", "Pais e avós, quando não há descendentes, junto com o cônjuge."),
            ("Cônjuge", "Herda tudo quando não há descendentes nem ascendentes."),
            ("Colaterais", "Irmãos, sobrinhos, tios e primos, até o quarto grau.")])
      + "<p class='lei'>Código Civil, arts. 1.829 e 1.839</p>" + SWIPE),
 page("<span class='tag'>União estável</span>"
      "<h1 style='font-size:80px;margin-top:56px'>Companheiro tem os <em>mesmos direitos</em> do cônjuge.</h1>"
      "<p style='margin-top:40px'>O STF decidiu que não pode haver diferença entre casamento e união estável na herança.</p>"
      "<p class='lei'>STF, RE 878.694 e RE 646.721 (Tema 809), 2017</p>" + SWIPE),
 page("<span class='tag'>A parte que é garantida</span>"
      "<h1 style='font-size:80px;margin-top:56px'>Metade da herança é dos <em>herdeiros necessários</em>.</h1>"
      "<p style='margin-top:40px'>Descendentes, ascendentes e cônjuge. Por testamento, a pessoa só pode dispor livremente da outra metade.</p>"
      "<p class='lei'>Código Civil, arts. 1.789, 1.845 e 1.846</p>" + SWIPE),
 cta("Dúvida sobre a <em>herança da família?</em>", "Cada família tem uma combinação de herdeiros e de regime de bens. Vale entender o seu caso antes de dividir qualquer coisa."),
],
"2027-01-01": [
 page("<span class='tag'>2027</span><h1 style='font-size:116px;margin-top:120px'>Feliz <em>Ano-Novo</em>.</h1>"
      "<p style='margin-top:60px'>Que 2027 traga tranquilidade para resolver o que ficou pendente e boas decisões para a família e para os negócios.</p>" + FOOT),
],
"2027-01-04": [
 capa("Precatórios", "Parente faleceu antes de receber o <em>precatório</em>. E agora?"),
 page("<span class='tag'>O direito continua</span>"
      "<h1 style='font-size:80px;margin-top:56px'>O crédito passa para os <em>herdeiros</em>.</h1>"
      "<p style='margin-top:40px'>Precatórios e RPVs não se perdem com a morte do credor. Os sucessores precisam se habilitar no processo para receber.</p>"
      "<p class='lei'>CPC, arts. 687 a 692 (habilitação)</p>" + SWIPE),
 page("<span class='tag'>Como funciona</span>"
      + li([("Habilitação", "Pedido no processo com certidão de óbito e documentos que provam quem são os herdeiros."),
            ("Inventário, se houver", "Com inventário aberto, quem representa a herança é o inventariante."),
            ("Imposto", "Na Paraíba, o ITCD sobre o precatório tem procedimento próprio junto à Sefaz-PB antes da liberação.")])
      + "<p class='lei'>Lei estadual da Paraíba nº 12.585/2023</p>" + SWIPE),
 cta("Tem precatório <em>de um parente?</em>", "Traga o número do processo e os documentos da família para entender o caminho até a liberação do valor."),
],
"2027-01-11": [
 capa("Empresa familiar", "O sócio faleceu. O que acontece com a <em>empresa?</em>"),
 page("<span class='tag'>A regra da lei</span>"
      "<h1 style='font-size:78px;margin-top:56px'>Se o contrato não disser nada, a <em>quota é liquidada</em>.</h1>"
      "<p style='margin-top:40px'>Os herdeiros recebem o valor da participação, e não entram automaticamente na sociedade.</p>"
      "<p class='lei'>Código Civil, art. 1.028, aplicado às limitadas pelo art. 1.053</p>" + SWIPE),
 page("<span class='tag'>As exceções</span>"
      + li([("O contrato social decide", "Ele pode prever que os herdeiros entram no lugar do sócio."),
            ("Os sócios podem dissolver", "Os que ficam podem optar pela dissolução da sociedade."),
            ("Acordo com os herdeiros", "Sócios e herdeiros podem combinar a substituição.")])
      + "<p class='lei'>Código Civil, art. 1.028, I a III</p>" + SWIPE),
 page("<span class='tag'>Como se preparar</span>"
      "<h1 style='font-size:80px;margin-top:56px'>Planejar antes evita <em>a empresa parada</em>.</h1>"
      "<p style='margin-top:40px'>Revisar o contrato social, fazer acordo de sócios e pensar na sucessão protege o negócio e a família.</p>" + SWIPE),
 cta("Sua empresa está <em>preparada?</em>", "O escritório revisa o contrato social e ajuda a organizar a sucessão da empresa familiar."),
],
}

if __name__ == "__main__":
    asyncio.run(render(posts, OUT))
