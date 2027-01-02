/* BONECOS: corpo inteiro desenhado uma vez por lado, animado por partes. Pernas inteiras giram no quadril, o resto só acompanha.
   Folhas em arte/<nome>.webp, medidas em MEDIDAS (feitas por cena/ferramentas/rostos/bonecos.py). Pés na origem, altura de 70 unidades.
   Quadros: f frente, l lado (olhando para a direita), c costas, p pronto para a luta, g golpe, kf e kl de joelhos.
   Folha <nome>-luta: p-<arma> e g-<arma>, com a arma desenhada nas mãos (feita por cena/ferramentas/rostos/armados.py). */
const BONECOS = (() => {
  const ALT = 70, folhas = {}, tela = (w, h) => { const k = document.createElement('canvas'); k.width = w; k.height = h; return k; };
  let M = {};
  function carrega(medidas) { M = medidas; for (const n in M) { const i = new Image(); folhas[n] = { i, ok: 0 }; i.onload = () => { folhas[n].ok = 1; }; i.src = 'arte/' + n + '.webp'; } }
  /* o quadro de lado sem as pernas, e a perna sozinha: clara (perto) e escura (longe) */
  function partes(S, m) {
    if (S.lado) return S.lado; const [x, y, w, h] = m.r, [a, b] = m.perna, x0 = Math.max(0, a - 3), lw = Math.min(w, b + 3) - x0, barra = m.corte > .76 ? m.corte : 0, yc = Math.round(h * (barra ? barra - .05 : .66)), lh = h - yc;
    const corpo = tela(w, h), k = corpo.getContext('2d'); k.drawImage(S.i, x, y, w, h, 0, 0, w, h); k.clearRect(x0, Math.round(h * (barra ? barra + .016 : .735)), lw, h);
    const perto = tela(lw, lh), p = perto.getContext('2d'); p.drawImage(S.i, x + x0, y + yc, lw, lh, 0, 0, lw, lh); /* com roupa comprida, o pedaço de barra que veio junto vira perna: senão a barra anda com o pé */ if (S.soLuz) p.clearRect(0, 0, lw, Math.round(h * (barra ? barra + .016 : .735)) - yc); else if (barra) { const b = Math.round(h * (barra + .018)) - yc; p.clearRect(0, 0, lw, b); p.drawImage(S.i, x + x0, y + yc + b, lw, 4, 0, 0, lw, b); }
    const longe = tela(lw, lh), g = longe.getContext('2d'); g.drawImage(perto, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(12,6,20,.5)'; g.fillRect(0, 0, lw, lh);
    return S.lado = { corpo, perto, longe, x0, yc, lw, lh };
  }
  /* Luz no corpo. A ideia (dar volume a um desenho chapado pela distância até a borda, mais o relevo do próprio traço) vem do sprite-gen,
     de Alex Kim (Apache 2.0); a conta aqui é nossa: em vez de mapa de normais e shader, duas folhas prontas, acesa pela direita e pela esquerda. */
  function relevo(S) {
    if (S.luz !== undefined) return S.luz; S.luz = null;
    try {
      const W = S.i.naturalWidth, H = S.i.naturalHeight, w = W >> 1, h = H >> 1, n = w * h, t = tela(w, h), x = t.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(S.i, 0, 0, w, h); const P = x.getImageData(0, 0, w, h).data, R = 13, d = new Float32Array(n), v = new Float32Array(n);
      for (let i = 0; i < n; i++) { d[i] = P[i * 4 + 3] > 128 ? 99 : 0; v[i] = (P[i * 4] * .3 + P[i * 4 + 1] * .59 + P[i * 4 + 2] * .11) / 255 * P[i * 4 + 3] / 255; }
      for (let y = 1; y < h; y++) for (let X = 1; X < w - 1; X++) { const i = y * w + X; d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.41, d[i - w + 1] + 1.41); } for (let y = h - 2; y >= 0; y--) for (let X = w - 2; X > 0; X--) { const i = y * w + X; d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.41, d[i + w - 1] + 1.41); }
      const borra = (a, q) => { const b = new Float32Array(n), o = new Float32Array(n), m = 2 * q + 1; for (let y = 0; y < h; y++) { let z = 0; for (let X = -q; X < w; X++) { if (X + q < w) z += a[y * w + X + q]; if (X - q - 1 >= 0) z -= a[y * w + X - q - 1]; if (X >= 0) b[y * w + X] = z / m; } } for (let X = 0; X < w; X++) { let z = 0; for (let y = -q; y < h; y++) { if (y + q < h) z += b[(y + q) * w + X]; if (y - q - 1 >= 0) z -= b[(y - q - 1) * w + X]; if (y >= 0) o[y * w + X] = z / m; } } return o; };
      let A = new Float32Array(n); for (let i = 0; i < n; i++) { const k = Math.min(1, d[i] / R); A[i] = R * .8 * Math.sqrt(1 - (1 - k) * (1 - k)); } A = borra(borra(A, 1), 1); const v1 = borra(v, 1), v2 = borra(v, 4); for (let i = 0; i < n; i++) A[i] += Math.tanh((v1[i] - v2[i]) * 3) * 1.6 * Math.min(1, d[i] / 3);
      const faz = lado => { const im = x.createImageData(w, h), D = im.data; for (let y = 1; y < h - 1; y++) for (let X = 1; X < w - 1; X++) { const i = y * w + X, j = i * 4, a = P[j + 3]; if (!a) continue; const gx = (A[i + 1] - A[i - 1]) / 2, gy = (A[i + w] - A[i - w]) / 2, q = Math.hypot(gx, gy, 1), z = (-gx * lado * .86 + gy * .4) / q; if (z > .06) { D[j] = 255; D[j + 1] = 206; D[j + 2] = 146; D[j + 3] = Math.min(1, (z - .06) * 1.25) * (.16 + .7 * Math.min(1, v1[i] * 1.7)) * a; } else if (z < -.04) { D[j] = 16; D[j + 1] = 6; D[j + 2] = 26; D[j + 3] = Math.min(1, (-z - .04) * 1.15) * .66 * a; } } x.putImageData(im, 0, 0); const g = tela(W, H), c = g.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(t, 0, 0, W, H); c.globalCompositeOperation = 'destination-in'; c.drawImage(S.i, 0, 0); return g; };
      S.luz = { r: { i: faz(1), soLuz: 1 }, l: { i: faz(-1), soLuz: 1 } };
    } catch (e) { S.luz = null; }
    return S.luz;
  }
  /* Bran sem a máscara tem a própria folha */
  const nome = k => k.boneco === 'bran' && k.mascara === 0 ? 'nu' : k.boneco, tem = k => k.boneco && folhas[nome(k)]?.ok;
  /* bichos: folha com duas poses de lado (em pé e no bote), viradas para a direita */
  function bicho(c, o, k) {
    const F = bichos[k.bicho] ||= (() => { const i = new Image(), f = { i }; i.onload = () => f.ok = 1; i.src = 'arte/' + k.bicho + '.webp'; return f; })(), m = MB[k.bicho] || { p: [0, 0, 260, 180], g: [264, 0, 300, 180] }, g = o.golpe || 0, a = g > .25 ? m.g : m.p, [x, y, w, h] = a, u = (k.alt || 46) / m.p[3], q = o.anda ? Math.abs(Math.sin(o.t * 9)) : 0;
    if (o.dor) c.rotate(-.16 * o.dor); if (o.anda) { c.translate(0, -q * 3); c.rotate((q - .5) * .06); } const r = 1 + Math.sin(o.t * 2.6) * .012; if (F.ok) { c.imageSmoothingQuality = 'high'; c.scale(u, u * r); c.drawImage(F.i, x, y, w, h, -w / 2, -h, w, h); } else { c.fillStyle = '#2a2328'; c.beginPath(); c.ellipse(0, -16, 24, 13, 0, 0, 7); c.ellipse(20, -26, 10, 8, 0, 0, 7); c.fill(); }
  }
  const bichos = {}; let MB = {};
  const mistura = (a, b, p) => a + (b - a) * p, suave = p => p * p * (3 - 2 * p);
  /* chamada com a origem nos pés, já virada e na escala do personagem; arma e escudo vêm de quem chama */
  /* o corpo; por cima dele, a mesma pose na folha de luz. o.lz: -1 (luz da esquerda) a 1 (da direita) */
  function desenha(c, o, k, arma, escudo) {
    const S = folhas[nome(k)]; corpo(c, o, k, arma, escudo, S); let z = (o.lz || 0) * (o.d === 'l' ? -1 : 1); if (Math.abs(z) < .08) return; const A = o.luta && !o.joelho && folhas[nome(k) + '-luta'], L = relevo(A?.ok && M[nome(k) + '-luta']['p-' + k.arma] ? A : S); if (!L) return;
    c.save(); c.globalAlpha *= Math.min(1, Math.abs(z)); corpo(c, o, k, () => { }, () => { }, z > 0 ? L.r : L.l, 1); c.restore();
  }
  function corpo(c, o, k, arma, escudo, S, soLuz) {
    const m = M[nome(k)], lado = o.d === 'l' || o.d === 'r', q = o.anda ? Math.sin(o.t * 11) : 0, u = ALT / 300, i = S.i;
    c.save(); c.imageSmoothingQuality = 'high'; if (o.dor) c.rotate(-.16 * o.dor);
    const quadro = (n, sx = 1, sy = 1) => { const a = m[n], [x, y, w, h] = a.r; c.save(); c.scale(u * sx, u * sy); c.drawImage(i, x, y, w, h, -a.x, -h, w, h); c.restore(); };
    /* respirar: pés e cabeça não mudam de forma; o peito enche e a cabeça só acompanha */
    const respira = (n, r) => { const a = m[n], [x, y, w, h] = a.r, N = 7, a0 = .25, a1 = .6, up = t => h * .011 * r * (t <= a0 ? 1 : t >= a1 ? 0 : suave((a1 - t) / (a1 - a0))), la = t => 1 + .02 * r * (t <= a0 || t >= a1 ? 0 : Math.sin((t - a0) / (a1 - a0) * Math.PI) ** 2); c.save(); c.scale(u, u); const F = [0]; for (let j = 0; j <= N; j++) F.push(a0 + (a1 - a0) * j / N); F.push(1); for (let j = F.length - 2; j >= 0; j--) { const p = Math.round(F[j] * h), q = Math.round(F[j + 1] * h), e = la((F[j] + F[j + 1]) / 2), ex = soLuz || j === F.length - 2 ? 0 : 1, d0 = p - h - up(F[j]), d1 = q - h - up(F[j + 1]); c.drawImage(i, x, y + p, w, q - p + ex, -a.x * e, d0, w * e, d1 - d0 + ex); } c.restore(); };
    const naMao = (px, py, f) => { c.save(); c.translate(px, py); f(); c.restore(); };
    if (o.joelho) {
      const n = lado ? 'kl' : 'kf'; if (m[n]) quadro(n, 1, 1 + Math.sin(o.t * 1.8) * .008);
      else { const a = m[lado ? 'l' : 'f'], [x, y, w, h] = a.r, y1 = Math.round(h * .7), b = h - y1, z = .42; c.scale(u, u); c.drawImage(i, x, y + y1, w, b, -a.x - w * .04, -b * z, w * 1.08, b * z); c.drawImage(i, x, y, w, y1 + 3, -a.x, -b * z - y1, w, y1 + 3); }
      c.restore(); return;
    }
    if (o.luta && (m.p || folhas[nome(k) + '-luta']?.ok && M[nome(k) + '-luta']['p-' + k.arma])) {
      const g = Math.min(1, o.golpe || 0);
      /* pose com a arma já desenhada nas mãos (folha <nome>-luta): guarda ou golpe, sem colar nada por cima */
      const A = folhas[nome(k) + '-luta'], ma = A?.ok && M[nome(k) + '-luta'];
      if (ma && ma['p-' + k.arma]) {
        const b = g > .32, n = (b ? 'g-' : 'p-') + k.arma, r = Math.sin(o.t * 2.4), F = soLuz ? S : A, a = ma[n], [x, y, w, h] = a.r;
        if (o.anda) c.rotate(.1); else if (o.guarda) c.rotate(-.05); if (g && !b) c.rotate(-.12 * suave(g)); else if (b) c.rotate(mistura(-.1, k.arma === 'lanca' ? .16 : .02, Math.min(1, (g - .32) / .4)));
        c.scale(u, u * (b ? 1 : 1 + r * .005)); c.drawImage(F.i, x, y, w, h, -a.x, -a.pe, w, h); c.restore(); return;
      }
      const bate = g > .32 && m.g, a = bate ? m.g : m.p, [, , , h] = a.r, resp = Math.sin(o.t * 2.4), p = suave(g), mao = a.maos || [a.r[2] * (bate ? .94 : .66), h * (bate ? .32 : .5)];
      const t = k.arma, longa = t === 'lanca' || t === 'forcado' || t === 'pa';
      let ang = longa ? (g ? mistura(1.15, 1.62, p) : o.guarda ? .5 : 1.15 + resp * .02) : g ? mistura(-1.15, 1.95, p) : o.guarda ? -.12 : .62 + resp * .03; if (t === 'arco') ang = 0;
      if (o.anda) c.rotate(.1); else if (o.guarda) c.rotate(-.05); if (g && !bate) c.rotate(-.08 * p);
      const mx = (mao[0] - a.x) * u, my = (mao[1] - h) * u - (bate ? 0 : resp * .5);
      bate ? quadro('g') : respira('p', resp); if (t) naMao(mx, my, () => arma(c, t, 0, 0, ang));
      /* os punhos por cima do cabo, para a mão segurar de verdade */
      if (t && a.maos && !soLuz) { const r = a.maos[2], [x, y, w] = a.r; c.save(); c.beginPath(); c.arc(mx, my, r * u, 0, 7); c.clip(); c.scale(u, u); c.drawImage(i, x, y, w, h, -a.x, -h - (bate ? 0 : resp * .5 / u), w, h); c.restore(); }
      if (k.escudo) naMao(mx + (o.guarda ? 8 : bate ? -19 : 5), my + (o.guarda ? 5 : bate ? 13 : 13), () => { c.scale(.78, .78); escudo(c, 0, 0, k.escudo); }); c.restore(); return;
    }
    let n = lado || o.luta ? 'l' : o.d === 'c' ? 'c' : 'f'; if (!m[n]) n = m.f ? 'f' : 'p'; const a = m[n], [x, y, w, h] = a.r, bob = o.anda ? Math.abs(Math.cos(o.t * 11)) * h * .02 : 0;
    /* arma na mão, atrás do corpo */
    if (k.arma && !k.costas && a.mao) { const comp = k.arma === 'lanca' || k.arma === 'forcado' || k.arma === 'pa', mx = (lado ? (a.mao[0] + a.mao[1]) / 2 : n === 'c' ? a.mao[0] + 9 : a.mao[1] - 9) - a.x; naMao(mx * u, (-h * .47 - bob) * u, () => arma(c, k.arma, 0, 0, comp ? .05 : Math.PI * (lado ? 1.12 : .94))); }
    if (!o.anda) { respira(n, Math.sin(o.t * 2.1)); c.restore(); return; }
    c.scale(u, u);
    if (n === 'l' && a.perna) {
      const L = partes(S, a), hx = L.x0 + L.lw / 2 - a.x, hy = -h * .36, passo = (img, f) => { const s = Math.sin(o.t * 11 + f), v = Math.cos(o.t * 11 + f); c.save(); c.translate(hx, hy - bob - Math.max(0, v) * h * .03); c.rotate(-s * (a.corte > .9 ? .05 : a.corte > .8 ? .24 : .4)); c.drawImage(img, -L.lw / 2, L.yc - h - hy); c.restore(); };
      passo(L.longe, Math.PI); passo(L.perto, 0); c.save(); c.translate(0, -bob); c.rotate(.035); c.drawImage(L.corpo, -a.x, -h); c.restore();
    } else {
      const y1 = Math.round(h * (a.corte || .74)), meio = Math.round(a.perna ? (a.perna[0] + a.perna[1]) / 2 : a.x), sobe = h * .045;
      if (n === 'l') c.rotate(q * .025); c.drawImage(i, x, y + y1 - 2, meio, h - y1 + 2, -a.x, y1 - 2 - h - Math.max(0, q) * sobe, meio, h - y1 + 2); c.drawImage(i, x + meio, y + y1 - 2, w - meio, h - y1 + 2, meio - a.x, y1 - 2 - h - Math.max(0, -q) * sobe, w - meio, h - y1 + 2);
      c.save(); c.translate(0, -bob); c.rotate(q * .012); c.drawImage(i, x, y, w, y1 + 2, -a.x, -h, w, y1 + 2); c.restore();
    }
    c.restore();
  }
  /* arma ou escudo desenhado: o punho fica na origem, a lâmina para cima */
  function peca(c, n) { const S = folhas.armas, a = S?.ok && M.armas.armas[n]; if (!a) return false; const [x, y, w, h] = a.r, u = a.alt / h; c.scale(u, u); c.imageSmoothingQuality = 'high'; c.drawImage(S.i, x, y, w, h, -w / 2, -h * (1 - a.punho), w, h); return true; }
  return { carrega, tem, desenha, bicho, mede: m => { MB = m; }, peca, folhas };
})();
