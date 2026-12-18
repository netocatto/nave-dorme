// Som da TV: trilha, narração e efeitos. A trilha abaixa na narração e fica abafada à noite
window.SOM = (function () {
  var D = 62.608696, AC = window.AudioContext || window.webkitAudioContext, M = { on: true, falando: 0 }, ac, g, fl, sf, vz, tem = false, noite = false, voz = {};
  var ARQ = { boas: '00-boas-vindas', bordo: '01-todos-a-bordo', funcoes: '02-funcoes', decola: '03-decolagem', dorme: '10-nave-dorme', medicoAc: '11-medico-acorda', medicoDo: '12-medico-dorme', assassinoAc: '13-assassino-acorda', assassinoDo: '14-assassino-dorme', detetiveAc: '15-detetive-acorda', detetiveDo: '16-detetive-dorme', acorda: '20-nave-acorda', ninguem: '21-ninguem-morreu', alguem: '22-alguem-morreu', expulsao: '23-expulsao', era: '24-era-assassino', naoEra: '25-nao-era', trip: '30-vitoria-tripulacao', ass: '31-vitoria-assassino', detMorto: '32-detetive-morto', revel: '33-revelacao' };
  try { M.on = localStorage.getItem('nd_musica') !== '0'; } catch (e) { }
  M.mudo = function () { return !ac || ac.state !== 'running'; };
  if (!AC) { M.troca = M.sfx = M.noite = function () { }; M.fala = function () { return Promise.resolve(false); }; return M; }
  ac = new AC(); fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 16000; g = ac.createGain(); g.gain.value = 0; g.connect(fl); fl.connect(ac.destination); sf = ac.createGain(); sf.gain.value = .9; sf.connect(ac.destination); vz = ac.createGain(); vz.gain.value = 1.1; vz.connect(ac.destination);
  function vol() { var t = ac.currentTime, v = !M.on ? 0 : M.falando ? .09 : noite ? .24 : .32; g.gain.setTargetAtTime(v, t, .25); fl.frequency.setTargetAtTime(noite ? 620 : 16000, t, .8); }
  function baixa(u) { return new Promise(function (ok, nao) { var x = new XMLHttpRequest(); x.open('GET', u); x.responseType = 'arraybuffer'; x.onerror = nao; x.onload = function () { x.status === 200 ? ok(x.response) : nao(); }; x.send(); }); }
  function decod(b) { return new Promise(function (ok, nao) { ac.decodeAudioData(b.slice(0), ok, nao); }); }
  function pega(k) { return voz[k] = voz[k] || baixa('som/' + ARQ[k] + '.mp3?v=1').catch(function () { delete voz[k]; return null; }); }
  function liga() { if (document.hidden) return; if (ac.state !== 'running') ac.resume(); if (tem) return; tem = true; baixa('som/espaco.mp3?v=1').then(decod).then(function (b) { var s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = .5; s.loopEnd = .5 + D; s.connect(g); s.start(0, .5); vol(); M.toca = true; }, function () { tem = false; }); }
  M.troca = function (v) { M.on = v; try { localStorage.setItem('nd_musica', v ? '1' : '0'); } catch (e) { } liga(); vol(); };
  M.noite = function (v) { if (noite !== v) { noite = v; vol(); } };
  // resolve quando a fala termina; sem som (arquivo faltando ou navegador mudo) resolve na hora com false
  M.fala = function (k) {
    if (M.mudo() || M.pula) return Promise.resolve(false);
    return Promise.race([pega(k).then(function (b) { return b && decod(b); }), new Promise(function (r) { setTimeout(r, 3500); })]).then(function (b) {
      if (!b) return false; return new Promise(function (ok) { var s = ac.createBufferSource(), fim = false, f = function () { if (fim) return; fim = true; M.falando--; vol(); ok(true); }; M.falando++; vol(); s.buffer = b; s.connect(vz); s.onended = f; s.start(); setTimeout(f, b.duration * 1000 + 600); });
    }, function () { return false; });
  };
  M.sfx = function (tipo) {
    if (M.mudo()) return; var t = ac.currentTime;
    function osc(type, f0, f1, dur, v, d) { var o = ac.createOscillator(), q = ac.createGain(); d = t + (d || 0); o.type = type; o.frequency.setValueAtTime(f0, d); o.frequency.exponentialRampToValueAtTime(f1, d + dur); q.gain.setValueAtTime(v, d); q.gain.exponentialRampToValueAtTime(.001, d + dur); o.connect(q); q.connect(sf); o.start(d); o.stop(d + dur); }
    function ruido(dur, v, f0, f1) { var b = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate), d = b.getChannelData(0), s = ac.createBufferSource(), q = ac.createBiquadFilter(), x = ac.createGain(); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; s.buffer = b; q.type = 'bandpass'; q.frequency.setValueAtTime(f0, t); q.frequency.exponentialRampToValueAtTime(f1, t + dur); x.gain.setValueAtTime(v, t); x.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(q); q.connect(x); x.connect(sf); s.start(t); }
    var i; if (tipo === 'raio') for (i = 0; i < 6; i++) osc('sine', 300 + i * 80, 900 + i * 120, .25, .08, i * .18);
    if (tipo === 'morte') { osc('sawtooth', 220, 40, .9, .18); ruido(.6, .25, 2000, 200); } if (tipo === 'escudo') { osc('triangle', 400, 1600, .6, .12); osc('sine', 800, 2400, .5, .08, .15); }
    if (tipo === 'porta') ruido(1, .25, 300, 1200); if (tipo === 'espaco') ruido(2.4, .35, 2500, 120); if (tipo === 'carimbo') osc('square', 120, 40, .25, .25); if (tipo === 'decola') { ruido(3, .4, 80, 900); osc('sawtooth', 60, 300, 3, .1); }
    if (tipo === 'tic') osc('square', 1200, 1100, .05, .05); if (tipo === 'vitoria') [523, 659, 784, 1046].forEach(function (f, i) { osc('triangle', f, f, .3, .14, i * .16); });
  };
  ['keydown', 'pointerup', 'click'].forEach(function (t) { addEventListener(t, liga); }); document.addEventListener('visibilitychange', function () { if (document.hidden) ac.suspend(); else liga(); }); addEventListener('pagehide', function () { ac.suspend(); }); liga();
  setTimeout(function () { var l = Object.keys(ARQ); (function um() { var k = l.shift(); if (k) pega(k).then(um); })(); }, 1500);
  return M;
})();
