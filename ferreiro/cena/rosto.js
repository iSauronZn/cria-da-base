/* ROSTO: olhos e boca se mexem separados, com quadros intermediários. Serve às cenas e às conversas do jogo.
   Folha de cada personagem: 5 colunas x 4 linhas. As 2 primeiras linhas são olhos, as 2 últimas são bocas; o 0 é o rosto da própria figura.
   Tudo é função do tempo: o mesmo instante dá sempre o mesmo rosto. */
const ROSTO = (() => {
  const O = { serio: 0, meio: 1, fechado: 2, triste: 3, tmeio: 4, tfechado: 5, choque: 6, leve: 7, frio: 8, choro: 8, lfechado: 9, ffechado: 10 }; /* o 8 é o olhar frio de Edric; nos outros é o olho cheio d'água */
  const B = { fecha: 0, pouco: 1, abre: 2, o: 3, sorri: 4, triste: 5, grito: 6, ri: 7, dentes: 8 };
  /* cada olhar pisca com a própria sobrancelha. Susto não pisca */
  const PALPEBRA = { serio: ['meio', 'fechado'], triste: ['tmeio', 'tfechado'], leve: [0, 'lfechado'], frio: [0, 'ffechado'], choro: [0, 'ffechado'] };
  const lim = v => Math.max(0, Math.min(1, v)), sv = p => p * p * (3 - 2 * p);
  /* pálpebra: desce em 80 ms, segura 50 ms, sobe em 150 ms. 0 aberta, 1 fechada */
  const DESCE = .08, SEGURA = .05, SOBE = .15;
  const palpebra = d => d < 0 || d > DESCE + SEGURA + SOBE ? 0 : d < DESCE ? sv(d / DESCE) : d < DESCE + SEGURA ? 1 : 1 - sv((d - DESCE - SEGURA) / SOBE);
  const fecha = (olhar, k) => { const a = O[olhar], q = PALPEBRA[olhar]; if (!q || k <= 0) return [a, a, 0]; const [m, f] = q; return !m ? [a, O[f], sv(k)] : k < .5 ? [a, O[m], sv(k * 2)] : [O[m], O[f], sv(k * 2 - 1)]; };
  /* fala: o texto vira uma fila de bocas, uma por som. m, b, p fecham; a, e abrem; o, u arredondam; pontuação é pausa */
  const guarda = {};
  function sons(tx, fecha = 'fecha') {
    const ch = tx + '|' + fecha; if (guarda[ch]) return guarda[ch]; const s = tx.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), f = []; let t = 0; const poe = (b, d) => { const u = f[f.length - 1]; if (u && u[1] === b) { t += d * .6; return; } f.push([t, b]); t += d; };
    for (let i = 0; i < s.length; i++) { const c = s[i]; if ('ae'.includes(c)) poe('abre', .125); else if ('ou'.includes(c)) poe('o', .125); else if (c === 'i') poe('pouco', .11); else if ('mbp'.includes(c)) poe(fecha, .075); else if ('.!?…'.includes(c)) poe(fecha, .34); else if (',;:'.includes(c)) poe(fecha, .22); else if (/[a-z]/.test(c) && !'aeiou'.includes(s[i + 1] || ' ')) poe('pouco', .06); else if (c === ' ') t += .025; }
    f.push([t, fecha]); f.dura = t; return guarda[ch] = f;
  }
  const PASSA = .07; /* tempo de uma boca virar a outra */
  const falando = (tx, d, fecha) => { const f = sons(tx, fecha); if (d < 0) return null; let i = f.length - 1; while (i > 0 && f[i][0] > d) i--; if (i === f.length - 1 && d - f[i][0] > PASSA) return null; const de = i ? f[i - 1][1] : fecha; return [B[de], B[f[i][1]], sv(lim((d - f[i][0]) / PASSA))]; };
  /* linha do tempo: [[instante, nome, duração da passagem]] */
  const trilho = (L, t) => { let i = L.length - 1; while (i > 0 && t < L[i][0]) i--; return [L[i ? i - 1 : 0][1], L[i][1], i ? sv(lim((t - L[i][0]) / (L[i][2] || .3))) : 1]; };
  /* r: { olhos, boca, pisca: [instantes], fala: [[instante, texto]], fica: instante em que fecha e não abre, longa: [fecha, abre] } */
  function em(t, r) {
    const [a, b, m] = trilho(r.olhos || [[0, 'serio']], t); let ol = [O[a], O[b], m]; const at = m > .5 ? b : a; let k = 0; for (const p of r.pisca || []) k = Math.max(k, palpebra(t - p)); if (r.fica != null) k = Math.max(k, sv(lim((t - r.fica) / (r.lento || .5)))); if (r.longa) k = Math.max(k, sv(lim((t - r.longa[0]) / .28)) * (1 - sv(lim((t - r.longa[1]) / .4)))); if (k) ol = fecha(at, k);
    const [c, d, n] = trilho(r.boca || [[0, 'fecha']], t); let bo = [B[c], B[d], n]; for (const [s, tx] of r.fala || []) { const f = falando(tx, t - s, n > .5 ? d : c); if (f) bo = f; } return { ol, bo };
  }
  /* humores das conversas do jogo */
  const HUMOR = { serio: ['serio', 'fecha'], leve: ['leve', 'sorri'], triste: ['triste', 'triste'], choque: ['choque', 'pouco'], frio: ['frio', 'fecha'], choro: ['choro', 'triste'] };
  /* piscadas sem ritmo de relógio, sempre as mesmas para o mesmo começo */
  const piscadas = (t, s = 1) => { let p = .9 + s % 1.3, i = 0; while (p + .7 < t) { i++; p += 2.3 + (Math.sin(i * 12.9 + s) * .5 + .5) * 2.6; } return [p, i % 4 === 2 ? p + .34 : 99]; };
  const conversa = (humor, t, tx, s) => { const [o, b] = HUMOR[humor] || HUMOR.serio; return em(t, { olhos: [[0, o]], boca: [[0, b]], pisca: piscadas(t, s), fala: tx ? [[.05, tx]] : [] }); };
  return { em, conversa, sons, O, B };
})();
