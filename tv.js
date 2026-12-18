(function () {
  var N = NAVE, $ = function (i) { return document.getElementById(i); }, PARA = {}, VEL = window.__veloz || 1;
  // E sobrevive a um recarregar da TV. js = { u, b, nm, on, req, joga, ok }; P = partida; ck = de onde retomar (funcoes, noite, conversa ou fim)
  var E = { et: 'sala', js: [], P: null, ck: '', tempo: 30, em: 0 }, F = { f: '' }, G = 0, foto = null, some = {}, saindo = false, T, subindo = {}, fila = Promise.resolve(), disseBordo = false, ultEntrou = 0;
  function guarda() { var o = { et: E.et, js: E.js, P: foto, ck: E.ck, tempo: E.tempo, em: Date.now(), cod: T.cod }; try { sessionStorage.setItem('nd_tv', JSON.stringify(o)); } catch (e) { } }
  function marca(ck) { E.ck = ck; foto = JSON.parse(JSON.stringify(E.P)); guarda(); }
  function acha(u) { return E.js.filter(function (j) { return j.u === u; })[0]; }
  function nome(u) { var j = acha(u); return j ? j.nm : '?'; }
  function bon(u) { var j = acha(u); return j ? j.b : 'et'; }
  function deB(b) { var j = E.js.filter(function (j) { return j.b === b; })[0]; return j && j.u; }
  function ativos() { return E.js.filter(function (j) { return j.on; }); }
  function adm() { return ativos()[0] || E.js[0]; }
  function joga(u) { return E.P && E.P.ids.indexOf(u) >= 0; }
  function lista(l) { return l.map(function (u) { return { b: bon(u), nm: nome(u) }; }); }
  function plural() { return E.P && N.com(E.P, 'assassino').length > 1; }

  // ---------- o que cada celular vê (só o que é daquela pessoa)
  function visao(j) {
    var P = E.P, a = adm() === j, u = j.u, v = { req: j.req, e: E.et, adm: a, quem: adm() ? adm().nm : '', b: j.b, nm: j.nm, som: SOM.on ? 1 : 0, tempo: E.tempo, on: ativos().length };
    if (E.et === 'sala') { if (a) v.js = ativos().filter(function (x) { return x !== j; }).map(function (x) { return { b: x.b, nm: x.nm }; }); return v; }
    v.joga = joga(u); v.f = F.f; if (E.et === 'fim') v.venc = P.venc; if (!v.joga) return v;
    v.papel = P.papel[u]; v.st = P.st[u]; v.ok = !!j.ok; v.noite = P.noite; if (v.papel === 'assassino') v.par = lista(N.com(P, 'assassino').filter(function (x) { return x !== u; }));
    if (F.f === 'funcoes' && a) v.falta = faltam().length;
    if (F.f === 'noite' && F.sub) {
      var ac = N.acao(P, u, F.sub); v.n = F.n; v.ac = ac; v.alvos = lista(N.alvos(P, u, ac)); v.sel = F.sel[u] ? bon(F.sel[u]) : ''; v.rest = Math.max(0, Math.round((F.fimEm - Date.now()) / 100) / 10);
      if (F.sub === 'detetive') v.placar = F.placar.map(function (x) { return [bon(x[0]), x[1]]; }); if (ac === 'assassino' && v.par.length) v.parsel = N.com(P, 'assassino').filter(function (x) { return x !== u && F.sel[x]; }).map(function (x) { return nome(F.sel[x]); });
    }
    return v;
  }
  function manda(so) { E.js.forEach(function (j) { if (j.on && (!so || so(j))) T.envia(j.u, visao(j)); }); }
  function mudou() { guarda(); desenha(); telaFuncoes(); manda(); }
  function faltam() { return E.js.filter(function (j) { return j.on && joga(j.u) && !j.ok; }); }

  // ---------- quem entra e quem sai
  function entra(u, b) {
    var j = acha(u), nm = Sessao.limpaNome(b.nm) || 'Jogador', oc = E.js.filter(function (x) { return x.u !== u; }), erro = '', novo = !j;
    if (!j && E.js.length >= N.MAX) erro = 'A nave já tem ' + N.MAX + ' pessoas.'; else if (oc.some(function (x) { return x.nm.toLowerCase() === nm.toLowerCase(); })) erro = 'Já tem alguém com o nome ' + nm + '. Escolha outro.';
    if (erro) return T.envia(u, { req: b.req, erro: erro }, true);
    var livre = function (x) { return !oc.some(function (o) { return o.b === x; }); }, bo = ELENCO.map(function (x) { return x[0]; }); if (!livre(b.b) || bo.indexOf(b.b) < 0) b.b = bo.filter(livre)[0];
    if (!j) { j = { u: u }; E.js.push(j); } if (E.et !== 'jogo' || !joga(u)) { j.b = b.b; j.nm = nm; } j.req = b.req; j.on = true; clearTimeout(some[u]); Sessao.ordem(u); E.js.sort(function (a, c) { return Sessao.ordem(a.u) - Sessao.ordem(c.u); });
    if (novo) { ultEntrou = Date.now(); if (E.et === 'sala') abduz(u); } mudou();
  }
  function tira(u, motivo) { T.envia(u, { req: acha(u).req, erro: motivo }, true); E.js = E.js.filter(function (j) { return j.u !== u; }); mudou(); }
  function presenca(u, sim) { var j = acha(u); if (!j) return; clearTimeout(some[u]); if (!sim) some[u] = setTimeout(function () { j.on = false; if (E.et === 'sala' || !joga(u)) E.js = E.js.filter(function (x) { return x !== j; }); mudou(); }, 4000); }
  function sala() { G++; E.js = ativos(); E.et = 'sala'; E.P = foto = null; E.ck = ''; F = { f: '' }; painel(''); legenda(''); mudou(); }
  function comeca() { var l = ativos(); if (l.length < N.MIN) return; E.js = l; l.forEach(function (j) { j.ok = false; }); E.P = N.nova(l.map(function (j) { return j.u; })); E.et = 'jogo'; toca('funcoes'); }
  function menu() { if (saindo) return; saindo = true; try { sessionStorage.removeItem('nd_tv'); } catch (e) { } T.fecha().then(function () { location.href = '../'; }); }
  function msg(u, b) {
    if (b.a === 'entra') return entra(u, b); var j = acha(u), a = j && adm() === j, P = E.P; if (!j) return;
    if (b.a === 'ok' && E.et === 'jogo' && F.f === 'funcoes' && joga(u)) { j.ok = true; return mudou(); }
    if (b.a === 'voto' && E.et === 'jogo' && F.f === 'noite' && F.sub && b.n === F.n) { var x = deB(b.b), ac = joga(u) && N.acao(P, u, F.sub); if (ac && N.alvos(P, u, ac).indexOf(x) >= 0) { F.sel[u] = x; manda(function (o) { return o === j || ac === 'assassino' && P.papel[o.u] === 'assassino'; }); } return; }
    if (!a) return;
    if (b.a === 'comeca' && E.et !== 'jogo') return comeca(); if (b.a === 'segue' && F.f === 'funcoes') { F.segue = true; return; } if (b.a === 'proxima' && F.f === 'conversa') { F.f = 'indo'; return; }
    if (b.a === 'tempo' && E.et !== 'jogo' && [15, 20, 30, 45].indexOf(+b.t) >= 0) E.tempo = +b.t; else if (b.a === 'tira' && E.et === 'sala' && deB(b.b) && deB(b.b) !== u) return tira(deB(b.b), 'O comandante tirou você da nave.');
    else if (b.a === 'som') SOM.troca(!SOM.on); else if (b.a === 'para') return sala(); else if (b.a === 'menu') return menu(); else return; mudou();
  }

  // ---------- cenário
  var H = { x: 18, y: 2 };
  function poeNave() { var l = E.et === 'sala'; $('nave').style.transform = 'translate(' + (l ? (H.lx || 2) : 18) + 'rem,' + (E.et === 'fim' ? -30 : l ? 2 : .5) + 'rem)'; }
  function vaga(i, n) { var w = Math.min(8.4, 57 / n), d = Math.min(6.6, w * .9); return { x: 32 + (i - (n - 1) / 2) * w, y: 12.9, d: d }; }
  function vigias() {
    var l = E.et === 'sala' ? E.js.map(function (j) { return j.u; }) : E.P.ids, n = Math.max(6, l.length), h = '', i, p;
    for (i = 0; i < n; i++) { p = vaga(i, n); var u = l[i], st = u && E.P ? E.P.st[u] : 'vivo', dentro = u && !subindo[u] && st !== 'expulso'; h += '<div class="vigia ' + (u ? st : '') + '" style="left:' + p.x.toFixed(2) + 'rem;top:' + p.y + 'rem;width:' + p.d.toFixed(2) + 'rem;height:' + p.d.toFixed(2) + 'rem;font-size:' + p.d.toFixed(2) + 'rem">' + (dentro ? rosto(bon(u)) : '') + (dentro && st === 'vivo' ? '<s style="animation-delay:' + (i * .33).toFixed(2) + 's">z</s>' : '') + '</div>'; }
    if (vigias.u !== h) { vigias.u = h; $('vigias').innerHTML = h; }
  }
  function sono(ms) { return new Promise(function (r) { setTimeout(r, ms / VEL); }); }
  function abduz(u) {
    subindo[u] = 1; fila = fila.then(function () {
      var j = acha(u); if (!j || E.et !== 'sala') { delete subindo[u]; return; } var l = E.js.map(function (x) { return x.u; }), p = vaga(l.indexOf(u), Math.max(6, l.length)), e = document.createElement('div'); e.className = 'chega'; e.innerHTML = corpo(j.b, 10) + '<b>' + esc(j.nm) + '</b>'; $('tela').appendChild(e);
      return sono(700).then(function () { $('feixe').className = 'on'; SOM.sfx('raio'); return sono(250); }).then(function () { e.style.transform = 'translate(' + (p.x - 32) + 'rem,-21rem) scale(.35)'; e.style.opacity = 0; return sono(1150); }).then(function () { $('feixe').className = ''; e.remove(); delete subindo[u]; desenha(); return sono(150); });
    }).catch(function (x) { console.warn(x); delete subindo[u]; });
  }
  function desenha() {
    var l = E.et === 'sala', t = $('tela'), n = E.js.length, a = adm(), P = E.P; t.className = (l || F.f === 'funcoes' || F.f === 'decola' && !F.voa ? '' : 'voando ') + (F.f === 'noite' ? 'noite ' : '') + (F.voa === 1 ? 'dobra ' : '') + E.et; SOM.noite(F.f === 'noite'); poeNave(); vigias();
    $('entra').hidden = !l; $('menu').hidden = E.et === 'jogo'; $('canto').hidden = l; $('info').hidden = E.et !== 'jogo' || F.f === 'funcoes'; $('turma').hidden = !l;
    if (P) $('info').innerHTML = '<b>Noite ' + Math.max(1, P.noite) + '</b>' + N.vivos(P).length + ' a bordo';
    if (l) { $('txt').textContent = !n ? 'Aponte a câmera do celular para o código.' : n < N.MIN ? (N.MIN - n === 1 ? 'Falta 1 pessoa para decolar.' : 'Faltam ' + (N.MIN - n) + ' pessoas para decolar.') : a.nm + ' comanda a nave e começa pelo celular.'; $('turma').innerHTML = E.js.filter(function (j) { return !subindo[j.u]; }).map(function (j) { return '<div>' + rosto(j.b) + '<span>' + esc(j.nm) + '</span></div>'; }).join(''); }
    aviso();
  }
  // o aviso recebe o foco, para o OK do controle ligar o som e não sair do jogo
  function aviso() { var m = SOM.mudo(), l = $('liga'); if (l.hidden !== m) return; l.hidden = !m; if (m) l.focus(); else if (!$('menu').hidden) $('menu').focus(); }
  function painel(h) { $('painel').innerHTML = h; }
  function legenda(t) { $('legenda').textContent = t || ''; }
  function fig(u, h, cls, mais) { return '<div class="fig ' + (cls || '') + '">' + corpo(bon(u), h) + (mais || '') + '<b>' + esc(nome(u)) + '</b></div>'; }

  // ---------- cenas
  function telaFuncoes() { if (F.f !== 'funcoes') return; var n = E.P.ids.length, cls = function (u) { var j = acha(u); return j && j.ok ? 'ok' : j && !j.on ? 'fora' : ''; }, f = document.querySelectorAll('.fila .fig'); if (f.length === n) return E.P.ids.forEach(function (u, i) { f[i].className = 'fig ' + cls(u); }); painel('<div class="cena fila">' + E.P.ids.map(function (u) { return fig(u, n > 8 ? 8.4 : 10.5, cls(u)); }).join('') + '</div>'); }
  function barras(l, titulo) {
    var mx = Math.max(1, l.length ? l[0][1] : 1), tot = l.reduce(function (s, x) { return s + x[1]; }, 0); painel('<div class="cena"><h2>' + titulo + '</h2><div class="barras' + (l.length > 5 ? ' duas' : '') + '" style="--l:' + Math.ceil(l.length / (l.length > 5 ? 2 : 1)) + '">' + l.map(function (x) { return '<div>' + rosto(bon(x[0])) + '<b>' + esc(nome(x[0])) + '</b><i><u data-w="' + Math.round(x[1] / mx * 100) + '"></u></i><em>' + x[1] + '</em></div>'; }).join('') + '</div>' + (tot ? '' : '<p>Ninguém votou.</p>') + '</div>');
    setTimeout(function () { [].forEach.call(document.querySelectorAll('.barras u'), function (i) { i.style.width = i.dataset.w + '%'; }); }, 60);
  }
  function frasePlacar(p) {
    if (!p.length || !p[0][1]) return 'Ninguém votou ainda.'; var q = p[0][1], t = p.filter(function (x) { return x[1] === q; }).map(function (x) { return nome(x[0]); }), v = q + (q > 1 ? ' votos' : ' voto');
    return t.length > 3 ? 'A tripulação está dividida.' : t.length > 1 ? 'Empate entre ' + t.slice(0, -1).join(', ') + ' e ' + t[t.length - 1] + ', com ' + v + ' cada.' : 'A tripulação desconfia mais de ' + t[0] + ', com ' + v + '.';
  }
  function cenaMorte(u) { SOM.sfx('morte'); $('flash').className = ''; void $('flash').offsetWidth; $('flash').className = 'vai'; painel('<div class="cena"><div class="palco"><span class="sombra"></span>' + fig(u, 15, 'cai', ic('fantasma', 'fant')) + '</div></div>'); }
  function cenaProtecao() { SOM.sfx('escudo'); var v = N.vivos(E.P); painel('<div class="cena"><div class="escudo"><span class="raio"></span>' + v.map(function (u) { return corpo(bon(u), v.length > 8 ? 7.5 : 9.5); }).join('') + '</div></div>'); }
  function cenaExpulsao(g, u) {
    painel('<div class="cena"><div class="escot">' + ic('capuz', 'capuz') + (u ? '<span id="voa">' + corpo(bon(u), 14) + '</span>' : '') + '<span class="porta" id="porta"><i></i></span></div></div>');
    return espera(g, 900).then(function () { $('porta').className = 'porta aberta'; SOM.sfx('porta'); return espera(g, 1200); }).then(function () { if (!u) { legenda('A escotilha abriu, mas o alvo já estava morto. Ninguém foi expulso.'); return espera(g, 3600); } $('voa').className = 'vai'; SOM.sfx('espaco'); return espera(g, 3000); });
  }
  function carimbo(u, era) { SOM.sfx('carimbo'); painel('<div class="cena"><div class="palco">' + fig(u, 15) + '<span class="carimbo' + (era ? ' era' : '') + '">' + (era ? 'Assassino' : 'Inocente') + '</span></div></div>'); }
  function cenaFim() {
    var P = E.P, n = P.ids.length, l = n > 6 ? Math.ceil(n / 2) : n, top = Object.keys(P.hist).sort(function (a, b) { return P.hist[b] - P.hist[a]; }), mais = P.hist[top[0]] > (P.hist[top[1]] || 0) ? top[0] : '', ass = P.venc === 'ass', ap = N.com(P, 'assassino');
    painel('<div class="cena final' + (n > 6 ? ' dois' : '') + '"><h1 class="' + P.venc + '">' + (!ass ? 'Vitória da tripulação!' : ap.length > 1 ? 'Os assassinos venceram!' : 'O assassino venceu!') + '</h1><div class="cartas" style="--c:' + l + '">' + P.ids.map(function (u) { var p = P.papel[u], s = P.st[u]; return '<div class="carta ' + s + '"><div><span class="fr">?</span><span class="ve" style="--cor:' + PAPEL[p].cor + '">' + corpo(bon(u), n > 6 ? 8.6 : 12) + '<b>' + esc(nome(u)) + '</b><span class="pp">' + ic(p) + PAPEL[p].nome + '</span><small>' + (s === 'morto' ? 'Morreu' : s === 'expulso' ? 'Foi para o espaço' : 'Sobreviveu') + '</small></span></div></div>'; }).join('') + '</div>' + (mais ? '<p>A tripulação desconfiou mais de <b>' + esc(nome(mais)) + '</b>.</p>' : '') + '</div>');
  }

  // ---------- partida. g identifica a partida: se outra começou, esta para no próximo passo
  function ck(g) { if (g !== G) throw PARA; }
  async function espera(g, ms) { await sono(ms); ck(g); }
  async function diz(g, k, texto) { if (texto) legenda(texto); var t = Date.now(); if (VEL === 1) await SOM.fala(k); ck(g); var r = Math.max(1700, (texto || '').length * 60) / VEL - (Date.now() - t); if (r > 0) await sono(r * VEL); ck(g); }
  function toca(de) { var g = ++G; partida(g, de).catch(function (e) { if (e !== PARA) console.error(e); }); }
  async function partida(g, de) {
    var P = E.P, i, s;
    if (de === 'funcoes') {
      F = { f: 'funcoes' }; marca('funcoes'); await Promise.race([fila, sono(2500)]); ck(g); mudou(); await diz(g, 'funcoes', 'Olhem o celular em segredo. Cada um recebeu uma função.'); legenda('Vejam a função no celular e toquem em Entendi.');
      while (faltam().length && !F.segue) await espera(g, 300);
      F = { f: 'decola' }; mudou(); painel(''); legenda('Funções confirmadas. Preparar para decolagem!'); s = diz(g, 'decola', ''); SOM.sfx('decola'); $('nave').classList.add('treme'); await espera(g, 1600); $('nave').classList.remove('treme'); F.voa = 1; desenha(); await espera(g, 3200); F.voa = 2; desenha(); await s; ck(g);
    }
    while (true) {
      if (de !== 'conversa' && de !== 'fim') await noite(g, P); if (de === 'fim' || E.ck === 'fim') return fim(g, de === 'fim');
      if (de === 'conversa') { F = { f: 'conversa' }; painel(''); } else F.f = 'conversa'; de = '';
      marca('conversa'); mudou(); barras((P.ult || []).filter(function (x) { return P.st[x[0]] === 'vivo'; }), 'Votação completa da noite'); legenda('Conversem! ' + adm().nm + ' chama a próxima noite pelo celular.'); while (F.f === 'conversa') await espera(g, 250);
    }
  }
  async function noite(g, P) {
    var A = {}, subs = N.fases(P), i, r, n = 0; marca('noite'); P.noite++; F = { f: 'noite' }; painel(''); mudou(); await diz(g, 'dorme', 'A nave dorme. Todos fechem os olhos.');
    for (i = 0; i < subs.length; i++) {
      var sub = subs[i], pl = sub === 'assassino' && plural(), NM = { medico: 'Médico', assassino: pl ? 'Assassinos' : 'Assassino', detetive: 'Detetive' }[sub], ult = 0;
      if (sub === 'detetive') { F.placar = N.placar(P, A); barras(F.placar, 'A voz da tripulação'); legenda(frasePlacar(F.placar) + ' Detetive, ouça a voz do povo.'); await espera(g, 7000); }
      F.sub = sub; F.n = P.noite * 10 + i; F.sel = {}; F.fimEm = Date.now() + E.tempo * 1000;
      painel('<div class="cena"><h2 class="gr">' + NM + (pl ? ', acordem' : ', acorde') + '</h2><div id="rel">' + E.tempo + '</div>' + (sub === 'detetive' ? '<div class="mini">' + F.placar.map(function (x) { return '<span class="' + (x[1] ? '' : 'zero') + '">' + rosto(bon(x[0])) + x[1] + '</span>'; }).join('') + '</div>' : '<p>Todos votam no celular. Quem não age agora vota em quem acha suspeito.</p>') + '</div>'); mudou();
      legenda({ medico: 'Médico, acorde. Escolha quem você quer proteger.', assassino: pl ? 'Assassinos, acordem. Escolham a vítima.' : 'Assassino, acorde. Escolha sua vítima.', detetive: 'Detetive, acorde. Escolha quem será expulso da nave.' }[sub]); var voz = VEL === 1 ? SOM.fala(sub + 'Ac') : null;
      // termina quando todos os conectados votaram ou o tempo acaba
      var todos = function () { var v = N.vivos(P).filter(function (u) { var j = acha(u); return j && j.on; }); return v.length && v.every(function (u) { return F.sel[u]; }); };
      while (Date.now() < F.fimEm && !todos()) { r = Math.ceil((F.fimEm - Date.now()) / 1000); if ($('rel') && r !== ult) { ult = r; $('rel').textContent = r; if (r <= 5) { $('rel').className = 'fim'; SOM.sfx('tic'); } } await sono(250 * VEL); ck(g); }
      if (todos()) { legenda('Todos votaram!'); await espera(g, 1300); } await voz; ck(g);
      N.fecha(P, A, sub, F.sel); F.sub = null; F.sel = {}; painel(''); mudou(); await diz(g, sub + 'Do', NM + (pl ? ', voltem a dormir.' : ', volte a dormir.'));
    }
    P.ult = N.placar(P, A); Object.keys(A.susp).forEach(function (u) { P.hist[A.susp[u]] = (P.hist[A.susp[u]] || 0) + 1; });
    var R = N.resolve(P, A); F = { f: 'dia' }; mudou(); await diz(g, 'acorda', 'A nave acorda…');
    if (R.morto) { P.st[R.morto] = 'morto'; cenaMorte(R.morto); mudou(); await diz(g, 'alguem', 'Esta noite, ' + nome(R.morto) + ' morreu.'); await espera(g, 1200); }
    else if (R.atacou) { cenaProtecao(); await diz(g, 'ninguem', 'Que sorte! O médico protegeu a pessoa certa e ninguém morreu.'); await espera(g, 1200); }
    else { painel('<div class="cena"><h2 class="gr">A noite foi tranquila</h2><p>Ninguém foi atacado.</p></div>'); await diz(g, 'ninguem', 'Que sorte! Ninguém morreu esta noite.'); }
    if (R.acabou) { await diz(g, 'detMorto', nome(R.morto) + ' era o detetive. Sem ele, ninguém pode deter ' + (plural() ? 'os assassinos.' : 'o assassino.')); P.venc = 'ass'; return marca('fim'); }
    if (R.expulso || R.vazia) {
      painel(''); await diz(g, 'expulsao', 'O detetive tomou uma decisão. Abram a escotilha!'); await cenaExpulsao(g, R.expulso);
      if (R.expulso) {
        var x = R.expulso, era = P.papel[x] === 'assassino'; P.st[x] = 'expulso'; mudou(); legenda(nome(x) + ' foi parar no espaço.'); carimbo(x, era); await espera(g, 2000);
        if (era && N.vence(P)) await diz(g, 'era', nome(x) + ' era o assassino! Caso encerrado.'); else if (era) { SOM.sfx('vitoria'); legenda(nome(x) + ' era um dos assassinos! Mas ainda falta um a bordo.'); await espera(g, 5000); } else await diz(g, 'naoEra', nome(x) + ' não era ' + (plural() ? 'um dos assassinos' : 'o assassino') + '. O perigo continua a bordo.');
      }
    } else { painel('<div class="cena"><h2 class="gr">A escotilha continuou fechada</h2></div>'); legenda('O detetive não decidiu a tempo. Ninguém foi expulso.'); await espera(g, 3400); }
    P.venc = N.vence(P); if (P.venc) marca('fim');
  }
  async function fim(g, direto) {
    E.et = 'fim'; F = { f: 'fim' }; marca('fim'); painel(''); cenaFim(); mudou(); var c = document.querySelectorAll('.carta'), i;
    if (!direto) { if (E.P.venc === 'trip') SOM.sfx('vitoria'); await diz(g, E.P.venc, ''); await diz(g, 'revel', 'Vamos revelar quem era quem.'); }
    for (i = 0; i < c.length; i++) { c[i].classList.add('virada'); await espera(g, direto ? 0 : 300); } legenda(adm().nm + ' escolhe no celular se tem outra partida.');
  }

  // ---------- início
  setInterval(function () { aviso(); if (E.et === 'sala' && !disseBordo && ativos().length >= N.MIN && Date.now() - ultEntrou > 12000 && !SOM.mudo()) { disseBordo = true; SOM.fala('bordo'); } }, 1000);
  T = Rede.TV({ msg: msg, presenca: presenca, sala: function (c) {
    var v = null, s = Sessao.curto(c), u = new URL('celular.html?sala=' + c, location.href).href, q = qrcode(0, 'M'); q.addData(u); q.make(); $('qr').innerHTML = $('qr2').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); $('cod').textContent = $('cod2').textContent = s;
    try { v = JSON.parse(sessionStorage.getItem('nd_tv')); } catch (e) { } window.__joinURL = u;
    if (v && v.cod === c && Date.now() - v.em < 3600e3) { E = v; foto = v.P; if (E.P) E.P = JSON.parse(JSON.stringify(E.P)); E.js.forEach(function (j) { presenca(j.u, false); }); if (E.et !== 'sala' && E.P) { var de = E.ck; if (de === 'fim') E.et = 'fim'; desenha(); return toca(de); } E.et = 'sala'; }
    else setTimeout(function () { if (E.et === 'sala') SOM.fala('boas'); }, 900); desenha();
  } });
  window.__nd = { E: function () { return E; }, F: function () { return F; }, T: T }; $('menu').onclick = menu; $('liga').onclick = function () { setTimeout(aviso, 300); }; $('menu').focus(); desenha();
  T.abre().catch(function (e) { $('txt').textContent = 'Não consegui abrir a sala. Confira a internet e recarregue a página.'; console.warn(e); });
})();
