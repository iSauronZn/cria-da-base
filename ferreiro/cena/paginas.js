/* AS PÁGINAS. Cada cena em manhwa: os quadros, de cima para baixo. O motor e o significado de cada campo estão em manhwa.js */
const PAGINAS = (() => {
  const lim = v => Math.max(0, Math.min(1, v)), sv = p => p * p * (3 - 2 * p), fx = (t, a, b) => sv(lim((t - a) / (b - a))), mis = (a, b, p) => a + (b - a) * p, sai = p => 1 - (1 - lim(p)) ** 3, ouro = v => [v, v * .62, v * .28];
  const rosto = (s, olhos, o = {}) => ROSTO.em(s, { olhos: typeof olhos === 'string' ? [[0, olhos]] : olhos, ...o });
  /* rosto de Edric e de Bran, com o clima da cena */
  const edr = (s, o) => [{ q: 'edr', x: .51, y: .36, z: 1.2, vento: .3, ...o }], bran = (s, o) => [{ q: 'nu', x: .512, y: .355, z: 1.3, vento: .5, ...o }];
  const quente = { luz: ouro(.6) }, morno = { luz: ouro(.3), cinza: .15 }, frio = { cinza: .55, claro: .92 }, gelado = { cinza: .8, claro: .85, vento: .15 };
  const VERMELHO = '#ff5a36';

  const porta = {
    quadros: ({ frase = 'Você cresceu.' }) => [
      /* ---- a batida ---- */
      { id: 'bate', h: 1690, vao: 0, inc: [0, -70], vem: 'nada', foco: [430, 1.06], papel: '#0b0609', brasas: () => 20, dura: 3.7, falas: [['caixa', 205, 740, 'Dez anos.']], som: [[0, 'M', 'espera'], [1.6, 'S', 'toc']], treme: [[1.6, 9], [2.02, 9], [2.44, 16]], sfx: [[1.6, 'TOC', 210, 1040, 190, -12], [2.02, 'TOC', 780, 920, 230, 8], [2.44, 'TOC', 760, 1380, 290, -7, VERMELHO]],
        cam: s => { const b = s > 1.6 && s < 2.9 ? Math.max(0, 1 - ((s - 1.6) % .42) / .3) : 0; return [{ q: 'porta', x: .5, y: mis(.43, .46, fx(s, 0, 6)) + b * .006, z: mis(1.04, 1.13, fx(s, 0, 6)), claro: fx(s, 0, 1.2), pulso: .35 + .15 * Math.sin(s * 2) }]; } },
      { id: 'olho', h: 400, vao: 40, inc: [-70, -45], vem: 'dir', foco: [-420, 1], brasas: () => 16, falas: [['caixa', 330, 330, 'Ele ensaiou isso a estrada inteira.']], cauda: 1.1, som: [[.1, 'S', 'vento']], cam: s => [{ q: 'perfil', x: mis(.6, .66, fx(s, 0, 3)), y: .345, z: mis(1.75, 2, fx(s, 0, 3)), pulso: .35 + .2 * Math.sin(s * 2.2), luz: ouro(fx(s, 1.8, 3) * .5) }] },
      { id: 'abre', h: 950, vao: 130, m: 40, inc: [-20, -25], vem: 'porta', papel: '#3a1c12', primeira: 2.4, som: [[0, 'S', 'ferro']], sfx: [[.4, 'NHEEEC', 700, 60, 160, 7, '#ffcf87']], falas: [['fala', 270, 840, 'Quem é você?', [420, 650]]], cam: (s, f) => edr(s, { y: .37, z: mis(1.3, 1.42, fx(s, 0, 4)), vento: .5, claro: mis(.45, 1, fx(s, .3, 2.4)), cara: rosto(s, 'serio', { pisca: [1.7, 4.2], fala: [[f[0], 'Quem é você?']] }) }) },

      /* ---- por um instante, casa ---- */
      { id: 'mascara', h: 840, vao: 80, inc: [-25, -35], vem: 'esq', papel: '#5a3018', primeira: 2.5, som: [[.1, 'S', 'ferro'], [1.35, 'S', 'risco'], [1.9, 'M', 'calor']], treme: [[1.4, 14]], sfx: [[1.45, 'CLANC', 250, 90, 210, -9]], falas: [['fala', 735, 770, frase, [590, 600]]], cauda: 1,
        cam: (s, f) => { const c = fx(s, 1.35, 1.75), o = { x: .515, y: .345, z: mis(1.5, 1.42, fx(s, 0, 4)), luz: ouro(.75), vento: .7 }, L = [{ ...o, q: 'nu', cara: rosto(s, [[0, 'serio'], [2, 'triste', .5]], { boca: [[0, 'fecha'], [2, 'sorri', .5]], pisca: [2.2, 4.8], fala: [[f[0], frase]] }) }]; if (c < 1) L.push({ ...o, q: 'masc', pulso: .15, z: o.z * mis(1, 1.1, c), corte: c }); return L; } },
      { id: 'susto', h: 950, vao: 250, inc: [-30, 45], vem: 'soco', vaza: 250, papel: '#4a2a1a', primeira: 1.7, linhas: [.85, .38, '#0a0508'], som: [[0, 'S', 'golpe']], treme: [[0, 20], [.9, 9]], clarao: [0], sfx: [[.05, 'TUM', 830, -70, 210, 9, VERMELHO], [.9, 'TUM', 170, 90, 150, -8, VERMELHO]], falas: [['fala', 250, 770, 'Bran…?', [430, 590]]], cauda: 1,
        cam: (s, f) => edr(s, { y: .325, z: mis(1.04, 1.12, fx(s, 0, 4)), vento: .8, cara: rosto(s, [[0, 'choque'], [2.2, 'triste', .7]], { boca: [[0, 'pouco'], [1.3, 'fecha', .3]], pisca: [3.4], fala: [[f[0], 'Bran…']] }) }) },
      { id: 'voltei', h: 760, inc: [25, -30], vem: 'dir', falas: [['fala', 270, 110, 'A guerra acabou, Edric. Eu voltei.', [440, 390]], ['fala', 730, 660, 'E o telhado? Caiu de novo?', [560, 500], .2]], cam: (s, f) => bran(s, { ...quente, y: .36, z: mis(1.35, 1.45, fx(s, 0, 6)), cara: rosto(s, 'leve', { boca: [[0, 'sorri']], pisca: [2, 5.1], fala: [[f[0], 'A guerra acabou, Edric. Eu voltei.'], [f[1], 'E o telhado? Caiu de novo?']] }) }) },

      /* ---- o rosto dele muda ---- */
      ...[['triste', 0], ['tfechado', .4], ['frio', .8]].map(([ol, cz], i) => ({ id: 'fresta' + i, h: 200, vao: i ? 30 : 90, inc: [-42, 42], vem: i % 2 ? 'dir' : 'esq', papel: i ? null : '#141a26', foco: [i ? 0 : 230, 1], colado: i > 0, dura: i === 2 ? 1.7 : 1, som: i ? [] : [[.2, 'M', 'gelo']], cam: s => edr(s, { x: .515, y: .309, z: mis(2.1, 2.2, fx(s, 0, 3)), cinza: cz, claro: 1 - cz * .12, vento: .15, cara: { ol: [ROSTO.O[ol], ROSTO.O[ol], 0], bo: [0, 0, 0] } }) })),
      { id: 'baixo', h: 820, vao: 80, inc: [30, -30], vem: 'cima', falas: [['cochicho', 270, 120, 'Fala baixo.', [450, 440]], ['cochicho', 700, 730, 'Alguém viu o seu rosto?', [560, 520], .3]], cam: (s, f) => edr(s, { ...frio, z: mis(1.15, 1.25, fx(s, 0, 5)), cara: rosto(s, 'serio', { pisca: [1.6, 4.3], fala: [[f[0], 'Fala baixo.'], [f[1], 'Alguém viu o seu rosto?']] }) }) },

      /* ---- o túmulo ---- */
      { id: 'vi', h: 640, inc: [-25, 25], vem: 'esq', falas: [['fala', 720, 540, 'Eu vi o meu túmulo, Edric.', [570, 400]]], cam: (s, f) => bran(s, { ...morno, x: .43, y: .35, z: mis(1.95, 2.1, fx(s, 0, 4)), rot: -.03, cara: rosto(s, [[0, 'leve'], [.4, 'triste', .4]], { boca: [[0, 'fecha']], pisca: [2.8], fala: [[f[0], 'Eu vi o meu túmulo, Edric.']] }) }) },
      { id: 'tumulo', h: 800, inc: [25, -25], vem: 'dir', falas: [['caixa', 300, 90, '“Bran. Irmão amado.”'], ['fala', 640, 690, 'Flor nova todo dia. Cinco anos morto.', null, .2]], cam: s => [{ img: 'tumulo', x: .5, y: mis(.56, .5, fx(s, 0, 7)), z: mis(1.18, 1.04, fx(s, 0, 7)) }] },
      { id: 'disseram', h: 760, inc: [-25, 30], vem: 'esq', falas: [['fala', 270, 640, 'Disseram que você tinha morrido.', [560, 520]]], cauda: 1, cam: (s, f) => edr(s, { ...frio, x: .62, y: .37, z: mis(1.8, 1.95, fx(s, 0, 4)), cara: rosto(s, 'serio', { pisca: [.35, 1.9, 2.2], fala: [[f[0], 'Disseram que você tinha morrido.']] }) }) },
      { id: 'quem', h: 860, inc: [30, -25], vem: 'dir', falas: [['fala', 730, 110, 'Quem disse?', [560, 430]], ['fala', 280, 740, 'Eu escrevi todo mês. E mandei o meu pagamento junto.', [450, 540], .2]], cam: (s, f) => bran(s, { ...morno, y: .42, z: mis(1.04, 1.16, fx(s, 0, 6)), cara: rosto(s, 'triste', { pisca: [2, 5.3], fala: [[f[0], 'Quem disse?'], [f[1], 'Eu escrevi todo mês. E mandei o meu pagamento junto.']] }) }) },
      { id: 'mentira', h: 760, inc: [-25, 25], vem: 'esq', primeira: 1.2, falas: [['fala', 720, 640, 'O dinheiro chegou. Carta, nunca chegou nenhuma.', [560, 480]]], cam: (s, f) => edr(s, { ...frio, x: .41, y: .375, z: mis(2, 2.2, fx(s, 0, 5)), rot: .03, cara: rosto(s, 'serio', { pisca: [.6, 3.1, 3.45], fala: [[f[0], 'O dinheiro chegou. Carta, nunca chegou nenhuma.']] }) }) },
      { id: 'morto', h: 380, inc: [35, -35], vem: 'dir', foco: [130, 1], falas: [['fala', 500, 460, 'Morto não manda dinheiro, Edric.', [500, 330]]], cauda: 1, cam: (s, f) => bran(s, { ...morno, y: .32, z: mis(1.9, 2.05, fx(s, 0, 4)), cara: rosto(s, 'serio', { pisca: [2.6] }) }) },
      { id: 'silencio', h: 330, vao: 260, inc: [-35, 35], vem: 'esq', foco: [-160, 1.04], dura: 2.8, som: [[.9, 'S', 'golpe']], treme: [[.9, 8]], sfx: [[.9, 'TUM', 820, 40, 150, 8, VERMELHO]], cam: s => edr(s, { ...gelado, x: .515, y: .309, z: mis(1.75, 2, fx(s, 0, 3)), cara: rosto(s, [[0, 'serio'], [1.6, 'frio', .12]], { longa: [1.1, 1.8] }) }) },

      /* ---- o negócio ---- */
      { id: 'estatua', h: 980, vao: 90, inc: [30, -30], vem: 'cima', papel: '#2a1210', falas: [['fala', 250, 110, 'Olha para trás. A estátua. A forja. O túmulo.'], ['fala', 255, 885, 'Vem gente do reino inteiro pagar para chorar por você.', null, .3]], cam: s => [{ img: 'estatua', x: .4, y: mis(.38, .56, fx(s, .5, 7)), z: mis(1.25, 1.04, fx(s, 0, 7)) }] },
      { id: 'moedas', h: 900, inc: [-30, 30], vem: 'dir', som: [[.5, 'S', 'risco']], sfx: [[.5, 'CLINC', 780, 90, 150, 8, '#ffd76a'], [.95, 'CLINC', 200, 330, 110, -10, '#ffd76a']], primeira: 1.3, falas: [['fala', 270, 660, 'Vivo, você é só mais um soldado cansado.'], ['fala', 690, 850, 'Morto, você sustenta esta cidade inteira.', null, .4]], cauda: 1.2, cam: s => [{ img: 'moedas', x: .5, y: mis(.4, .55, fx(s, 0, 6)), z: mis(1.02, 1.16, fx(s, 0, 7)) }] },

      /* ---- ele só quer entrar ---- */
      { id: 'fica', h: 900, vao: 150, inc: [25, -30], vem: 'esq', papel: '#241a20', som: [[.2, 'M', 'infancia2']], falas: [['fala', 270, 60, 'Então fica. Com a casa, com o dinheiro, com a estátua.', [450, 440]], ['fala', 710, 780, 'Eu não quero nada disso. Só me deixa entrar.', [560, 580], .3]], cauda: 1, cam: (s, f) => bran(s, { ...morno, z: mis(1.25, 1.45, fx(s, 0, 8)), cara: rosto(s, 'choro', { boca: [[0, 'triste']], pisca: [1.4, 5], fala: [[f[0], 'Então fica. Com a casa, com o dinheiro, com a estátua.'], [f[1], 'Eu não quero nada disso. Só me deixa entrar.']] }) }) },
      { id: 'lembra', h: 640, inc: [-25, 25], vem: 'dir', falas: [['fala', 500, 560, 'Você lembra o que me prometeu?', [510, 400]]], cam: (s, f) => bran(s, { ...morno, x: .6, y: .355, z: mis(2.05, 2.2, fx(s, 0, 4)), rot: .03, cara: rosto(s, 'triste', { pisca: [2.7], fala: [[f[0], 'Você lembra o que me prometeu?']] }) }) },
      { id: 'jura', h: 640, vao: 110, m: 100, inc: [-15, -15], vem: 'sonho', claro: 1, papel: '#e9dcc3', primeira: .8, som: [[0, 'S', 'vento']], falas: [['sonho', 500, 600, 'Eu guardo a forja até você voltar. Eu juro.']], cauda: 1.2, cam: (s, f) => [{ q: 'menino', x: .52, y: .42, z: mis(1.45, 1.6, fx(s, 0, 4)), claro: 1.25, cinza: .35, tinta: [1.12, 1.02, .82], vento: .4, cara: rosto(s, 'triste', { boca: [[0, 'triste']], pisca: [2.9], fala: [[f[0], 'Eu guardo a forja até você voltar. Eu juro.']] }) }] },
      { id: 'doze', h: 860, vao: 130, inc: [-30, 30], vem: 'esq', papel: '#141a26', primeira: 1.2, falas: [['fala', 270, 120, 'Eu tinha doze anos.', [450, 430]], ['fala', 700, 750, 'Eu nunca pedi para você ir.', [560, 540], .5]], cauda: 1, cam: (s, f) => edr(s, { cinza: mis(.2, .6, fx(s, 1, 6)), claro: .95, z: mis(1.3, 1.5, fx(s, 0, 7)), cara: rosto(s, [[0, 'triste'], [f[1] - .3, 'serio', .5]], { boca: [[0, 'triste'], [f[1] - .3, 'fecha', .3]], pisca: [1, f[1] - .35], fala: [[f[0], 'Eu tinha doze anos.'], [f[1], 'Eu nunca pedi para você ir.']] }) }) },
      { id: 'coroa', h: 640, inc: [30, -30], vem: 'dir', som: [[.1, 'M', 'gelo']], falas: [['caixa', 420, 550, 'Do outro lado da praça, a mulher da coroa olha para a porta.']], cauda: 1, cam: s => [{ q: 'perfil', x: .1, y: .1, z: 3, claro: .55, vento: 0 }, { img: 'g-isolda', x: .5, y: .36, z: mis(1.02, 1.1, fx(s, 0, 5)), claro: .86 }] },
      { id: 'viu', h: 300, inc: [-35, 35], vem: 'esq', dura: 2.4, som: [[.5, 'S', 'golpe']], treme: [[.5, 10]], sfx: [[.5, 'TUM', 830, 40, 160, 8, VERMELHO]], cam: s => edr(s, { ...frio, x: .515, y: .309, z: mis(1.85, 2.05, sai(s)), cara: rosto(s, [[0, 'triste'], [.4, 'choque', .12], [1.6, 'frio', .15]], {}) }) },

      /* ---- no ouvido ---- */
      { id: 'ouvido', h: 340, vao: 240, inc: [-20, 20], vem: 'nada', sem: 1, papel: '#000000', foco: [150, 1.08], primeira: 1.5, som: [[0, 'C', 1.2]], falas: [['baixo', 500, 520, 'Por que você não ficou morto?']], cauda: 1.8, cam: s => edr(s, { ...gelado, x: .515, y: .315, z: mis(1.75, 2.05, fx(s, 0, 5)), claro: .8 * fx(s, 0, .8), cara: rosto(s, 'frio', { pisca: [3.2] }) }) },

      /* ---- para a praça ouvir ---- */
      { id: 'enterrei', h: 960, vao: 420, inc: [-30, 35], vem: 'soco', papel: '#0f1420', som: [[0, 'S', 'golpe']], treme: [[0, 14]], falas: [['caixa', 300, 80, 'Ele levanta a voz. Para a praça inteira ouvir.'], ['fala', 690, 830, 'Eu enterrei meu irmão!', [560, 640], .1]], cam: (s, f) => edr(s, { ...gelado, y: .365, z: mis(1.12, 1.22, fx(s, 0, 5)), cara: rosto(s, 'frio', { boca: [[0, 'fecha'], [f[1], 'grito', .1], [f[1] + 1.4, 'fecha', .3]], pisca: [1.6] }) }) },
      { id: 'conheco', h: 700, inc: [35, 25], vem: 'dir', primeira: .9, falas: [['fala', 290, 610, 'Eu não conheço este homem.', [470, 460]]], cauda: 1.2, cam: (s, f) => edr(s, { ...gelado, x: .52, y: .365, z: mis(1.65, 1.95, fx(s, 0, 4)), rot: -.03, cara: rosto(s, 'frio', { pisca: [3.1], fala: [[f[0], 'Eu não conheço este homem.']] }) }) },
      { id: 'quebra', h: 960, inc: [30, -25], vem: 'esq', quebra: 2.6, fimq: 2.6, dura: 4.4, linhas: [.35, .5, '#05060c'], som: [[1.3, 'S', 'risco'], [2.6, 'S', 'ferro']], treme: [[1.35, 14], [2.6, 30]], sfx: [[1.4, 'CRAC', 290, 190, 230, -10, '#ffffff', 2.6]], cam: s => bran(s, { cinza: .7, claro: .92, y: .36, z: mis(1.3, 1.5, fx(s, 0, 2.6)), vento: .3, cara: rosto(s, [[0, 'triste'], [.5, 'choque', .2]], { boca: [[0, 'fecha'], [.5, 'pouco', .2]] }) }) },
      { id: 'prendam', h: 980, vao: 120, inc: [-30, 45], vem: 'soco', camDura: .3, papel: '#3d0509', primeira: .12, linhas: [1, .42, '#0a0204'], som: [[0, 'S', 'golpe']], treme: [[0, 40]], clarao: [0], falas: [['grito', 530, 890, 'Prendam-no!']], cauda: 1.4, cam: s => edr(s, { y: .395, z: mis(1.5, 1.32, sai(s / 1.4)), rot: .06, tinta: [1.12, .3, .28], fundo: .6, cara: rosto(s, 'frio', { boca: [[0, 'pouco'], [.05, 'grito', .1], [1.9, 'triste', .3]] }) }) },

      /* ---- a porta fecha; no último fio de luz o rosto dele cede. É a pista de que era medo ---- */
      { id: 'fecha', h: 1130, vao: 180, m: 70, inc: [-20, -20], vem: 'fecha', papel: '#1a0a08', dura: 5.2, som: [[0, 'M', 'vazio'], [3.42, 'S', 'tranca']], treme: [[3.4, 34]], sfx: [[3.45, 'CLAC', 500, 560, 360, -6, '#ffffff']], cam: s => edr(s, { z: mis(1.3, 1.45, fx(s, 0, 4)), cinza: .4, vento: .3, cara: rosto(s, [[0, 'frio'], [1.4, 'triste', .6]], { pisca: [2.7] }) }) },
      { id: 'brasa', h: 2500, vao: 400, vem: 'nada', sem: 1, tudo: 1, papel: '#000000', dura: 9.8, brasas: s => s > 2 ? 80 : 0, som: [[.5, 'M', 'explode']], treme: [[2, 26]], clarao: [2], cam: s => { const a = fx(s, 2, 2.3), k = Math.max(0, 1 - Math.abs(s - 2.3) / 1.2); return [{ q: 'masc', x: .515, y: mis(.36, .46, fx(s, 3, 7)), z: s < 2 ? mis(2.4, 2.6, s / 2) : mis(2.3, 1.04, fx(s, 3, 7)), claro: s < 2 ? mis(0, .34, fx(s, .3, 1.4)) : 1.08, pulso: a * (1 + k * 1.2 + .35 * Math.sin(s * 3)), cinza: .5 * (1 - a), vento: .5 + a * 1.1, fundo: s < 2 ? .1 : 1 }]; } },
    ],
  };
  /* ================= CAPÍTULO 1 ================= */
  /* retratos recortados sobre um fundo. cada um recebe a luz da cena: brasa, chuva ou madrugada */
  const LUZ = { brasa: { claro: 1.15, luz: ['#ff7a2a', -1, .3] }, chuva: { cinza: .1, tom: '#e4e6ee', claro: 1.15 }, cedo: { cinza: .1, tom: '#c4d0ec', claro: 1.2 }, noite: { tom: '#e8dcea', claro: 1.15, luz: ['#ff6a24', 1, .3] }, sangue: { tom: '#ff7a68', claro: 1.15 }, cova: { tom: '#dfe0ea', claro: 1.05, luz: ['#ff8a3a', -1, .3] } };
  const FUNDO = { cova: { img: 'fundo-cova', y: .45, z: 1.15, claro: .85 }, brasa: { img: 'fundo-forja', y: .5, z: 1.6, claro: .75 }, chuva: { img: 'fundo-aldeia', y: .42, z: 1.5, cinza: .85, tom: '#8a90a4', claro: .8 }, cedo: { img: 'fundo-aldeia', y: .42, z: 1.5, cinza: .7, tom: '#6a86c0', claro: .75 }, noite: { img: 'fundo-aldeia', y: .42, z: 1.5, claro: .7 }, sangue: { img: 'fundo-aldeia', y: .42, z: 1.5, tom: '#c01010', claro: .6 } };
  const ROSTOS = { teo: [.52, .43, 1.55], nino: [.52, .44, 1.55], joaquim: [.52, .41, 1.55], marta: [.51, .4, 1.55], garra: [.5, .43, 1.5], beno: [.5, .43, 1.5], batedor: [.5, .36, 1.35] };
  /* gente('teo-triste', 'chuva', s, { z: 1.2 aproxima, dx e dy deslocam }) */
  const gente = (n, l, s, o = {}) => { const [x, y, z] = ROSTOS[n.split('-')[0]], k = (o.z || 1) * mis(1, 1.07, fx(s, 0, 5)); return [{ ...FUNDO[l], x: .5 + (o.fx || 0) }, { fig: 't-' + n, x: x + (o.dx || 0), y: y + (o.dy || 0), z: z * k, ...LUZ[l], ...o.luz }]; };
  const ilu = (img, a, b, d = 6, o = {}) => s => [{ img, x: mis(a[0], b[0], fx(s, 0, d)), y: mis(a[1], b[1], fx(s, 0, d)), z: mis(a[2], b[2], fx(s, 0, d)), ...o }];
  const bate = (...T) => ({ som: T.map(t => [t, 'S', 'martelo']), treme: T.map(t => [t, 13]) }), pancada = t => ({ som: [[t, 'S', 'golpe']], treme: [[t, 10]] });

  /* a forja velha: quem é Téo */
  const c1forja = { quadros: () => [
    { id: 'lenda', h: 760, vao: 0, inc: [0, -40], vem: 'sonho', papel: '#0b0609', foco: [120, 1], brasas: () => 24, primeira: 1.3, som: [[.2, 'S', 'vento']], falas: [['caixa', 420, 700, 'Cem anos depois, ninguém em Cinzal gosta de dizer o nome do Ferreiro.']], cauda: 1, cam: s => [{ q: 'masc', x: .515, y: .37, z: mis(1.7, 1.5, fx(s, 0, 6)), claro: .42, cinza: .5, pulso: .25 + .15 * Math.sin(s * 2), vento: .5 }] },
    { id: 'sonho', h: 900, vao: 120, inc: [-40, 30], vem: 'dir', papel: '#24100c', brasas: () => 50, ...bate(.5, 1.9, 3.3), sfx: [[.5, 'TLAM', 230, 150, 190, -10, '#ffcf87'], [1.9, 'TLAM', 780, 90, 230, 8, VERMELHO]], primeira: 2.3, falas: [['caixa', 560, 800, 'Téo, o filho mais velho do barão, sonha toda noite que está martelando.']], cam: s => ilu('sonho', [.5, .5, 1.35], [.5, .44, 1.05])(s) },
    { id: 'acorda', h: 420, vao: 90, inc: [35, -35], vem: 'esq', papel: '#141a26', dura: 2.6, ...pancada(.4), sfx: [[.4, 'TUM', 830, 40, 150, 8, VERMELHO]], cam: s => gente('teo-triste', 'cedo', s, { z: 1.9, dy: -.02 }) },
    { id: 'desce', h: 1300, vao: 100, inc: [-30, -30], vem: 'cima', papel: '#3a1c12', foco: [60, 1], brasas: () => 40, som: [[.2, 'M', 'infancia'], [1, 'S', 'martelo'], [3.2, 'S', 'martelo']], treme: [[1, 9], [3.2, 9]], sfx: [[1, 'TLAM', 200, 1010, 170, -9, '#ffcf87']], primeira: 1.7, falas: [['caixa', 560, 1230, 'Então ele desce, acende o fogo e martela.']], cauda: 1, cam: s => ilu('forja1', [.42, .3, 1.5], [.5, .5, 1.02], 5)(s) },
    { id: 'menino', h: 620, inc: [30, 30], vem: 'dir', dura: 2.8, som: [[.8, 'S', 'martelo']], cam: s => gente(s < 1.3 ? 'nino' : 'nino-leve', 'brasa', s, { dx: .03 }) },
  ] };

  /* a marca */
  const c1marca = { quadros: () => [
    { id: 'olha', h: 460, vao: 0, inc: [-30, 30], vem: 'esq', papel: '#0d1420', foco: [300, 1], dura: 2, som: [[.1, 'M', 'gelo']], cam: s => gente('teo', 'cedo', s, { z: 1.7 }) },
    { id: 'marca', h: 1350, vao: 70, inc: [30, -20], vem: 'cima', som: [[.7, 'S', 'risco']], primeira: 1.4, falas: [['caixa', 640, 1230, 'Téo nasceu com isso.']], cauda: 1, cam: ilu('marca', [.5, .42, 1.12], [.5, .33, 1.55], 5) },
    { id: 'nino', h: 600, inc: [-25, 25], vem: 'dir', dura: 2.4, ...pancada(.3), sfx: [[.3, 'TUM', 180, 60, 150, -8, VERMELHO]], cam: s => gente('nino-choque', 'cedo', s, { z: 1.1 }) },
    { id: 'lenda', h: 820, inc: [30, -30], vem: 'esq', papel: '#2a0f0a', brasas: () => 40, falas: [['caixa', 400, 720, 'A lenda diz que um dia o Ferreiro renasce, com essa mesma marca.']], cauda: 1.4, cam: ilu('festa', [.5, .2, 2], [.505, .16, 2.7], 6) },
  ] };

  /* a Festa das Cinzas: o que Cinzal conta para as crianças */
  const c1festa = { quadros: () => [
    { id: 'criancas', h: 820, vao: 0, inc: [0, -40], vem: 'sonho', papel: '#1c0d0a', foco: [130, 1], brasas: () => 50, som: [[0, 'M', 'espera'], [.3, 'S', 'risco']], falas: [['caixa', 400, 90, 'Toda criança de Cinzal conhece a história.']], cam: ilu('festa', [.5, .62, 1.35], [.5, .58, 1.15], 5) },
    { id: 'boneco', h: 1380, vao: 80, inc: [-35, 30], vem: 'cima', brasas: () => 70, dura: 3.4, som: [[.4, 'S', 'risco']], cam: ilu('festa', [.5, .5, 1.5], [.5, .4, 1.04], 3.4) },
    { id: 'monstro', h: 1000, vao: 110, inc: [30, -30], vem: 'soco', papel: '#3d0509', linhas: [.8, .42, '#0a0204'], brasas: () => 90, som: [[0, 'S', 'golpe']], treme: [[0, 22]], clarao: [0], primeira: 1, falas: [['caixa', 500, 900, 'O Ferreiro voltou da guerra e queimou a própria aldeia.']], cauda: 1, cam: s => [{ q: 'masc', x: .515, y: .37, z: mis(1.35, 1.55, fx(s, 0, 5)), tinta: [1.15, .4, .3], pulso: 1 + .4 * Math.sin(s * 5), vento: 1.4 }] },
    { id: 'teo', h: 720, vao: 110, inc: [-30, 30], vem: 'esq', papel: '#1c0d0a', brasas: () => 40, primeira: 1.2, falas: [['caixa', 620, 620, 'E um dia ele volta, para terminar o serviço.']], cauda: 1.6, cam: s => gente('teo-triste', 'noite', s, { z: 1.05, dx: .06 }) },
  ] };

  /* o juramento. antes da escolha: a pergunta do enviado */
  const enviado = (x, y, z, d) => ilu('enviado', [x, y, z], [x, y - .01, z * 1.1], d || 6, { cinza: .15 });
  const c1heranca = { quadros: () => [
    { id: 'praca', h: 1250, vao: 0, inc: [0, -40], vem: 'sonho', papel: '#12151d', foco: [60, 1], som: [[0, 'C', 1], [.2, 'M', 'vazio'], [.4, 'S', 'vento']], primeira: 1.2, falas: [['caixa', 400, 1130, 'A terra tem um dono só. É a lei do reino.']], cam: ilu('heranca', [.6, .36, 1.35], [.5, .45, 1.02], 5) },
    { id: 'lei', h: 880, inc: [-30, 25], vem: 'dir', falas: [['fala', 270, 110, 'Um filho fica.', [430, 330]], ['fala', 690, 770, 'Os outros saem até o amanhecer. E não voltam.', [560, 560], .2]], cam: enviado(.5, .36, 1.15) },
    { id: 'pergunta', h: 420, inc: [30, -30], vem: 'esq', foco: [120, 1], falas: [['fala', 500, 480, 'Barão. Qual é o seu primeiro filho?', [500, 340]]], cauda: 1, cam: enviado(.5, .22, 2.1) },
    { id: 'cala', h: 760, vao: 260, inc: [-30, 30], vem: 'dir', ...pancada(.8), sfx: [[.8, 'TUM', 820, 80, 160, 8, VERMELHO]], primeira: 1.3, falas: [['caixa', 420, 670, 'O barão abre a boca. Não sai nada.']], cam: s => gente('joaquim', 'chuva', s) },
    { id: 'mae', h: 640, inc: [25, -25], vem: 'esq', falas: [['cochicho', 730, 540, 'Joaquim…', [570, 420]]], cam: s => gente(s < 1 ? 'marta' : 'marta-triste', 'chuva', s, { dx: .05 }) },
    { id: 'pena', h: 800, inc: [-25, 30], vem: 'dir', falas: [['fala', 290, 110, 'Terra que dá herança a um marcado é punida.', [430, 330]], ['fala', 700, 720, 'São trezentas famílias. E eu perguntei uma coisa simples.', [560, 520], .2]], cam: enviado(.4, .34, 1.5) },
    { id: 'povo', h: 860, inc: [30, -30], vem: 'esq', falas: [['caixa', 450, 760, 'Se ele disser que sim, trezentas famílias perdem a casa.']], cauda: 1, cam: ilu('povo', [.38, .42, 1.3], [.58, .45, 1.12], 5) },
    { id: 'pai', h: 420, inc: [-35, 35], vem: 'dir', dura: 2.2, cam: s => gente('joaquim-triste', 'chuva', s, { z: 1.8, dy: -.03 }) },
    { id: 'filho', h: 780, inc: [30, -30], vem: 'esq', ...pancada(.5), primeira: 1, falas: [['caixa', 560, 690, 'Se disser que não, perde você.']], cauda: 1.4, cam: s => gente('teo', 'chuva', s, { z: 1.1, dx: -.03 }) },
  ] };

  /* depois da escolha: o pai nega o filho, e a frase de cem anos atrás volta. o quadro de Edric é o mesmo da página da porta */
  const c1nega = { quadros: ({ calou }) => [
    ...(calou ? [
      { id: 'espera', h: 760, vao: 0, inc: [0, -30], vem: 'esq', papel: '#12151d', foco: [140, 1], som: [[0, 'M', 'vazio']], falas: [['caixa', 450, 90, 'Téo espera. É o pai dele. Ele vai dizer alguma coisa.']], cauda: 1.2, cam: s => gente('teo-triste', 'chuva', s) },
      { id: 'soldado', h: 720, inc: [-25, 25], vem: 'dir', falas: [['fala', 690, 630, 'Soldado. Descubra a testa dele.', [560, 450]]], cam: enviado(.5, .33, 1.6) },
    ] : [
      { id: 'soueu', h: 860, vao: 0, inc: [0, -30], vem: 'esq', papel: '#12151d', foco: [120, 1], som: [[0, 'M', 'vazio']], falas: [['fala', 270, 100, 'Sou eu.', [430, 400]], ['fala', 700, 760, 'E eu não posso herdar nada.', [560, 560], .3]], cam: s => gente('teo-triste', 'chuva', s) },
    ]),
    { id: 'marca', h: 1150, inc: [30, -30], vem: 'cima', som: [[.5, 'S', 'risco']], primeira: 1.2, falas: [['caixa', 440, 1050, calou ? 'Uma mão fria levanta a franja dele. A praça inteira prende a respiração.' : 'Ele levanta a franja. A praça inteira prende a respiração.']], cam: ilu('marca', [.5, .4, 1.12], [.5, .33, 1.6], 4, { cinza: .15 }) },
    { id: 'eseu', h: 700, inc: [-30, 30], vem: 'dir', falas: [['fala', 280, 610, 'Barão. Este rapaz é seu filho?', [430, 430]]], cauda: 1, cam: enviado(.48, .33, 1.8) },
    ...(calou ? [
      { id: 'olhapai', h: 640, inc: [30, -30], vem: 'esq', dura: 2.6, ...pancada(1.1), sfx: [[1.1, 'TUM', 820, 70, 150, 8, VERMELHO]], cam: s => gente('joaquim', 'chuva', s, { z: 1.2 }) },
      { id: 'nega', h: 800, inc: [-30, 30], vem: 'dir', primeira: 1, falas: [['fala', 690, 710, 'Este rapaz não é meu filho.', [560, 500]]], cauda: 1.4, cam: s => gente('joaquim-triste', 'chuva', s, { z: 1.05 }) },
    ] : [
      { id: 'cabeca', h: 640, inc: [30, -30], vem: 'esq', falas: [['caixa', 500, 550, 'Téo olha para o pai e faz que não com a cabeça, bem devagar.']], cam: s => gente('teo-triste', 'chuva', s, { z: 1.15, dx: .006 * Math.sin(s * 3.2) }) },
      { id: 'nega', h: 800, inc: [-30, 30], vem: 'dir', primeira: 1.4, falas: [['fala', 720, 700, 'Não.', [560, 500]]], cauda: 1.6, cam: s => gente('joaquim-triste', 'chuva', s, { z: 1.05 }) },
    ]),
    { id: 'eco', h: 960, vao: 260, inc: [-30, 45], vem: 'soco', camDura: .3, papel: '#3d0509', linhas: [.8, .42, '#0a0204'], som: [[0, 'C', .4], [0, 'S', 'ferro']], treme: [[0, 34]], clarao: [0], primeira: .5, falas: [['fala', 280, 110, 'Eu enterrei meu irmão!', [430, 380]], ['fala', 690, 850, 'Eu não conheço este homem.', [560, 640], .1]], cauda: .9, cam: (s, f) => edr(s, { y: .365, z: mis(1.25, 1.4, fx(s, 0, 5)), tinta: [1.12, .34, .3], fundo: .6, cara: rosto(s, 'frio', { fala: [[f[0], 'Eu enterrei meu irmão!'], [f[1], 'Eu não conheço este homem.']] }) }) },
    { id: 'oque', h: 800, vao: 240, inc: [30, -30], vem: 'esq', papel: '#12151d', ...pancada(0), sfx: [[0, 'TUM', 830, 30, 180, 8, VERMELHO]], falas: [['fala', 260, 680, 'O quê…?', [430, 500]]], cam: s => gente('teo-choque', 'chuva', s, { z: 1.1 }) },
    { id: 'nunca', h: 330, inc: [-30, 30], vem: 'dir', foco: [120, 1], falas: [['caixa', 500, 400, 'A frase veio de lugar nenhum. Téo nunca ouviu isso na vida.']], cauda: 1, cam: s => gente('teo-choque', 'chuva', s, { z: 2.1, dy: -.02 }) },
    { id: 'mentira', h: 1180, vao: 260, inc: [-35, 40], vem: 'soco', papel: '#1a2030', linhas: [.5, .5, '#05060c'], som: [[0, 'S', 'golpe'], [.2, 'M', 'infancia2']], treme: [[0, 26]], primeira: .2, falas: [['grito', 290, 70, 'É mentira!'], ['fala', 700, 1090, 'Ele é meu irmão!', [540, 640]]], cam: ilu('empurra', [.5, .42, 1.25], [.5, .5, 1.02], 4) },
    { id: 'pense', h: 860, inc: [30, -30], vem: 'dir', falas: [['fala', 270, 100, 'Menino. Pense bem.', [430, 330]], ['fala', 700, 770, 'Você tem um irmão?', [560, 540], .5]], cauda: 1, cam: enviado(.5, .35, 1.35) },
    { id: 'casas', h: 820, inc: [-30, 30], vem: 'esq', som: [[.2, 'M', 'vazio']], falas: [['caixa', 460, 720, 'Os soldados olham para as casas. O Nino olha para o Téo.']], cauda: 1.4, cam: ilu('povo', [.68, .42, 1.4], [.35, .42, 1.55], 5) },
  ] };

  /* o menino mente para salvar a vila */
  const c1jura = { quadros: () => [
    { id: 'nao', h: 900, vao: 0, inc: [0, -35], vem: 'esq', papel: '#12151d', foco: [110, 1], ...pancada(.9), som: [[0, 'M', 'infancia2'], [.9, 'S', 'golpe']], primeira: 2, falas: [['cochicho', 700, 790, '…Não, senhor.', [560, 590]]], cauda: 1.4, cam: s => gente('nino-triste', 'chuva', s) },
    { id: 'terra', h: 860, inc: [-30, 30], vem: 'dir', falas: [['fala', 270, 100, 'Então a terra é sua.', [430, 330]], ['fala', 680, 770, 'O marcado não herda, não usa título e não comanda homem nenhum.', [560, 530], .2]], cam: enviado(.5, .35, 1.25) },
    { id: 'prazo', h: 440, inc: [30, -30], vem: 'esq', foco: [120, 1], falas: [['fala', 500, 500, 'Tem até o amanhecer. Se voltar a pisar aqui, volta como inimigo.', [500, 350]]], cam: enviado(.5, .22, 2.1) },
    { id: 'espada', h: 780, vao: 300, inc: [-25, 25], vem: 'dir', som: [[.4, 'S', 'ferro']], falas: [['caixa', 460, 690, 'Põem uma espada na mão do Nino para ele jurar. Ele não consegue levantar.']], cauda: 1, cam: s => gente('nino-triste', 'chuva', s, { z: 1.25, dx: -.05, dy: .03 }) },
    { id: 'pensa', h: 360, vao: 240, sem: 1, vem: 'sonho', papel: '#000000', foco: [180, 1], primeira: 1.2, falas: [['baixo', 500, 560, 'E se o homem que disse aquela frase também não teve escolha?']], cauda: 1.8, cam: s => gente('teo-triste', 'chuva', s, { z: 1.9, luz: { claro: .7 } }) },
  ] };

  /* a ferradura. o quadro do soldadinho é a mesma frase, dita pelo outro irmão */
  const c1ferradura = { quadros: () => [
    { id: 'grito', h: 1240, vao: 0, inc: [0, -40], vem: 'soco', papel: '#0f1626', foco: [130, 1], linhas: [.4, .5, '#060a14'], som: [[0, 'S', 'passos'], [.3, 'M', 'infancia2']], primeira: .4, falas: [['grito', 200, 190, 'TÉO!'], ['caixa', 620, 1140, 'Ele correu descalço. Na mão, uma ferradura.', null, .3]], cam: ilu('correndo', [.5, .5, 1.02], [.5, .28, 1.22], 5) },
    { id: 'ferradura', h: 860, inc: [-30, 30], vem: 'dir', som: [[.3, 'S', 'ferro']], falas: [['fala', 290, 100, 'Fiz para você.'], ['fala', 710, 780, 'Ficou meio torto.', null, .3]], cauda: 1, cam: ilu('ferradura', [.5, .5, 1.05], [.5, .5, 1.2], 6) },
    { id: 'para', h: 380, inc: [30, -30], vem: 'esq', dura: 1.8, ...pancada(.3), sfx: [[.3, 'TUM', 830, 40, 150, 8, VERMELHO]], cam: s => gente('teo-choque', 'cedo', s, { z: 2 }) },
    { id: 'eco', h: 820, vao: 130, m: 70, inc: [-15, -15], vem: 'sonho', claro: 1, papel: '#e9dcc3', som: [[0, 'S', 'vento']], primeira: 1, falas: [['sonho', 500, 760, 'Alguém já disse isso. Nesta terra. Com essas palavras.']], cauda: 1.2, cam: ilu('mao', [.5, .5, 1.5], [.5, .47, 1.25], 6, { cinza: .35, tom: '#ffeccc' }) },
    { id: 'perfeito', h: 760, vao: 200, inc: [-30, 30], vem: 'esq', papel: '#0f1626', falas: [['fala', 270, 660, 'Está perfeito.', [430, 480]]], cam: s => gente('teo-triste', 'cedo', s) },
    { id: 'volta', h: 760, inc: [30, -30], vem: 'dir', falas: [['fala', 720, 660, 'Quando você volta?', [560, 500]]], cauda: 1, cam: s => gente('nino-triste', 'cedo', s) },
    { id: 'quase', h: 400, inc: [-30, 30], vem: 'esq', foco: [110, 1], primeira: 1, falas: [['caixa', 500, 460, 'Téo quase promete. Alguma coisa nele sabe o que uma promessa faz com um irmão.']], cauda: 1.4, cam: s => gente('teo-triste', 'cedo', s, { z: 1.9 }) },
  ] };

  /* a partida */
  const c1portao = { quadros: () => [
    { id: 'carta', h: 860, vao: 0, inc: [0, -35], vem: 'esq', papel: '#0f1626', foco: [110, 1], som: [[0, 'M', 'infancia2']], falas: [['fala', 290, 100, 'Quando a coroa chamar o seu nome, me escreve.', [440, 330]], ['fala', 700, 770, 'Para qualquer lugar. Eu acho a carta.', [560, 560], .2]], cam: s => gente('teo', 'cedo', s) },
    { id: 'perder', h: 680, inc: [-25, 25], vem: 'dir', falas: [['fala', 720, 590, 'E se ela se perder?', [560, 440]]], cam: s => gente('nino-triste', 'cedo', s) },
    { id: 'outra', h: 680, inc: [25, -25], vem: 'esq', primeira: 1, falas: [['fala', 270, 590, 'Escreve outra.', [430, 420]]], cauda: 1, cam: s => gente('teo-leve', 'cedo', s) },
    { id: 'vai', h: 1500, vao: 160, inc: [-20, -20], vem: 'sonho', foco: [0, 1], som: [[.4, 'S', 'passos'], [3.2, 'S', 'passos']], primeira: 1.4, falas: [['caixa', 380, 120, 'Um martelo, uma ferradura torta e quarenta moedas.'], ['caixa', 600, 1400, 'Atrás dele, um menino contou os passos até não ver mais nada.', null, .6]], cauda: 1, cam: ilu('portao', [.5, .42, 1.35], [.5, .48, 1.02], 7) },
    { id: 'conta', h: 460, vao: 130, sem: 1, vem: 'sonho', papel: '#060a14', foco: [150, 1], falas: [['baixo', 500, 580, 'Um… dois… três… cinco…']], cauda: 1.8, cam: s => gente('nino-triste', 'cedo', s, { z: 1.7 }) },
  ] };

  /* a mão que não é a dele */
  const c1sonho = { quadros: () => [
    { id: 'fogo', h: 1000, vao: 0, inc: [0, -40], vem: 'sonho', papel: '#0b0609', foco: [90, 1], brasas: () => 60, som: [[0, 'M', 'espera'], [.6, 'S', 'martelo'], [2, 'S', 'martelo'], [3.4, 'S', 'martelo']], treme: [[.6, 14], [2, 14], [3.4, 14]], sfx: [[.6, 'TLAM', 220, 180, 200, -10, '#ffcf87'], [2, 'TLAM', 770, 90, 240, 8, VERMELHO]], primeira: 1.1, falas: [['caixa', 460, 900, 'Fogo. Um martelo. Uma mão que não é a dele.']], cam: ilu('sonho', [.45, .5, 1.45], [.5, .45, 1.05], 5) },
    { id: 'mao', h: 560, inc: [-35, 35], vem: 'dir', som: [[.5, 'S', 'martelo']], treme: [[.5, 16]], primeira: .9, falas: [['caixa', 330, 480, 'A mão não erra nunca.']], cam: ilu('sonho', [.72, .33, 2.2], [.7, .34, 2.6], 4) },
    { id: 'olhos', h: 330, inc: [35, -35], vem: 'esq', dura: 2.4, papel: '#2a0f0a', brasas: () => 40, cam: s => bran(s, { ...quente, y: .315, z: mis(2, 2.2, fx(s, 0, 3)), cara: rosto(s, 'serio', { pisca: [1.2] }) }) },
    { id: 'acorda', h: 860, vao: 130, inc: [-30, 40], vem: 'soco', papel: '#141a26', linhas: [.5, .46, '#060a14'], som: [[0, 'C', .3], [0, 'S', 'golpe']], treme: [[0, 26]], clarao: [0], sfx: [[.05, 'TUM', 800, 80, 210, 8, VERMELHO]], dura: 2.8, cam: s => gente('teo-choque', 'cedo', s) },
  ] };

  /* a espada recém-forjada escuta o nome de casa */
  const c1memoria = { quadros: () => [
    { id: 'lamina', h: 1350, vao: 0, inc: [0, -40], vem: 'sonho', papel: '#0b0609', foco: [40, 1], brasas: s => s > 1.8 ? 70 : 14, som: [[0, 'M', 'infancia'], [1.8, 'S', 'risco']], clarao: [1.8], sfx: [[1.8, 'FSSSH', 720, 330, 200, 8, '#ffcf87']], primeira: 2.6, falas: [['caixa', 430, 1230, 'A lâmina acendeu sozinha.']], cam: s => [{ img: 'memoria', x: mis(.4, .45, fx(s, 0, 5)), y: mis(.5, .36, fx(s, 0, 5)), z: mis(1.6, 1.15, fx(s, 0, 5)), claro: mis(.35, 1, fx(s, 1.7, 2)) }] },
    { id: 'susto', h: 760, inc: [-30, 30], vem: 'dir', brasas: () => 50, dura: 2.4, cam: s => [{ q: 'jovem', x: .515, y: .33, z: mis(1.35, 1.45, fx(s, 0, 3)), luz: ouro(.28 + .06 * Math.sin(s * 9)), vento: .4, cara: rosto(s, 'choque', { boca: [[0, 'pouco']] }) }] },
    { id: 'nome', h: 620, inc: [30, -30], vem: 'esq', brasas: () => 70, falas: [['caixa', 480, 540, 'Como se tivesse escutado o nome de casa.']], cauda: 1.6, cam: ilu('memoria', [.24, .24, 2.4], [.24, .3, 2.1], 5) },
  ] };

  /* o golpe de aura: a promessa de Bran, cumprida cem anos depois */
  const c1aura = { quadros: () => [
    { id: 'ferro', h: 860, vao: 0, inc: [0, -35], vem: 'sonho', papel: '#0b0609', foco: [110, 1], brasas: () => 24, som: [[0, 'M', 'vazio']], primeira: 1.2, falas: [['caixa', 330, 770, 'Está quente.']], cam: ilu('ferro', [.5, .5, 1.05], [.5, .5, 1.35], 5) },
    { id: 'volta', h: 640, vao: 110, m: 90, inc: [-15, -15], vem: 'sonho', claro: 1, papel: '#e9dcc3', falas: [['sonho', 500, 590, 'Você volta?']], cauda: 1, cam: (s, f) => [{ q: 'menino', x: .52, y: .42, z: mis(1.45, 1.6, fx(s, 0, 4)), claro: 1.2, cinza: .35, tinta: [1.12, 1.02, .82], vento: .4, cara: rosto(s, 'choro', { boca: [[0, 'triste']], pisca: [2.4], fala: [[f[0], 'Você volta?']] }) }] },
    { id: 'promete', h: 700, vao: 110, inc: [-30, 30], vem: 'dir', papel: '#2a160e', falas: [['fala', 280, 610, 'Eu volto. Eu prometo.', [440, 460]]], cauda: 1, cam: (s, f) => bran(s, { ...morno, z: mis(1.4, 1.6, fx(s, 0, 5)), pulso: .3 * fx(s, 1, 4), cara: rosto(s, 'triste', { boca: [[0, 'triste']], pisca: [1.9], fala: [[f[0], 'Eu volto. Eu prometo.']] }) }) },
    { id: 'fecha', h: 360, inc: [35, -35], vem: 'esq', dura: 1.6, som: [[.7, 'S', 'ferro']], treme: [[.7, 16]], cam: ilu('ferro', [.5, .55, 2], [.5, .55, 2.5], 2) },
    { id: 'aura', h: 2500, vao: 420, vem: 'nada', sem: 1, tudo: 1, papel: '#000000', brasas: () => 130, som: [[0, 'S', 'golpe'], [.1, 'M', 'tema']], treme: [[0, 40], [.5, 18]], clarao: [0], dura: 7.4, cam: s => [{ img: 'aura', x: .5, y: mis(.28, .46, fx(s, 1.2, 5)), z: mis(2.1, 1.04, fx(s, 1.2, 5)) }] },
    { id: 'tempo', h: 860, vao: 300, inc: [-30, 30], vem: 'soco', papel: '#3a1408', brasas: () => 100, linhas: [.5, .46, '#1a0602'], falas: [['fala', 730, 790, 'Hoje eu cheguei a tempo.', [560, 560]]], cauda: 1.4, cam: ilu('aura', [.5, .345, 1.45], [.5, .325, 1.7], 4) },
  ] };

  /* o preço: agora quem assusta é ele */
  const c1medo = { quadros: () => [
    { id: 'mao', h: 1350, vao: 0, inc: [0, -40], vem: 'sonho', papel: '#0b0609', foco: [40, 1], brasas: () => 14, dura: 3.2, som: [[0, 'C', 1], [.3, 'M', 'vazio']], cam: ilu('medo', [.66, .66, 1.5], [.5, .48, 1.02], 4) },
    { id: 'olho', h: 640, inc: [-30, 30], vem: 'dir', dura: 2.2, ...pancada(.3), sfx: [[.3, 'TUM', 180, 70, 160, -8, VERMELHO]], cam: s => gente('nino-choque', 'noite', s, { z: 1.15 }) },
    { id: 'passo', h: 860, inc: [30, -30], vem: 'esq', som: [[.4, 'S', 'passos']], primeira: .9, falas: [['caixa', 320, 780, 'O Nino deu um passo para trás.']], cauda: 1, cam: ilu('recua', [.5, .4, 1.25], [.5, .46, 1.04], 5) },
    { id: 'voce', h: 760, vao: 200, inc: [-30, 30], vem: 'sonho', papel: '#141a26', primeira: 1.6, falas: [['caixa', 300, 670, 'De você.']], cauda: 1.8, cam: s => gente(s < 1.4 ? 'teo' : 'teo-triste', 'noite', s, { z: 1.05 }) },
  ] };

  /* a capital */
  const c1capital = { quadros: () => [
    { id: 'estrada', h: 820, vao: 0, inc: [0, -40], vem: 'sonho', papel: '#0f1626', foco: [120, 1], som: [[0, 'M', 'tema'], [.3, 'S', 'vento'], [1, 'S', 'passos']], falas: [['caixa', 420, 100, 'O ferro puxa para um lado, como se chamasse os outros pedaços.']], brasas: () => 24, cam: ilu('ferro', [.3, .72, 1.9], [.42, .68, 1.5], 5) },
    { id: 'olhar', h: 420, inc: [-35, 35], vem: 'dir', dura: 2, papel: '#5a4420', cam: s => gente('teo', 'brasa', s, { z: 1.7 }) },
    { id: 'capital', h: 1550, vao: 110, inc: [-20, -20], vem: 'cima', som: [[.2, 'S', 'vento']], primeira: 1.2, falas: [['caixa', 400, 120, 'No terceiro dia, apareceu a capital.']], cauda: 2.4, cam: ilu('capital', [.5, .66, 1.35], [.5, .45, 1.02], 5) },
    { id: 'justo', h: 900, vao: 130, inc: [-30, 30], vem: 'esq', papel: '#141a26', ...pancada(.2), falas: [['caixa', 440, 800, 'Em cada praça, uma estátua de Edric, o Justo.']], cauda: 2, cam: s => [{ img: 'capital', x: .5, y: .2, z: 2, cinza: .5, claro: .8 }, { fig: 'edric-frente', x: .5, y: mis(.44, .36, fx(s, 0, 5)), z: mis(1.75, 1.6, fx(s, 0, 5)), cinza: 1, tom: '#b4bac4' }] },
  ] };
  /* O nome riscado: a manhã em que o nome do Beno aparece no quadro */
  const c2riscado = { quadros: () => [
    { id: 'caneca', h: 800, vao: 0, inc: [0, -35], vem: 'sonho', papel: '#14161c', foco: [60, 1], primeira: 1.6, som: [[0, 'M', 'espera']], falas: [['caixa', 330, 110, 'De manhã, sobrou uma caneca na pia.']], cauda: 1.2, cam: ilu('risc-caneca', [.4, .45, 1.2], [.6, .55, 1.35], 6, { cinza: .2 }) },
    { id: 'olho', h: 420, inc: [-35, 35], vem: 'dir', dura: 2.2, papel: '#1c1a20', cam: s => gente('teo', 'noite', s, { z: 1.7 }) },
    { id: 'quadro', h: 1420, vao: 110, inc: [-20, -30], vem: 'cima', papel: '#0b0609', primeira: 1.9, som: [[1.5, 'S', 'risco']], treme: [[1.5, 9]], falas: [['caixa', 420, 120, 'Doze riscos no quadro.'], ['caixa', 620, 1290, 'O último ainda escorria.', , 1.2]], cauda: 1.8, cam: s => [{ img: 'risc-quadro', x: .5, y: mis(.4, .52, fx(s, 0, 5)), z: mis(1.05, 1.55, fx(s, .4, 6)) }] },
    { id: 'beno', h: 780, vao: 150, inc: [-30, 30], vem: 'soco', papel: '#0b0609', ...pancada(.1), primeira: 1, falas: [['caixa', 500, 680, 'Beno.']], cauda: 2, cam: s => gente('teo-choque', 'noite', s, { z: 1.2 }) },
  ] };
  /* a cela do esgoto */
  const c2cela = { quadros: () => [
    { id: 'mao', h: 1250, vao: 0, inc: [0, -35], vem: 'sonho', papel: '#08080c', foco: [40, 1], primeira: 1.5, som: [[0, 'M', 'espera'], [.3, 'S', 'vento']], falas: [['caixa', 400, 1130, 'Lá dentro, no escuro, alguém estava contando.']], cauda: 1.2, cam: ilu('risc-mao', [.5, .55, 1.5], [.5, .5, 1.08], 6) },
    { id: 'rosto', h: 900, vao: 120, inc: [-30, 30], vem: 'dir', papel: '#14161c', primeira: 1, falas: [['fala', 300, 780, '…onze. Doze.', [450, 620]], ['fala', 690, 840, 'Doze sou eu.', [560, 640], .5]], cauda: 1.6, cam: s => gente('beno', 'cova', s) },
  ] };
  /* o homem do fundo da galeria tem a marca */
  const c2batedor = { quadros: () => [
    { id: 'larga', h: 820, vao: 0, inc: [0, -35], vem: 'sonho', papel: '#0c0b10', foco: [60, 1], primeira: 1.4, som: [[0, 'M', 'vazio']], ...pancada(.5), falas: [['caixa', 400, 740, 'O martelo caiu. Ele não.']], cauda: 1, cam: s => gente('batedor-po', 'cova', s, { z: .86 }) },
    { id: 'marca', h: 760, vao: 110, inc: [-35, 30], vem: 'dir', papel: '#0c0b10', primeira: 1.5, som: [[.9, 'S', 'risco']], falas: [['caixa', 520, 680, 'Debaixo do pó, um corte vermelho.']], cauda: 1.2, cam: s => gente('batedor', 'cova', s, { z: mis(1.5, 2.1, fx(s, 0, 4)), dy: -.13 }) },
    { id: 'teo', h: 700, vao: 110, inc: [30, -30], vem: 'esq', papel: '#14161c', primeira: 1.2, falas: [['caixa', 420, 620, 'Igual ao que Téo esconde.']], cauda: 1.8, cam: s => gente('teo-choque', 'cova', s, { z: 1.3 }) },
  ] };
  /* a lembrança da ponte: a tábua vira pedra, e Téo vira Bran */
  const c2ponte = { quadros: () => [
    { id: 'pe', h: 1120, vao: 0, inc: [0, -40], vem: 'sonho', papel: '#0b0609', foco: [60, 1], primeira: 1.6, som: [[0, 'M', 'vazio'], [1, 'S', 'passos'], [1.5, 'S', 'vento']], falas: [['caixa', 400, 1020, 'A tábua vira pedra. A água vira neve.']], cauda: 1.4, cam: ilu('ponte-pe', [.5, .62, 1.35], [.5, .5, 1.05], 6) },
    { id: 'teo', h: 640, vao: 110, inc: [-30, 30], vem: 'dir', papel: '#3a0c10', primeira: 1.1, falas: [['caixa', 560, 560, 'Essa neve ele nunca viu. Mas conhece.']], cauda: 1.2, cam: s => gente('teo-choque', 'noite', s, { z: 1.35 }) },
    { id: 'guerra', h: 1500, vao: 120, inc: [35, 0], vem: 'nada', papel: '#4a1020', foco: [120, 1.04], clarao: [.2], primeira: 1.5, som: [[0, 'S', 'golpe'], [.3, 'M', 'tema']], falas: [['caixa', 330, 150, 'Trinta homens seguraram esta ponte desde ontem.'], ['caixa', 560, 1400, 'Agora é um. E vêm mais trinta.']], cauda: 2, cam: ilu('guerra', [.5, .4, 1.3], [.5, .55, 1.04], 7) },
  ] };
  const c2segura = { quadros: () => [
    { id: 'olho', h: 560, vao: 0, inc: [0, 30], vem: 'esq', papel: '#3a0c10', primeira: 1, som: [[0, 'M', 'espera'], [.2, 'S', 'vento']], falas: [['caixa', 420, 480, 'Doze no chão. A espada pesa o dobro.']], cauda: 1, cam: s => bran(s, { y: .345, z: mis(1.9, 2.1, fx(s, 0, 4)), luz: [.3, .06, .04], vento: 1, cara: rosto(s, 'serio', { pisca: [1.6] }) }) },
    { id: 'segura', h: 1480, vao: 110, inc: [-30, 0], vem: 'nada', papel: '#4a1020', foco: [110, 1.03], clarao: [.5], treme: [[.5, 18], [1.1, 9]], primeira: 1.8, som: [[.5, 'S', 'golpe'], [.55, 'S', 'ferro'], [.7, 'M', 'explode']], sfx: [[.5, 'CLANG', 230, 110, 140, -8, '#ffcf87']], falas: [['caixa', 330, 1130, 'Eles vêm todos de uma vez.'], ['caixa', 560, 1390, 'Ele para de recuar.']], cauda: 1.8, brasas: () => 40, cam: ilu('ponte-segura', [.5, .5, 1.3], [.5, .48, 1.04], 6) },
  ] };
  const c2manha = { quadros: () => [
    { id: 'manha', h: 1480, vao: 0, inc: [0, -35], vem: 'sonho', papel: '#2a2028', foco: [110, 1], primeira: 1.8, som: [[0, 'M', 'infancia'], [.4, 'S', 'vento']], falas: [['caixa', 340, 150, 'De manhã, a ponte ainda era deles.'], ['caixa', 560, 1380, 'Foi a última vez que ele riu numa guerra.']], cauda: 2, cam: ilu('ponte-fim', [.5, .38, 1.35], [.5, .5, 1.04], 8) },
    { id: 'carta', h: 720, vao: 120, inc: [-30, 30], vem: 'dir', papel: '#2a2028', primeira: 1.4, falas: [['caixa', 420, 90, 'Naquela semana chegou uma resposta de casa.'], ['caixa', 620, 640, '“Volta logo.”']], cauda: 1.8, cam: ilu('carta3', [.5, .5, 1.45], [.5, .45, 1.2], 6) },
    { id: 'teo', h: 660, vao: 120, inc: [30, -30], vem: 'esq', papel: '#14161c', primeira: 1.2, falas: [['caixa', 430, 580, 'Téo sente falta de gente que nunca conheceu.']], cauda: 1.8, cam: s => gente('teo-leve', 'noite', s, { z: 1.3 }) },
  ] };
  /* a ponte do Brask */
  const c2corda = { quadros: () => [
    { id: 'sorri', h: 620, vao: 0, inc: [0, 30], vem: 'esq', papel: '#14161c', primeira: 1.1, som: [[0, 'M', 'espera'], [.2, 'S', 'vento']], falas: [['caixa', 430, 540, 'Do outro lado, Brask acena. Educado, como sempre.']], cauda: 1.1, cam: ilu('corda-corta', [.48, .31, 2.5], [.48, .31, 2.2], 5) },
    { id: 'corta', h: 1480, vao: 110, inc: [-30, 0], vem: 'nada', papel: '#14161c', foco: [110, 1.03], clarao: [.4], treme: [[.4, 18], [1.2, 8]], primeira: 1.7, som: [[.4, 'S', 'golpe'], [.45, 'S', 'ferro'], [.6, 'M', 'explode']], sfx: [[.4, 'TRAC', 250, 1000, 180, -8, '#f4ead8']], falas: [['caixa', 560, 1210, 'A corda do lado deles.'], ['caixa', 400, 1390, 'Depois a outra. Sem pressa. Como quem fecha uma janela.']], cauda: 1.9, cam: ilu('corda-corta', [.5, .5, 1.3], [.5, .48, 1.04], 6) },
  ] };
  const c2fogo = { quadros: () => [
    { id: 'faixa', h: 600, vao: 0, inc: [0, -30], vem: 'dir', papel: '#0b0609', primeira: 1, som: [[0, 'M', 'vazio']], falas: [['caixa', 420, 520, 'Debaixo da faixa, a marca acende.']], cauda: 1, cam: s => gente('teo-choque', 'sangue', s, { z: 1.35 }) },
    { id: 'fogo', h: 1480, vao: 110, inc: [30, 0], vem: 'nada', papel: '#2a070a', foco: [120, 1.04], clarao: [.4], treme: [[.4, 18], [1.1, 9]], primeira: 1.8, som: [[.4, 'S', 'golpe'], [.5, 'M', 'explode']], falas: [['caixa', 330, 1180, 'Trinta homens.'], ['caixa', 580, 1390, 'O corpo dele lembra como se faz.']], cauda: 2, brasas: () => 60, cam: ilu('corda-aura', [.5, .4, 1.35], [.5, .48, 1.04], 6) },
  ] };
  const c2junto = { quadros: () => [
    { id: 'junto', h: 1500, vao: 0, inc: [0, -35], vem: 'nada', papel: '#14161c', foco: [110, 1.03], treme: [[.5, 12]], primeira: 1.8, som: [[0, 'M', 'tema'], [.5, 'S', 'ferro']], falas: [['caixa', 330, 1180, 'Ombro com ombro. Três.'], ['caixa', 580, 1400, 'Na outra ponte ele estava sozinho. Nesta, não.']], cauda: 2.1, cam: ilu('corda-junto', [.5, .4, 1.35], [.5, .48, 1.04], 7) },
  ] };
  const c2remendo = { quadros: () => [
    { id: 'quebra', h: 1480, vao: 0, inc: [0, 30], vem: 'nada', papel: '#0b0609', foco: [110, 1.02], clarao: [.3], treme: [[.3, 14]], primeira: 1.7, som: [[.3, 'S', 'ferro'], [.5, 'M', 'calor']], falas: [['caixa', 340, 150, 'A espada de Brask quebra bem no remendo.'], ['caixa', 580, 1390, 'Aquele ferro nunca foi dele.']], cauda: 2, brasas: () => 36, cam: ilu('corda-remendo', [.5, .6, 1.4], [.5, .5, 1.04], 7) },
  ] };
  /* o arquivo: a gaveta sem nome */
  const c2gaveta = { quadros: () => [
    { id: 'abre', h: 1480, vao: 0, inc: [0, 30], vem: 'sonho', papel: '#0c0e16', foco: [90, 1], primeira: 1.8, som: [[0, 'M', 'vazio'], [.5, 'S', 'tranca']], falas: [['caixa', 340, 130, 'Cem anos de poeira saem juntos.'], ['caixa', 580, 1390, 'Dentro, um papel só.']], cauda: 1.7, cam: ilu('arq-gaveta', [.5, .5, 1.5], [.5, .5, 1.04], 7) },
    { id: 'papel', h: 1480, vao: 120, inc: [-30, 0], vem: 'dir', papel: '#0c0e16', primeira: 1.7, som: [[.2, 'S', 'risco']], falas: [['caixa', 360, 110, '“Salvo-conduto. Por ordem da coroa.”'], ['caixa', 560, 285, '“Ninguém pare Bran, de Cinzal. Ele vai para casa.”', null, .8], ['caixa', 560, 1390, 'A data é a da noite do incêndio.', null, .9]], cauda: 2.2, cam: ilu('arq-papel', [.5, .4, 1.3], [.5, .5, 1.04], 8) },
    { id: 'rosto', h: 1480, vao: 120, inc: [0, -35], vem: 'nada', papel: '#14161c', foco: [110, 1], treme: [[.3, 8]], primeira: 1.8, som: [[0, 'M', 'infancia']], falas: [['caixa', 340, 1180, 'Maeve lê por cima do ombro dele. Uma vez só.'], ['caixa', 560, 1380, '“Eles sabiam que ele estava vivo.”', null, 1]], cauda: 2.6, cam: ilu('arq-rosto', [.5, .36, 1.5], [.5, .48, 1.04], 8) },
  ] };
  /* missões secundárias do capítulo 2: um quadro cada */
  const so = (id, img, falas, a, b, o = {}) => ({ quadros: () => [{ id, h: 1480, vao: 0, inc: [0, 0], vem: 'sonho', papel: '#0c0e16', foco: [90, 1], primeira: 1.5, cauda: 2.2, falas, cam: ilu(img, a, b, 9), ...o }] });
  const c2ivo = so('ivo', 'sec-ivo', [['caixa', 340, 130, 'A mesma ponte. Trinta noites.'], ['caixa', 560, 1390, 'Em cada papel, o homem de capa está mais perto.', null, .9]], [.5, .3, 1.5], [.5, .5, 1.04], { som: [[0, 'M', 'vazio'], [.4, 'S', 'risco']] });
  const c2cabo = so('cabo', 'sec-cabo', [['caixa', 340, 130, 'O cabo era oco.'], ['caixa', 560, 1390, 'Noventa anos guardando um papel.', null, .9]], [.5, .5, 1.5], [.5, .5, 1.04], { som: [[0, 'M', 'vazio'], [.3, 'S', 'tranca']] });
  const c2moeda = so('moeda', 'sec-moeda', [['caixa', 340, 130, 'Não compra nem um nabo.'], ['caixa', 560, 1390, '“Enquanto você tiver essa moeda, eu volto.”', null, .9]], [.5, .36, 1.5], [.5, .5, 1.04], { som: [[0, 'M', 'infancia']] });
  const c2porta = so('porta', 'sec-porta', [['caixa', 340, 130, 'Quatro anos sem abrir para ninguém.'], ['caixa', 560, 1390, 'O menino tem a mesma marca.', null, .9]], [.5, .5, 1.5], [.5, .5, 1.04], { som: [[0, 'M', 'infancia']] });
  return { c2ivo, c2cabo, c2moeda, c2porta, porta, c1forja, c1marca, c1festa, c1heranca, c1nega, c1jura, c1ferradura, c1portao, c1sonho, c1memoria, c1aura, c1medo, c1capital, c2riscado, c2cela, c2batedor, c2ponte, c2segura, c2manha, c2corda, c2fogo, c2junto, c2remendo, c2gaveta };
})();
