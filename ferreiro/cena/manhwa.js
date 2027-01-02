/* MANHWA: toca uma cena como página de manhwa. Uma tira vertical com 1000 de largura; a câmera desce por ela no ritmo das falas.
   As páginas ficam em PAGINAS (paginas.js). Aqui está só o motor: montagem, câmera, quadros, balões, sons escritos e relógio.
   Quadro: { h altura, vao espaço antes, inc: [cima, baixo] inclinação, m margem, vem entrada, vaza quanto a figura sai por cima, cam(s, f) camadas,
     falas: [[tipo, x, y, texto, rabicho [x, y], espera antes]], sfx: [[s, texto, x, y, tamanho, giro, cor, dura]], som: [[s, 'M'|'S'|'C', nome]], treme: [[s, força]], clarao: [s],
     papel: cor do fundo, dura: tempo mínimo, cauda: tempo depois da última fala, colado: entra sem esperar a câmera, foco: [desvio y, zoom] }
   s é o tempo desde a entrada do quadro; f são os instantes das falas dele. Nada depende do relógio: o mesmo instante dá sempre a mesma imagem. */
const MANHWA = window.MANHWA = (() => {
  const calmo = PALCO.calmo, lim = v => Math.max(0, Math.min(1, v)), sv = p => p * p * (3 - 2 * p), fx = (t, a, b) => sv(lim((t - a) / (b - a))), mis = (a, b, p) => a + (b - a) * p, sai = p => 1 - (1 - lim(p)) ** 3, mola = p => p >= 1 ? 1 : 1 - Math.exp(-6 * p) * Math.cos(9 * p);
  const acaso = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const SANS = '"Alegreya Sans",system-ui,sans-serif', GRITO = '"Bangers",Impact,sans-serif';
  let raiz, tela, c, barra, voz, pula, W, H, D, k, X0, AV, P = {}, I = {}, QD = [], MARCAS = [], FIM = 0, t = 0, on = false, vivo = false, ult = 0, somI = 0, AUDIO = [], fim = null, nome = '', dito = -1, FL = [];

  /* ---------- montagem: as falas dão o tempo, as alturas dão o lugar ---------- */
  const leitura = tx => Math.max(1.5, .95 + tx.length * .062);
  function monta(L) {
    let y = 0, a = 0; QD = []; AUDIO = []; FL = []; MARCAS = [0]; let antes = null;
    for (const d of L) {
      const q = { inc: [0, 0], m: 0, vao: 60, vem: 'esq', cauda: .7, dura: 0, falas: [], sfx: [], som: [], treme: [], clarao: [], ...d }; y += q.vao; q.y = y; q.t = a + (q.atraso || 0); const [i, j] = q.inc, x0 = q.m, x1 = 1000 - q.m; q.p = [[x0, y - i], [x1, y + i], [x1, y + q.h + j], [x0, y + q.h - j]];
      let s = q.primeira ?? .55; q.f = []; for (const f of q.falas) { s += f[5] || 0; q.f.push(s); const g = { t: q.t + s, tipo: f[0], x: f[1], y: y + f[2], tx: f[3], rab: f[4] && [f[4][0], y + f[4][1]], q }; FL.push(g); MARCAS.push(g.t); s += leitura(f[3]); }
      const d0 = Math.max(q.dura, q.falas.length ? s + q.cauda - .7 : 0); a = q.t + d0; q.ate = a + .5; if (!q.falas.length || (q.primeira || 0) > 1) MARCAS.push(q.t); if (q.fimq) q.ate = q.t + q.fimq; for (const [w, m, n] of q.som) AUDIO.push([q.t + w, m, n]); q.antes = antes; antes = q; y += q.h; QD.push(q);
    }
    AUDIO.sort((a, b) => a[0] - b[0]); MARCAS = [...new Set(MARCAS)].sort((a, b) => a - b); FIM = a;
  }
  const caixa = p => { const x = p.map(a => a[0]), y = p.map(a => a[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
  function mede() { W = innerWidth; H = innerHeight; D = Math.min(1.75, devicePixelRatio || 1); tela.width = W * D; tela.height = H * D; const w = Math.min(W, H * .64); k = w / 1000; X0 = (W - w) / 2; AV = H / k; for (const q of QD) q.feito = null; }
  const traca = (g, p) => { g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); };
  const cor = (a, b, p) => { const n = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = n(a), B = n(b); return `rgb(${A.map((v, i) => Math.round(mis(v, B[i], p)))})`; };
  function papel() { let a = '#0b0609', b = a, s = 0; for (const q of QD) { if (q.t > t) break; if (q.papel) { a = b; b = q.papel; s = q.t; } } return cor(a, b, lim((t - s) / .9)); }
  /* a câmera vai para o quadro da vez; tela alta desce um pouco o olhar, para não sobrar vazio embaixo */
  function camera() { let y = 0, z = 1, cheio = false, antes = null; for (const q of QD) { const s = t - q.t; if (s < -.3) break; const f = q.foco || [0, 1], d = q.camDura || .85, p = q.tudo || antes?.tudo ? +(s >= 0) : sv(lim((s + .3) / d)), a = q.colado ? 0 : p; const alvo = q.y + q.h / 2 + f[0]; if (q === QD[0]) { y = Math.max(alvo - Math.max(0, AV - 1600) * .42, Math.min(AV * .37, q.h * .75)); z = f[1]; } else { y = mis(y, alvo - (q.tudo ? 0 : Math.max(0, AV - 1600) * .42), a); z = mis(z, f[1], a); } if (s >= 0) cheio = q.tudo ? q : false; antes = q; } return [y, z, cheio]; }

  /* ---------- quadros ---------- */
  /* retrato recortado (fig) ou desenho inteiro (img). x e y dizem que ponto dele fica no meio do quadro; z é a altura em relação ao quadro.
     cinza tira a cor, tom multiplica por uma cor, luz: [cor, lado -1 ou 1, força] acende um lado. Tudo por composição, que funciona em qualquer navegador */
  let copo;
  function pinta(g, o, w, h) {
    const i = I[o.img || o.fig], ra = i.naturalWidth / i.naturalHeight, fig = !!o.fig, z = fig ? h * (o.z || 1) * (1 + (calmo ? 0 : .003 * Math.sin(t * 1.7))) : Math.max(h, w / ra) * Math.max(1.02, o.z || 1), iw = z * ra, dx = fig ? w / 2 - (o.x ?? .5) * iw : Math.min(0, Math.max(w - iw, w / 2 - (o.x ?? .5) * iw)), dy = fig ? Math.max(h - z, h / 2 - (o.y ?? .3) * z) : Math.min(0, Math.max(h - z, h / 2 - (o.y ?? .5) * z));
    const cor = o.cinza || o.tom || o.luz || o.claro > 1 || (fig && (o.claro ?? 1) < 1); if (!cor) { g.drawImage(i, dx, dy, iw, z); if ((o.claro ?? 1) < 1) { g.fillStyle = `rgba(5,3,8,${1 - o.claro})`; g.fillRect(0, 0, w, h); } return; }
    copo ||= document.createElement('canvas'); if (copo.width !== w || copo.height !== h) { copo.width = w; copo.height = h; } const f = copo.getContext('2d'), cobre = (modo, c1, a) => { f.globalCompositeOperation = modo; f.globalAlpha = a; f.fillStyle = c1; f.fillRect(0, 0, w, h); f.globalAlpha = 1; }; f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, w, h); f.drawImage(i, dx, dy, iw, z);
    if (o.claro > 1) { const v = Math.round(255 * (1 - 1 / o.claro)); cobre('color-dodge', `rgb(${v},${v},${v})`, 1); } if (o.cinza) cobre('saturation', '#808080', o.cinza); if (o.tom) cobre('multiply', o.tom, 1); if ((o.claro ?? 1) < 1) cobre('source-over', '#050308', 1 - o.claro); if (o.luz) { const [c1, lado, a] = o.luz, r = f.createLinearGradient(lado < 0 ? 0 : w, 0, lado < 0 ? w * .62 : w * .38, h * .2); r.addColorStop(0, c1); r.addColorStop(1, 'transparent'); cobre('lighter', r, a); }
    f.globalCompositeOperation = 'destination-in'; f.drawImage(i, dx, dy, iw, z); g.drawImage(copo, 0, 0);
  }
  /* cada quadro guarda a última imagem pronta: só o que está na vez trabalha */
  function atualiza(q) {
    const s = Math.min(t, q.ate) - q.t; if (q.feito === s && q.tela) return; const [x0, y0, x1, y1] = caixa(q.p), topo = q.vaza || 0, e = k * D, w = Math.round((x1 - x0) * e), h = Math.round((y1 - y0 + topo) * e);
    for (const n of ['tela', 'solta']) { if (n === 'solta' && !topo) continue; const g = q[n] ||= document.createElement('canvas'); if (g.width !== w || g.height !== h) { g.width = w; g.height = h; } }
    const g = q.tela.getContext('2d'); g.clearRect(0, 0, w, h);
    for (const o of q.cam(s, q.f)) {
      if (o.img || o.fig) { pinta(g, o, w, h); if (topo && o.fig) { const f = q.solta.getContext('2d'); f.clearRect(0, 0, w, h); pinta(f, o, w, h); const d = f.createLinearGradient(0, 0, 0, 40 * e); d.addColorStop(0, '#000'); d.addColorStop(1, 'transparent'); f.globalCompositeOperation = 'destination-out'; f.fillStyle = d; f.fillRect(0, 0, w, 40 * e); f.globalCompositeOperation = 'source-over'; } continue; }
      const v = P[o.q]; if (v.tela.width !== w || v.tela.height !== h) { v.tela.width = w; v.tela.height = h; } const oo = { px: Math.sin(t * .5) * .003, py: Math.sin(t * .8) * .002, ...o, t };
      v.pinta(oo); g.save(); if (o.corte != null) { const y = mis(-.3, 1.1, o.corte); g.beginPath(); g.moveTo(0, y * h); g.lineTo(w, (y + .28) * h); g.lineTo(w, h * 2); g.lineTo(0, h * 2); g.clip(); } g.drawImage(v.tela, 0, 0); g.restore();
      if (o.corte > 0 && o.corte < 1) { const y = mis(-.3, 1.1, o.corte); g.strokeStyle = '#fff6e2'; g.lineWidth = w * .016; g.shadowColor = '#ff9a3a'; g.shadowBlur = w * .06; g.beginPath(); g.moveTo(-9, y * h); g.lineTo(w + 9, (y + .28) * h); g.stroke(); g.shadowBlur = 0; }
      if (topo) { const f = q.solta.getContext('2d'); f.clearRect(0, 0, w, h); v.pinta({ ...oo, so: 1 }); f.drawImage(v.tela, 0, 0); const d = f.createLinearGradient(0, 0, 0, 60 * e); d.addColorStop(0, '#000'); d.addColorStop(1, 'transparent'); f.globalCompositeOperation = 'destination-out'; f.fillStyle = d; f.fillRect(0, 0, w, 60 * e); f.globalCompositeOperation = 'source-over'; } }
    q.feito = s;
  }
  /* porta e fecha: o contorno do quadro abre e fecha de verdade */
  function forma(q, s) { if (q.vem !== 'porta' && q.vem !== 'fecha') return q.p; const a = q.vem === 'porta' ? mis(.012, 1, sai((s - .25) / 2.3)) * lim(s / .15) : 1 - fx(s, .5, 3.42), m = 500; return q.p.map(([x, y]) => [m + (x - m) * a, y]); }
  function quadro(q) {
    const s = t - q.t; if (s < 0 || q.quebra && s > q.quebra + 2.4) return; const p = forma(q, s), [x0, y0, x1, y1] = caixa(q.p), topo = q.vaza || 0; if (p[1][0] - p[0][0] < 3) return; atualiza(q);
    c.save(); let a = 1; const e = sai(s / .38), my = (y0 + y1) / 2;
    if (q.vem === 'esq') c.translate(-1100 * (1 - e), 0); if (q.vem === 'dir') c.translate(1100 * (1 - e), 0); if (q.vem === 'cima') { c.translate(0, -260 * (1 - e)); a = lim(s / .2); } if (q.vem === 'soco') { const z = calmo ? 1 : mis(1.45, 1, mola(s / .55)); c.translate(500, my); c.scale(z, z); c.translate(-500, -my); } if (q.vem === 'sonho') a = fx(s, 0, .7);
    c.globalAlpha = a;
    if (q.quebra && s >= q.quebra) { cacos(q, s - q.quebra); c.restore(); return; }
    if (q.vem === 'porta' || q.vem === 'fecha') { const w = p[1][0] - p[0][0]; c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(500, my, w * .2, 500, my, w * .5 + 420); g.addColorStop(0, 'rgba(255,170,80,.5)'); g.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = g; c.fillRect(-200, y0 - 400, 1400, y1 - y0 + 800); c.restore(); }
    c.save(); traca(c, p); c.clip(); c.drawImage(q.tela, x0, y0 - topo, x1 - x0, y1 - y0 + topo); if (q.linhas) linhas(q, s, x0, y0, x1, y1); if (q.quebra) racha(q, s); c.restore();
    if (!q.sem) { c.lineJoin = 'miter'; c.lineWidth = q.claro ? 16 : 13; c.strokeStyle = q.claro ? '#fffaf0' : '#050305'; traca(c, p); c.stroke(); if (!q.claro) { c.lineWidth = 3; c.strokeStyle = '#f3e3cf66'; c.stroke(); } }
    if (topo) { const f = q.p; c.save(); traca(c, [[x0 - 9, y0 - topo - 9], [x1 + 9, y0 - topo - 9], [f[1][0] + 9, f[1][1] + 8], [f[0][0] - 9, f[0][1] + 8]]); c.clip(); c.drawImage(q.solta, x0, y0 - topo, x1 - x0, y1 - y0 + topo); c.restore(); }
    c.restore();
  }
  /* linhas de velocidade: trocam 12 vezes por segundo, como desenho feito à mão */
  function linhas(q, s, x0, y0, x1, y1) { const F = q.linhas, n = calmo ? 0 : Math.floor(s * 12), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 - 60, R = Math.hypot(x1 - x0, y1 - y0) / 2 + 60; c.save(); c.fillStyle = F[2]; c.globalAlpha *= F[0] * lim(s / .15); for (let i = 0; i < 84; i++) { const a = i / 84 * 6.283 + acaso(i + n * 7) * .06, r = R * (F[1] + .36 + acaso(i * 3 + n * 13) * .3), l = .004 + acaso(i * 5 + n) * .014; c.beginPath(); c.moveTo(cx + Math.cos(a) * r * .82, cy + Math.sin(a) * r); c.lineTo(cx + Math.cos(a - l) * R * 1.3, cy + Math.sin(a - l) * R * 1.3); c.lineTo(cx + Math.cos(a + l) * R * 1.3, cy + Math.sin(a + l) * R * 1.3); c.fill(); } c.restore(); }
  /* o quadro racha e cai em cacos em volta do ponto da pancada */
  const RAIO = [0, 150, 380, 1200], NS = 11, imp = q => [520, q.y + q.h * .47], vert = (q, r, i) => { i = (i + NS) % NS; const a = i / NS * 6.283 + (acaso(i + r * 17) - .5) * .4, d = RAIO[r] * (r === 3 ? 1 : .8 + acaso(i * 3 + r) * .45), m = imp(q); return [m[0] + Math.cos(a) * d, m[1] + Math.sin(a) * d]; };
  function racha(q, s) { const n = lim((s - q.quebra + 1.3) / 1.1); if (n <= 0) return; const O = imp(q); for (const [w, cr] of [[13, '#05060c'], [4, '#eaf2ff']]) { c.strokeStyle = cr; c.lineWidth = w; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < NS; i++) { const m = lim(n * 3 - acaso(i)); if (m <= 0) continue; c.moveTo(...O); let u = O; for (let r = 1; r < 4; r++) { const v = vert(q, r, i), f = lim(m * 1.6 - (r - 1) * .5); if (f <= 0) break; c.lineTo(mis(u[0], v[0], f), mis(u[1], v[1], f)); u = v; } } if (n > .6) for (let i = 0; i < NS; i++) for (const r of [1, 2]) if (acaso(i * 9 + r) < (n - .6) * 2.5) { c.moveTo(...vert(q, r, i)); c.lineTo(...vert(q, r, i + 1)); } c.stroke(); } }
  function cacos(q, s) { const [x0, y0, x1, y1] = caixa(q.p), O = imp(q); for (let r = 2; r >= 0; r--) for (let i = 0; i < NS; i++) { const f = r ? [vert(q, r, i), vert(q, r, i + 1), vert(q, r + 1, i + 1), vert(q, r + 1, i)] : [O, vert(q, 1, i), vert(q, 1, i + 1)], m = r === 2 ? [mis(f[0][0], f[2][0], .35), mis(f[0][1], f[2][1], .35)] : [f.reduce((a, b) => a + b[0], 0) / f.length, f.reduce((a, b) => a + b[1], 0) / f.length], e = Math.max(0, s - acaso(i * 7 + r * 3) * .28 - (2 - r) * .04), dx = (m[0] - O[0]) * .9 * e, dy = -120 * e + 1500 * e * e;
      c.save(); c.translate(m[0] + dx, m[1] + dy); c.rotate((acaso(i + r * 31) - .5) * 3.4 * e); const z = 1 + (acaso(i * 13 + r) - .3) * .5 * e; c.scale(z, z); c.translate(-m[0], -m[1]); traca(c, f); c.save(); c.clip(); traca(c, q.p); c.clip(); c.drawImage(q.tela, x0, y0, x1 - x0, y1 - y0); c.fillStyle = `rgba(210,228,255,${.28 * acaso(i + r * 5) * Math.max(0, 1 - s)})`; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.restore(); c.save(); traca(c, q.p); c.clip(); traca(c, f); c.strokeStyle = '#dfe9ffaa'; c.lineWidth = 4; c.stroke(); c.restore(); c.restore(); } }

  /* ---------- balões e sons escritos ---------- */
  const fonte = (n, f, w = 800, e = '') => `${e} ${w} ${n}px ${f}`;
  /* quebra o texto em linhas de tamanho parecido, sem palavra sozinha no fim */
  function linhasDe(tx, max) { const pal = tx.split(' '), faz = m => { const L = []; let l = ''; for (const p of pal) { const n = l ? l + ' ' + p : p; if (c.measureText(n).width > m && l) { L.push(l); l = p; } else l = n; } L.push(l); return L; }; let L = faz(max); const n = L.length; if (n > 1) for (let m = max * .95; m > max * .45; m *= .95) { const N = faz(m); if (N.length > n) break; L = N; } return L; }
  const LARG = { caixa: 560, fala: 430, cochicho: 430, grito: 700, baixo: 640, sonho: 600 }, TAM = { caixa: 54, fala: 56, cochicho: 50, grito: 112, baixo: 78, sonho: 66 };
  function balao(f) {
    const s = t - f.t; if (s < 0) return; const { tipo, x, y, rab } = f, n = TAM[tipo]; c.save(); c.font = tipo === 'grito' ? fonte(n, GRITO, 400) : fonte(n, SANS, 800, tipo === 'sonho' || tipo === 'baixo' || tipo === 'cochicho' ? 'italic' : ''); const L = f.L && f.k === k ? f.L : (f.k = k, f.L = linhasDe(f.tx, LARG[tipo])), al = n * 1.08, w = Math.max(...L.map(l => c.measureText(l).width)), h = L.length * al;
    const z = calmo || ['baixo', 'sonho', 'caixa'].includes(tipo) ? 1 : mis(.3, 1, mola(s / .4)), a = tipo === 'baixo' ? fx(s, 0, .9) : lim(s / .16), fala = tipo === 'fala' || tipo === 'cochicho'; const rx = w / 2 * 1.2 + 34, ry = h / 2 * 1.28 + 30, xx = fala ? Math.max(rx + 14, Math.min(986 - rx, x)) : tipo === 'caixa' ? Math.max(w / 2 + 44, Math.min(956 - w / 2, x)) : x; c.globalAlpha = a; c.translate(xx, y); c.scale(z, z); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; let tinta = '#140b10';
    if (tipo === 'caixa') { c.fillStyle = '#0b0609'; c.strokeStyle = '#f3e3cf'; c.lineWidth = 4; c.beginPath(); c.rect(-w / 2 - 30, -h / 2 - 20, w + 60, h + 38); c.fill(); c.stroke(); tinta = '#fbeedd'; }
    if (fala) { const ux = rab ? rab[0] - xx : 0, uy = rab ? rab[1] - y : 0, d0 = Math.hypot(ux, uy) || 1, borda = 1 / Math.hypot(ux / d0 / rx, uy / d0 / ry), d = Math.min(d0, borda + 78), vx = ux / d0 * d, vy = uy / d0 * d, ax = -vy / d * 34, ay = vx / d * 34, bx = vx / d * rx * .35, by = vy / d * ry * .5, rabo = () => { c.beginPath(); c.moveTo(bx + ax, by + ay); c.quadraticCurveTo(vx * .6 + ax * .3, vy * .6, vx, vy); c.quadraticCurveTo(vx * .55 - ax * .8, vy * .55, bx - ax, by - ay); }, corpo = () => { c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 7); }; c.strokeStyle = '#0a0507'; c.lineWidth = tipo === 'cochicho' ? 8 : 11; if (tipo === 'cochicho') c.setLineDash([20, 14]); corpo(); c.stroke(); if (rab) { rabo(); c.stroke(); } c.setLineDash([]); c.fillStyle = tipo === 'cochicho' ? '#e4e8f0' : '#fffdf8'; corpo(); c.fill(); if (rab) { rabo(); c.fill(); } }
    if (tipo === 'grito') { const m = calmo ? 0 : Math.floor(s * 12) % 3; c.beginPath(); for (let i = 0; i < 44; i++) { const g = i / 44 * 6.283, r = i % 2 ? 1 : 1.22 + acaso(i + m * 50) * .3; c[i ? 'lineTo' : 'moveTo'](Math.cos(g) * (w / 2 + 58) * r, Math.sin(g) * (h / 2 + 62) * r); } c.closePath(); c.fillStyle = '#fffdf8'; c.strokeStyle = '#0a0507'; c.lineWidth = 12; c.stroke(); c.fill(); tinta = '#b3121d'; }
    if (tipo === 'sonho') { c.strokeStyle = '#fffaf0'; c.lineWidth = 24; L.forEach((l, i) => c.strokeText(l, 0, (i - (L.length - 1) / 2) * al)); tinta = '#4a2f1c'; }
    if (tipo === 'baixo') tinta = '#dfe6f2'; c.fillStyle = tinta; L.forEach((l, i) => c.fillText(l, 0, (i - (L.length - 1) / 2) * al + n * .04)); c.restore();
  }
  function onoma([t0, tx, x, y, n, g, cr = '#fff1dd', dura = 99], q) { const s = t - q.t - t0; if (s < 0 || s > dura) return; c.save(); c.translate(x, q.y + y); c.rotate(g * Math.PI / 180); const z = calmo ? 1 : mis(2.1, 1, sai(s / .13)); c.scale(z, z); c.transform(1, 0, -.12, 1, 0, 0); c.globalAlpha = lim(s / .05); c.font = `400 ${n}px ${GRITO}`; c.textBaseline = 'middle'; c.lineJoin = 'miter'; c.miterLimit = 3; let px = -c.measureText(tx).width * .52; [...tx].forEach((l, i) => { const lw = c.measureText(l).width * 1.04, b = calmo ? 0 : Math.max(0, 1 - s / .5); c.save(); c.translate(px + (acaso(i + Math.floor(s * 24)) - .5) * 22 * b, (acaso(i * 5 + n) - .5) * n * .16); c.rotate((acaso(i * 7 + n) - .5) * .14); c.strokeStyle = '#0a0507'; c.lineWidth = n * .17; c.strokeText(l, 0, 0); c.fillStyle = cr; c.fillText(l, 0, 0); c.restore(); px += lw; }); c.restore(); }

  function desenha() {
    const [y, z, cheio] = camera(); let tx = 0, ty = 0; if (!calmo) for (const q of QD) for (const [s, f] of q.treme) { const d = t - q.t - s; if (d >= 0 && d < .5) { const p = f * (1 - d / .5) ** 2; tx += Math.sin(d * 91) * p; ty += Math.cos(d * 77) * p; } }
    c.setTransform(D, 0, 0, D, 0, 0); c.fillStyle = papel(); c.fillRect(0, 0, W, H); c.save(); c.translate(X0 + tx * k, ty * k); if (W > 1000 * k + 4) { c.beginPath(); c.rect(-40 * k, -H, 1080 * k, H * 3); c.clip(); } c.translate(500 * k, H / 2); c.scale(k * z, k * z); c.translate(-500, -y);
    const lo = y - AV / 2 / z - 200, hi = y + AV / 2 / z + 200; for (const q of [...QD].sort((a, b) => (b.atras || 0) - (a.atras || 0))) { if (cheio ? q !== cheio : q.tudo) continue; const [, a, , b] = caixa(q.p); if (b > lo && a < hi + (q.quebra ? 900 : 0)) quadro(q); else if (b < lo - 1500 && q.tela) { q.tela = q.solta = q.feito = null; } }
    if (!cheio) { for (const q of QD) if (t >= q.t && q.y + q.h > lo && q.y < hi) for (const f of q.sfx) onoma(f, q); for (const f of FL) if (f.y > lo && f.y < hi) balao(f); } c.restore();
    for (const q of QD) { if (q.brasas && t >= q.t && t < q.ate) { const n = q.brasas(t - q.t); if (n) PALCO.brasas(c, W, H, t, n, n > 60 ? 1.7 : 1); } for (const s of q.clarao) { const a = 1 - (t - q.t - s) / .28; if (a > 0 && a <= 1) { c.fillStyle = `rgba(255,240,222,${a * .95})`; c.fillRect(0, 0, W, H); } } }
    if (t > FIM - .8) { c.fillStyle = `rgba(5,2,4,${fx(t, FIM - .8, FIM - .05)})`; c.fillRect(0, 0, W, H); }
  }

  /* ---------- relógio ---------- */
  function palco() {
    raiz = document.createElement('div'); raiz.className = 'cena'; raiz.hidden = true; raiz.innerHTML = '<canvas class="mh-tela"></canvas><button class="mh-toque" aria-label="Avançar"></button><p class="mh-voz" aria-live="polite"></p><div class="mh-fio"><i></i></div><button class="mh-pula">Pular</button>'; document.body.append(raiz);
    tela = raiz.querySelector('canvas'); c = tela.getContext('2d'); barra = raiz.querySelector('i'); voz = raiz.querySelector('.mh-voz'); pula = raiz.querySelector('.mh-pula'); raiz.querySelector('.mh-toque').onclick = adianta; raiz.addEventListener('keydown', e => { if (e.repeat && (e.key === ' ' || e.key === 'Enter')) e.preventDefault(); }); /* tecla segurada conta uma vez só */
    addEventListener('keydown', e => { if (e.key === 'Escape' && on) { e.preventDefault(); e.stopImmediatePropagation(); acaba(); } }, true); pula.onclick = acaba; addEventListener('resize', () => { if (vivo) mede(); });
  }
  function adianta() { if (!on || t < 1.6 /* toque ou espaço que sobrou da luta não come a abertura */ || FL.some(f => t >= f.t && t < f.t + .45)) return; /* fala que acabou de aparecer não some por toque apressado */ const p = MARCAS.find(m => m > t + .12); t = p == null ? Math.max(t, FIM - .8) : p + .001; /* do que foi pulado, só a última música conta */ let u = null; while (somI < AUDIO.length && AUDIO[somI][0] < t - .3) { const e = AUDIO[somI++]; if (e[1] !== 'S') u = e; } if (u) soa(u); }
  const soa = ([, m, n]) => m === 'M' ? TRILHA.musica(n) : m === 'C' ? TRILHA.cala(n) : TRILHA.som(n);
  function acaba() { if (!on) return; on = vivo = false; TRILHA.cala(1.4); raiz.hidden = true; for (const n in P) { P[n].solta(); } P = {}; for (const q of QD) q.tela = q.solta = null; const f = fim; fim = null; f?.(); }
  function roda(a) { if (!vivo) return; requestAnimationFrame(roda); const dt = Math.min(.05, (a - ult) / 1000 || 0); ult = a; if (document.hidden) return; t += dt; while (somI < AUDIO.length && t >= AUDIO[somI][0]) soa(AUDIO[somI++]); let i = -1; FL.forEach((f, n) => { if (t >= f.t) i = n; }); if (i !== dito) { dito = i; voz.textContent = i < 0 ? '' : FL[i].tx; } barra.style.width = t / FIM * 100 + '%'; if (t >= FIM) return acaba(); desenha(); }
  async function prepara(n, o) {
    if (!raiz) palco(); nome = n; const pg = PAGINAS[n], L = pg.quadros(o); monta(L); /* desenhos e rostos usados são descobertos perguntando a cada quadro */ const usa = new Set(), viva = new Set(); for (const q of QD) for (const x of [0, .7, 1.5, 3, 6]) for (const o of q.cam(x, q.f)) o.q ? viva.add(o.q) : usa.add(o.img || o.fig); const img = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error(s)); i.src = s; });
    const novos = {}; try { await Promise.all([...[...viva].map(async q => { novos[q] = await PALCO.cria(CENA.Q[q]); }), ...[...usa].map(async i => { I[i] ||= await img(CENA.BASE + 'arte/' + i + '.webp'); }), Promise.race([Promise.all(['400 60px Bangers', '800 50px "Alegreya Sans"', 'italic 800 50px "Alegreya Sans"'].map(f => document.fonts.load(f))).catch(() => { }), new Promise(r => setTimeout(r, 3000))])]); } catch (e) { for (const q in novos) novos[q].solta(); throw e; } P = novos; raiz.hidden = false; mede();
  }
  return {
    tem: n => !!PAGINAS[n], adianta, pula: acaba, get on() { return on; }, get estado() { let i = 0; QD.forEach((q, n) => { if (t >= q.t) i = n; }); return { i, t, on, total: FIM, n: QD.length }; }, get falas() { return FL.map(f => [f.t, f.tx, f.q.id]); }, get quadros() { return QD.map(q => [q.id, q.t, q.ate]); },
    async toca(n, o = {}) { try { await prepara(n, o); } catch (e) { if (raiz) raiz.hidden = true; return false; } TRILHA.liga(); TRILHA.mudo(!!o.mudo); TRILHA.cala(.3); t = 0; somI = 0; dito = -1; on = vivo = true; ult = 0; desenha(); raiz.querySelector('.mh-toque').focus({ preventScroll: true }); requestAnimationFrame(roda); await new Promise(r => fim = r); return true; },
    /* para conferir imagem parada */
    async ve(n, x, o = {}) { if (nome !== n || !raiz || raiz.hidden) await prepara(n, o); on = false; t = x; desenha(); },
  };
})();
