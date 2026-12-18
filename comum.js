// Desenhos e textos usados na TV e no celular
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
function rosto(b) { var i = ELENCO.map(function (e) { return e[0]; }).indexOf(b); return '<span class="rosto" style="background-position:' + (i * 100 / 17).toFixed(3) + '% 0"></span>'; }
function corpo(b, h, cls) { return '<span class="corpo ' + (cls || '') + '" style="width:' + (h * 160 / 190).toFixed(2) + 'rem;height:' + h + 'rem;background-image:url(../pizza/img/b_' + b + '.webp?v=6)"></span>'; }
var PAPEL = {
  assassino: { nome: 'Assassino', cor: '#ff6b6b', desc: 'Toda noite, escolha quem eliminar. Se o detetive morrer, ou se só sobrar ele contra você, a nave é sua.' },
  medico: { nome: 'Médico', cor: '#63c7ff', desc: 'Toda noite, escolha alguém para proteger. Pode ser você. Se o assassino atacar essa pessoa, ela se salva.' },
  detetive: { nome: 'Detetive', cor: '#ffd23f', desc: 'Toda noite, escolha quem expulsar da nave. Descubra o assassino! Se você morrer, ele vence.' },
  vitima: { nome: 'Vítima', cor: '#5fe39a', desc: 'Toda noite, vote em quem você acha que é o assassino. A votação aparece na TV e ajuda o detetive.' }
};
var DES = {
  assassino: '<path d="M78 8 88 18 46 64 34 52Z" fill="#eef2f8"/><path d="M78 8 88 18 46 64 40 58Z" fill="#b9c2d3"/><path d="M24 46 52 74 45 80 18 53Z" fill="#ffb01f"/><path d="M31 63 36 69 20 88Q12 92 9 88T11 79Z" fill="#8b4a2b"/>',
  medico: '<circle cx="50" cy="50" r="42" fill="#fff"/><path d="M40 20H60V40H80V60H60V80H40V60H20V40H40Z" fill="#e5383b"/>',
  detetive: '<path d="M62 62 90 90" stroke="#8b4a2b" stroke-width="15" stroke-linecap="round"/><circle cx="40" cy="40" r="30" fill="#7fd8ff" stroke="#f2f5fb" stroke-width="10"/><path d="M24 38Q28 24 42 23" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>',
  vitima: '<path d="M14 96V82Q14 70 28 68H72Q86 70 86 82V96Z" fill="#dfe6f2"/><circle cx="50" cy="42" r="36" fill="#f5f8fd"/><rect x="22" y="24" width="56" height="38" rx="19" fill="#1f2a52"/><path d="M31 40Q33 31 43 31" fill="none" stroke="#8fe9b6" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="84" r="5" fill="#ff6b6b"/>',
  fantasma: '<path d="M14 92V44Q14 8 50 8T86 44V92L74 82 62 92 50 82 38 92 26 82Z" fill="#eef4ff"/><ellipse cx="37" cy="44" rx="7" ry="10" fill="#27305c"/><ellipse cx="63" cy="44" rx="7" ry="10" fill="#27305c"/><ellipse cx="50" cy="64" rx="7" ry="8" fill="#27305c"/>',
  capuz: '<path d="M12 98Q12 60 30 50 22 6 50 6T70 50Q88 60 88 98Z" fill="#3a2c63"/><ellipse cx="50" cy="34" rx="17" ry="19" fill="#0b0818"/><circle cx="43" cy="33" r="3.500" fill="#ffd23f"/><circle cx="57" cy="33" r="3.500" fill="#ffd23f"/><path d="M30 54 50 98 70 54" fill="none" stroke="#5a4692" stroke-width="4"/>'
};
function ic(n, cls) { return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 100 100" aria-hidden="true">' + DES[n] + '</svg>'; }
