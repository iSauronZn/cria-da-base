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
    guilda: { /* pintura feita pela pessoa; quem está sentado, os dois guardas e os atendentes do balcão são da própria pintura */
      img: 'arte/int-guilda.webp', w: 1448, h: 1086, k: .72, entra: [725, 975], sai: [640, 1046, 172, 40], am: 'fogo', tm: 'casa', tom: '#fff0dd',
      piso: [[345, 385], [360, 340], [500, 340], [500, 386], [945, 386], [945, 340], [1090, 340], [1120, 385], [1235, 505], [1330, 590], [1395, 640], [1400, 985], [812, 985], [812, 1086], [640, 1086], [640, 985], [50, 985], [50, 640], [130, 560], [210, 505], [250, 420]],
      mesas: [], tapa: [[325, 446, 548, 520], [248, 560, 525, 645], [168, 712, 480, 822], [902, 446, 1122, 520], [925, 560, 1200, 645], [970, 712, 1285, 822], [552, 436, 602, 466], [842, 436, 890, 466], [536, 950, 586, 980], [866, 950, 914, 980], [395, 955, 535, 1000], [915, 955, 1030, 1000], [200, 470, 262, 505], [1330, 560, 1400, 625], [40, 590, 95, 650]],
      frente: [[384, [[[502, 335], [690, 326], [765, 326], [944, 335], [944, 382], [502, 382]]]], [446, [cx(1060, 430, 1098, 446)]], [560, [oval(333, 550, 17, 15)]], [464, [[[566, 382], [596, 382], [600, 440], [594, 462], [568, 462], [560, 440]], cx(556, 368, 563, 460)]], [464, [[[848, 382], [880, 382], [886, 440], [878, 462], [852, 462], [846, 440]], cx(881, 368, 888, 460)]],
        [712, [oval(284, 699, 19, 20)]], [712, [oval(381, 700, 21, 20)]], [712, [oval(1063, 706, 19, 17)]], ...[561, 890].map(x => [980, [oval(x, 880, 13, 25), oval(x, 907, 21, 15), cx(x - 5, 915, x + 5, 970)]]), [1072, [[[477, 825], [525, 825], [525, 975], [533, 1070], [470, 1070], [482, 975]], oval(452, 975, 32, 30), cx(432, 1000, 474, 1060)]], [1072, [[[923, 825], [972, 825], [966, 975], [977, 1070], [915, 1070], [926, 975]], oval(997, 970, 32, 32), cx(975, 1000, 1016, 1060)]]],
      fogo: [], luzes: [[725, 235, 420, 'rgba(255,140,60,.26)'], [405, 105, 200, 'rgba(255,190,100,.16)'], [1050, 105, 200, 'rgba(255,190,100,.16)'], ...[[561, 890], [890, 890], [45, 905], [1400, 905]].map(([x, y]) => [x, y, 190, 'rgba(255,150,70,.22)']), ...[[445, 440], [403, 560], [328, 715], [1000, 440], [1043, 560], [1121, 715]].map(([x, y]) => [x, y, 130, 'rgba(255,190,100,.18)'])],
      lugar: { runa: [727, 374], corin: [600, 590], a: [165, 705], b: [1185, 515], c: [300, 428], d: [1020, 428], e: [1300, 720], f: [420, 415], quadro: [265, 425], fogo: [475, 352], mapa: [283, 700], livro: [1063, 700], conta: [585, 384], guarda: [578, 466] },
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
