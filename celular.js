(function () {
  var $ = function (i) { return document.getElementById(i); }, app = $('app'), par = new URLSearchParams(location.search), cod = String(par.get('sala') || '').toUpperCase(), v = null, tela = '', troca = false, ver = false, viu = false, chave = '', nAnt = -1, fimEm = 0, meu = '', b;
  if (!/^N[A-Z0-9]{4}$/.test(cod)) { location.replace('../entrar/'); return; }
  try { b = localStorage.getItem('nd_b'); } catch (e) { } b = b || ELENCO[Math.floor(Math.random() * ELENCO.length)][0];
  var C = Rede.Celular({ view: function (x) { chegou(x); }, rede: function (t) { if ($('rede')) $('rede').textContent = t; }, fora: function (t) { v = null; entrada(t); } });
  C.banco().then(function (db) { Sessao.segue(db, cod); }, function () { });
  function acorda() { try { if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(function () { }); } catch (e) { } } document.addEventListener('visibilitychange', function () { if (!document.hidden) acorda(); });
  function treme(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { } }
  function chegou(x) {
    var a = v; v = x; if (troca && v.e !== 'jogo') return; troca = false; b = v.b;
    var k = v.e + v.f + (v.f === 'funcoes' ? v.papel : ''); if (k !== chave) { chave = k; ver = false; if (v.f === 'funcoes') viu = v.ok; if (v.f === 'noite' && v.st === 'vivo') treme([180, 80, 180]); }
    if (v.n !== undefined && v.n !== nAnt) { nAnt = v.n; fimEm = Date.now() + v.rest * 1000; meu = ''; if (v.ac) treme(120); } if (a && a.st === 'vivo' && v.st && v.st !== 'vivo') treme([300, 100, 300]); if (v.sel) meu = v.sel;
    mostra();
  }
  function entrada(erro) {
    tela = ''; app.innerHTML = '<div><form id="f"><h1>Nave Dorme</h1><label for="nome">Seu nome</label><input id="nome" maxlength="14" autocomplete="off" value="' + esc(Sessao.nome()) + '"><label>Seu boneco</label><div class="bon">' + ELENCO.map(function (e) { return '<button type="button" data-b="' + e[0] + '" aria-label="' + e[1] + '" aria-pressed="' + (e[0] === b) + '">' + rosto(e[0]) + '</button>'; }).join('') + '</div><div id="pe"><p class="erro" id="er" role="status">' + esc(erro || '') + '</p><button class="vai">Entrar na nave</button></div></form></div>';
    $('f').onclick = function (e) { var x = e.target.closest('[data-b]'); if (!x) return; b = x.dataset.b; [].forEach.call(document.querySelectorAll('[data-b]'), function (y) { y.setAttribute('aria-pressed', y === x); }); };
    $('f').onsubmit = function (e) {
      e.preventDefault(); var n = Sessao.limpaNome($('nome').value), bt = document.querySelector('.vai'); if (!n) { $('er').textContent = 'Digite seu nome.'; return $('nome').focus(); } Sessao.nome(n); try { localStorage.setItem('nd_b', b); } catch (x) { } bt.disabled = true; $('er').textContent = ''; acorda(); troca = false;
      C.entra(cod, b, n).then(function () { Sessao.lembra(cod); }, function (x) { if ($('er')) { $('er').textContent = x.message; bt.disabled = false; } });
    };
  }
  function bt(a, t, cls, mais) { return '<button class="' + (cls || 'leve') + '" data-a="' + a + '"' + (mais || '') + '>' + t + '</button>'; }
  function eu(x) { return '<div class="eu">' + x + '</div>'; }
  function tempo() { return '<h2>Tempo de cada fase da noite</h2><div class="tt">' + [15, 20, 30, 45].map(function (t) { return '<button data-a="tempo" data-t="' + t + '" aria-pressed="' + (v.tempo === t) + '">' + t + ' s</button>'; }).join('') + '</div>'; }
  function parceiro() { return v.par && v.par.length ? 'O outro assassino é ' + esc(v.par[0].nm) + '.' : ''; }
  function comando() { return v.adm ? bt('som', v.som ? 'Desligar a música' : 'Ligar a música') + (v.e === 'jogo' ? bt('para', 'Parar a partida') : bt('menu', 'Voltar ao menu na TV')) : ''; }
  function mostra() {
    var h = '', p = PAPEL[v.papel], rede = '<p id="rede" role="status">' + esc($('rede') ? $('rede').textContent : '') + '</p>', topo = '<header>' + rosto(v.b) + '<span>' + esc(v.nm) + '</span>' + (v.adm ? '<em>Comandante</em>' : '') + '</header>' + rede, mf = '';
    if (v.joga && v.e === 'jogo' && v.f !== 'funcoes') mf = bt('ver', ver ? 'Esconder minha função' : 'Ver minha função') + (ver ? '<div class="ver" style="color:' + p.cor + '">' + p.nome + (parceiro() ? '. ' + parceiro() : '') + '</div>' : '');
    if (v.e === 'sala') {
      h = eu(rosto(v.b)) + '<h1>' + (v.adm ? 'Você é o comandante' : 'Você está a bordo!') + '</h1>' + rede;
      if (v.adm) h += '<p>' + (v.on < 4 ? 'São pelo menos 4 pessoas. ' + (4 - v.on === 1 ? 'Falta 1.' : 'Faltam ' + (4 - v.on) + '.') : v.on + ' pessoas: 1 detetive, ' + (v.on > 7 ? '2 assassinos' : '1 assassino') + (v.on > 5 ? ', 1 médico' : '') + '.') + '</p>' + bt('comeca', 'Começar', 'vai', v.on < 4 ? ' disabled' : '') + tempo() + bt('troca', 'Trocar nome ou boneco') + comando() + (v.js.length ? '<h2>Tripulação</h2><div class="ls">' + v.js.map(function (j) { return '<div>' + rosto(j.b) + '<span>' + esc(j.nm) + '</span><button data-a="tira" data-x="' + j.b + '">Tirar</button></div>'; }).join('') + '</div>' : '');
      else h += '<p>' + esc(v.quem) + ' começa a partida.</p>' + bt('troca', 'Trocar nome ou boneco');
    } else if (v.e === 'fim') {
      var g = v.joga && (v.venc === 'ass') === (v.papel === 'assassino');
      h = topo + eu(v.joga ? ic(v.papel) : rosto(v.b)) + '<h1>' + (!v.joga ? 'A partida acabou' : g ? 'Você venceu!' : 'Não foi dessa vez') + '</h1><p>' + (v.joga ? 'Você era <b style="color:' + p.cor + '">' + p.nome + '</b>.' : 'Você entra na próxima.') + '</p>' + (v.adm ? (v.on < 4 ? '<p>São pelo menos 4 pessoas para jogar de novo.</p>' : '') + bt('comeca', 'Jogar de novo', 'vai', v.on < 4 ? ' disabled' : '') + tempo() + comando() : '<p>' + esc(v.quem) + ' escolhe se tem outra partida.</p>') + bt('troca', 'Trocar nome ou boneco');
    } else if (!v.joga) h = topo + eu(rosto(v.b)) + '<h1>A nave já decolou</h1><p>Você entra na próxima partida. Acompanhe pela TV.</p>' + comando();
    else if (v.f === 'funcoes') {
      h = topo + (ver ? '<button class="sec ab" data-a="ver" style="--cor:' + p.cor + '">' + ic(v.papel) + '<b>' + p.nome + '</b><span>' + p.desc + '</span>' + (parceiro() ? '<span>' + parceiro() + ' Se vocês escolherem pessoas diferentes, a nave sorteia.</span>' : '') + '<span>Toque para esconder</span></button>' : '<button class="sec" data-a="ver"><span class="q">?</span><b>Sua função é secreta</b><span>Toque para ver. Não deixe ninguém olhar.</span></button>') +
        (v.ok ? '<p class="av">Confirmado. Esperando os outros…</p>' : bt('ok', 'Entendi', 'vai', viu ? '' : ' disabled')) + (v.adm && v.ok && v.falta ? bt('segue', 'Decolar sem esperar (' + (v.falta > 1 ? 'faltam ' + v.falta : 'falta 1') + ')') : '');
    } else if (v.st !== 'vivo') h = topo + eu(v.st === 'morto' ? ic('fantasma') : rosto(v.b)) + '<h1>' + (v.st === 'morto' ? 'Você morreu' : 'Você foi parar no espaço') + '</h1><p>Assista pela TV e não conte nada!</p>' + (v.adm && v.f === 'conversa' ? bt('proxima', 'Próxima noite', 'vai') : '') + comando();
    else if (v.f === 'noite' && v.ac) {
      var q = { medico: 'Quem você quer proteger?', assassino: 'Quem você quer eliminar?', detetive: 'Quem você quer expulsar?', suspeita: 'Quem você acha que é o assassino?' }[v.ac];
      h = topo + '<h1>' + q + '</h1><div class="tp"><i id="tb"></i></div><p class="tn" id="tn"></p>' + (v.placar ? '<div class="pl">' + v.placar.map(function (x) { return '<span class="' + (x[1] ? '' : 'z') + '">' + rosto(x[0]) + x[1] + '</span>'; }).join('') + '</div>' : '') +
        '<div class="vt">' + v.alvos.map(function (x) { return '<button data-v="' + x.b + '" aria-pressed="' + (x.b === meu) + '">' + rosto(x.b) + '<span>' + (x.b === v.b ? 'Você' : esc(x.nm)) + '</span></button>'; }).join('') + '</div><p class="av">' + (meu ? 'Escolha registrada. Dá para trocar até o tempo acabar.' : 'Toque em uma pessoa.') + '</p>' + (v.parsel && v.parsel.length ? '<p>' + esc(v.par[0].nm) + ' escolheu ' + esc(v.parsel[0]) + '.</p>' : '');
    } else if (v.f === 'noite') h = topo + eu(rosto(v.b)) + '<h1>A nave dorme</h1><p>Espere o celular chamar.</p>' + mf;
    else if (v.f === 'conversa') h = topo + eu(rosto(v.b)) + '<h1>Conversem!</h1><p>Quem é suspeito? A votação da noite está na TV.</p>' + (v.adm ? bt('proxima', 'Próxima noite', 'vai') : '<p>' + esc(v.quem) + ' chama a próxima noite.</p>') + mf + comando();
    else h = topo + eu(rosto(v.b)) + '<h1>' + (v.f === 'decola' ? 'Preparar para decolagem!' : 'Olhe para a TV') + '</h1>' + mf;
    h = '<div>' + h + '</div>'; if (h !== tela) { var y = scrollY; tela = h; app.innerHTML = h; scrollTo(0, y); } relogio();
  }
  function relogio() { var i = $('tb'); if (!i || !v) return; var r = Math.max(0, (fimEm - Date.now()) / 1000); i.style.transform = 'scaleX(' + Math.min(1, r / v.tempo).toFixed(3) + ')'; $('tn').textContent = Math.ceil(r) + ' s'; } setInterval(relogio, 250);
  app.addEventListener('click', function (e) {
    var x = e.target.closest('[data-v]'), a = e.target.closest('[data-a]'); if (x) { meu = x.dataset.v; C.pede({ a: 'voto', n: v.n, b: meu }); return mostra(); } if (!a || a.disabled) return; var d = a.dataset; a = d.a;
    if (a === 'troca') { troca = true; return entrada(); } if (a === 'ver') { ver = !ver; viu = true; return mostra(); } if (a === 'para' && !confirm('Parar esta partida?')) return; if (a === 'ok') { ver = false; mostra(); } C.pede({ a: a, t: d.t, b: d.x });
  });
  entrada(); if (Sessao.conhece(cod)) document.querySelector('.vai').click();
})();
