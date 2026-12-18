// Regras do Nave Dorme, sem tela. Pessoas são identificadas por qualquer texto (a TV usa o uid).
(function (G) {
  var N = { MIN: 4, MAX: 12, SUBS: ['medico', 'assassino', 'detetive'] };
  function sorte(a, r) { return a[Math.floor((r || Math.random)() * a.length)]; }
  function baralha(a, r) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor((r || Math.random)() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  N.assassinos = function (n) { return n >= 8 ? 2 : 1; };
  N.nova = function (ids, r) {
    var p = ['detetive'], i, P = { ids: ids.slice(), papel: {}, st: {}, hist: {}, noite: 0 }; for (i = N.assassinos(ids.length); i; i--) p.push('assassino'); if (ids.length >= 6) p.push('medico'); while (p.length < ids.length) p.push('vitima');
    baralha(p, r); ids.forEach(function (u, i) { P.papel[u] = p[i]; P.st[u] = 'vivo'; }); return P;
  };
  N.vivos = function (P) { return P.ids.filter(function (u) { return P.st[u] === 'vivo'; }); };
  N.com = function (P, papel) { return P.ids.filter(function (u) { return P.papel[u] === papel; }); };
  N.fases = function (P) { return N.SUBS.filter(function (s) { return N.com(P, s).length; }); };   // a fase acontece mesmo com a pessoa fora, para não entregar quem era
  N.acao = function (P, u, sub) { return P.st[u] !== 'vivo' ? null : P.papel[u] === sub ? sub : 'suspeita'; };
  N.alvos = function (P, u, ac) { return !ac ? [] : N.vivos(P).filter(function (x) { return ac === 'medico' || x !== u && (ac !== 'assassino' || P.papel[x] !== 'assassino'); }); };
  // sel = {quem: alvo} de uma fase. Guarda em A (as ações da noite) e nas suspeitas (vale a última de cada um)
  N.fecha = function (P, A, sub, sel, r) {
    var q = {}, mx = 0; A.susp = A.susp || {};
    Object.keys(sel).forEach(function (u) { var a = N.acao(P, u, sub), x = sel[u]; if (!a || N.alvos(P, u, a).indexOf(x) < 0) return; if (a === 'suspeita') A.susp[u] = x; else { q[x] = (q[x] || 0) + 1; mx = Math.max(mx, q[x]); } });
    var l = Object.keys(q).filter(function (x) { return q[x] === mx; }); A[sub] = l.length ? sorte(l, r) : null;     // assassinos que discordam: sorteio entre os escolhidos
  };
  N.placar = function (P, A) { var c = {}; Object.keys(A.susp || {}).forEach(function (u) { var x = A.susp[u]; c[x] = (c[x] || 0) + 1; }); return N.vivos(P).map(function (u) { return [u, c[u] || 0]; }).sort(function (a, b) { return b[1] - a[1]; }); };
  // o que aconteceu na noite, sem mudar P
  N.resolve = function (P, A) { var a = A.assassino || null, prot = a && a === A.medico, morto = a && !prot ? a : null, d = morto && P.papel[morto] === 'detetive', e = d ? null : A.detetive || null; return { atacou: !!a, morto: morto, acabou: !!d, expulso: e && e !== morto ? e : null, vazia: !!e && e === morto }; };
  N.vence = function (P) {
    var v = N.vivos(P), t = function (p) { return v.filter(function (u) { return P.papel[u] === p; }).length; };
    if (!t('assassino')) return 'trip'; if (!t('detetive') || v.length === t('assassino') + t('detetive')) return 'ass'; return null;
  };
  G.NAVE = N;
})(typeof window === 'undefined' ? globalThis : window);
