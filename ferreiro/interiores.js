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
    guilda: {
      img: 'arte/int-guilda.webp', w: 1056, h: 1008, k: .56, entra: [525, 925], sai: [430, 972, 200, 36], am: 'fogo', tm: 'casa', tom: '#ffe6ca',
      piso: [[160, 372], [405, 372], [405, 388], [640, 388], [640, 372], [690, 372], [690, 455], [905, 455], [925, 480], [1000, 660], [960, 955], [630, 955], [630, 1008], [430, 1008], [430, 955], [75, 955], [90, 640], [130, 480]],
      mesas: [], tapa: [[90, 486, 420, 645], [50, 672, 412, 885], [650, 486, 945, 645], [658, 672, 985, 885]],
      frente: [[456, [[[694, 305], [735, 288], [752, 345], [915, 347], [912, 446], [710, 446], [694, 400]]]], [645, [[[108, 582], [130, 530], [360, 530], [360, 640], [108, 640]]]], [645, [[[700, 513], [910, 513], [935, 590], [920, 640], [715, 640]]]], [855, [[[60, 795], [85, 727], [345, 727], [345, 850], [60, 850]]]], [855, [[[718, 729], [975, 729], [975, 850], [735, 850]]]]],
      fogo: [[524, 345, 1.1]], luzes: [[524, 300, 460, 'rgba(255,140,60,.42)'], [375, 205, 150, 'rgba(255,190,100,.34)'], [667, 210, 150, 'rgba(255,190,100,.34)'], [386, 490, 120, 'rgba(255,150,70,.25)'], [677, 490, 120, 'rgba(255,150,70,.25)'], [381, 825, 120, 'rgba(255,150,70,.25)'], [687, 825, 120, 'rgba(255,150,70,.25)']],
      lugar: { runa: [815, 352], corin: [520, 540], a: [215, 566], b: [190, 764], c: [255, 430], d: [845, 766], quadro: [215, 388], fogo: [525, 400] },
    },
    estalagem: {
      img: 'arte/int-estalagem.webp', w: 864, h: 864, k: .58, entra: [432, 775], sai: [368, 828, 128, 36], am: 'fogo', tm: 'casa', tom: '#ffe6ca',
      piso: [[200, 400], [205, 310], [310, 300], [555, 304], [555, 432], [835, 436], [835, 808], [494, 808], [494, 864], [370, 864], [370, 808], [30, 808], [30, 548], [185, 540]],
      mesas: [[432, 560, 90, 74], [690, 604, 90, 74], [172, 680, 92, 76], [660, 740, 90, 74]], tapa: [[500, 360, 562, 442], [200, 280, 306, 345]],
      frente: [[432, [[[555, 240], [605, 240], [622, 286], [832, 292], [832, 424], [565, 424], [555, 400]]]], [565, [oval(431, 520, 70, 46), cx(372, 520, 492, 625)]], [610, [oval(692, 560, 68, 46), cx(630, 560, 752, 660)]], [685, [oval(170, 640, 70, 50), cx(112, 640, 244, 745)]], [745, [oval(660, 698, 68, 48), cx(596, 698, 730, 806)]]],
      fogo: [[444, 268, .9]], luzes: [[444, 240, 340, 'rgba(255,140,60,.42)'], [300, 85, 110, 'rgba(255,210,130,.3)'], [610, 190, 110, 'rgba(255,210,130,.3)'], [431, 500, 120, 'rgba(255,190,100,.28)'], [692, 540, 120, 'rgba(255,190,100,.28)'], [170, 625, 120, 'rgba(255,190,100,.28)'], [660, 690, 120, 'rgba(255,190,100,.28)']],
      lugar: { dona: [700, 306], a: [345, 400], b: [575, 560], c: [310, 690], d: [610, 470], cama: [215, 372] },
    },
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
