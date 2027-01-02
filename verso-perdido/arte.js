/* Verso Perdido: arte. Cada boneco é montado em 44x44 pixels com poucas formas; luz, sombra e contorno saem sozinhos. */
const ARTE = (() => {
  const N = 44, cache = {};
  const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  function folha() {
    const g = Array(N * N).fill(null), set = (x, y, c) => { if (x >= 0 && y >= 0 && x < N && y < N) g[y * N + x] = c; };
    const o = {
      g, E(cx, cy, rx, ry, c, liso) { const hi = mix(c, '#ffffff', .32), lo = mix(c, '#2a1038', .34); for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const dx = (x - cx) / rx, dy = (y - cy) / ry; if (dx * dx + dy * dy <= 1.02) { const l = -dx * .6 - dy; set(x, y, liso ? c : l > .62 ? hi : l < -.5 ? lo : c); } } return o; },
      R(x, y, w, h, c) { const lo = c && mix(c, '#2a1038', .3); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, w > 2 && i === w - 1 ? lo : c); return o; },
      P(p, c) { const ys = p.map(q => q[1]); for (let y = Math.min(...ys); y <= Math.max(...ys); y++) for (let x = 0; x < N; x++) { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) d = !d; if (d) set(x, y, c); } return o; },
      L(x0, y0, x1, y1, w, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) o.R(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), w, w, c); return o; },
      olho(x, y, c = '#1d0d26', b = '#ffffff') { set(x, y, c); set(x, y + 1, c); set(x, y + 2, c); set(x + 1, y, c); set(x + 1, y + 1, c); set(x + 1, y + 2, c); set(x, y, b); return o; },
      px(x, y, c) { set(x, y, c); return o; },
    }; return o;
  }
  function fecha(o, cor = '#26102f') {
    const c = document.createElement('canvas'), w = document.createElement('canvas'); c.width = c.height = w.width = w.height = N; const x = c.getContext('2d'), z = w.getContext('2d');
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let k = o.g[j * N + i]; if (!k && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => i + a >= 0 && j + b >= 0 && i + a < N && j + b < N && o.g[(j + b) * N + i + a])) k = cor; if (k) { x.fillStyle = k; x.fillRect(i, j, 1, 1); z.fillStyle = '#fff'; z.fillRect(i, j, 1, 1); } }
    c.branco = w; return c;
  }
  /* moldes: todos olham para a esquerda */
  const geleco = (c, ex) => { const o = folha(); o.E(22, 32, 15, 10, c).E(21, 25, 10, 9, c).E(16, 21, 3, 2, mix(c, '#ffffff', .7), 1).olho(14, 28).olho(23, 28).R(17, 33, 5, 1, '#1d0d26').px(16, 32, '#1d0d26').px(22, 32, '#1d0d26').E(11, 33, 2, 1, mix(c, '#ff4f6d', .5), 1).E(28, 33, 2, 1, mix(c, '#ff4f6d', .5), 1); ex && ex(o); return o; };
  const quad = (c, k = {}) => {
    const o = folha(), e = mix(c, '#2a1038', .3), b = k.b || mix(c, '#ffffff', .5);
    if (k.rabo === 'anel') for (let i = 0; i < 6; i++) o.E(34 + i * .8, 24 - i * 3, 3, 2, i % 2 ? '#3a2430' : c, 1); else if (k.rabo) o.L(33, 27, 41, 18, 3, k.rabo);
    [13, 18, 28, 33].forEach((x, i) => o.R(x, 32, 4, 9, i % 2 ? e : (k.perna || c))); o.E(24, 28, 13, k.g || 7, c); if (!k.sembarriga) o.E(23, 32, 8, 2, b, 1); if (k.dorso) k.dorso(o);
    if (k.semcabeca) { k.cab(o); return o; }
    const y = k.cy || 20; o.P([[8, y - 5], [11, y - 13], [15, y - 5]], c).P([[15, y - 5], [19, y - 12], [21, y - 3]], c); o.E(14, y, 8, 7, c).E(8, y + 3, k.foc || 5, 3, b).R(8 - (k.foc || 5), y + 1, 2, 2, '#1d0d26').olho(11, y - 3); if (k.cab) k.cab(o, y); return o;
  };
  const ave = (c, k = {}) => { const o = folha(); o.P([[30, 26], [42, 30], [41, 35], [29, 33]], mix(c, '#2a1038', .3)).R(19, 36, 2, 5, '#e9a13b').R(25, 36, 2, 5, '#e9a13b').E(23, 28, 10, 9, c).E(20, 31, 6, 5, k.b || '#fff3e6').E(17, 17, 8, 8, c).E(29, 27, 7, 5, mix(c, '#2a1038', .25)); if (k.cara) o.E(14, 18, 5, 5, k.cara, 1); o.P(k.bico || [[11, 16], [3, 19], [5, 23], [11, 21]], k.cb || '#ffb02e').olho(14, 14); k.ex && k.ex(o); return o; };
  const cobra = (c, k = {}) => { const o = folha(); o.E(26, 37, 15, 5, c).E(27, 31, 12, 5, c).E(29, 25, 8, 5, c); o.L(28, 23, 18, 12, 7, c).E(15, 13, 10, 7, c).E(12, 17, 8, 3, k.b || '#ffe9b8').olho(11, 9, '#1d0d26', '#fff').olho(18, 9, '#1d0d26', '#fff').L(4, 17, 1, 19, 1, '#ff4f6d'); k.ex && k.ex(o); return o; };
  const gente = (pele, roupa, k = {}) => { const o = folha(); k.tras && k.tras(o); if (k.uma) o.R(20, 33, 5, 9, k.calca || roupa); else o.R(16, 33, 5, 8, k.calca || mix(roupa, '#2a1038', .4)).R(24, 33, 5, 8, k.calca || mix(roupa, '#2a1038', .4)); o.E(22, 28, 8 + (k.gordo || 0), 8, roupa).E(12 - (k.gordo || 0), 28, 3, 5, pele).E(32 + (k.gordo || 0), 28, 3, 5, pele).E(21, 15, 9, 8, pele).olho(15, 14).olho(22, 14).R(17, 19, 5, 1, '#1d0d26'); k.ex && k.ex(o); return o; };
  const chama = (o, x, y, s = 1) => o.P([[x - 9 * s, y], [x - 11 * s, y - 9 * s], [x - 5 * s, y - 5 * s], [x - 2 * s, y - 16 * s], [x + 3 * s, y - 7 * s], [x + 8 * s, y - 13 * s], [x + 9 * s, y]].map(q => q.map(Math.round)), '#ff5a2e').P([[x - 6 * s, y], [x - 6 * s, y - 4 * s], [x - 1 * s, y - 9 * s], [x + 5 * s, y - 5 * s], [x + 6 * s, y]].map(q => q.map(Math.round)), '#ffc93d');
  const coroa = (o, x, y) => o.P([[x - 6, y], [x - 7, y - 7], [x - 3, y - 4], [x, y - 9], [x + 3, y - 4], [x + 7, y - 7], [x + 6, y]], '#ffd23f').R(x - 6, y, 12, 2, '#e9a13b');
  const pinta = (o, c, l) => l.forEach(([x, y]) => o.R(x, y, 2, 2, c));

  const B = {
    geleco: () => geleco('#7fd6a4', o => o.L(21, 16, 24, 11, 1, '#3f8f63').E(26, 11, 3, 2, '#3f8f63', 1)),
    rei: () => geleco('#f48fb1', o => coroa(o, 21, 15)),
    lodo: () => geleco('#8a9a4b', o => o.E(29, 24, 3, 2, '#5f6b33', 1).E(14, 38, 4, 1, '#5f6b33', 1).E(22, 17, 4, 2, '#4f7d3a', 1)),
    agua: () => geleco('#5db9ef', o => o.E(31, 14, 2, 3, '#a8e0ff', 1).E(8, 18, 2, 2, '#a8e0ff', 1).P([[18, 17], [21, 9], [25, 17]], '#5db9ef')),
    cristal: () => geleco('#b79cf2', o => o.P([[13, 19], [15, 8], [19, 18]], '#e3d6ff').P([[19, 18], [23, 5], [27, 18]], '#cdb8ff').P([[27, 20], [32, 12], [33, 24]], '#e3d6ff')),
    lava: () => geleco('#e8503a', o => { chama(o, 21, 18, .7); pinta(o, '#ffc93d', [[12, 36], [18, 38], [29, 35], [31, 29]]); }),
    joaninha: () => { const o = folha(); [14, 21, 28].forEach(x => o.R(x, 36, 2, 5, '#26102f')); o.E(24, 29, 13, 10, '#e5383b').E(11, 29, 6, 6, '#3a2430').R(23, 19, 1, 20, '#7d1d2b').L(9, 24, 6, 18, 1, '#3a2430').L(13, 23, 13, 17, 1, '#3a2430').olho(8, 27, '#ffffff', '#ffffff'); pinta(o, '#26102f', [[18, 24], [17, 31], [28, 23], [31, 30], [27, 34]]); return o; },
    besouro: () => { const o = folha(); [14, 21, 28].forEach(x => o.R(x, 36, 3, 5, '#26102f')); o.E(25, 28, 13, 11, '#5a3246').E(11, 30, 6, 6, '#3a2430').P([[8, 26], [2, 14], [6, 15], [12, 25]], '#ff8a3d').olho(8, 28, '#ffc93d', '#fff'); o.L(24, 18, 26, 37, 1, '#ff8a3d'); pinta(o, '#ff8a3d', [[18, 24], [31, 25], [19, 32], [30, 33]]); return o; },
    quati: () => quad('#b3703f', { rabo: 'anel', foc: 7 }),
    tatu: () => quad('#c9975b', { rabo: '#a87a45', foc: 6, cy: 24, dorso: o => { o.E(26, 26, 13, 9, '#a87a45'); [17, 22, 27, 32].forEach(x => o.L(x, 19, x + 2, 33, 1, '#7d5630')); } }),
    guara: () => quad('#e07b39', { rabo: '#fff3e6', perna: '#3a2430', foc: 6, cy: 17, g: 6 }),
    calango: () => quad('#6fb04a', { rabo: '#4f8a33', foc: 6, cy: 25, g: 5, cab: (o, y) => { o.R(6, y - 14, 18, 8, null); pinta(o, '#d9e85b', [[20, 25], [25, 24], [30, 26]]); } }),
    onca: () => quad('#f2b13c', { rabo: '#f2b13c', cab: (o, y) => pinta(o, '#4a2a1f', [[19, 24], [24, 23], [29, 25], [33, 28], [22, 29], [28, 30], [15, 15], [18, 19]]) }),
    cabriola: () => quad('#e9e2ee', { rabo: '#e9e2ee', foc: 5, cab: (o, y) => { o.L(12, y - 7, 18, y - 16, 3, '#6d4a5e').L(18, y - 16, 24, y - 13, 3, '#6d4a5e').P([[7, y + 5], [9, y + 13], [13, y + 5]], '#ffffff').olho(11, y - 3, '#e5383b', '#ffd23f'); } }),
    mula: () => quad('#6a3d4f', { rabo: '#ff5a2e', semcabeca: 1, cab: o => { o.L(12, 24, 9, 17, 7, '#6a3d4f'); chama(o, 13, 18, 1); coroa(o, 13, 20); } }),
    lobisomem: () => gente('#7b6a86', '#5c4a69', { gordo: 2, calca: '#3f4f7a', ex: o => { o.P([[12, 9], [12, 0], [19, 7]], '#7b6a86').P([[24, 7], [30, 0], [30, 10]], '#7b6a86').E(16, 18, 6, 4, '#a596b0').R(10, 16, 3, 2, '#1d0d26').olho(15, 11, '#ffd23f').olho(22, 11, '#ffd23f'); [10, 13, 33, 36].forEach(x => o.R(x - 1, 33, 1, 3, '#ffffff')); o.P([[13, 21], [14, 25], [16, 21]], '#ffffff'); } }),
    tucano: () => ave('#2f2a3d', { b: '#ffffff', cara: '#fff3e6', bico: [[11, 12], [1, 14], [0, 22], [4, 21], [11, 21]], cb: '#ff8a1f' }),
    carcara: () => ave('#7a4a2e', { b: '#f3dcc0', cara: '#f3dcc0', cb: '#ff6b3d', ex: o => o.E(18, 11, 7, 3, '#3a2430') }),
    coruja: () => ave('#d9d2e0', { cara: '#ffffff', cb: '#e9a13b', bico: [[11, 18], [9, 22], [13, 20]], ex: o => o.olho(11, 14).olho(17, 14) }),
    morcego: () => { const o = folha(); o.P([[18, 22], [2, 10], [0, 26], [7, 23], [10, 29], [16, 27]], '#6a4b8c').P([[26, 22], [42, 10], [43, 26], [37, 23], [34, 29], [28, 27]], '#4f3670').P([[15, 16], [15, 7], [21, 14]], '#8661ad').P([[23, 14], [29, 7], [29, 17]], '#8661ad').E(22, 21, 8, 9, '#8661ad').olho(17, 18, '#ffd23f').olho(24, 18, '#ffd23f').R(19, 25, 1, 3, '#fff').R(24, 25, 1, 3, '#fff'); return o; },
    sapo: () => { const o = folha(); o.E(33, 36, 6, 5, '#4f8a33').E(22, 32, 15, 9, '#74b84a').E(20, 36, 10, 4, '#e6efb0').E(13, 21, 5, 5, '#74b84a').E(27, 21, 5, 5, '#74b84a').olho(12, 20).olho(26, 20).R(11, 31, 18, 1, '#26102f').R(9, 39, 6, 2, '#4f8a33').R(24, 39, 6, 2, '#4f8a33'); return o; },
    piranha: () => { const o = folha(); o.P([[32, 24], [42, 14], [40, 25], [42, 36]], '#c2334d').P([[18, 15], [25, 6], [30, 16]], '#c2334d').E(20, 25, 14, 11, '#5b7f9c').E(17, 30, 9, 5, '#ff6b5e').R(6, 27, 11, 2, '#26102f').olho(11, 19, '#e5383b', '#fff'); [7, 10, 13].forEach(x => o.P([[x, 27], [x + 1, 31], [x + 3, 27]], '#ffffff')); return o; },
    cobra: () => cobra('#3f9e74', { ex: o => { pinta(o, '#ffd23f', [[18, 36], [25, 38], [32, 36], [22, 30], [31, 30], [27, 24]]); o.E(37, 14, 5, 5, '#e9a13b').R(32, 18, 11, 2, '#c47b25'); } }),
    boitata: () => cobra('#ff6a2b', { b: '#ffc93d', ex: o => { chama(o, 17, 8, .6); pinta(o, '#ffe27a', [[17, 36], [24, 38], [32, 36], [21, 30], [31, 30], [28, 24], [24, 18]]); pinta(o, '#fff7c9', [[11, 10], [18, 10]]); } }),
    saci: () => gente('#6b3f2a', '#6b3f2a', { uma: 1, calca: '#d62839', ex: o => { o.P([[11, 11], [14, 2], [25, 0], [33, 6], [31, 11]], '#d62839').R(11, 10, 20, 2, '#a11d2d').R(17, 19, 5, 1, '#fff').L(14, 20, 8, 22, 1, '#c47b25').R(6, 19, 3, 4, '#c47b25'); } }),
    cuca: () => gente('#6fae4a', '#8d3b72', { gordo: 1, tras: o => o.E(23, 17, 13, 14, '#f7d154'), ex: o => { o.E(21, 8, 10, 4, '#f7d154').E(11, 18, 8, 4, '#6fae4a').px(5, 16, '#26102f'); [6, 9, 12].forEach(x => o.P([[x, 20], [x + 1, 23], [x + 2, 20]], '#fff')); o.olho(16, 11).olho(23, 11); } }),
    curupira: () => gente('#a8643c', '#4f8a33', { calca: '#a8643c', ex: o => { chama(o, 21, 11, .9); o.olho(15, 14).olho(22, 14).R(20, 40, 5, 2, '#a8643c').R(28, 40, 5, 2, '#a8643c'); } }),
    mapinguari: () => gente('#8c5a3c', '#7a4a2e', { gordo: 4, calca: '#7a4a2e', ex: o => { o.E(21, 11, 10, 7, '#8c5a3c').E(21, 13, 5, 5, '#fff7e0', 1).E(20, 14, 2, 3, '#c2334d', 1).E(22, 29, 6, 4, '#3a1420', 1); [17, 20, 23, 26].forEach(x => o.P([[x, 26], [x + 1, 29], [x + 2, 26]], '#fff')); o.R(12, 6, 18, 3, '#9aa3b0'); } }),
    visagem: () => { const o = folha(); o.E(22, 18, 12, 13, '#dfe8f5').P([[10, 18], [9, 41], [15, 36], [20, 42], [25, 36], [31, 41], [35, 18]], '#c3d1e8').E(16, 17, 3, 4, '#3b3358', 1).E(25, 17, 3, 4, '#3b3358', 1).E(20, 25, 2, 3, '#3b3358', 1); return o; },
    espantalho: () => gente('#e8c98a', '#a34a3a', { calca: '#4a5a86', tras: o => o.R(2, 24, 40, 3, '#7d5630'), ex: o => { o.P([[14, 9], [18, 0], [27, 1], [29, 9]], '#c98f3c').R(7, 8, 29, 3, '#a87330'); pinta(o, '#ffd23f', [[4, 27], [8, 28], [34, 28], [38, 27], [18, 36], [26, 36]]); o.L(17, 19, 22, 19, 1, '#7d1d2b'); } }),
    pcapi: () => quad('#a9713f', { foc: 5, cab: (o, y) => o.R(4, y - 14, 20, 8, null).E(17, y - 7, 2, 2, '#7d5630').E(16, 12, 3, 3, '#ff9a2e') }),
    parara: () => ave('#2f7fd6', { b: '#ffd23f', cara: '#fff3e6', cb: '#3a2430', bico: [[11, 14], [5, 16], [6, 23], [11, 20]] }),
    dita: () => gente('#8a5638', '#c2334d', { tras: o => o.E(30, 12, 6, 6, '#e9e2ee'), ex: o => { o.E(21, 9, 10, 5, '#e9e2ee').R(14, 14, 11, 3, '#3a2430').E(19, 31, 6, 5, '#c47b25').E(19, 31, 2, 2, '#3a2430', 1).L(25, 29, 38, 22, 2, '#7d5630'); } }),
    carrasco: () => { const o = heroi({ p: 2, c: 0 }, 'gue', 1); return o; },
    fogo: () => { const o = folha(); o.R(4, 26, 9, 15, '#3a2430').P([[3, 26], [8, 17], [14, 26]], '#4a2a40').R(30, 22, 10, 19, '#3a2430').P([[29, 22], [35, 12], [41, 22]], '#4a2a40').R(17, 16, 10, 25, '#4a2a40').R(20, 20, 4, 5, '#ffc93d'); chama(o, 22, 41, 1); chama(o, 9, 41, .6); chama(o, 36, 41, .7); return o; },
  };
  B.pgeleco = B.geleco; B.pquati = B.quati; B.ponca = B.onca; B.pboi = B.boitata;

  const PELE = ['#f6cfa8', '#c98a5b', '#7d4a2f'], CAB = ['#2f1f2c', '#8a4a2a', '#e2b04a', '#c2334d'], ROUPA = { nov: '#c9a06b', gue: '#c2334d', mag: '#5b4bb5', arq: '#3f8f63', lad: '#4a4258', cur: '#f3eef8' };
  function heroi(lk, cl, seg) { /* olha para a direita */
    const o = folha(), p = PELE[lk.p] || PELE[0], h = CAB[lk.c] || CAB[0], r = ROUPA[cl] || ROUPA.nov, e = mix(r, '#2a1038', .35);
    if (seg) o.P([[14, 22], [5, 39], [22, 40], [26, 22]], cl === 'cur' ? '#ffd23f' : '#7d1d3b');
    o.R(15, 33, 5, 8, '#5a4157').R(23, 33, 5, 8, '#5a4157').R(15, 38, 6, 3, '#3a2430').R(23, 38, 6, 3, '#3a2430').E(21, 28, 8, 7, r).R(14, 31, 15, 2, seg ? '#ffd23f' : '#7d5630').E(12, 28, 3, 4, e);
    o.E(22, 15, 10, 9, p).E(20, 9, 10, 5, h).E(13, 14, 3, 6, h).P([[22, 5], [32, 8], [31, 13], [25, 11]], h).olho(23, 14).olho(29, 14).R(26, 20, 3, 1, '#7d3a3a');
    if (cl === 'mag') o.P([[10, 9], [17, 0], [25, 0], [32, 9]], r).R(7, 8, 28, 3, e).R(12, 6, 17, 1, '#ffd23f'); if (cl === 'arq') o.P([[10, 10], [14, 3], [28, 3], [35, 10]], r).L(14, 5, 8, 0, 1, '#ff4f6d'); if (cl === 'lad') o.R(12, 9, 21, 3, '#c2334d').L(12, 10, 6, 14, 2, '#c2334d'); if (cl === 'gue') o.R(12, 8, 20, 3, seg ? '#ffd23f' : '#9aa3b0'); if (cl === 'cur') o.R(12, 8, 20, 3, '#ffd23f').E(22, 8, 2, 2, '#1fb5a6', 1);
    if (cl === 'mag') o.L(35, 41, 35, 15, 2, '#7d5630').E(35, 12, 4, 4, '#5fe0d0'); else if (cl === 'arq') o.L(34, 16, 39, 27, 2, '#a87330').L(39, 27, 34, 38, 2, '#a87330').L(34, 17, 34, 38, 1, '#fff'); else if (cl === 'lad') o.P([[34, 29], [43, 20], [38, 31]], '#dfe8f5').R(32, 28, 4, 3, '#7d5630'); else if (cl === 'cur') o.L(33, 32, 37, 20, 2, '#7d5630').E(38, 17, 4, 4, '#ffd23f'); else if (cl === 'gue') o.P([[34, 28], [41, 8], [43, 9], [38, 30]], '#eef3fa').L(31, 27, 39, 31, 2, '#ffd23f'); else o.L(33, 31, 39, 18, 3, '#7d5630');
    return o.E(32, 29, 3, 3, p);
  }
  const bicho = id => cache[id] || (cache[id] = fecha((B[id] || B.geleco)()));
  const heroiC = (lk, cl, seg) => { const k = 'h' + lk.p + lk.c + cl + (seg ? 1 : 0); return cache[k] || (cache[k] = fecha(heroi(lk, cl, seg))); };

  const ITEM = {
    cabeca: o => o.E(22, 16, 11, 10, '#b3703f').R(11, 18, 23, 3, '#7d4a2f').E(22, 24, 19, 5, '#c98a5b'), corpo: o => o.P([[9, 10], [16, 6], [28, 6], [35, 10], [40, 20], [34, 23], [33, 38], [11, 38], [10, 23], [4, 20]], '#7f8fa8').E(22, 7, 6, 4, '#3a2430', 1).R(11, 29, 22, 3, '#ffd23f').R(21, 12, 2, 16, '#5a6680'),
    capa: o => o.P([[14, 5], [30, 5], [39, 38], [30, 35], [22, 39], [14, 35], [5, 38]], '#c2334d').P([[22, 8], [30, 6], [38, 37], [30, 35]], '#8f2038').R(13, 5, 18, 4, '#ffd23f'), botas: o => o.R(8, 8, 10, 22, '#8a5638').E(12, 33, 10, 5, '#8a5638').R(26, 8, 10, 22, '#8a5638').E(30, 33, 10, 5, '#8a5638').R(7, 8, 12, 4, '#e2b04a').R(25, 8, 12, 4, '#e2b04a'),
    anel: o => o.L(10, 5, 21, 22, 2, '#ffd23f').L(33, 5, 22, 22, 2, '#ffd23f').E(22, 29, 9, 9, '#ffd23f').E(22, 29, 5, 6, '#1fb5a6'),
    nov: o => o.L(10, 36, 30, 10, 5, '#8a5638').E(33, 10, 6, 6, '#8a5638'), gue: o => o.P([[14, 28], [34, 4], [40, 4], [40, 10], [18, 32]], '#eef3fa').L(9, 24, 21, 36, 3, '#ffd23f').L(6, 37, 12, 31, 3, '#7d5630'), mag: o => o.L(9, 38, 27, 16, 3, '#7d5630').E(31, 12, 8, 8, '#5fe0d0'),
    arq: o => o.L(12, 5, 32, 10, 3, '#a87330').L(32, 10, 37, 30, 3, '#a87330').L(12, 6, 37, 32, 1, '#ffffff').L(8, 35, 28, 15, 1, '#ff4f6d'), lad: o => o.P([[17, 26], [33, 7], [37, 9], [33, 20], [21, 30]], '#dfe8f5').L(12, 24, 21, 33, 3, '#c2334d').L(8, 35, 14, 29, 3, '#7d5630'), cur: o => o.L(9, 37, 26, 18, 3, '#7d5630').E(30, 13, 8, 8, '#ffd23f').R(28, 3, 4, 3, '#fff'),
  };
  const url = (k, f) => cache['u' + k] || (cache['u' + k] = f().toDataURL());
  const itemU = (sl, cl) => { const k = sl === 'arma' ? cl : sl; return url('i' + k, () => { const o = folha(); ITEM[k](o); return fecha(o); }); }, bichoU = id => url('b' + id, () => bicho(id)), heroiU = (l, c, s) => url('h' + l.p + l.c + c + s, () => heroiC(l, c, s));
  /* cenários: [céu alto, céu baixo, longe, meio, chão, faixa do chão, enfeite] */
  const CEN = [['#8fd3f0', '#fbe6c8', '#9cc9b8', '#6fb07a', '#86c25a', '#5f9a45', 'flor'], ['#a7d8e8', '#ffe9a8', '#c9a7c9', '#5f8f5f', '#7aa84f', '#557a3a', 'ipe'], ['#7fa8a0', '#d8dfa8', '#6d8f7d', '#4a6b52', '#6b7a45', '#4c5a34', 'junco'], ['#ffb36b', '#ffe9b0', '#d98f5f', '#b5763f', '#dba94a', '#b07f33', 'cupim'], ['#ffd9a0', '#fff3d6', '#e0b58a', '#c78f63', '#e6c48c', '#c49a62', 'cacto'], ['#5fb0d8', '#c8f0e8', '#6fa8b8', '#3f7f8a', '#4f9fa8', '#357780', 'vitoria'], ['#3b2f63', '#6a5a9c', '#4a3d78', '#33295a', '#5a4d85', '#40356a', 'cristal'], ['#8fa0c0', '#dfe6f0', '#a8b4cc', '#7685a5', '#76917f', '#566f62', 'pinho'], ['#2f2850', '#7a4a78', '#463a68', '#2f2a4a', '#6d6a3f', '#4d4a2c', 'cana'], ['#4a1530', '#e0503a', '#7a2438', '#4f1a2e', '#5e2c38', '#3f1a26', 'lava']];
  function fundo(i) {
    const k = 'f' + i; if (cache[k]) return cache[k]; const W = 480, H = 130, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), [a, b, lo, me, ch, fx, en] = CEN[i];
    let sd = i * 97 + 13; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647, r = (X, Y, w, h, k) => { x.fillStyle = k; for (const d of [-W, 0, W]) x.fillRect(Math.round(X + d), Math.round(Y), Math.round(w), Math.round(h)); }, el = (X, Y, rx, ry, k) => { for (let y = -ry; y <= ry; y++) { const w = rx * Math.sqrt(1 - (y / (ry + .5)) ** 2); r(X - w, Y + y, w * 2, 1, k); } };
    for (let y = 0; y < 100; y += 5) r(0, y, W, 5, mix(a, b, y / 95)); const noite = [6, 8, 9].includes(i);
    if (noite) { for (let j = 0; j < 50; j++) r(rn() * W, rn() * 55, 1, 1, '#fff3e6'); if (i === 8) el(330, 26, 13, 13, '#fff3e6'); } else for (let j = 0; j < 6; j++) { const X = j * 80 + rn() * 30, Y = 12 + rn() * 24; el(X, Y, 16, 4, mix(b, '#ffffff', .6)); el(X + 8, Y - 4, 9, 5, mix(b, '#ffffff', .6)); }
    const morro = (y0, am, f, k) => { for (let X = 0; X < W; X++) { const t = X / W * Math.PI * 2, y = y0 - am * (.6 * Math.sin(t * f + i) + .4 * Math.sin(t * (f * 2 + 1) + i * 2)); x.fillStyle = k; x.fillRect(X, Math.round(y), 1, H); } };
    morro(66, 14, 3, lo); if (i === 8 || i === 0) [90, 97, 106].forEach((X, j) => { r(X, 44 - j * 3, 6, 24, mix(lo, '#26102f', .3)); }); morro(82, 7, 5, me); for (let j = 0; j < 22; j++) { const X = rn() * W, y = 86 + rn() * 4; if (['ipe', 'flor', 'junco'].includes(en)) el(X, y - 6, 9, 7, mix(me, '#26102f', .15)); }
    r(0, 95, W, 35, ch); r(0, 95, W, 2, mix(ch, '#ffffff', .3)); r(0, 116, W, 14, fx); for (let j = 0; j < 70; j++) r(rn() * W, 98 + rn() * 30, 2 + rn() * 3, 1, rn() < .5 ? fx : mix(ch, '#ffffff', .22));
    for (let j = 0; j < 9; j++) {
      const X = j * 53 + rn() * 24, y = 96;
      if (en === 'ipe') { r(X, y - 34, 4, 35, '#6d4a3a'); el(X + 2, y - 40, 16, 11, '#f5c22e'); el(X - 3, y - 44, 9, 6, '#ffdf6b'); } if (en === 'flor') { for (let q = 0; q < 4; q++) { const Z = X + rn() * 30; r(Z, y - 3, 1, 5, '#3f8f45'); r(Z - 1, y - 5, 3, 2, ['#ff4f6d', '#fff', '#ffd23f'][q % 3]); } }
      if (en === 'junco') for (let q = 0; q < 5; q++) { r(X + q * 3, y - 14 - rn() * 10, 1, 24, '#3a5a35'); r(X + q * 3 - 1, y - 16, 2, 5, '#7d5630'); } if (en === 'cupim') { el(X, y - 3, 7, 11, '#a35a35'); r(X + 24, y - 26, 3, 27, '#6d4a3a'); el(X + 25, y - 28, 13, 5, '#7a8a3a'); }
      if (en === 'cacto') { r(X, y - 30, 5, 31, '#4f8a5a'); r(X - 6, y - 20, 3, 10, '#4f8a5a'); r(X - 6, y - 12, 7, 3, '#4f8a5a'); r(X + 8, y - 24, 3, 9, '#4f8a5a'); r(X + 4, y - 17, 6, 3, '#4f8a5a'); } if (en === 'vitoria') { el(X, y + 22, 13, 3, '#4fae6a'); r(X + 2, y + 17, 4, 3, '#ffb3c8'); }
      if (en === 'cristal') for (let q = 0; q < 3; q++) { const h = 12 + rn() * 20; for (let z = 0; z < h; z++) r(X + q * 7 - (z / h) * 3, y - h + z, (z / h) * 6, 1, q % 2 ? '#8f7ae0' : '#6fd0e8'); } if (en === 'pinho') { r(X, y - 38, 4, 39, '#5a4a4a'); for (let q = 0; q < 3; q++) el(X + 2, y - 40 + q * 6, 15 - q * 4, 3, '#44614f'); }
      if (en === 'cana') for (let q = 0; q < 9; q++) { const h = 24 + rn() * 14; r(X + q * 4, y - h, 2, h, q % 2 ? '#5f6b33' : '#4a5529'); r(X + q * 4 - 3, y - h, 7, 1, '#7a8a3a'); } if (en === 'lava') { el(X, y + 16, 14, 3, '#ff8a3d'); el(X, y + 16, 9, 1, '#ffe27a'); el(X + 26, y - 4, 9, 9, '#33121f'); }
    }
    return cache[k] = c;
  }
  return { itemU, bichoU, heroiU, bicho, heroi: heroiC, fundo, PELE, CAB, N };
})();
