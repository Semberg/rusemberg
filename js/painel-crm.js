// Painel do site: leitura estratégica das visitas, cadastros (CRM) e e-mails em massa.
// Usa a sessão do painel (8 h, só nesta aba); nenhum dado pessoal fica guardado no navegador.
(function () {
  var P = window.RFPainel || (window.RFPainel = {});
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var fmt = function (n) { return Number(n || 0).toLocaleString('pt-BR'); };
  var pct = function (a, b) { return b ? (Math.round(1000 * a / b) / 10).toLocaleString('pt-BR') + '%' : '—'; };
  var dataBR = function (s) { if (!s) return ''; var d = new Date(s); return isNaN(d) ? s : d.toLocaleDateString('pt-BR'); };
  var dataHora = function (s) { if (!s) return ''; var d = new Date(s); return isNaN(d) ? s : d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); };
  var semAcento = function (s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
  var FUNC = 'https://nbhgumvxbjaosdupxzph.supabase.co/functions/v1/painel-campanha';
  var CHAVE = 'sb_publishable_T2tLyvBffPszI9rSGF-FfA_kPJTzpGn';
  P.aba = 'visitas';

  var AREAS = { '/trabalhista': 'Trabalhista', '/penal': 'Penal e Execução Penal', '/previdenciario': 'Previdenciário', '/civil': 'Civil', '/empresarial': 'Empresarial',
    '/imobiliario': 'Imobiliário', '/execucao-civil': 'Execução Civil', '/familia': 'Família e Sucessões', '/consumidor': 'Consumidor', '/escala-5x2': 'Trabalhista' };
  var NOMES_PAG = { '/': 'Página inicial', '/sobre': 'Sobre', '/artigos': 'Artigos (lista)', '/ebooks': 'E-books', '/noticias': 'Notícias', '/escala-5x2': 'Simulador da escala 5x2',
    '/politica-de-privacidade': 'Política de Privacidade', '/termos-de-uso': 'Termos de Uso' };
  var nomePag = function (p) {
    p = String(p || '/').replace(/\.html$/, '').replace(/\/index$/, '/') || '/';
    if (NOMES_PAG[p]) return NOMES_PAG[p];
    if (AREAS[p]) return 'Área: ' + AREAS[p];
    if (/^\/artigos\//.test(p)) return 'Artigo: ' + p.slice(9).replace(/-/g, ' ');
    return p;
  };
  var CONTATOS = { whatsapp: 1, telefone: 1, email: 1, formulario_contato: 1 };

  function tabelaMini(cab, linhas, numericas) {
    if (!linhas.length) return '<p class="vazio">Sem registros no período.</p>';
    return '<div style="overflow-x:auto"><table class="mini"><thead><tr>' + cab.map(function (c, i) { return '<th' + (numericas.indexOf(i) >= 0 ? ' class="n"' : '') + '>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      linhas.map(function (l) { return '<tr>' + l.map(function (v, i) { return '<td' + (numericas.indexOf(i) >= 0 ? ' class="n"' : '') + '>' + v + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  function barrasLocal(lista, alvo) { P.barras(lista.slice(0, 12), alvo); }

  // ================= VISITAS: quadros extras =================
  var pedidoEventos = 0;
  function carregarExtras() {
    var per = P.periodo(), n = ++pedidoEventos;
    P.rpc('painel_tabela', { p_sessao: P.sessao(), p_tabela: 'eventos', p_inicio: per.ini ? per.ini.toISOString() : null, p_fim: per.fim ? per.fim.toISOString() : null })
      .then(function (ev) { if (n === pedidoEventos) desenharExtras(ev || []); })
      .catch(function () { $('insights').innerHTML = '<p>Não foi possível calcular a leitura estratégica agora.</p>'; });
  }
  function desenharExtras(ev) {
    // descarta acessos automáticos de sistemas (arquivos técnicos que nenhuma pessoa abre)
    ev = ev.filter(function (e) { return !/well-known|apple-app-site|\.(xml|txt|php|env)$|^\/wp-/i.test(e['Página'] || ''); });
    var vis = ev.filter(function (e) { return e.Tipo === 'visita'; });
    // páginas mais vistas + tempo médio
    var pag = {}, tempo = {};
    vis.forEach(function (e) { var k = nomePag(e['Página']); pag[k] = (pag[k] || 0) + 1; });
    ev.filter(function (e) { return e.Tipo === 'saida' && e['Tempo (s)'] != null; }).forEach(function (e) {
      var k = nomePag(e['Página']); tempo[k] = tempo[k] || [0, 0]; tempo[k][0] += Math.min(e['Tempo (s)'], 3600); tempo[k][1]++;
    });
    var listaPag = Object.keys(pag).map(function (k) { return [k, pag[k], tempo[k] ? Math.round(tempo[k][0] / tempo[k][1]) : null]; }).sort(function (a, b) { return b[1] - a[1]; });
    $('maisVistas').innerHTML = tabelaMini(['Página', 'Visitas', 'Tempo médio'], listaPag.slice(0, 15).map(function (x) { return [esc(x[0]), fmt(x[1]), x[2] == null ? '—' : P.dur(x[2])]; }), [1, 2]);

    // áreas procuradas: páginas de área + situações clicadas (pela área do chip quando disponível)
    var areas = {};
    vis.forEach(function (e) { var p = String(e['Página'] || '').replace(/\.html$/, ''); if (AREAS[p]) areas[AREAS[p]] = (areas[AREAS[p]] || 0) + 1; });
    var sit = {};
    ev.filter(function (e) { return e.Tipo === 'situacao'; }).forEach(function (e) { var k = e.Detalhe || '(sem texto)'; sit[k] = (sit[k] || 0) + 1; });
    barrasLocal(Object.keys(areas).map(function (k) { return { nome: k, n: areas[k] }; }).sort(function (a, b) { return b.n - a.n; }), 'areasProc');
    barrasLocal(Object.keys(sit).map(function (k) { return { nome: k, n: sit[k] }; }).sort(function (a, b) { return b.n - a.n; }), 'situacoesTop');

    // conversão por origem (por visita de página)
    var porVisita = {}; ev.forEach(function (e) { if (CONTATOS[e.Tipo] && e['Sessão']) porVisita[e['Sessão']] = 1; });
    var porNav = {}; ev.forEach(function (e) { if (CONTATOS[e.Tipo] && e['Navegação']) porNav[e['Navegação']] = 1; });
    var orig = {};
    vis.forEach(function (e) {
      var o = e.Origem || 'Acesso direto'; orig[o] = orig[o] || [0, 0]; orig[o][0]++;
      if (porVisita[e['Sessão']] || (e['Navegação'] && porNav[e['Navegação']])) orig[o][1]++;
    });
    var listaOrig = Object.keys(orig).map(function (k) { return [k, orig[k][0], orig[k][1]]; }).sort(function (a, b) { return b[1] - a[1]; });
    $('convOrigem').innerHTML = tabelaMini(['Origem', 'Visitas', 'Contatos', 'Taxa'], listaOrig.slice(0, 12).map(function (x) { return [esc(x[0]), fmt(x[1]), fmt(x[2]), pct(x[2], x[1])]; }), [1, 2, 3]);

    // artigos: aberturas e profundidade de leitura
    var art = {};
    ev.forEach(function (e) {
      var p = String(e['Página'] || ''); if (!/^\/artigos\/./.test(p)) return;
      var k = nomePag(p).replace(/^Artigo: /, ''); art[k] = art[k] || [0, 0, 0];
      if (e.Tipo === 'visita') art[k][0]++; else if (e.Tipo === 'leitura' && e.Detalhe === 'metade') art[k][1]++; else if (e.Tipo === 'leitura' && e.Detalhe === 'fim') art[k][2]++;
    });
    var listaArt = Object.keys(art).map(function (k) { return [k].concat(art[k]); }).sort(function (a, b) { return b[1] - a[1]; });
    $('artigosLeit').innerHTML = tabelaMini(['Artigo', 'Abriram', 'Metade', 'Até o fim'], listaArt.map(function (x) { return [esc(x[0]), fmt(x[1]), fmt(x[2]), fmt(x[3]) + ' <small style="color:#6b6a66">(' + pct(x[3], x[1]) + ')</small>']; }), [1, 2, 3]) +
      '<p class="subt" style="margin-top:8px">A medição de leitura começou em 6/12/2026.</p>';

    // navegação: páginas por aba, quem saiu na primeira página e caminhos mais comuns
    var navs = {};
    vis.filter(function (e) { return e['Navegação']; }).forEach(function (e) { (navs[e['Navegação']] = navs[e['Navegação']] || []).push(e); });
    var ids = Object.keys(navs);
    if (!ids.length) $('navegacao').innerHTML = '<p class="vazio">Ainda não há navegações registradas no período.</p>';
    else {
      var tot = 0, uma = 0, caminhos = {}, entradas = {};
      ids.forEach(function (id) {
        var l = navs[id].sort(function (a, b) { return a['Data e hora'] < b['Data e hora'] ? -1 : 1; });
        tot += l.length; if (l.length === 1) uma++;
        var ent = nomePag(l[0]['Página']); entradas[ent] = (entradas[ent] || 0) + 1;
        if (l.length > 1) { var c = nomePag(l[0]['Página']) + ' → ' + nomePag(l[1]['Página']); caminhos[c] = (caminhos[c] || 0) + 1; }
      });
      var topC = Object.keys(caminhos).map(function (k) { return { nome: k, n: caminhos[k] }; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 6);
      $('navegacao').innerHTML = '<div class="etapas"><div><b>' + fmt(ids.length) + '</b><small>Navegações</small></div><div><b>' + (Math.round(10 * tot / ids.length) / 10).toLocaleString('pt-BR') + '</b><small>Páginas por navegação</small></div><div><b>' + pct(uma, ids.length) + '</b><small>Viram só 1 página</small></div></div>' +
        '<h3 style="margin-top:16px">Caminhos mais comuns</h3><div id="navCaminhos"></div>';
      if (topC.length) P.barras(topC, 'navCaminhos'); else $('navCaminhos').innerHTML = '<p class="vazio">Ninguém passou de uma página ainda.</p>';
    }

    // leitura estratégica automática
    var d = P.dados() || {}, ins = [], totV = vis.length;
    var cel = (d.aparelhos || []).filter(function (a) { return a.nome === 'celular'; })[0];
    var totAp = (d.aparelhos || []).reduce(function (s, a) { return s + a.n; }, 0);
    if (cel && totAp) ins.push((cel.n / totAp >= .5 ? '<b>' + pct(cel.n, totAp) + ' das visitas vêm do celular.</b> Revise cada novidade do site primeiro no celular e prefira textos curtos nas chamadas.' : 'A maior parte das visitas vem do computador (' + pct(totAp - cel.n, totAp) + '), o que costuma indicar público empresarial ou acesso no horário de trabalho.'));
    var horas = (d.por_hora || []).slice().sort(function (a, b) { return b.n - a.n; });
    var sem = (d.por_semana || []).slice().sort(function (a, b) { return b.n - a.n; });
    var DS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
    if (horas.length && sem.length) ins.push('O pico de acessos é às <b>' + horas[0].hora + 'h</b> e o dia mais movimentado é <b>' + DS[sem[0].dia] + '</b>. Publique artigos e dispare e-mails pouco antes desse horário, para chegar quando o público já está on-line.');
    var origRank = listaOrig.filter(function (x) { return x[0] !== 'Acesso direto'; });
    if (origRank.length) {
      var melhor = origRank.slice().filter(function (x) { return x[1] >= 5; }).sort(function (a, b) { return b[2] / b[1] - a[2] / a[1]; })[0];
      ins.push('<b>' + esc(origRank[0][0]) + '</b> é o canal que mais traz visitas (' + pct(origRank[0][1], totV) + ' do total).' + (melhor && melhor[2] ? ' O que mais converte em contato é <b>' + esc(melhor[0]) + '</b> (' + pct(melhor[2], melhor[1]) + ' das visitas).' : ' Nenhum canal externo gerou contato no período; vale reforçar o botão de WhatsApp nas publicações.'));
    }
    var areasRank = Object.keys(areas).sort(function (a, b) { return areas[b] - areas[a]; });
    if (areasRank.length) ins.push('A área mais procurada é <b>' + esc(areasRank[0]) + '</b>' + (areasRank[1] ? ', seguida de ' + esc(areasRank[1]) : '') + '. Bons temas para o próximo artigo e para o e-book do mês.');
    if (listaArt.length) { var a0 = listaArt[0]; var medidos = listaArt.some(function (x) { return x[2] || x[3]; });
      ins.push('O artigo mais aberto foi <b>' + esc(a0[0]) + '</b>' + (a0[1] && medidos ? ', e ' + pct(a0[3], a0[1]) + ' dos leitores chegaram ao fim' : '') + '. Artigos que retêm o leitor merecem ser enviados por e-mail aos cadastrados.'); }
    if (ids.length >= 10 && uma / ids.length > .7) ins.push('<b>' + pct(uma, ids.length) + ' das pessoas saem na primeira página.</b> Links internos no fim dos artigos ("leia também") e chamadas para as áreas ajudam a manter o visitante no site.');
    var c = d.contatos || {}, totC = (c.whatsapp || 0) + (c.formulario || 0) + (c.telefone || 0) + (c.email || 0);
    if (totV) ins.push('A taxa de contato do período é de <b>' + pct(totC, d.visitas || totV) + '</b>' + (totC ? ', com o WhatsApp respondendo por ' + pct(c.whatsapp || 0, totC) + ' dos contatos.' : '. Uma chamada mais direta no topo das páginas de área tende a melhorar esse número.'));
    $('insights').innerHTML = ins.length ? ins.map(function (t) { return '<p>' + t + '</p>'; }).join('') : '<p>Ainda não há dados suficientes no período para uma leitura.</p>';
  }

  // ================= CADASTROS =================
  var CAD = { linhas: [], filtro: { q: '', status: '', perfil: '', fonte: '', mkt: '' }, ord: { c: 'ultima', asc: false }, sel: {}, atual: null };
  var STATUS = ['novo', 'contatado', 'em negociação', 'cliente', 'sem interesse'];
  var clsStatus = function (s) { return { 'novo': 'st-novo', 'contatado': 'st-contatado', 'em negociação': 'st-negociacao', 'cliente': 'st-cliente', 'sem interesse': 'st-sem' }[s] || ''; };
  var PERFIS = { publico: 'Público em geral', empresario: 'Empresário', advogado: 'Advogado', estudante: 'Estudante', rh: 'RH / Depto. pessoal', contador: 'Contador', trabalhador: 'Trabalhador', outro: 'Outro', direito: 'Profissional do Direito' };
  var nomePerfil = function (p) { return p ? (PERFIS[p] || p) : 'Sem perfil'; };

  function temperatura(c) {
    var dias = (Date.now() - new Date(c.ultima)) / 864e5;
    var pts = c.mensagens * 5 + c.simulador * 3 + c.downloads * 2 + (dias <= 7 ? 3 : dias <= 30 ? 1 : 0) + (c.perfil === 'empresario' ? 2 : 0) + (c.materiais.length > 1 ? 2 : 0);
    if (c.status === 'cliente' || c.status === 'sem interesse') return null;
    return pts >= 8 ? 'quente' : pts >= 4 ? 'morno' : 'frio';
  }
  function fontes(c) {
    var f = []; if (c.downloads) f.push('E-book'); if (c.simulador) f.push('Simulador'); if (c.mensagens) f.push('Formulário'); return f;
  }

  function montarCadastros() {
    $('cadastros').innerHTML = '<div class="kpis" id="cadKpis"></div>' +
      '<div class="grade" style="margin-bottom:14px">' +
      '<div class="card larga"><h3>Funil de atendimento</h3><p class="subt">Atualize o status de cada pessoa ao abrir o cadastro. O funil mostra em que etapa estão os seus contatos.</p><div class="etapas" id="cadFunil"></div></div>' +
      '<div class="card"><h3>Perfis</h3><div id="cadPerfis"></div></div>' +
      '<div class="card"><h3>Como chegaram</h3><div id="cadFontes"></div><h3 style="margin-top:18px">Temperatura</h3><p class="subt">Quente: mandou mensagem ou interagiu várias vezes, recentemente. Priorize esses retornos.</p><div id="cadTemp"></div></div>' +
      '<div class="card"><h3>Materiais mais pedidos</h3><div id="cadMateriais"></div></div>' +
      '<div class="card larga"><h3>Novos cadastros por semana</h3><div class="colunas" id="cadSemanas"></div><div class="eixo" id="cadSemanasEixo"></div></div>' +
      '</div>' +
      '<div class="card"><h3>Todos os cadastros</h3>' +
      '<div class="ferr"><input type="search" id="cadBusca" placeholder="Buscar por nome, e-mail, telefone, etiqueta, nota…">' +
      '<select id="cadStatus"><option value="">Todos os status</option>' + STATUS.map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select>' +
      '<select id="cadPerfil"><option value="">Todos os perfis</option></select>' +
      '<select id="cadFonte"><option value="">Todas as origens</option><option value="ebook">E-book</option><option value="simulador">Simulador</option><option value="formulario">Formulário</option></select>' +
      '<select id="cadMkt"><option value="">E-mails: todos</option><option value="sim">Aceitam receber</option><option value="nao">Não recebem</option></select></div>' +
      '<div class="ferr"><span id="cadSelTxt" class="subt" style="margin:0"></span><button type="button" class="btn2 ouro" id="cadEmailSel" disabled>Escrever e-mail aos selecionados</button>' +
      '<button type="button" class="btn2" id="cadXlsx">Baixar Excel</button><button type="button" class="btn2" id="cadCsv">Baixar CSV</button></div>' +
      '<div style="overflow-x:auto;max-height:70vh"><table class="tabcad"><thead><tr><th style="width:28px"><input type="checkbox" id="cadTodos" aria-label="Selecionar todos"></th>' +
      '<th data-c="nome">Pessoa</th><th data-c="perfil">Perfil</th><th data-c="fonte">Origem e interesse</th><th data-c="ultima">Último contato</th><th data-c="status">Status</th></tr></thead><tbody id="cadLinhas"></tbody></table></div>' +
      '<p class="nota">Só recebem e-mails em massa as pessoas que se cadastraram para baixar e-books ou usar o simulador, aceitaram receber conteúdos e não pediram descadastro. Quem apenas mandou mensagem pelo formulário é atendido individualmente, sem envio de materiais, como diz a Política de Privacidade.</p></div>' +
      '<div class="gaveta" id="gaveta" hidden><div id="gavetaCorpo"></div></div>';
    $('cadBusca').addEventListener('input', function () { CAD.filtro.q = semAcento(this.value.trim()); desenharTabela(); });
    [['cadStatus', 'status'], ['cadPerfil', 'perfil'], ['cadFonte', 'fonte'], ['cadMkt', 'mkt']].forEach(function (x) { $(x[0]).addEventListener('change', function () { CAD.filtro[x[1]] = this.value; desenharTabela(); }); });
    document.querySelector('.tabcad thead').addEventListener('click', function (ev) {
      var th = ev.target.closest('th[data-c]'); if (!th) return;
      CAD.ord = { c: th.dataset.c, asc: CAD.ord.c === th.dataset.c ? !CAD.ord.asc : true }; desenharTabela();
    });
    $('cadTodos').addEventListener('change', function () { var on = this.checked; filtrados().forEach(function (c) { if (on) CAD.sel[c.chave] = 1; else delete CAD.sel[c.chave]; }); desenharTabela(); });
    $('cadLinhas').addEventListener('click', function (ev) {
      var tr = ev.target.closest('tr[data-k]'); if (!tr) return;
      if (ev.target.matches('input[type=checkbox]')) { if (ev.target.checked) CAD.sel[tr.dataset.k] = 1; else delete CAD.sel[tr.dataset.k]; contarSel(); return; }
      abrirCadastro(tr.dataset.k);
    });
    $('cadEmailSel').addEventListener('click', function () {
      var ch = Object.keys(CAD.sel).filter(function (k) { var c = porChave(k); return c && c.marketing; });
      irParaEmails(ch);
    });
    $('cadXlsx').addEventListener('click', function () { exportarCad('xlsx'); });
    $('cadCsv').addEventListener('click', function () { exportarCad('csv'); });
    $('gaveta').addEventListener('click', function (ev) { if (ev.target === $('gaveta')) fecharGaveta(); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !$('gaveta').hidden) fecharGaveta(); });
  }
  var porChave = function (k) { return CAD.linhas.filter(function (c) { return c.chave === k; })[0]; };

  function carregarCadastros() {
    return P.rpc('painel_cadastros', { p_sessao: P.sessao() }).then(function (d) {
      CAD.linhas = (d.linhas || []).map(function (c) { c.materiais = c.materiais || []; c.etiquetas = c.etiquetas || []; c.assuntos = c.assuntos || []; c.temp = temperatura(c); return c; });
      $('nCad').textContent = CAD.linhas.length || '';
      if (!$('cadKpis')) return;
      var perfis = {}; CAD.linhas.forEach(function (c) { perfis[c.perfil || ''] = 1; });
      $('cadPerfil').innerHTML = '<option value="">Todos os perfis</option>' + Object.keys(perfis).map(function (p) { return '<option value="' + esc(p) + '">' + esc(nomePerfil(p)) + '</option>'; }).join('');
      $('cadPerfil').value = CAD.filtro.perfil;
      desenharResumoCad(); desenharTabela();
    });
  }

  function desenharResumoCad() {
    var L = CAD.linhas, agora = Date.now();
    var mkt = L.filter(function (c) { return c.marketing; }).length;
    var novos30 = L.filter(function (c) { return agora - new Date(c.primeira) < 30 * 864e5; }).length;
    var novos7 = L.filter(function (c) { return agora - new Date(c.primeira) < 7 * 864e5; }).length;
    var quentes = L.filter(function (c) { return c.temp === 'quente'; }).length;
    var desc = L.filter(function (c) { return c.descadastrado; }).length;
    var clientes = L.filter(function (c) { return c.status === 'cliente'; }).length;
    $('cadKpis').innerHTML = [['Pessoas cadastradas', fmt(L.length)], ['Aceitam receber e-mails', fmt(mkt)], ['Novos em 30 dias', fmt(novos30) + (novos7 ? ' <em class="up">' + novos7 + ' na semana</em>' : '')],
      ['Contatos quentes', fmt(quentes)], ['Viraram clientes', fmt(clientes) + (L.length ? ' <em>' + pct(clientes, L.length) + '</em>' : '')], ['Descadastrados', fmt(desc)]]
      .map(function (x) { return '<div class="kpi"><b>' + x[1] + '</b><small>' + x[0] + '</small></div>'; }).join('');
    $('cadFunil').innerHTML = STATUS.map(function (s) { var n = L.filter(function (c) { return c.status === s; }).length; return '<div><b>' + n + '</b><small>' + esc(s) + '</small></div>'; }).join('');
    var cont = function (fn) { var m = {}; L.forEach(function (c) { [].concat(fn(c)).forEach(function (k) { if (k) m[k] = (m[k] || 0) + 1; }); }); return Object.keys(m).map(function (k) { return { nome: k, n: m[k] }; }).sort(function (a, b) { return b.n - a.n; }); };
    P.barras(cont(function (c) { return nomePerfil(c.perfil); }), 'cadPerfis');
    P.barras(cont(fontes), 'cadFontes');
    P.barras(cont(function (c) { return c.temp ? c.temp.charAt(0).toUpperCase() + c.temp.slice(1) : null; }), 'cadTemp');
    P.barras(cont(function (c) { return c.materiais.concat(c.simulador ? ['Simulador da escala 5x2'] : []); }), 'cadMateriais');
    // últimas 12 semanas
    var sem = [], ini = new Date(); ini.setHours(0, 0, 0, 0); ini.setDate(ini.getDate() - ini.getDay() - 7 * 11);
    for (var i = 0; i < 12; i++) { var a = new Date(ini); a.setDate(a.getDate() + 7 * i); sem.push([a, 0]); }
    L.forEach(function (c) { var t = new Date(c.primeira); for (var i = 11; i >= 0; i--) if (t >= sem[i][0]) { sem[i][1]++; break; } });
    var max = Math.max.apply(null, sem.map(function (x) { return x[1]; })) || 1;
    $('cadSemanas').innerHTML = sem.map(function (x) { return '<div style="height:' + (100 * x[1] / max) + '%" data-t="semana de ' + x[0].toLocaleDateString('pt-BR') + ': ' + x[1] + '"></div>'; }).join('');
    $('cadSemanasEixo').innerHTML = '<span>' + sem[0][0].toLocaleDateString('pt-BR') + '</span><span>esta semana</span>';
  }

  function filtrados() {
    var f = CAD.filtro;
    return CAD.linhas.filter(function (c) {
      if (f.status && c.status !== f.status) return false;
      if (f.perfil !== '' && f.perfil != null && (c.perfil || '') !== f.perfil) return false;
      if (f.fonte === 'ebook' && !c.downloads) return false;
      if (f.fonte === 'simulador' && !c.simulador) return false;
      if (f.fonte === 'formulario' && !c.mensagens) return false;
      if (f.mkt === 'sim' && !c.marketing) return false;
      if (f.mkt === 'nao' && c.marketing) return false;
      if (f.q) { var t = semAcento([c.nome, c.email, c.telefone, c.notas, c.etiquetas.join(' '), c.materiais.join(' '), c.assuntos.join(' '), c.ultima_mensagem].join(' ')); if (t.indexOf(f.q) < 0) return false; }
      return true;
    });
  }
  function desenharTabela() {
    var L = filtrados(), o = CAD.ord;
    var val = function (c) { return o.c === 'fonte' ? fontes(c).join() : o.c === 'perfil' ? nomePerfil(c.perfil) : (c[o.c] || ''); };
    L.sort(function (a, b) { var r = String(val(a)).localeCompare(String(val(b)), 'pt-BR', { numeric: true }); return o.asc ? r : -r; });
    $('cadLinhas').innerHTML = L.map(function (c) {
      var tel = c.telefone ? '<small>' + esc(c.telefone) + '</small>' : '';
      return '<tr data-k="' + esc(c.chave) + '"><td><input type="checkbox"' + (CAD.sel[c.chave] ? ' checked' : '') + ' aria-label="Selecionar"></td>' +
        '<td><b>' + esc(c.nome || '(sem nome)') + '</b>' + (c.temp ? ' <span class="selo ' + c.temp + '">' + c.temp + '</span>' : '') + '<small>' + esc(c.email || '') + '</small>' + tel + '</td>' +
        '<td>' + esc(nomePerfil(c.perfil)) + '</td>' +
        '<td>' + fontes(c).map(function (f) { return '<span class="selo">' + f + '</span>'; }).join('') + (c.marketing ? '<span class="selo mkt">recebe e-mails</span>' : c.descadastrado ? '<span class="selo nao">descadastrado</span>' : '') +
        '<small>' + esc(c.materiais.concat(c.assuntos).join(' · ')) + '</small>' + (c.etiquetas.length ? '<small>' + c.etiquetas.map(function (t) { return '#' + esc(t); }).join(' ') + '</small>' : '') + '</td>' +
        '<td>' + dataBR(c.ultima) + '<small>desde ' + dataBR(c.primeira) + '</small></td>' +
        '<td><span class="selo ' + clsStatus(c.status) + '">' + esc(c.status) + '</span>' + (c.emails_recebidos ? '<small>' + c.emails_recebidos + ' e-mail(s) recebido(s)</small>' : '') + '</td></tr>';
    }).join('') || '<tr><td colspan="6" class="vazio">Nenhum cadastro encontrado.</td></tr>';
    contarSel();
  }
  function contarSel() {
    var k = Object.keys(CAD.sel), m = k.filter(function (x) { var c = porChave(x); return c && c.marketing; }).length;
    $('cadSelTxt').textContent = k.length ? k.length + ' selecionado(s)' + (m < k.length ? ', ' + m + ' podem receber e-mail' : '') : 'Marque pessoas na lista para enviar um e-mail só para elas.';
    $('cadEmailSel').disabled = !m;
    $('cadEmailSel').textContent = m ? 'Escrever e-mail aos ' + m + ' selecionado(s)' : 'Escrever e-mail aos selecionados';
  }
  function exportarCad(formato) {
    var L = filtrados().map(function (c) {
      return { 'Nome': c.nome || '', 'E-mail': c.email || '', 'Telefone': c.telefone || '', 'Perfil': nomePerfil(c.perfil), 'Origem': fontes(c).join(', '), 'Materiais': c.materiais.join(', '),
        'Assuntos das mensagens': c.assuntos.join(', '), 'Primeiro contato': dataHora(c.primeira), 'Último contato': dataHora(c.ultima), 'Status': c.status, 'Temperatura': c.temp || '',
        'Etiquetas': c.etiquetas.join(', '), 'Notas': c.notas || '', 'Recebe e-mails': c.marketing ? 'sim' : 'não', 'E-mails recebidos': c.emails_recebidos };
    });
    if (!L.length) return alert('Não há cadastros na lista atual.');
    var nome = 'cadastros-site-' + new Date().toLocaleDateString('sv-SE');
    if (formato === 'csv') {
      var cols = Object.keys(L[0]), cel = function (v) { var s = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
      return P.baixar(nome + '.csv', '﻿' + [cols.map(cel).join(';')].concat(L.map(function (l) { return cols.map(function (c) { return cel(l[c]); }).join(';'); })).join('\r\n'), 'text/csv;charset=utf-8');
    }
    P.libXlsx().then(function () { var wb = XLSX.utils.book_new(), ws = XLSX.utils.json_to_sheet(L); ws['!cols'] = Object.keys(L[0]).map(function (c) { return { wch: Math.max(14, Math.min(40, c.length + 4)) }; }); XLSX.utils.book_append_sheet(wb, ws, 'Cadastros'); XLSX.writeFile(wb, nome + '.xlsx'); });
  }

  function abrirCadastro(chave) {
    var c = porChave(chave); if (!c) return; CAD.atual = c;
    var fone = (c.telefone || '').replace(/\D/g, ''); if (fone && fone.length <= 11) fone = '55' + fone;
    var primeiro = (c.nome || '').split(' ')[0];
    $('gavetaCorpo').innerHTML = '<div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><div><h2>' + esc(c.nome || '(sem nome)') + '</h2>' +
      (c.temp ? '<span class="selo ' + c.temp + '">' + c.temp + '</span>' : '') + '<span class="selo ' + clsStatus(c.status) + '">' + esc(c.status) + '</span>' + (c.marketing ? '<span class="selo mkt">recebe e-mails</span>' : '<span class="selo nao">não recebe e-mails</span>') + '</div>' +
      '<button type="button" class="btn2 esc" id="gFechar">Fechar ✕</button></div>' +
      '<div class="dados">' + (c.email ? '<b>E-mail:</b> ' + esc(c.email) + '<br>' : '') + (c.telefone ? '<b>Telefone:</b> ' + esc(c.telefone) + '<br>' : '') +
      '<b>Perfil:</b> ' + esc(nomePerfil(c.perfil)) + '<br><b>Primeiro contato:</b> ' + dataHora(c.primeira) + '<br><b>Último contato:</b> ' + dataHora(c.ultima) +
      (c.pagina_origem ? '<br><b>Chegou pela página:</b> ' + esc(String(c.pagina_origem).replace(/^https?:\/\/[^/]+/, '') || '/') : '') + '<br><b>E-mails do escritório recebidos:</b> ' + (c.emails_recebidos || 0) + '</div>' +
      '<div class="acoesg">' + (fone ? '<a class="btn2 ouro" target="_blank" rel="noopener" href="https://wa.me/' + fone + '?text=' + encodeURIComponent('Olá' + (primeiro ? ', ' + primeiro : '') + '! Aqui é o Rusemberg Fernandes, advogado. ') + '">Abrir WhatsApp</a>' : '') +
      (c.email ? '<button type="button" class="btn2" id="gIndividual" title="Mensagem de atendimento só para esta pessoa, pelo painel, com anexo se precisar. Vale também para quem não recebe e-mails em massa.">Escrever e-mail individual</button>' : '') +
      (c.marketing ? '<button type="button" class="btn2" id="gCampanha">Incluir em e-mail em massa</button>' : '') + '</div>' +
      '<div class="dupla"><label class="campo">Status<select id="gStatus">' + STATUS.map(function (s) { return '<option' + (s === c.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></label>' +
      '<label class="campo">Etiquetas (separe por vírgula)<input id="gEtiq" value="' + esc(c.etiquetas.join(', ')) + '" placeholder="ex.: escala 5x2, retornar em janeiro"></label></div>' +
      '<label class="campo">Notas internas (só você vê)<textarea id="gNotas" placeholder="Resumo do atendimento, próximos passos, valores combinados…">' + esc(c.notas || '') + '</textarea></label>' +
      '<div class="acoesg"><button type="button" class="btn2 esc" id="gSalvar">Salvar</button><span id="gMsg" class="subt" style="margin:0;align-self:center"></span></div>' +
      '<h3 style="font-size:.72rem;letter-spacing:.16em;text-transform:uppercase;color:var(--gold-d);margin:22px 0 12px">Linha do tempo</h3><ul class="tempo" id="gTempo"><li>Carregando…</li></ul>' +
      '<div style="margin-top:28px;padding-top:14px;border-top:1px solid var(--line)"><button type="button" class="btn2 perigo" id="gExcluir">Excluir os dados desta pessoa (LGPD)</button>' +
      '<p class="subt" style="margin-top:8px">Use quando a pessoa pedir a eliminação dos dados (art. 18, VI, da LGPD). Apaga cadastros e mensagens dela; o e-mail fica só na lista de bloqueio, para que não volte a receber envios.</p></div>';
    $('gaveta').hidden = false; document.body.classList.add('vendo');
    $('gFechar').onclick = fecharGaveta;
    $('gSalvar').onclick = salvarCadastro;
    if ($('gCampanha')) $('gCampanha').onclick = function () { fecharGaveta(); irParaEmails([c.chave]); };
    if ($('gIndividual')) $('gIndividual').onclick = function () { fecharGaveta(); irParaEmails([], c); };
    $('gExcluir').onclick = function () { excluirCadastro(c); };
    P.rpc('painel_cadastro_detalhe', { p_sessao: P.sessao(), p_chave: c.chave }).then(function (d) {
      var ROT = { ebook: 'Baixou o e-book', simulador: 'Usou o simulador da escala 5x2', mensagem: 'Mandou mensagem pelo formulário', email: 'Recebeu o e-mail', descadastro: 'Pediu descadastro' };
      $('gTempo').innerHTML = (d.linha_do_tempo || []).map(function (x) {
        var t = ROT[x.tipo] || x.tipo, txt = x.texto || '';
        if (x.tipo === 'ebook') t += ' "' + esc(txt) + '"'; else if (x.tipo === 'email') t += ' "' + esc(txt) + '"' + (x.status !== 'ok' ? ' (falhou)' : ''); else if (x.tipo === 'simulador') t += txt.replace(/^Simulador escala 5x2/, '') ? ' (' + esc(txt.replace(/^Simulador escala 5x2\s*[-·:]?\s*/, '')) + ')' : '';
        return '<li>' + t + (x.assunto ? ' · assunto: ' + esc(x.assunto) : '') + '<small>' + dataHora(x.quando) + (x.perfil ? ' · perfil ' + esc(nomePerfil(x.perfil)) : '') + '</small>' + (x.tipo === 'mensagem' ? '<p>' + esc(txt) + '</p>' : '') + '</li>';
      }).join('') || '<li>Sem registros.</li>';
    }).catch(function () { $('gTempo').innerHTML = '<li>Não foi possível carregar.</li>'; });
  }
  function fecharGaveta() { $('gaveta').hidden = true; document.body.classList.remove('vendo'); }
  function salvarCadastro() {
    var c = CAD.atual, st = $('gStatus').value, et = $('gEtiq').value.split(',').map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 20), no = $('gNotas').value;
    $('gSalvar').disabled = true; $('gMsg').textContent = 'Salvando…';
    P.rpc('painel_cadastro_salvar', { p_sessao: P.sessao(), p_chave: c.chave, p_status: st, p_etiquetas: et, p_notas: no })
      .then(function () { c.status = st; c.etiquetas = et; c.notas = no; c.temp = temperatura(c); $('gMsg').textContent = 'Salvo.'; desenharResumoCad(); desenharTabela(); })
      .catch(function (e) { $('gMsg').textContent = 'Não foi possível salvar: ' + e.message; })
      .then(function () { $('gSalvar').disabled = false; });
  }
  function excluirCadastro(c) {
    var alvo = c.email || c.telefone || c.nome;
    var dig = prompt('Esta ação apaga de forma definitiva os cadastros e as mensagens de ' + (c.nome || alvo) + ' e não pode ser desfeita.\n\nPara confirmar, digite EXCLUIR:');
    if (dig == null) return;
    if (dig.trim().toUpperCase() !== 'EXCLUIR') return alert('Exclusão cancelada: a palavra não confere.');
    P.rpc('painel_cadastro_excluir', { p_sessao: P.sessao(), p_chave: c.chave })
      .then(function () { fecharGaveta(); delete CAD.sel[c.chave]; return carregarCadastros(); })
      .catch(function (e) { alert('Não foi possível excluir: ' + e.message); });
  }

  // ================= E-MAILS EM MASSA =================
  var EM = { anexo: null, testado: '', chaves: [], estim: null, tEst: null, individual: null };
  var MODELOS = {
    branco: { assunto: '', previa: '', corpo: '<p>Olá, {primeiro_nome}.</p><p></p>', botao: ['', ''] },
    artigo: { assunto: 'Novo artigo: [título do artigo]', previa: 'Explico em linguagem simples o que muda e o que fazer.',
      corpo: '<p>Olá, {primeiro_nome}.</p><p>Publiquei no site um novo artigo sobre <b>[tema]</b>. Nele explico, em linguagem simples, [o que a pessoa vai entender ao ler].</p><p>[Um parágrafo com o ponto principal ou um exemplo prático que desperte o interesse pela leitura completa.]</p><p>Se esse assunto tem relação com alguma situação sua, basta responder a este e-mail.</p>',
      botao: ['Ler o artigo', 'https://www.rusemberg.adv.br/artigos'] },
    ebook: { assunto: 'Novo e-book gratuito: [título]', previa: 'Material prático, para ler no celular ou imprimir.',
      corpo: '<p>Olá, {primeiro_nome}.</p><p>Como você já baixou materiais do site, quero avisar que está disponível um novo e-book gratuito: <b>[título]</b>.</p><p>Ele reúne, em poucas páginas, [o que o material explica], com exemplos e um passo a passo para conferir a sua situação.</p><p>O download é gratuito, pelo botão abaixo.</p>',
      botao: ['Baixar o e-book', 'https://www.rusemberg.adv.br/ebooks'] },
    lei: { assunto: 'Mudou a lei: o que muda em [tema]', previa: 'Um resumo direto do que mudou e de quem é afetado.',
      corpo: '<p>Olá, {primeiro_nome}.</p><p>Entrou em vigor <b>[nome da lei ou decisão]</b>, que altera [o que mudou].</p><h3>O que muda na prática</h3><ul><li>[mudança 1]</li><li>[mudança 2]</li><li>[mudança 3]</li></ul><h3>Quem é afetado</h3><p>[Quem precisa se atentar e a partir de quando.]</p><p>Cada caso tem particularidades. Se tiver dúvida sobre a sua situação, responda a este e-mail.</p>',
      botao: ['Ler a explicação completa', 'https://www.rusemberg.adv.br/artigos'] },
    aviso: { assunto: 'Comunicado do escritório', previa: 'Informação importante sobre o atendimento.',
      corpo: '<p>Olá, {primeiro_nome}.</p><p>[Comunicado: novo endereço, horário de atendimento, recesso de fim de ano etc.]</p><p>O atendimento continua pelo WhatsApp (83) 99606-9271 e pelo e-mail rusemberg@rusemberg.adv.br.</p>', botao: ['', ''] }
  };
  var RASC = 'rf-rascunho-email';

  function montarEmails() {
    $('emails').innerHTML = '<div class="emails"><div class="card">' +
      '<h3>Escrever</h3><div class="dupla"><label class="campo">Modelo<select id="eModelo"><option value="">Escolha um modelo…</option><option value="branco">Em branco</option><option value="artigo">Novo artigo publicado</option><option value="ebook">Novo e-book</option><option value="lei">Mudança na lei</option><option value="aviso">Comunicado do escritório</option></select></label>' +
      '<label class="campo">Texto de prévia (aparece ao lado do assunto)<input id="ePrevia" maxlength="200" placeholder="Uma frase que complementa o assunto"></label></div>' +
      '<label class="campo"><span>Assunto <span id="eAssCont"></span></span><input id="eAssunto" maxlength="150" placeholder="Curto e específico: até 60 caracteres"></label>' +
      '<div class="barraed" id="eBarra"><button type="button" data-c="bold" title="Negrito"><b>N</b></button><button type="button" data-c="italic" title="Itálico"><i>I</i></button>' +
      '<button type="button" data-c="h3">Subtítulo</button><button type="button" data-c="p">Parágrafo</button><button type="button" data-c="insertUnorderedList">• Lista</button><button type="button" data-c="link">Link</button>' +
      '<button type="button" data-c="nome">+ Primeiro nome</button><button type="button" data-c="removeFormat">Limpar</button></div>' +
      '<div class="editor" id="eCorpo" contenteditable="true" data-ph="Escreva aqui. Use {primeiro_nome} para chamar cada pessoa pelo nome."></div>' +
      '<div class="dupla" style="margin-top:12px"><label class="campo">Botão: texto (opcional)<input id="eBotTxt" maxlength="40" placeholder="ex.: Ler o artigo"></label><label class="campo">Botão: link<input id="eBotUrl" placeholder="https://www.rusemberg.adv.br/…"></label></div>' +
      '<label class="campo">Anexo (opcional, até 5 MB: PDF, imagem, Word, Excel)<input type="file" id="eAnexo" accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip"></label><div id="eAnexoInfo" class="subt"></div>' +
      '<div class="acoesg" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><button type="button" class="btn2" id="ePrevBtn">Ver prévia</button><button type="button" class="btn2 esc" id="eTeste">Enviar teste para rusemberg@rusemberg.adv.br</button><button type="button" class="btn2" id="eLimpar">Limpar tudo</button></div>' +
      '<div class="res-envio" id="eRes"></div>' +
      '<p class="aviso-oab">Mantenha o caráter informativo: conteúdo jurídico, novidades legais e comunicados, sem oferta direta de serviços, menção a valores ou promessa de resultado (Código de Ética da OAB, arts. 39 a 47, e Provimento 205/2021). Cada e-mail sai com o seu nome, OAB e um link de descadastro.</p>' +
      '</div><div>' +
      '<div class="card" style="margin-bottom:14px"><h3>Quem vai receber</h3><div id="eSelInfo"></div>' +
      '<div id="eFiltros"><div class="subt" style="margin:0">Origem do cadastro</div><div class="chips2" id="eFontes"><label><input type="checkbox" value="ebook">E-books</label><label><input type="checkbox" value="simulador">Simulador 5x2</label></div>' +
      '<div class="subt" style="margin:0">Perfis</div><div class="chips2" id="ePerfis"></div>' +
      '<div class="subt" style="margin:0">Status</div><div class="chips2" id="eStatus">' + STATUS.map(function (s) { return '<label><input type="checkbox" value="' + s + '">' + s + '</label>'; }).join('') + '</div>' +
      '<div class="subt" style="margin:0">Material baixado</div><div class="chips2" id="eMateriais"></div>' +
      '<label class="campo">Etiqueta<input id="eEtiq" placeholder="ex.: escala 5x2"></label></div>' +
      '<div class="conta" id="eConta">…</div><div class="subt" style="margin:4px 0 0">pessoa(s) receberão, todas com consentimento e sem descadastro.</div><div class="lista-dest" id="eLista"></div></div>' +
      '<div class="card" style="margin-bottom:14px"><h3>Antes de enviar</h3><ul class="check" id="eCheck"></ul>' +
      '<button type="button" class="btn2 ouro" id="eEnviar" style="width:100%;margin-top:12px;padding:12px">Enviar</button></div>' +
      '</div></div>' +
      '<div class="card" style="margin-top:14px"><h3>Histórico de envios</h3><div id="eHist"></div>' +
      '<p class="nota">Os links do site dentro dos e-mails levam a marca da campanha: as visitas que eles geram aparecem na aba Visitas, em "De onde vieram", como "email-N" (N é o número do envio).</p></div>' +
      '<dialog class="dlg" id="eDlg"><h3>Confirmar envio</h3><p id="eDlgTxt"></p><div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" class="btn2" id="eDlgNao">Cancelar</button><button type="button" class="btn2 ouro" id="eDlgSim">Enviar agora</button></div></dialog>' +
      '<dialog class="dlg" id="ePrev" style="max-width:720px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><h3 style="margin:0">Prévia (como a pessoa vê)</h3><button type="button" class="btn2 esc" id="ePrevFechar">Fechar ✕</button></div><iframe class="prev-frame" id="ePrevFrame" sandbox=""></iframe></dialog>';

    $('eModelo').addEventListener('change', function () {
      var m = MODELOS[this.value]; if (!m) return;
      if (textoCorpo() && !confirm('Substituir o texto atual pelo modelo escolhido?')) { this.value = ''; return; }
      $('eAssunto').value = m.assunto; $('ePrevia').value = m.previa; $('eCorpo').innerHTML = m.corpo; $('eBotTxt').value = m.botao[0]; $('eBotUrl').value = m.botao[1];
      this.value = ''; mudou();
    });
    $('eBarra').addEventListener('mousedown', function (ev) { if (ev.target.closest('button')) ev.preventDefault(); });
    $('eBarra').addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return; var c = b.dataset.c; $('eCorpo').focus();
      if (c === 'h3' || c === 'p') document.execCommand('formatBlock', false, c);
      else if (c === 'link') { var u = prompt('Endereço do link (https://…):', 'https://www.rusemberg.adv.br/'); if (u && /^https?:\/\//.test(u)) document.execCommand('createLink', false, u); }
      else if (c === 'nome') document.execCommand('insertText', false, '{primeiro_nome}');
      else document.execCommand(c, false, null);
      mudou();
    });
    $('eCorpo').addEventListener('paste', function (ev) {
      // cola como texto simples, para não trazer formatação estranha de outros programas
      ev.preventDefault(); var t = (ev.clipboardData || window.clipboardData).getData('text/plain');
      var html = t.split(/\n{2,}/).map(function (p) { return '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>'; }).join('');
      document.execCommand('insertHTML', false, html); mudou();
    });
    ['eAssunto', 'ePrevia', 'eBotTxt', 'eBotUrl', 'eCorpo'].forEach(function (id) { $(id).addEventListener('input', mudou); });
    $('eAnexo').addEventListener('change', function () {
      var f = this.files[0]; EM.anexo = null; $('eAnexoInfo').textContent = '';
      if (!f) return mudou();
      if (f.size > 5 * 1024 * 1024) { this.value = ''; $('eAnexoInfo').textContent = 'O arquivo tem ' + (f.size / 1048576).toFixed(1) + ' MB; o limite é 5 MB. Para arquivos maiores, publique no site e envie o link.'; return mudou(); }
      var r = new FileReader();
      r.onload = function () { EM.anexo = { nome: f.name, conteudo: String(r.result).split(',')[1], tam: f.size }; $('eAnexoInfo').innerHTML = 'Anexo: <b>' + esc(f.name) + '</b> (' + Math.max(1, Math.round(f.size / 1024)) + ' KB) · <a href="#" id="eAnexoTirar">remover</a>'; $('eAnexoTirar').onclick = function (e) { e.preventDefault(); $('eAnexo').value = ''; EM.anexo = null; $('eAnexoInfo').textContent = ''; mudou(); }; mudou(); };
      r.readAsDataURL(f);
    });
    ['eFontes', 'ePerfis', 'eStatus', 'eMateriais'].forEach(function (id) { $(id).addEventListener('change', estimar); });
    $('eEtiq').addEventListener('input', function () { clearTimeout(EM.tEst); EM.tEst = setTimeout(estimar, 400); });
    $('ePrevBtn').addEventListener('click', function () { $('ePrevFrame').srcdoc = htmlPrevia(); $('ePrev').showModal(); });
    $('ePrevFechar').addEventListener('click', function () { $('ePrev').close(); });
    $('eTeste').addEventListener('click', function () { enviar('teste'); });
    $('eEnviar').addEventListener('click', function () {
      var n = EM.estim ? EM.estim.total : 0; if (!n) return;
      $('eDlgTxt').innerHTML = 'O e-mail <b>"' + esc($('eAssunto').value.trim()) + '"</b> será enviado agora para <b>' + n + ' pessoa(s)</b>' + (EM.anexo ? ', com o anexo ' + esc(EM.anexo.nome) : '') + '. O envio não pode ser desfeito.' + (EM.testado !== assinatura() ? '<br><br><b>Atenção:</b> esta versão ainda não foi enviada como teste.' : '');
      $('eDlg').showModal();
    });
    $('eDlgNao').addEventListener('click', function () { $('eDlg').close(); });
    $('eDlgSim').addEventListener('click', function () { $('eDlg').close(); enviar('enviar'); });
    $('eLimpar').addEventListener('click', function () { if (!confirm('Apagar o rascunho atual?')) return; ['eAssunto', 'ePrevia', 'eBotTxt', 'eBotUrl'].forEach(function (i) { $(i).value = ''; }); $('eCorpo').innerHTML = ''; $('eAnexo').value = ''; EM.anexo = null; $('eAnexoInfo').textContent = ''; try { localStorage.removeItem(RASC); } catch (e) {} mudou(); });
    $('eHist').addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-id]'); if (!b) return;
      if (b.dataset.a === 'ver') verEnvios(+b.dataset.id); else reutilizar(+b.dataset.id);
    });
    // rascunho guardado só neste aparelho (sem dados de destinatários)
    try { var r = JSON.parse(localStorage.getItem(RASC) || 'null'); if (r) { $('eAssunto').value = r.a || ''; $('ePrevia').value = r.p || ''; $('eCorpo').innerHTML = r.c || ''; $('eBotTxt').value = r.bt || ''; $('eBotUrl').value = r.bu || ''; } } catch (e) {}
    if (!textoCorpo()) $('eCorpo').innerHTML = MODELOS.branco.corpo;
  }
  var textoCorpo = function () { return ($('eCorpo').innerText || '').replace(/\{primeiro_nome\}/g, '').replace(/^\s*Olá[\s,.!]*/i, '').trim(); };
  var assinatura = function () { return [$('eAssunto').value, $('ePrevia').value, $('eCorpo').innerHTML, $('eBotTxt').value, $('eBotUrl').value, EM.anexo ? EM.anexo.nome + EM.anexo.tam : ''].join('|'); };
  function mudou() {
    var a = $('eAssunto').value.trim();
    $('eAssCont').textContent = a ? '(' + a.length + ' caracteres)' : '';
    try { localStorage.setItem(RASC, JSON.stringify({ a: $('eAssunto').value, p: $('ePrevia').value, c: $('eCorpo').innerHTML, bt: $('eBotTxt').value, bu: $('eBotUrl').value })); } catch (e) {}
    checar();
  }
  function checar() {
    var a = $('eAssunto').value.trim(), corpo = $('eCorpo').innerHTML, txt = textoCorpo(), n = EM.estim ? EM.estim.total : 0;
    var pend = /\[[^\]]{3,}\]/.test(a + ' ' + $('eCorpo').innerText + ' ' + $('ePrevia').value);
    var itens = [
      [a ? (a.length <= 60 ? 'ok' : 'alerta') : '', a ? (a.length <= 60 ? 'Assunto com ' + a.length + ' caracteres' : 'Assunto longo (' + a.length + '): no celular aparecem cerca de 60') : 'Escreva o assunto'],
      [$('ePrevia').value.trim() ? 'ok' : 'alerta', $('ePrevia').value.trim() ? 'Texto de prévia preenchido' : 'Sem texto de prévia: o e-mail mostra o começo do texto'],
      [txt.length >= 40 ? 'ok' : '', txt.length >= 40 ? 'Texto escrito' : 'Escreva o texto do e-mail'],
      [pend ? 'alerta' : 'ok', pend ? 'Ainda há trechos entre [colchetes] do modelo para substituir' : 'Sem trechos do modelo pendentes'],
      [/\{primeiro_nome\}/.test(corpo) ? 'ok' : 'alerta', /\{primeiro_nome\}/.test(corpo) ? 'Personalizado com o primeiro nome' : 'Dica: use {primeiro_nome} para personalizar'],
      [($('eBotTxt').value.trim() && /^https?:\/\//.test($('eBotUrl').value.trim())) || /<a\s/i.test(corpo) || EM.anexo ? 'ok' : 'alerta', 'Há um próximo passo para o leitor (botão, link ou anexo)'],
      [EM.testado === assinatura() ? 'ok' : '', EM.testado === assinatura() ? 'Teste desta versão enviado' : 'Envie um teste para conferir no seu e-mail'],
      [n ? 'ok' : '', n ? n + ' destinatário(s) no filtro' : 'Nenhum destinatário no filtro']
    ];
    $('eCheck').innerHTML = itens.map(function (i) { return '<li class="' + i[0] + '">' + esc(i[1]) + '</li>'; }).join('');
    var pronto = a && txt.length >= 40 && n && !pend;
    $('eEnviar').disabled = !pronto;
    $('eEnviar').textContent = n ? 'Enviar para ' + n + ' pessoa(s)' : 'Enviar';
  }
  function segmento() {
    if (EM.chaves.length) return { chaves: EM.chaves };
    var marc = function (id) { return Array.prototype.map.call(document.querySelectorAll('#' + id + ' input:checked'), function (i) { return i.value; }); };
    return { fontes: marc('eFontes'), perfis: marc('ePerfis'), status: marc('eStatus'), materiais: marc('eMateriais'), etiqueta: $('eEtiq').value.trim() };
  }
  function chamar(corpo) {
    return fetch(FUNC, { method: 'POST', headers: { apikey: CHAVE, Authorization: 'Bearer ' + CHAVE, 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ sessao: P.sessao() }, corpo)) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || j.erro) { var e = new Error(j.erro || 'Falha no envio'); if (/entre novamente/.test(j.erro || '')) document.getElementById('sair').click(); throw e; } return j; }); });
  }
  function estimar() {
    $('eConta').textContent = '…';
    if (EM.individual) {
      var pi = EM.individual;
      $('eSelInfo').innerHTML = '<p class="subt" style="margin:0 0 10px"><b>Mensagem individual (atendimento)</b> para ' + esc(pi.nome || pi.email) + '. Vai mesmo que a pessoa não receba e-mails em massa e sai sem o link de descadastro. <a href="#" id="eSelLimpar">Voltar ao envio em massa</a></p>';
      $('eFiltros').hidden = true;
      $('eSelLimpar').onclick = function (e) { e.preventDefault(); EM.individual = null; estimar(); };
      EM.estim = { total: 1, nomes: [{ nome: pi.nome, email: pi.email }] }; $('eConta').textContent = '1';
      $('eLista').innerHTML = esc(pi.nome || '(sem nome)') + ' · ' + esc(pi.email); checar(); return;
    }
    $('eSelInfo').innerHTML = EM.chaves.length ? '<p class="subt" style="margin:0 0 10px">Enviando só para as pessoas selecionadas na aba Cadastros. <a href="#" id="eSelLimpar">Usar filtros</a></p>' : '';
    $('eFiltros').hidden = !!EM.chaves.length;
    if ($('eSelLimpar')) $('eSelLimpar').onclick = function (e) { e.preventDefault(); EM.chaves = []; estimar(); };
    chamar({ acao: 'estimar', segmento: segmento() }).then(function (d) {
      EM.estim = d; $('eConta').textContent = d.total;
      $('eLista').innerHTML = (d.nomes || []).map(function (p) { return esc(p.nome || '(sem nome)') + ' · ' + esc(p.email); }).join('<br>') + (d.total > (d.nomes || []).length ? '<br>e mais ' + (d.total - d.nomes.length) + '…' : '');
      checar();
    }).catch(function (e) { $('eConta').textContent = '—'; $('eLista').textContent = e.message; EM.estim = null; checar(); });
  }
  function dadosEnvio() {
    return { assunto: $('eAssunto').value.trim(), previa: $('ePrevia').value.trim(), corpo: $('eCorpo').innerHTML,
      botao: { texto: $('eBotTxt').value.trim(), url: $('eBotUrl').value.trim() }, anexo: EM.anexo ? { nome: EM.anexo.nome, conteudo: EM.anexo.conteudo } : null };
  }
  function enviar(acao) {
    var d = dadosEnvio();
    if (!d.assunto || textoCorpo().length < 10) return resultado('Preencha o assunto e o texto antes de enviar.', true);
    var botoes = [$('eTeste'), $('eEnviar')]; botoes.forEach(function (b) { b.disabled = true; });
    var sig = assinatura(), n = EM.estim ? EM.estim.total : 0;
    resultado(acao === 'teste' ? 'Enviando o teste…' : 'Enviando para ' + n + ' pessoa(s). Isso leva cerca de ' + Math.max(5, Math.ceil(n * 0.8)) + ' segundos; não feche o painel.', false);
    var corpo = Object.assign({ acao: acao, segmento: segmento(), nome_teste: 'Rusemberg' }, d);
    if (acao === 'enviar') corpo.confirmacao = n;
    if (acao === 'enviar' && EM.individual) { corpo.acao = 'individual'; corpo.chave = EM.individual.chave; corpo.confirmacao = 1; }
    chamar(corpo).then(function (r) {
      if (acao === 'teste') { EM.testado = sig; resultado('Teste enviado para rusemberg@rusemberg.adv.br. Confira o e-mail no celular e no computador antes do envio final.', false); }
      else resultado('Envio concluído: ' + r.enviados + ' entregue(s) ao serviço de e-mail' + (r.falhas ? ', ' + r.falhas + ' falha(s). Último erro: ' + r.erro : '.') + ' Os detalhes ficam no histórico abaixo.', !!r.falhas && !r.enviados);
      carregarHistorico(); if (acao === 'enviar') carregarCadastros();
    }).catch(function (e) { resultado('Não foi possível enviar: ' + e.message, true); })
      .then(function () { $('eTeste').disabled = false; checar(); });
  }
  function resultado(t, erro) { var r = $('eRes'); r.textContent = t; r.className = 'res-envio on' + (erro ? ' erro' : ''); }
  function htmlPrevia() {
    var d = dadosEnvio(), nome = 'Maria';
    var corpo = d.corpo.replace(/\{primeiro_nome\}/g, nome).replace(/<p(\s[^>]*)?>/gi, '<p style="margin:0 0 14px;text-align:justify">');
    var btn = d.botao.texto && /^https?:\/\//.test(d.botao.url) ? '<p style="margin:6px 0 22px"><a style="display:inline-block;background:#DCB651;color:#1E2227;text-decoration:none;font-weight:bold;font-size:13px;letter-spacing:1px;padding:12px 22px">' + esc(d.botao.texto.toUpperCase()) + '</a></p>' : '';
    return '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;background:#F5F2EA;padding:24px 12px">' +
      '<p style="max-width:600px;margin:0 auto 10px;font:12px Arial;color:#888"><b style="color:#333">' + esc(d.assunto || '(sem assunto)') + '</b> · ' + esc(d.previa) + (d.anexo ? ' · 📎 ' + esc(d.anexo.nome) : '') + '</p>' +
      '<table width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#fff;font-family:Arial,Helvetica,sans-serif;color:#1E2227">' +
      '<tr><td style="background:#1E2227;padding:22px 28px"><span style="font-family:Georgia,serif;font-size:20px;color:#fff">Rusemberg Fernandes</span><br><span style="font-size:10px;letter-spacing:4px;color:#DCB651">ADVOGADO</span></td></tr>' +
      '<tr><td style="height:2px;background:#DCB651"></td></tr><tr><td style="padding:28px 28px 8px;font-size:15px;line-height:1.6">' + corpo + btn + '</td></tr>' +
      '<tr><td style="padding:16px 28px 24px;border-top:1px solid #ebe6da;font-size:12px;line-height:1.6;color:#848688"><span style="font-family:Georgia,serif;font-size:15px;color:#1E2227"><i style="color:#B8923A">Inteligência jurídica:</i> resultados para as questões que impactam sua vida.</span><br><b style="color:#1E2227">Rusemberg Tavares Fernandes</b> · Advogado · OAB/PB 30.070<br>(83) 99606-9271 · rusemberg@rusemberg.adv.br · www.rusemberg.adv.br<br>Você recebe este e-mail porque se cadastrou no site para receber materiais do escritório. Conteúdo informativo, que não substitui a análise individual do seu caso. <u>Não quero mais receber estes e-mails</u>.</td></tr></table>' +
      '<p style="max-width:600px;margin:10px auto 0;font:11px Arial;color:#999">Prévia com o nome de exemplo "' + nome + '".</p></body></html>';
  }
  function carregarHistorico() {
    return P.rpc('painel_campanhas', { p_sessao: P.sessao() }).then(function (d) {
      var L = d.linhas || [];
      $('eHist').innerHTML = L.length ? '<div style="overflow-x:auto"><table class="mini"><thead><tr><th>Nº</th><th>Data</th><th>Assunto</th><th class="n">Destinatários</th><th class="n">Enviados</th><th class="n">Falhas</th><th class="n">Descadastros</th><th>Anexo</th><th></th></tr></thead><tbody>' +
        L.map(function (c) { return '<tr><td>' + c.id + '</td><td>' + dataHora(c.criado_em) + '</td><td>' + esc(c.assunto) + '</td><td class="n">' + c.total + '</td><td class="n">' + c.enviados + '</td><td class="n">' + c.falhas + '</td><td class="n">' + (c.descadastros || 0) + '</td><td>' + esc(c.anexo || '') + '</td>' +
          '<td><button type="button" class="btn2" data-a="ver" data-id="' + c.id + '">Ver</button> <button type="button" class="btn2" data-a="reusar" data-id="' + c.id + '">Reutilizar</button></td></tr>'; }).join('') + '</tbody></table></div>'
        : '<p class="vazio">Nenhum envio ainda.</p>';
    });
  }
  function verEnvios(id) {
    P.rpc('painel_campanha_envios', { p_sessao: P.sessao(), p_id: id }).then(function (d) {
      var L = (d.envios || []).map(function (e) { return { 'Nome': e.nome || '', 'E-mail': e.email, 'Situação': e.status === 'ok' ? 'entregue ao serviço' : 'falhou', 'Quando': e.quando, 'Descadastrou por este e-mail': e.descadastrou }; });
      P.abrirVis('Envio nº ' + id + ': ' + ((d.campanha && d.campanha.assunto) || ''), [{ cols: ['Nome', 'E-mail', 'Situação', 'Quando', 'Descadastrou por este e-mail'], linhas: L }], []);
      $('visSub').textContent = d.campanha ? 'Enviado em ' + dataHora(d.campanha.criado_em) + (d.campanha.detalhe ? ' · ' + d.campanha.detalhe : '') : '';
    }).catch(function (e) { alert(e.message); });
  }
  function reutilizar(id) {
    P.rpc('painel_campanha_envios', { p_sessao: P.sessao(), p_id: id }).then(function (d) {
      var c = d.campanha || {}; if (!c.corpo) return;
      if (textoCorpo() && !confirm('Substituir o rascunho atual pelo texto do envio nº ' + id + '?')) return;
      $('eAssunto').value = String(c.assunto || '').replace(/^\[TESTE\]\s*/, ''); $('ePrevia').value = c.previa || ''; $('eCorpo').innerHTML = c.corpo; mudou(); window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
  function prepararFiltrosEmail() {
    var perf = {}, mat = {};
    CAD.linhas.filter(function (c) { return c.marketing; }).forEach(function (c) { perf[c.perfil || 'sem perfil'] = 1; c.materiais.forEach(function (m) { mat[m] = 1; }); });
    var marcados = function (id) { var s = {}; document.querySelectorAll('#' + id + ' input:checked').forEach(function (i) { s[i.value] = 1; }); return s; };
    var mp = marcados('ePerfis'), mm = marcados('eMateriais');
    $('ePerfis').innerHTML = Object.keys(perf).map(function (p) { return '<label><input type="checkbox" value="' + esc(p) + '"' + (mp[p] ? ' checked' : '') + '>' + esc(p === 'sem perfil' ? 'Sem perfil' : nomePerfil(p)) + '</label>'; }).join('') || '<span class="subt">—</span>';
    $('eMateriais').innerHTML = Object.keys(mat).map(function (m) { return '<label><input type="checkbox" value="' + esc(m) + '"' + (mm[m] ? ' checked' : '') + '>' + esc(m) + '</label>'; }).join('') || '<span class="subt">—</span>';
  }
  function irParaEmails(chaves, individual) { EM.chaves = chaves || []; EM.individual = individual || null; trocarAba('emails'); }

  // ================= ABAS =================
  var montado = { cadastros: false, emails: false };
  function trocarAba(a) {
    P.aba = a;
    document.querySelectorAll('#abas button').forEach(function (b) { b.classList.toggle('on', b.dataset.aba === a); });
    $('painel').hidden = a !== 'visitas'; $('filtros').hidden = a !== 'visitas';
    $('cadastros').hidden = a !== 'cadastros'; $('emails').hidden = a !== 'emails';
    $('periodoTxt').style.visibility = a === 'visitas' ? '' : 'hidden';
    if (a === 'cadastros') { if (!montado.cadastros) { montado.cadastros = true; montarCadastros(); } carregarCadastros().catch(function (e) { alert(e.message); }); }
    if (a === 'emails') {
      if (!montado.emails) { montado.emails = true; montarEmails(); }
      var base = CAD.linhas.length ? Promise.resolve() : carregarCadastros();
      base.then(function () { prepararFiltrosEmail(); estimar(); carregarHistorico(); mudou(); }).catch(function (e) { alert(e.message); });
    }
    window.scrollTo(0, 0);
  }
  document.getElementById('abas').addEventListener('click', function (ev) { var b = ev.target.closest('button[data-aba]'); if (b) trocarAba(b.dataset.aba); });
  document.addEventListener('painel:pronto', function () {
    carregarExtras();
    if (!CAD.linhas.length) carregarCadastros().catch(function () {});
  });
  document.addEventListener('painel:fim', function () {
    CAD.linhas = []; CAD.sel = {}; EM.chaves = []; EM.individual = null; P.aba = 'visitas';
    document.querySelectorAll('#abas button').forEach(function (b) { b.classList.toggle('on', b.dataset.aba === 'visitas'); });
    if ($('gaveta')) $('gaveta').hidden = true; $('nCad').textContent = ''; $('periodoTxt').style.visibility = '';
  });
})();
