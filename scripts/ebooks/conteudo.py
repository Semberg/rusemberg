# Conteúdo dos e-books do nicho (13/12/2026). Fatos conferidos na lei citada;
# nada de número de alíquota ou prazo que não esteja na própria lei.
W = "#ffffff"
G = "#e7c766"


def svg(corpo):
    return f"<svg viewBox='0 0 200 200' fill='none' stroke='{W}' stroke-width='5' stroke-linecap='round' stroke-linejoin='round'>{corpo}</svg>"


ICONE_SOCIO = svg(f"<rect x='40' y='70' width='120' height='95' rx='6'/><path d='M40 100h120'/><rect x='80' y='40' width='40' height='30' rx='4'/>"
                  f"<circle cx='78' cy='132' r='12' stroke='{G}'/><circle cx='122' cy='132' r='12'/><path d='M100 120v30' stroke='{G}' stroke-dasharray='4 7'/>")
ICONE_HOLDING = svg(f"<path d='M100 30 165 80H35Z'/><rect x='50' y='80' width='100' height='85'/><rect x='88' y='120' width='24' height='45' stroke='{G}'/>"
                    f"<circle cx='70' cy='105' r='8'/><circle cx='130' cy='105' r='8'/><path d='M35 175h130'/>")
ICONE_DINHEIRO = svg(f"<path d='M35 75 100 40l65 35'/><path d='M45 80h110'/><path d='M55 85v60M85 85v60M115 85v60M145 85v60'/><path d='M35 155h130'/>"
                     f"<circle cx='152' cy='150' r='24' fill='#5a3a2e' stroke='{G}'/><text x='152' y='158' text-anchor='middle' font-family='Barlow' font-weight='600' font-size='22' fill='{G}' stroke='none'>R$</text>")
ICONE_IMOVEL = svg(f"<path d='M40 95 100 45l60 50'/><path d='M55 85v80h90V85'/><rect x='85' y='120' width='30' height='45'/>"
                   f"<circle cx='150' cy='60' r='14' stroke='{G}'/><path d='M150 74v40M150 98h10M150 108h8' stroke='{G}'/>")


def ck(itens):
    return "<ul class='check'>" + "".join(f"<li>{i}</li>" for i in itens) + "</ul>"


EBOOKS = [
 {
  "id": "morte-de-socio",
  "titulo": "Morte de sócio: o que acontece com a empresa",
  "titulo_html": "Morte de <em>sócio</em>: o que acontece com a empresa",
  "subtitulo": "O que diz a lei, quanto vale a parte dos herdeiros e como a empresa pode se preparar",
  "grupo": "Empresas e sucessão",
  "cor": "#1d4d63",
  "icone": ICONE_SOCIO,
  "bases": "Código Civil, arts. 1.028, 1.031, 1.032 e 1.053 · CPC, arts. 599 a 609 · Lei 14.195/2021",
  "apresentacao": "<p>Quando um sócio morre, duas perguntas aparecem ao mesmo tempo: <b>os herdeiros passam a ser sócios?</b> E, se não passarem, <b>quanto a empresa deve a eles?</b> A resposta depende, antes de tudo, do que está escrito no contrato social.</p><p>Este guia explica a regra da lei, o cálculo da parte dos herdeiros, o caso da empresa de um dono só e as cláusulas que evitam que a empresa pare ou entre em conflito com a família.</p>",
  "capitulos": [
   {"titulo": "O que a lei prevê", "html":
    "<p>Pelo Código Civil, quando um sócio morre, a regra geral é a <b>liquidação da quota dele</b>: a empresa continua com os sócios que ficam, e os herdeiros recebem o valor correspondente à parte do falecido (art. 1.028).</p>"
    "<p>A lei admite três exceções a essa regra:</p><ul><li><b>o contrato social dispõe de outra forma</b>, por exemplo, prevendo que os herdeiros entram na sociedade;</li><li>os sócios que ficam <b>decidem dissolver</b> a sociedade;</li><li>sócios e herdeiros <b>fazem acordo</b> para que os herdeiros substituam o sócio falecido.</li></ul>"
    "<p>Nas sociedades limitadas, essas regras valem quando o contrato social não trata do assunto de outro modo (art. 1.053). Por isso, <b>o primeiro passo é sempre ler o contrato social</b> e as alterações registradas na Junta Comercial.</p>"
    "<div class='box'><p><b>Em resumo:</b> herdeiro não vira sócio automaticamente. Ele tem direito ao valor da quota, a não ser que o contrato ou um acordo prevejam a entrada dele na empresa.</p></div>"},
   {"titulo": "Quanto vale a parte dos herdeiros", "html":
    "<p>O valor da quota é apurado com base na <b>situação patrimonial da sociedade na data da resolução</b>, verificada em <b>balanço especialmente levantado</b>, salvo se o contrato previr outro critério (Código Civil, art. 1.031).</p>"
    "<p>No caso de morte, a data que conta é a do <b>óbito</b> (CPC, art. 605, I). Se não houver acordo sobre o valor, o caminho é a <b>ação de dissolução parcial de sociedade</b> (CPC, arts. 599 a 609), em que o juiz define o critério e, se preciso, nomeia perito.</p>"
    "<p>Apurado o valor, ele deve ser pago <b>em dinheiro, em 90 dias</b>, salvo acordo ou previsão diferente no contrato (art. 1.031, § 2º). O valor recebido entra no <b>inventário</b> do sócio falecido e é dividido entre os herdeiros.</p>"
    "<h3>E as dívidas da empresa?</h3><p>Os herdeiros continuam respondendo pelas obrigações da sociedade anteriores à morte <b>por até dois anos</b> depois de averbada a resolução da sociedade em relação ao sócio (art. 1.032), sempre dentro das forças da herança.</p>"
    "<p class='lei'>Código Civil, arts. 1.031 e 1.032 · CPC, arts. 599 a 609 e 605, I.</p>"},
   {"titulo": "Empresa de um dono só", "html":
    "<p>Quando o falecido era o <b>único sócio</b>, a situação é diferente: não há sócios remanescentes para continuar o negócio. Hoje, a forma mais comum é a <b>sociedade limitada unipessoal</b>, que substituiu a antiga EIRELI (Lei 14.195/2021).</p>"
    "<p>As quotas passam a fazer parte da <b>herança</b> e entram no inventário. Até a partilha, quem representa o espólio é o <b>inventariante</b>. Na prática, o problema mais urgente costuma ser a <b>administração do dia a dia</b>: contas bancárias, folha de pagamento, impostos e contratos que precisam de assinatura.</p>"
    "<ul><li>Se o contrato previa um <b>administrador não sócio</b>, ele continua atuando.</li><li>Se o único administrador era o falecido, pode ser preciso <b>autorização judicial</b> para atos urgentes ou abrir rapidamente o inventário para nomear o inventariante.</li><li>No caso de <b>MEI</b>, ligado ao CPF do falecido, o registro é encerrado e o que pertencia a ele entra no inventário, com as pendências fiscais regularizadas.</li></ul>"
    "<div class='box'><p><b>Atenção:</b> quanto mais tempo a empresa fica sem quem a represente, maior o risco de multas, perda de clientes e problemas com empregados.</p></div>"},
   {"titulo": "Como se preparar, e o checklist", "html":
    "<p>A maior parte dos conflitos pode ser evitada com <b>cláusulas claras no contrato social</b> ou num <b>acordo de sócios</b>, feitas enquanto todos estão bem:</p>"
    "<ul><li>se os herdeiros <b>entram ou não</b> na sociedade, e em que condições;</li><li>o <b>critério de cálculo</b> da quota (balanço, fluxo de caixa, valor fixo atualizado);</li><li>o <b>prazo e a forma de pagamento</b>, por exemplo em parcelas, para não descapitalizar a empresa;</li><li>um <b>administrador substituto</b> para a empresa não parar;</li><li>a possibilidade de um <b>seguro de vida</b> entre os sócios para custear a compra da parte do falecido.</li></ul>"
    "<h3>Checklist para a família e para os sócios</h3>"
    + ck(["Certidão de óbito", "Contrato social e todas as alterações registradas na Junta Comercial", "Acordo de sócios, se houver", "Último balanço e balancetes recentes", "Extratos das contas da empresa e lista de contratos em andamento",
          "Documentos dos herdeiros e do cônjuge ou companheiro", "Contato do contador da empresa", "Definir quem representa o espólio (inventariante)"])},
  ],
  "cta": "Um sócio faleceu ou quer organizar a sucessão da empresa?",
  "cta_sub": "Analiso o contrato social, apuro o caminho mais seguro e acompanho a negociação com sócios e herdeiros.",
 },
 {
  "id": "holding-familiar",
  "titulo": "Holding familiar: quando vale a pena",
  "titulo_html": "Holding familiar: <em>quando vale</em> a pena",
  "subtitulo": "Como funciona, custos e impostos envolvidos, e os casos em que ela não compensa",
  "grupo": "Sucessão e planejamento",
  "cor": "#3d5a3a",
  "icone": ICONE_HOLDING,
  "bases": "Constituição Federal, art. 156, § 2º, I · STF, Tema 796 · Código Civil, arts. 50, 549, 1.789, 1.846 e 1.848",
  "apresentacao": "<p>A holding familiar virou assunto frequente, muitas vezes vendida como forma de <b>“não pagar inventário”</b>. Ela pode ser uma ótima ferramenta de planejamento sucessório, mas <b>não é solução para todo patrimônio</b> e tem custos que precisam ser colocados na ponta do lápis.</p><p>Este guia explica como ela funciona, o que muda nos impostos, os limites que a lei impõe e os sinais de que ela vale ou não a pena para a sua família.</p>",
  "capitulos": [
   {"titulo": "O que é uma holding familiar", "html":
    "<p>É uma <b>empresa criada para guardar e administrar o patrimônio da família</b>, em geral uma sociedade limitada. Os pais transferem bens (imóveis, participações em outras empresas, investimentos) para essa empresa como forma de <b>integralizar o capital social</b> e, em troca, recebem quotas.</p>"
    "<p>Depois, os pais podem <b>doar as quotas aos filhos</b> ainda em vida, normalmente <b>reservando para si o usufruto</b>: continuam administrando e recebendo os rendimentos, enquanto a propriedade das quotas já está com os herdeiros.</p>"
    "<div class='box'><p>Na prática, a sucessão deixa de ser a de vários imóveis e passa a ser a de <b>quotas de uma empresa</b>, com regras definidas pela própria família no contrato social.</p></div>"},
   {"titulo": "O que ela pode trazer de bom", "html":
    "<ul><li><b>Organização da gestão:</b> quem administra, como se decide, como se distribuem os resultados.</li><li><b>Menos condomínio entre herdeiros:</b> em vez de vários irmãos donos de frações de cada imóvel, cada um tem quotas da empresa.</li><li><b>Sucessão planejada em vida</b>, com menos espaço para disputa depois.</li>"
    "<li><b>Cláusulas de proteção</b> na doação das quotas, como inalienabilidade, impenhorabilidade, incomunicabilidade e reversão. Quando recaem sobre a parte reservada aos herdeiros necessários, a lei exige <b>justa causa declarada</b> (Código Civil, art. 1.848), ponto que precisa ser examinado caso a caso.</li></ul>"
    "<h3>Os limites da lei</h3><p>Quem tem herdeiros necessários (descendentes, ascendentes e cônjuge) <b>só pode dispor livremente de metade</b> do patrimônio (arts. 1.789 e 1.846). Doação que ultrapasse essa metade é nula na parte excedente (art. 549). A holding <b>não afasta</b> essas regras.</p>"},
   {"titulo": "Custos e impostos", "html":
    "<p><b>ITBI na entrada dos imóveis.</b> A Constituição prevê imunidade do ITBI quando o imóvel é usado para integralizar capital, <b>exceto</b> se a atividade preponderante da empresa for compra e venda, locação ou arrendamento de imóveis (art. 156, § 2º, I). O STF decidiu que a imunidade <b>não alcança o valor dos bens que exceder o capital social</b> a ser integralizado (Tema 796).</p>"
    "<p><b>ITCD na doação das quotas.</b> A doação continua sujeita ao imposto estadual (na Paraíba, o ITCD). A holding antecipa e organiza esse pagamento; não o elimina.</p>"
    "<p><b>Custo de manutenção.</b> A empresa tem contador, escrituração, declarações e tributos próprios. Rendimentos como aluguéis passam a ser tributados na pessoa jurídica, e a <b>reforma tributária</b> (EC 132/2023 e leis que a regulamentam) altera a tributação de operações com imóveis ao longo dos próximos anos. A conta precisa ser feita com o contador, com números do caso.</p>"
    "<p class='lei'>CF, art. 156, § 2º, I · STF, RE 796.376 (Tema 796).</p>"},
   {"titulo": "Quando não compensa, e o checklist", "html":
    "<p>Em geral, a holding <b>não compensa</b> quando:</p><ul><li>o patrimônio é pequeno, por exemplo, <b>um único imóvel de moradia</b>;</li><li>a família já está em <b>conflito aberto</b>, porque a empresa só leva a briga para dentro do contrato social;</li><li>o objetivo é <b>esconder bens de credores</b>: isso pode levar à desconsideração da personalidade jurídica (Código Civil, art. 50) e à anulação dos atos.</li></ul>"
    "<p>Muitas vezes, um <b>testamento bem feito</b>, doações pontuais ou um seguro de vida resolvem melhor e custam menos.</p>"
    "<h3>Checklist para avaliar</h3>"
    + ck(["Lista dos bens, com matrículas, valores e rendimentos", "Quem são os herdeiros necessários e o regime de bens do casamento", "Dívidas e garantias existentes", "Objetivo da família: gestão, proteção, redução de conflitos ou de custos",
          "Simulação com o contador: custo anual da empresa e tributos", "Comparação com alternativas: testamento, doação, seguro, inventário em cartório"])},
  ],
  "cta": "Vale a pena para a sua família?",
  "cta_sub": "Faço a análise do patrimônio e comparo, com números, a holding e as alternativas antes de qualquer decisão.",
 },
 {
  "id": "dinheiro-do-falecido",
  "titulo": "Dinheiro do falecido: banco, FGTS, previdência e precatórios",
  "titulo_html": "Dinheiro do <em>falecido</em>: banco, FGTS, previdência e precatórios",
  "subtitulo": "Como os herdeiros recebem cada tipo de valor, e quando não é preciso inventário",
  "grupo": "Inventário e herança",
  "cor": "#5a3a2e",
  "icone": ICONE_DINHEIRO,
  "bases": "Lei 6.858/1980 · Código Civil, arts. 792 e 794 · CPC, arts. 610, 687 a 692 e 725, VII · STF, Tema 1.214",
  "apresentacao": "<p>Depois do falecimento, é comum a família descobrir valores espalhados: <b>conta no banco</b>, poupança, <b>FGTS</b>, PIS-PASEP, restituição de imposto de renda, <b>previdência privada</b>, seguro de vida e até um <b>precatório</b> que o falecido esperava receber.</p><p>Cada um tem uma regra própria. Alguns <b>dispensam inventário</b>; outros só são liberados com ele. Este guia mostra o caminho de cada um.</p>",
  "capitulos": [
   {"titulo": "Conta no banco e investimentos", "html":
    "<p>Saldos em conta, poupança e investimentos em nome do falecido <b>fazem parte da herança</b>. Ao saber do óbito, o banco bloqueia a movimentação, e a liberação depende, em regra, do <b>inventário</b>: escritura pública, se feito em cartório, ou formal de partilha ou alvará, se feito na Justiça.</p>"
    "<p>Em <b>conta conjunta</b>, em regra, presume-se que cada titular é dono de metade do saldo, salvo prova em contrário. Só a parte do falecido entra no inventário.</p>"
    "<div class='box'><p><b>Cuidado:</b> movimentar a conta do falecido depois do óbito, mesmo com o cartão e a senha, pode gerar problemas com o banco e com os demais herdeiros. O correto é aguardar a liberação formal.</p></div>"},
   {"titulo": "FGTS, PIS-PASEP e pequenos valores", "html":
    "<p>A <b>Lei 6.858/1980</b> criou um caminho mais simples para certos valores não recebidos em vida. São pagos <b>aos dependentes habilitados perante a Previdência Social</b>, em partes iguais, e, na falta deles, aos sucessores previstos na lei civil, <b>independentemente de inventário</b>:</p>"
    "<ul><li>saldo de <b>FGTS</b> e de <b>PIS-PASEP</b>;</li><li><b>restituições</b> de imposto de renda e de outros tributos;</li><li>se não houver outros bens a inventariar, <b>saldos bancários e de poupança de pequeno valor</b>, dentro do limite fixado na lei.</li></ul>"
    "<p>A prova de quem são os dependentes é a <b>certidão de dependentes habilitados</b> emitida pelo INSS. Quando não há dependentes ou há dúvida, o pagamento é feito por meio de <b>alvará judicial</b>, um procedimento mais simples que o inventário (CPC, art. 725, VII).</p>"
    "<p class='lei'>Lei 6.858/1980, arts. 1º e 2º · Decreto 85.845/1981.</p>"},
   {"titulo": "Seguro de vida e previdência privada", "html":
    "<p><b>Seguro de vida não é herança.</b> O valor vai direto aos beneficiários indicados na apólice e não responde pelas dívidas do falecido (Código Civil, art. 794). Se não houver beneficiário indicado, metade vai ao cônjuge não separado judicialmente e o restante aos herdeiros, na ordem da lei (art. 792).</p>"
    "<p><b>Previdência privada (PGBL e VGBL).</b> O valor é pago aos beneficiários indicados no plano. Em 2024, o STF decidiu que é <b>inconstitucional cobrar o imposto de herança (ITCMD/ITCD)</b> sobre esse repasse aos beneficiários (Tema 1.214). O próprio STF ressalvou que o plano <b>não pode ser usado para fraudar a parte dos herdeiros necessários</b>.</p>"
    "<div class='box'><p>Procure a seguradora ou a entidade de previdência com a certidão de óbito e os documentos do beneficiário. Em caso de recusa ou demora, é possível buscar o pagamento na Justiça.</p></div>"},
   {"titulo": "Precatórios e ações em andamento, e o checklist", "html":
    "<p>Se o falecido tinha <b>uma ação na Justiça</b> ou um <b>precatório ou RPV</b> a receber, esse crédito <b>faz parte da herança</b>. O processo é suspenso e os herdeiros, ou o espólio representado pelo inventariante, fazem a <b>habilitação</b> para seguir no lugar dele (CPC, arts. 687 a 692).</p>"
    "<p>Se o crédito só aparecer depois do inventário concluído, ele pode ser partilhado por <b>sobrepartilha</b>. É comum a família perder prazos por não saber do processo: vale consultar os tribunais pelo CPF do falecido.</p>"
    "<h3>Checklist de documentos</h3>"
    + ck(["Certidão de óbito", "Certidão de dependentes habilitados do INSS", "Documentos pessoais e comprovantes de parentesco dos herdeiros", "Extratos bancários e informes de rendimentos do falecido",
          "Extrato do FGTS e do PIS-PASEP", "Apólices de seguro e contratos de previdência privada", "Número dos processos judiciais e dos precatórios", "Última declaração de imposto de renda"])},
  ],
  "cta": "Ficaram valores a receber?",
  "cta_sub": "Identifico o caminho de cada valor, do alvará à habilitação em precatório, e acompanho até o recebimento.",
 },
 {
  "id": "imovel-no-nome-do-falecido",
  "titulo": "Imóvel no nome de quem já faleceu: como regularizar",
  "titulo_html": "Imóvel no nome de quem <em>já faleceu</em>: como regularizar",
  "subtitulo": "Por que regularizar, os caminhos possíveis e os riscos de vender antes da partilha",
  "grupo": "Inventário e herança",
  "cor": "#7a5a2a",
  "icone": ICONE_IMOVEL,
  "bases": "Código Civil, arts. 1.784, 1.791 e 1.793 · CPC, arts. 610, 611, 669 e 672 · Lei 6.015/1973",
  "apresentacao": "<p>É muito comum a família continuar morando ou alugando um imóvel que, no cartório, <b>ainda está no nome de quem já faleceu</b>, às vezes há décadas. Enquanto isso não é resolvido, o imóvel <b>não pode ser vendido, financiado nem doado</b> com segurança.</p><p>Este guia explica por que regularizar, como fazer, o que fazer quando há mais de um falecido na família e os riscos de comprar ou vender “só com a assinatura dos herdeiros”.</p>",
  "capitulos": [
   {"titulo": "Por que regularizar", "html":
    "<p>Pela lei, a herança se transmite aos herdeiros <b>no momento da morte</b> (Código Civil, art. 1.784). Mas, até a partilha, ela é <b>um todo indivisível</b>, que pertence a todos os herdeiros em conjunto (art. 1.791), e no Registro de Imóveis a matrícula continua no nome do falecido.</p>"
    "<ul><li>Sem a partilha registrada, <b>não há como vender</b> com escritura e registro, <b>nem financiar</b> ou dar o imóvel em garantia.</li><li>Cada ano que passa pode trazer <b>novos falecimentos</b> na família, e o problema se multiplica.</li><li>O inventário deve ser aberto em <b>dois meses</b> do óbito (CPC, art. 611), e a lei estadual pode prever <b>multa</b> sobre o imposto quando há atraso.</li></ul>"},
   {"titulo": "Os caminhos para regularizar", "html":
    "<p>O caminho principal é o <b>inventário</b>, que pode ser feito:</p><ul><li><b>em cartório</b>, por escritura pública, quando os herdeiros estão de acordo (CPC, art. 610), inclusive em alguns casos com herdeiro menor ou incapaz, conforme a Resolução CNJ nº 571/2024;</li><li><b>na Justiça</b>, quando há conflito ou o caso não cabe no cartório.</li></ul>"
    "<p>Ao final, a escritura ou o formal de partilha é levado ao <b>Cartório de Registro de Imóveis</b>, e o imóvel passa para o nome de quem o recebeu.</p>"
    "<h3>Mais de um falecido na família</h3><p>Quando um herdeiro também morreu antes da partilha, os inventários podem ser feitos <b>de forma conjunta</b> em certos casos (CPC, art. 672). E se o imóvel ficou de fora de um inventário já encerrado, ele pode ser incluído por <b>sobrepartilha</b> (art. 669).</p>"},
   {"titulo": "Vender antes da partilha: os riscos", "html":
    "<p>O herdeiro pode <b>ceder os seus direitos hereditários</b>, mas isso exige <b>escritura pública</b> (Código Civil, art. 1.793). E a cessão de um <b>bem específico</b> da herança, como “a casa da rua tal”, é <b>ineficaz</b> se feita sem autorização judicial enquanto não há partilha (art. 1.793, §§ 2º e 3º).</p>"
    "<div class='box'><p><b>Contrato de gaveta com os herdeiros</b> não transfere a propriedade. Quem compra assim fica exposto a herdeiros que não assinaram, a dívidas do falecido e à dificuldade de registrar o imóvel depois.</p></div>"
    "<p>Quando a venda é necessária durante o inventário judicial, o juiz pode <b>autorizá-la por alvará</b>. Em alguns casos de posse longa e sem documentação, a <b>usucapião</b> pode ser uma alternativa, a ser avaliada no caso concreto.</p>"},
   {"titulo": "Custos e checklist", "html":
    "<p>Os custos principais são o <b>ITCD</b> (imposto estadual, na Paraíba recolhido à SEFAZ), os <b>emolumentos</b> do tabelionato e do registro de imóveis, fixados em tabela oficial, e os <b>honorários</b> do advogado, que seguem a tabela da OAB/PB. Antes de começar, peça uma <b>estimativa por escrito</b> de todos eles.</p>"
    "<h3>Checklist de documentos</h3>"
    + ck(["Certidão de óbito e, se houver, de casamento ou prova da união estável", "Documentos pessoais de todos os herdeiros e cônjuges", "Certidão de inteiro teor e de ônus da matrícula do imóvel", "Carnê ou certidão do IPTU (ou ITR, se rural)",
          "Certidões negativas de débitos em nome do falecido", "Testamento, se houver, ou certidão de inexistência", "Comprovante de outros bens e dívidas do falecido", "Se houver mais de um falecido, os documentos de cada um"])},
  ],
  "cta": "Tem um imóvel no nome de um familiar falecido?",
  "cta_sub": "Faço o levantamento da matrícula e dos herdeiros e indico o caminho mais rápido para regularizar.",
 },
]
