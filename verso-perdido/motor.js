/* Verso Perdido: regras do jogo. Não toca na tela, então roda também no Node (veja teste.js). */
const M = (() => {
  const rnd = (a, b) => a + Math.random() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1)), pick = a => a[ri(0, a.length - 1)];
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  const ATR = {
    for: ['Força', 'Dano físico do guerreiro, do ladino e do curandeiro'],
    agi: ['Agilidade', 'Velocidade de ataque e esquiva'],
    vit: ['Vitalidade', 'Vida máxima e recuperação'],
    int: ['Inteligência', 'Dano mágico e cura'],
    des: ['Destreza', 'Dano do arqueiro e recarga das habilidades'],
    sor: ['Sorte', 'Chance de crítico e de achar itens'],
  };
  /* bônus percentuais que itens, cartas, mascotes e habilidades podem dar */
  const BON = {
    atk: 'dano', hp: 'vida', def: 'defesa', vel: 'velocidade', crit: 'chance de crítico', dcrit: 'dano crítico',
    esq: 'esquiva', rec: 'recarga', xp: 'experiência', ouro: 'ouro', drop: 'chance de itens', vamp: 'roubo de vida', chefe: 'dano em chefes',
  };

  /* k: atributo principal; hp/def/vel: multiplicadores; seg: nome da segunda classe (nível 40) */
  const CLS = {
    nov: { n: 'Novato', k: 'for', hp: 1, def: 1, vel: 1, d: 'Todo mundo começa aqui.' },
    gue: { n: 'Guerreiro', seg: 'Cavaleiro', k: 'for', hp: 1.35, def: 1.3, vel: 1.08, sug: ['for', 'vit', 'agi'], d: 'Aguenta muita pancada. O mais fácil para começar.' },
    mag: { n: 'Mago', seg: 'Arquimago', k: 'int', hp: .9, def: .85, vel: .8, sug: ['int', 'des', 'vit'], d: 'Habilidades fortíssimas, corpo frágil.' },
    arq: { n: 'Arqueiro', seg: 'Caçador', k: 'des', hp: 1, def: .95, vel: 1.1, sug: ['des', 'agi', 'vit'], d: 'Dano constante e muitos críticos.' },
    lad: { n: 'Ladino', seg: 'Assassino', k: 'for', hp: 1.05, def: .9, vel: 1.25, sug: ['for', 'agi', 'sor'], d: 'Rápido, esquiva bem e acha mais itens.' },
    cur: { n: 'Curandeiro', seg: 'Sacerdote', k: 'int', hp: 1.2, def: 1.1, vel: 1.08, sug: ['int', 'vit', 'des'], d: 'Quase não morre. Mais lento para matar.' },
  };

  /* t: tipo. m: dano em relação ao ataque; h: golpes; c: recarga (s); b: bônus temporário; s: atordoa (s); q: queimadura/veneno; cura: % da vida */
  const HAB = {
    pancada: { cl: 'nov', n: 'Pancada', c: 5, m: 2, d: 'Um golpe forte.' },
    respiro: { cl: 'nov', n: 'Respiro', c: 14, cura: .15, d: 'Recupera um pouco de vida.' },
    corte: { cl: 'gue', n: 'Corte Largo', c: 6, m: 2.8, d: 'Golpe pesado de espada.' },
    escudada: { cl: 'gue', n: 'Escudada', c: 11, m: 1.8, s: 2, d: 'Bate e atordoa.' },
    brado: { cl: 'gue', n: 'Brado', c: 20, b: { atk: 25, def: 25 }, t: 9, d: 'Aumenta dano e defesa por 9 s.' },
    couraca: { cl: 'gue', n: 'Couraça', pas: { hp: 3, def: 3 }, d: 'Sempre ativa: mais vida e defesa.' },
    furacao: { cl: 'gue', n: 'Furacão de Aço', c: 13, m: 1.6, h: 4, seg: 1, d: 'Quatro golpes giratórios.' },
    sangue: { cl: 'gue', n: 'Sangue Quente', c: 24, b: { vamp: 12, vel: 25 }, t: 10, seg: 1, d: 'Rouba vida e acelera por 10 s.' },
    fagulha: { cl: 'mag', n: 'Fagulha', c: 4, m: 2.9, d: 'Bola de fogo rápida.' },
    geada: { cl: 'mag', n: 'Geada', c: 10, m: 2.6, s: 2.5, d: 'Congela o inimigo.' },
    raios: { cl: 'mag', n: 'Chuva de Raios', c: 11, m: 1.5, h: 4, d: 'Quatro raios seguidos.' },
    foco: { cl: 'mag', n: 'Foco Arcano', pas: { atk: 2.5, rec: 1.5 }, d: 'Sempre ativa: mais dano e recarga.' },
    meteoro: { cl: 'mag', n: 'Meteoro', c: 16, m: 7.5, q: .5, seg: 1, d: 'Dano enorme e queimadura.' },
    barreira: { cl: 'mag', n: 'Barreira', c: 20, b: { def: 60 }, t: 9, cura: .15, seg: 1, d: 'Muita defesa por 9 s e um pouco de cura.' },
    dupla: { cl: 'arq', n: 'Flecha Dupla', c: 4.5, m: 1.4, h: 2, d: 'Duas flechas de uma vez.' },
    espinho: { cl: 'arq', n: 'Flecha de Espinho', c: 9, m: 1.6, q: .6, d: 'Veneno que dura 6 s.' },
    mira: { cl: 'arq', n: 'Olho de Carcará', c: 18, b: { crit: 25, dcrit: 40 }, t: 9, d: 'Críticos por 9 s.' },
    passo: { cl: 'arq', n: 'Passo Leve', pas: { vel: 2, esq: 1 }, d: 'Sempre ativa: velocidade e esquiva.' },
    chuva: { cl: 'arq', n: 'Chuva de Flechas', c: 12, m: 1.1, h: 6, seg: 1, d: 'Seis flechas do céu.' },
    armadilha: { cl: 'arq', n: 'Armadilha', c: 13, m: 3.2, s: 3, seg: 1, d: 'Prende e machuca.' },
    facada: { cl: 'lad', n: 'Facada Dupla', c: 4.5, m: 1.4, h: 2, d: 'Dois cortes rápidos.' },
    peconha: { cl: 'lad', n: 'Peçonha', c: 9, m: 1.3, q: .7, d: 'Veneno forte por 6 s.' },
    fumaca: { cl: 'lad', n: 'Fumaça', c: 18, b: { esq: 25, vel: 20 }, t: 8, d: 'Difícil de acertar por 8 s.' },
    maoleve: { cl: 'lad', n: 'Mão Leve', pas: { drop: 4, crit: 1 }, d: 'Sempre ativa: mais itens e críticos.' },
    tocaia: { cl: 'lad', n: 'Tocaia', c: 13, m: 6, seg: 1, d: 'Um golpe mortal pelas costas.' },
    danca: { cl: 'lad', n: 'Dança das Lâminas', c: 14, m: 1, h: 7, seg: 1, d: 'Sete cortes.' },
    luz: { cl: 'cur', n: 'Raio de Luz', c: 5, m: 2.7, d: 'Luz que queima monstros.' },
    cura: { cl: 'cur', n: 'Cura', c: 10, cura: .25, d: 'Recupera bastante vida.' },
    bencao: { cl: 'cur', n: 'Bênção', c: 20, b: { atk: 30, vel: 15 }, t: 11, d: 'Dano e velocidade por 11 s.' },
    fe: { cl: 'cur', n: 'Fé Firme', pas: { hp: 2, atk: 2 }, d: 'Sempre ativa: vida e dano.' },
    sino: { cl: 'cur', n: 'Sino Sagrado', c: 12, m: 4, s: 2, seg: 1, d: 'Badalada que atordoa.' },
    santuario: { cl: 'cur', n: 'Santuário', c: 22, b: { def: 40, vamp: 8 }, t: 10, cura: .2, seg: 1, d: 'Cura, defende e rouba vida.' },
  };
  Object.keys(HAB).forEach(k => HAB[k].id = k);

  /* regiões: nome, nível inicial, dois bichos e um chefe. O terceiro campo é a carta. */
  const REG = [
    ['Campo do Orvalho', 1, ['geleco', 'Geleco', { hp: 6 }], ['joaninha', 'Joaninha', { def: 8 }], ['rei', 'Geleco Rei', { hp: 12, ouro: 15 }]],
    ['Mata do Ipê', 7, ['quati', 'Quati', { drop: 8 }], ['tucano', 'Tucano', { vel: 5 }], ['saci', 'Saci', { esq: 8, vel: 8 }]],
    ['Brejo Fundo', 13, ['sapo', 'Sapo-boi', { hp: 8 }], ['lodo', 'Geleco Lodoso', { def: 10 }], ['cuca', 'Cuca', { atk: 10, rec: 8 }]],
    ['Cerrado Dourado', 19, ['tatu', 'Tatu-bola', { def: 14 }], ['guara', 'Lobo-guará', { atk: 6 }], ['curupira', 'Curupira', { atk: 12, xp: 8 }]],
    ['Caatinga Branca', 26, ['calango', 'Calango', { esq: 4 }], ['carcara', 'Carcará', { crit: 5 }], ['cabriola', 'Cabra Cabriola', { crit: 8, dcrit: 20 }]],
    ['Rio Encantado', 33, ['piranha', 'Piranha', { vamp: 2 }], ['agua', "Geleco d'Água", { hp: 11 }], ['cobra', 'Cobra-grande', { hp: 18, vamp: 3 }]],
    ['Gruta de Cristal', 40, ['morcego', 'Morcego', { vamp: 3 }], ['cristal', 'Geleco Cristal', { rec: 6 }], ['mapinguari', 'Mapinguari', { atk: 16, hp: 10 }]],
    ['Serra da Neblina', 47, ['onca', 'Onça-pintada', { atk: 10 }], ['visagem', 'Visagem', { esq: 6 }], ['mula', 'Mula sem Cabeça', { vel: 14, atk: 8 }]],
    ['Canavial Assombrado', 54, ['espantalho', 'Espantalho', { chefe: 12 }], ['coruja', 'Coruja Rasga-mortalha', { crit: 8 }], ['lobisomem', 'Lobisomem', { atk: 14, vamp: 5 }]],
    ['Boca do Boitatá', 61, ['lava', 'Geleco de Lava', { atk: 13 }], ['besouro', 'Besouro de Brasa', { def: 20 }], ['boitata', 'Boitatá', { atk: 22, crit: 10 }]],
  ].map(([n, l, a, b, c]) => ({ n, l, m: [a, b], c }));
  const CARTA = {}; REG.forEach((r, i) => [...r.m, r.c].forEach((m, j) => CARTA[m[0]] = { id: m[0], n: m[1], b: m[2], reg: i, chefe: j === 2 }));

  const SLOT = { arma: 'Arma', cabeca: 'Chapéu', corpo: 'Armadura', capa: 'Capa', botas: 'Botas', anel: 'Amuleto' };
  const RAR = ['Comum', 'Incomum', 'Raro', 'Épico', 'Lendário'], RM = [1, 1.18, 1.4, 1.7, 2.1];
  const ADJ = ['de Palha', 'de Barro', 'de Couro', 'de Bambu', 'de Ferro', 'de Jacarandá', 'de Prata', 'de Cristal', 'de Âmbar', 'de Brasa'];
  const NOME = { cabeca: 'Chapéu', corpo: 'Gibão', capa: 'Capa', botas: 'Botas', anel: 'Amuleto', arma: { nov: 'Porrete', gue: 'Espada', mag: 'Cajado', arq: 'Arco', lad: 'Punhal', cur: 'Maça' } };
  const AFX = { atk: [3, 8], hp: [3, 8], def: [4, 10], vel: [2, 5], crit: [2, 5], dcrit: [6, 14], esq: [1, 3], rec: [2, 5], xp: [2, 6], ouro: [4, 10], drop: [3, 8] };

  const PET = {
    pgeleco: { n: 'Gelequinho', b: { ouro: 12 } }, pquati: { n: 'Quatizinho', b: { drop: 10 } }, parara: { n: 'Ararinha', b: { xp: 8 } },
    pcapi: { n: 'Capivarinha', b: { hp: 10 } }, ponca: { n: 'Oncinha', b: { atk: 8 } }, pboi: { n: 'Boitatinha', b: { crit: 4, dcrit: 10 } },
  };
  const PMAX = 30, petB = (id, l) => Object.fromEntries(Object.entries(PET[id].b).map(([k, v]) => [k, v * (1 + (l - 1) * .08)]));
  const petC = l => Math.round(4 + l * l * .5 + l * 2);

  const META = [
    ['Derrote 10 monstros', s => s.st.k, 10, { g: 60 }], ['Equipe 2 itens', s => Object.keys(s.eq).length, 2, { fe: 10 }],
    ['Chegue ao nível 5', s => s.l, 5, { g: 150 }], ['Refine qualquer peça', s => s.st.rf, 1, { fe: 15 }],
    ['Vença o Geleco Rei', s => s.max, 3, { g: 400, ovo: 'pgeleco' }], ['Escolha uma classe (nível 10)', s => +(s.cls !== 'nov' || s.ren > 0), 1, { g: 500, fe: 25 }],
    ['Suba 3 andares da Torre', s => s.tor, 3, { ra: 20 }], ['Vença o Saci', s => s.max, 6, { g: 1200, fe: 40 }], ['Encaixe uma carta', s => Object.keys(s.cs).length, 1, { g: 1500 }],
    ['Mascote no nível 5', s => Math.max(0, ...Object.values(s.pets)), 5, { ra: 40 }], ['Chegue ao nível 20', s => s.l, 20, { g: 3000, fe: 60 }],
    ['Vença o Curupira', s => s.max, 12, { g: 6000, ovo: 'parara' }], ['Todas as peças em +4', s => Math.min(...Object.keys(SLOT).map(k => s.rf[k] || 0)), 4, { fe: 150 }],
    ['Derrote 5.000 monstros', s => s.st.k, 5000, { g: 15000 }], ['Vire a segunda classe (nível 40)', s => s.l, 40, { g: 20000, fe: 200 }],
    ['Junte 15 cartas diferentes', s => Object.keys(s.cards).length, 15, { ra: 150 }], ['Suba 40 andares da Torre', s => s.tor, 40, { fe: 400, ovo: 'pboi' }],
    ['Vença o Boitatá', s => s.max, 30, { g: 100000, ra: 300 }], ['Renasça', s => s.ren, 1, { fe: 1000 }],
  ];

  const xpN = l => Math.round((18 + 9 * l * l + 1.05 * l * l * l) * (1 + (l / 11) ** 2.3));
  const dur = l => 1 + (l / 22) ** 1.7, mob = (id, n, l, x = 1) => ({ id, n, l, hp: 0, mhp: Math.round((24 + 10 * l + 1.5 * l * l) * x * dur(l)), atk: (5 + 2.4 * l + .07 * l * l) * (1 + l / 60), xp: 7 + 4 * l + .35 * l * l, g: 3 + 1.5 * l + .03 * l * l, vel: 1.5 });
  const refC = n => ({ g: Math.round(40 * (n + 1) ** 2.9), fe: 3 + n * 3 + Math.floor(n ** 2.7), p: n < 4 ? 1 : Math.max(.25, 1 - (n - 3) * .09) }), RMAX = 15;
  const need = 25, AREAS = REG.length * 3, OFF = 12 * 3600;

  function novo(n, look) {
    return {
      v: 1, n, look, cls: 'nov', l: 1, x: 0, g: 0, fe: 0, ra: 0, at: { for: 1, agi: 1, vit: 1, int: 1, des: 1, sor: 1 }, pt: 4, sk: { pancada: 1 }, sp: 0, bar: ['pancada'],
      eq: {}, rf: {}, cs: {}, cards: {}, bag: [], pets: {}, pet: null, pos: 0, max: 0, kills: 0, wait: need, auto: true, autoP: false, tor: 0, ren: 0, q: 0, sell: 0, st: { k: 0, b: 0, m: 0, rf: 0 }, ts: Date.now(),
    };
  }
  const base = i => { const l = i.l, m = RM[i.r]; return i.s === 'arma' ? { ba: (5 + l * 2.3) * m } : i.s === 'anel' ? { ba: (2 + l * .8) * m, bh: (6 + l * 3) * m } : { bd: (2 + l * .75) * m, bh: (8 + l * 4) * m }; };
  const nota = (i, s) => { const b = base(i); return Math.round(((b.ba || 0) * 3 + (b.bd || 0) * 2.5 + (b.bh || 0) * .5) * (1 + Object.values(i.a).reduce((t, v) => t + v, 0) / 130)); };

  /* todos os números do herói num lugar só */
  function calc(s, buffs = []) {
    const B = {}, add = (o, q = 1) => { for (const k in o) B[k] = (B[k] || 0) + o[k] * q; }; let ba = 0, bd = 0, bh = 0;
    for (const k in s.eq) { const i = s.eq[k], b = base(i), r = 1 + (s.rf[k] || 0) * .08; ba += (b.ba || 0) * r; bd += (b.bd || 0) * r; bh += (b.bh || 0) * r; add(i.a); }
    for (const k in s.cs) add(CARTA[s.cs[k]].b); if (s.pet) add(petB(s.pet, s.pets[s.pet]));
    for (const id in s.sk) if (HAB[id].pas) add(HAB[id].pas, s.sk[id]); buffs.forEach(b => add(b.b, b.f));
    const c = CLS[s.cls], a = s.at, seg = s.l >= 40 && s.cls !== 'nov' ? 1.15 : 1, rn = 1 + s.ren * .15, p = k => 1 + (B[k] || 0) / 100;
    return {
      B, atk: (6 + s.l * 1.3 + a[c.k] * 2.1 + ba) * p('atk') * seg * rn,
      hp: Math.round((70 + s.l * 13 + a.vit * 11 + bh) * c.hp * p('hp') * seg * rn), def: (2 + s.l * .5 + a.vit * .5 + bd) * c.def * p('def'),
      vel: Math.min(4, c.vel * (1 + a.agi * .007) * p('vel')), crit: Math.min(75, 4 + a.sor * .3 + (B.crit || 0)), dcrit: 1.6 + (B.dcrit || 0) / 100,
      esq: Math.min(50, 2 + a.agi * .16 + (B.esq || 0)), rec: 1 + a.des * .004 + (B.rec || 0) / 100, xp: p('xp') * (1 + s.ren * .25), ouro: p('ouro'), drop: p('drop') * (1 + a.sor * .003),
      vamp: Math.min(25, B.vamp || 0), chefe: p('chefe'), reg: .008 + a.vit * .00006, cura: 1 + a.int * .003,
    };
  }
  const poder = s => { const c = calc(s); return Math.round(c.atk * c.vel * (1 + c.crit / 100 * (c.dcrit - 1)) * 4 + c.hp * .5 + c.def * 4); };

  function item(s, l, r) {
    const sl = pick(Object.keys(SLOT)), a = {}, ks = Object.keys(AFX);
    if (r == null) { const q = Math.random() / (1 + (calc(s).drop - 1) * .5); r = q < .002 ? 4 : q < .015 ? 3 : q < .08 ? 2 : q < .32 ? 1 : 0; }
    while (Object.keys(a).length < r) { const k = pick(ks); a[k] = Math.round(rnd(...AFX[k]) * (1 + l * .012)); }
    const nm = sl === 'arma' ? NOME.arma[s.cls] : NOME[sl]; return { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), s: sl, r, l, a, n: nm + ' ' + ADJ[clamp(Math.floor(l / 7), 0, 9)] };
  }
  const desm = i => Math.round((1 + i.l * .08) * [1, 2, 5, 14, 40][i.r]);

  /* ---------- luta ---------- ev(tipo, dados) avisa a tela; sem ev o motor roda mudo */
  function jogo(s, ev = () => { }) {
    const J = { s, F: null, C: null, mudo: false };
    const say = (t, d) => { if (!J.mudo) ev(t, d); };
    const re = () => { const h = J.C ? J.F.hp / J.C.hp : 1; J.C = calc(s, J.F ? J.F.bf : []); if (J.F) J.F.hp = Math.min(J.C.hp, h * J.C.hp); };
    J.recalc = re;
    function bicho(modo) {
      const r = Math.floor(s.pos / 3), R = REG[r], l = R.l + (s.pos % 3) * 2;
      if (modo === 'chefe') { const b = mob(R.c[0], R.c[1], R.l + 5, 7); b.atk *= 1.45; b.xp *= 12; b.g *= 15; b.t = 60; return b; }
      if (modo === 'torre') { const n = s.tor + 1, k = Object.values(CARTA)[(n * 7) % 30], b = mob(k.id, k.n, Math.round(5 + n * 1.5), 4); b.atk *= 1.2; b.xp *= 4; b.g *= 5; b.t = 45; return b; }
      const m = pick(R.m); return mob(m[0], m[1], l);
    }
    function prox(modo = 'mapa', cheio) {
      const F = J.F || (J.F = { hp: J.C.hp, bf: [], cd: {}, mt: 0 }); F.modo = modo; F.m = bicho(modo); F.m.hp = F.m.mhp; F.anda = .9; F.at = 0; F.mt = 1; F.st = 0; F.q = null; F.ko = 0; F.gc = 0;
      if (cheio) F.hp = J.C.hp; if (modo !== 'mapa') { F.cd = {}; F.bf = []; J.C = calc(s); }
    }
    function dar(o, src) {
      if (o.g) s.g += o.g; if (o.fe) s.fe += o.fe; if (o.ra) s.ra += o.ra; if (o.ovo) ovo(o.ovo);
    }
    function ovo(id) { id = id || pick(Object.keys(PET)); if (s.pets[id]) { s.ra += 25; say('log', ['Ovo repetido: ' + PET[id].n + '. Virou 25 de ração.', 'ra']); } else { s.pets[id] = 1; if (!s.pet) s.pet = id; say('ovo', id); say('log', ['Nasceu um mascote: ' + PET[id].n + '!', 'bom']); re(); } }
    function guarda(i) {
      if (i.r < s.sell) { s.fe += desm(i); return; }
      s.bag.push(i); say('log', ['Achou ' + i.n, 'r' + i.r]); say('item', i);
      if (s.bag.length > 40) { s.bag.sort((a, b) => nota(b) - nota(a)); const x = s.bag.pop(); s.fe += desm(x); }
    }
    function xp(v) {
      s.x += v; let up = 0; while (s.l < 99 && s.x >= xpN(s.l)) { s.x -= xpN(s.l); s.l++; s.pt += 4; s.sp++; up++; }
      if (up) { if (s.autoP) distribui(s); re(); J.F.hp = J.C.hp; say('nivel', s.l); say('log', ['Subiu para o nível ' + s.l + '!', 'bom']); }
    }
    function vence() {
      const F = J.F, m = F.m, C = J.C, g = Math.round(m.g * C.ouro * rnd(.8, 1.2)), x = Math.round(m.xp * C.xp); s.g += g; s.st.k++; F.seg = 0;
      say('vence', { m, g, x, modo: F.modo }); xp(x); F.hp = Math.min(J.C.hp, F.hp + J.C.hp * .05);
      const dr = J.C.drop, chefe = F.modo === 'chefe';
      if (F.modo === 'torre') {
        s.tor++; const r = 3 + Math.floor(s.tor / 3), f = 4 + s.tor; s.ra += r; s.fe += f; say('log', ['Torre: andar ' + s.tor + ' vencido. +' + r + ' ração, +' + f + ' minério', 'bom']); if (s.tor % 10 === 0) ovo(); say('fim', { ok: 1, modo: 'torre' }); return prox(s.torA ? 'torre' : 'mapa', 1);
      }
      if (Math.random() < (chefe ? 1 : .075) * dr) guarda(item(s, m.l, chefe ? (Math.random() < .12 ? 3 : 2) : null));
      if (Math.random() < (chefe ? .08 : .003) * dr) { s.cards[m.id] = (s.cards[m.id] || 0) + 1; say('carta', m.id); say('log', ['Carta de ' + m.n + '!', 'r3']); }
      if (Math.random() < .06) s.ra++;
      if (chefe) {
        s.st.b++; s.kills = 0; s.wait = need; if (Math.random() < .12) ovo(); const nx = s.pos + 1, n0 = nx > s.max && nx <= AREAS; if (n0) s.max = nx; say('log', ['Venceu o chefe ' + m.n + '!', 'bom']); say('fim', { ok: 1, modo: 'chefe', nova: n0 && nx < AREAS ? REG[nx / 3].n : null });
        if (n0 && nx < AREAS) s.pos = nx; return prox('mapa', 1);
      }
      s.kills++;
      if (s.kills >= s.wait && s.pos % 3 < 2 && s.max <= s.pos) s.max = s.pos + 1;
      if (s.auto && s.kills >= s.wait) { if (s.pos % 3 < 2) { s.pos++; s.kills = 0; s.wait = need; } else if (s.pos >= s.max) return prox('chefe', 1); }
      prox();
    }
    function perde(tempo) {
      const F = J.F, md = F.modo; say('log', [tempo ? 'O tempo acabou contra ' + F.m.n + '.' : F.m.n + ' derrubou você.', 'ruim']); say('fim', { ok: 0, modo: md, tempo });
      if (md === 'chefe') { s.kills = 0; s.wait = 80; } else if (md === 'torre') s.torA = false; else { s.st.m++; F.seg = (F.seg || 0) + 1; if (F.seg >= 3 && s.auto && s.pos > 0) { s.pos--; s.kills = 0; s.wait = 150; F.seg = 0; say('log', ['Recuou uma área para se fortalecer.', '']); } }
      F.bf = []; re(); if (tempo) prox('mapa', 1); else { F.ko = 4; F.m.hp = 0; }
    }
    function bate(mult, hab) {
      const F = J.F, C = J.C, m = F.m, cr = Math.random() * 100 < C.crit; let d = C.atk * mult * rnd(.88, 1.12) * (cr ? C.dcrit : 1) * (F.modo === 'mapa' ? 1 : C.chefe); d = Math.max(1, Math.round(d)); m.hp -= d;
      if (C.vamp) F.hp = Math.min(C.hp, F.hp + Math.min(d * C.vamp / 100, C.hp * .05)); say('dano', { d, cr, hab });
    }
    function usa(id) {
      const F = J.F, h = HAB[id], f = 1 + (s.sk[id] - 1) * .1; F.cd[id] = h.c; F.gc = .7; say('hab', h);
      if (h.m) for (let i = 0; i < (h.h || 1); i++) bate(h.m * f, h);
      if (h.s) F.st = Math.max(F.st, h.s * (F.modo === 'mapa' ? 1 : .6)); if (h.q) F.q = { d: J.C.atk * h.q * f, t: 6, n: 1 };
      if (h.cura) { const v = J.C.hp * h.cura * (1 + (f - 1) * .6) * J.C.cura; F.hp = Math.min(J.C.hp, F.hp + v); say('cura', Math.round(v)); }
      if (h.b) { F.bf = F.bf.filter(b => b.id !== id); F.bf.push({ id, b: h.b, f: 1 + (f - 1) * .6, t: h.t }); re(); }
    }
    J.step = dt => {
      const F = J.F, C = J.C;
      if (F.ko > 0) { if ((F.ko -= dt) <= 0) prox('mapa', 1); return; }
      for (const k in F.cd) F.cd[k] -= dt * C.rec; if (F.bf.length) { let x = 0; F.bf.forEach(b => { if ((b.t -= dt) <= 0) x = 1; }); if (x) { F.bf = F.bf.filter(b => b.t > 0); re(); } }
      if (F.anda > 0) { F.anda -= dt; F.hp = Math.min(C.hp, F.hp + C.hp * .03 * dt); return; }
      F.hp = Math.min(J.C.hp, F.hp + J.C.hp * J.C.reg * dt); const m = F.m;
      F.gc -= dt; if (F.gc <= 0) for (const id of s.bar) { const h = HAB[id]; if ((F.cd[id] || 0) > 0 || !s.sk[id]) continue; if (h.cura && !h.m && !h.b && F.hp > J.C.hp * .7) continue; usa(id); break; }
      F.at -= dt; if (m.hp > 0 && F.at <= 0) { F.at += 1 / J.C.vel; say('golpe'); bate(1); }
      if (F.q && m.hp > 0) { F.q.t -= dt; if ((F.q.n -= dt) <= 0) { F.q.n = 1; const d = Math.round(F.q.d); m.hp -= d; say('dano', { d, q: 1 }); } if (F.q.t <= 0) F.q = null; }
      if (m.hp <= 0) return vence();
      if (F.st > 0) F.st -= dt; else if ((F.mt -= dt) <= 0) {
        F.mt = m.vel; if (Math.random() * 100 < J.C.esq) say('levou', 0); else { const d = Math.max(1, Math.round(m.atk * rnd(.85, 1.15) * (1 - J.C.def / (J.C.def + 25 + m.l * 3)))); F.hp -= d; say('levou', d); }
      }
      if (F.hp <= 0) { F.hp = 0; return perde(); }
      if (m.t && (m.t -= dt) <= 0) perde(1);
    };
    /* tempo longe: roda a mesma luta, muda, e devolve o resumo */
    J.ausente = seg => {
      const t = Math.min(seg, OFF), a = { l: s.l, g: s.g, fe: s.fe, ra: s.ra, k: s.st.k, b: s.st.b, n: Object.values(s.cards).reduce((x, y) => x + y, 0), pos: s.pos, m: s.st.m }, tA = s.torA;
      s.torA = false; J.mudo = true; for (let i = 0, n = Math.floor(t * 5); i < n; i++) J.step(.2); J.mudo = false;
      return { t, l: s.l - a.l, g: s.g - a.g, fe: s.fe - a.fe, ra: s.ra - a.ra, k: s.st.k - a.k, b: s.st.b - a.b, c: Object.values(s.cards).reduce((x, y) => x + y, 0) - a.n, m: s.st.m - a.m };
    };
    J.ir = p => { if (p > s.max || p < 0 || p >= AREAS) return; s.pos = p; s.kills = 0; s.wait = p < s.max ? need : s.wait; prox('mapa'); };
    J.chefe = () => prox('chefe', 1); J.torre = () => prox('torre', 1); J.foge = () => { s.torA = false; prox('mapa', 1); }; J.dar = dar;
    J.meta = () => { const q = META[s.q]; if (!q || q[1](s) < q[2]) return null; s.q++; dar(q[3]); return q[3]; };
    re(); prox(); return J;
  }

  /* ---------- ações do jogador ---------- */
  function distribui(s) { const o = CLS[s.cls].sug || ['for', 'vit']; let i = 0; while (s.pt > 0) { s.at[o[[0, 0, 1, 0, 2, 1][i++ % 6] % o.length]]++; s.pt--; } }
  const segunda = s => s.l >= 40;
  const podeHab = (s, id) => { const h = HAB[id]; return s.sp > 0 && (s.sk[id] || 0) < 10 && h.cl === s.cls && (!h.seg || segunda(s)); };
  function sobeHab(s, id) { if (!podeHab(s, id)) return false; s.sk[id] = (s.sk[id] || 0) + 1; s.sp--; if (s.sk[id] === 1 && !HAB[id].pas && s.bar.length < 4) s.bar.push(id); return true; }
  function classe(s, c) { if (s.l < 10 || s.cls !== 'nov') return false; s.sp = s.l - 1; s.sk = {}; s.bar = []; s.cls = c; Object.values(HAB).filter(h => h.cl === c && !h.seg).slice(0, 1).forEach(h => sobeHab(s, h.id)); zera(s); return true; }
  function zera(s) { s.at = { for: 1, agi: 1, vit: 1, int: 1, des: 1, sor: 1 }; s.pt = s.l * 4; }
  const equipa = (s, id) => { const i = s.bag.findIndex(x => x.id === id); if (i < 0) return; const it = s.bag.splice(i, 1)[0], o = s.eq[it.s]; s.eq[it.s] = it; if (o) s.bag.push(o); };
  function melhores(s) { let n = 0; for (const k in SLOT) { const b = s.bag.filter(i => i.s === k).sort((a, b) => nota(b) - nota(a))[0]; if (b && (!s.eq[k] || nota(b) > nota(s.eq[k]))) { equipa(s, b.id); n++; } } return n; }
  function desmancha(s, ids) { let f = 0; s.bag = s.bag.filter(i => { if (!ids.includes(i.id)) return true; f += desm(i); return false; }); s.fe += f; return f; }
  function refina(s, k) { const n = s.rf[k] || 0, c = refC(n); if (!s.eq[k] || n >= RMAX || s.g < c.g || s.fe < c.fe) return null; s.g -= c.g; s.fe -= c.fe; const ok = Math.random() < c.p; if (ok) { s.rf[k] = n + 1; s.st.rf++; } return ok; }
  const livres = (s, id) => (s.cards[id] || 0) - Object.values(s.cs).filter(x => x === id).length;
  function encaixa(s, k, id) { if (!id) { delete s.cs[k]; return true; } if (livres(s, id) < 1) return false; s.cs[k] = id; return true; }
  function alimenta(s, id) { const l = s.pets[id], c = petC(l); if (!l || l >= PMAX || s.ra < c) return false; s.ra -= c; s.pets[id]++; return true; }
  function renasce(s) { if (s.max < AREAS) return false; s.ren++; s.l = 1; s.x = 0; s.cls = 'nov'; s.sk = { pancada: 1 }; s.bar = ['pancada']; s.sp = 0; zera(s); s.pt += s.ren * 10; s.pos = s.max = s.kills = 0; s.wait = need; return true; }

  return { ATR, BON, CLS, HAB, REG, CARTA, SLOT, RAR, PET, PMAX, META, RMAX, AREAS, OFF, need, xpN, refC, petB, petC, base, nota, desm, calc, poder, item, novo, jogo, distribui, podeHab, sobeHab, classe, zera, equipa, melhores, desmancha, refina, livres, encaixa, alimenta, renasce, segunda };
})();
if (typeof module !== 'undefined') module.exports = M;
