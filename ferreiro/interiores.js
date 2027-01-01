/* Lugares fechados: a sala inteira é uma pintura, e aqui fica o que o jogo precisa saber dela. Medidas em pontos da própria pintura; k diz o tamanho no mundo.
   piso: por onde se anda. mesas: [x, y, largura, altura] em elipse. tapa: caixas que não se atravessam. frente: o que fica na frente de quem está atrás ([y de corte, contornos]).
   Sala nova: uma pintura em arte/ e uma entrada aqui. Quem está dentro e o que se faz lá fica com a história. */
window.INTERIOR = (() => {
  const oval = (x, y, a, b) => Array.from({ length: 20 }, (_, i) => [x + Math.cos(i * .314) * a, y + Math.sin(i * .314) * b]), cx = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const mesa = (x, y) => [y, [oval(x - 11, y - 32, 78, 51), cx(x - 48, y, x - 20, y + 74), cx(x + 48, y - 8, x + 68, y + 20), oval(x - 91, y - 80, 24, 19), cx(x - 110, y - 76, x - 72, y - 32), oval(x + 74, y - 82, 25, 19), cx(x + 52, y - 78, x + 98, y - 30), oval(x - 95, y + 28, 24, 19), cx(x - 114, y + 32, x - 68, y + 82), oval(x + 87, y + 25, 26, 19), cx(x + 62, y + 30, x + 118, y + 88)]];
  const SALAS = {
    hospedaria: {
      img: 'arte/int-hospedaria.webp', w: 736, h: 824, k: .56, entra: [372, 728], sai: [306, 786, 134, 38], am: 'fogo', tm: 'casa', tom: '#ffe2c0',
      piso: [[78, 375], [45, 290], [150, 250], [175, 256], [235, 272], [350, 250], [372, 214], [440, 224], [414, 262], [440, 362], [668, 456], [726, 456], [726, 775], [440, 775], [440, 824], [306, 824], [306, 775], [12, 775], [12, 388]],
      mesas: [[197, 500, 134, 78], [515, 618, 134, 78], [312, 300, 46, 16]], tapa: [[10, 665, 128, 780], [604, 650, 736, 780]],
      frente: [[330, [[[416, 262], [490, 226], [728, 290], [728, 440], [690, 445], [672, 395], [465, 352], [446, 352]]]], mesa(197, 500), mesa(515, 618)],
      fogo: [[272, 236, 1]], luzes: [[272, 220, 330, 'rgba(255,140,60,.42)'], [186, 455, 120, 'rgba(255,190,100,.3)'], [504, 573, 120, 'rgba(255,190,100,.3)'], [410, 80, 90, 'rgba(255,220,150,.22)']],
    },
    guilda: { img: 'arte/int-guilda.webp' },
    estalagem: { img: 'arte/int-estalagem.webp' },
  };
  const fotos = {}, carrega = n => fotos[n] || (fotos[n] = new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => { delete fotos[n]; r(null); }; i.src = SALAS[n].img; }));
  const em = (P, x, y) => { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [c, e] = P[j]; if (b > y !== e > y && x < (c - a) * (y - b) / (e - b) + a) d = !d; } return d; };
  /* devolve o mapa pronto para J.monta, ou null se a pintura não carregou (aí o jogo segue como antes) */
  async function abre(n) {
    const s = SALAS[n], img = await carrega(n); if (!img) return null; const k = s.k, p = ([x, y]) => [x * k, y * k];
    const livre = (x, y) => em(s.piso, x, y) && !s.mesas.some(([a, b, c, d]) => ((x - a) / c) ** 2 + ((y - b) / d) ** 2 < 1) && !s.tapa.some(([a, b, c, d]) => x > a && x < c && y > b && y < d);
    const objs = s.frente.map(([y, C]) => ({ t: 'recorte', x: s.w * k / 2, y: y * k, P: C.map(q => q.map(p)) })); const [zx, zy, zw, zh] = s.sai;
    return { w: s.w * k, h: s.h * k, objs, gente: [], p, entra: p(s.entra), lugar: s.lugar, am: s.am, tm: s.tm, tom: s.tom, clima: 'poeira', nevoa: .08, grao: .04, fora: '#0b0709', fundo: 'vila', anda: (x, y) => livre(x / k, y / k), chao: (c, w, h) => { c.imageSmoothingQuality = 'high'; c.drawImage(img, 0, 0, w, h); },
      brilho: (c, T) => { for (const [x, y, t] of s.fogo) ARTE.chama(c, x * k, y * k, t, T); }, luzes: s.luzes.map(([x, y, r, c]) => ({ x: x * k, y: y * k, r: r * k, c })), zona: { x: zx * k, y: zy * k, w: zw * k, h: zh * k, sempre: 1 } };
  }
  /* lugar sem figura própria (porta, lareira): só o ponto de tocar */
  const ponto = (m, x, y, verbo, usar, raio = 62) => { const [a, b] = m.p([x, y]); m.objs.push({ t: 'ponto', x: a, y: b, blk: 0, nome: verbo, verbo, usar, raio }); };
  return { SALAS, abre, carrega, ponto };
})();
