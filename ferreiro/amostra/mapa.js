/* Ferreiro das Cinzas: o mapa, os lugares e as escolhas. Karma é quem Téo está virando; fama é o que cada cidade pensa dele. */
const MAPA = (() => {
  const INK = '#140d14';
  const LUG = {
    olmeda: { n: 'Olmeda', x: 104, y: 540, cid: 1, fama: 1, d: 'A vila da família de Téo. Aqui fica a forja.', serv: ['Forja do pai', 'Casa da família', 'Feira'] },
    pontenegra: { n: 'Pontenegra', x: 296, y: 356, cid: 1, fama: 0, d: 'Cidade de mercadores, dos dois lados da ponte. Tudo se vende, até história falsa.', serv: ['Mercado', 'Taverna', 'Quadro de contratos'] },
    valdaco: { n: 'Valdaço', x: 84, y: 292, cid: 1, fama: 0, d: 'A cidade da Academia. Quem entra ferreiro sai soldado.', serv: ['Academia', 'Arsenal', 'Dormitório'] },
    corvaria: { n: 'Corvária', x: 288, y: 132, cid: 1, fama: 0, tranca: 'Os portões só abrem no capítulo 4.', d: 'A capital. Aqui vivem os descendentes de Edric.', serv: ['Palácio', 'Arquivo real', 'Bairro alto'] },
    cinzal: { n: 'Cinzal', x: 312, y: 590, cid: 1, fama: -1, d: 'O que sobrou da aldeia que Bran queimou. Ainda mora gente entre as ruínas.', serv: ['Abrigo', 'Forja em ruínas', 'Cemitério'] },
    mina: { n: 'Mina Velha', x: 196, y: 446, d: 'Zona de luta automática. Rende ferro e carvão para a forja, mesmo com o jogo fechado.' },
    bosque: { n: 'Bosque Torto', x: 206, y: 622, d: 'Zona de luta automática. Rende couro e madeira. Lobos à noite.' },
    passo: { n: 'Passo do Lobo', x: 180, y: 214, d: 'Zona de luta automática difícil. Um dos pedaços da espada antiga caiu por aqui.' },
  };
  const EST = [['olmeda', 'mina', 'M104 540 C130 520 150 470 196 446'], ['mina', 'pontenegra', 'M196 446 C230 430 246 380 296 356'], ['mina', 'valdaco', 'M196 446 C170 400 110 380 84 292'], ['valdaco', 'passo', 'M84 292 C110 262 130 226 180 214'], ['passo', 'corvaria', 'M180 214 C220 210 240 160 288 132'], ['pontenegra', 'corvaria', 'M296 356 C340 290 320 210 288 132'], ['olmeda', 'bosque', 'M104 540 C130 590 160 620 206 622'], ['bosque', 'cinzal', 'M206 622 C250 630 270 600 312 590']];
  /* k: karma; f: mudança de fama por cidade; r: o que acontece */
  const EV = {
    olmeda: ['O cobrador do rei', 'Um soldado cobra imposto do seu pai e levanta a mão para Nino, seu irmão mais novo.', [
      ['Segurar o braço dele e pagar a dívida', 15, { olmeda: 1 }, 'Custou o inverno inteiro de economia. Nino dorme sem medo.'],
      ['Quebrar o braço dele com o martelo', -10, { olmeda: 1, corvaria: -1 }, 'A vila comemora em voz baixa. Na capital, alguém anota o seu nome.'],
      ['Desembainhar a espada antiga', -35, { olmeda: -3, corvaria: -2, pontenegra: -1 }, 'Você não lembra do que fez. Só lembra do silêncio depois. Nino não chega mais perto de você.']]],
    pontenegra: ['O osso do Ferreiro', 'Um mercador vende um “osso legítimo do Ferreiro das Cinzas” como amuleto. Uma menina vai entregar a última moeda.', [
      ['Desmascarar o golpe na frente de todos', 12, { pontenegra: 1 }, 'A menina guarda a moeda. O mercador guarda o seu rosto.'],
      ['Passar reto', -4, {}, 'Não era problema seu. Bran também dizia isso.'],
      ['Exigir metade do lucro', -20, { pontenegra: -2 }, 'Você sai mais rico. A notícia de que o ferreirinho aceita suborno corre mais rápido que você.']]],
    valdaco: ['A prova da lâmina', 'Para entrar na Academia, você precisa forjar uma lâmina. O mestre olha a sua e empalidece: só um homem forjava assim, e ele morreu há cem anos.', [
      ['Contar a verdade só para ele', 12, { valdaco: 1 }, 'Ele fecha a porta. “Meu avô lutou ao seu lado. Ele nunca acreditou na história oficial.”'],
      ['Mentir que copiou de um livro', -8, {}, 'Ele finge que acredita. Você finge que não notou.'],
      ['Quebrar a lâmina e refazer torta', 4, { valdaco: -1 }, 'Você passa em último lugar. Era melhor do que ser reconhecido.']]],
    cinzal: ['Flores frescas', 'Entre as ruínas há um túmulo com o nome de Bran, e alguém deixou flores nele. Um velho varre as cinzas em volta. A avó dele morreu no incêndio.', [
      ['Pegar a outra vassoura', 18, { cinzal: 3 }, 'Vocês varrem até escurecer. Ele nunca pergunta por que você está chorando.'],
      ['Perguntar quem deixou as flores', 2, { cinzal: 1 }, '“Uma moça da casa de Edric. Vem todo ano. Escondida.”'],
      ['Dizer que a aldeia mereceu', -30, { cinzal: -2, olmeda: -1 }, 'O velho para de varrer. “Só tem uma pessoa que diria isso.”']]],
  };
  const FAMA = f => f <= -2 ? ['Odiado', '#ff6a48', 'portas fechadas', 'preços 60% maiores'] : f < 0 ? ['Malvisto', '#f09a7a', 'atendem de má vontade', 'preços 25% maiores'] : f === 0 ? ['Desconhecido', '#d8c9c0', 'portas abertas', 'preços normais'] : f === 1 ? ['Bem-visto', '#a5cfda', 'portas abertas', 'preços 10% menores'] : ['Querido', '#b5ecf7', 'portas abertas até tarde', 'preços 20% menores e missões só suas'];

  const p = (d, c, x = '') => `<path d="${d}" fill="${c}" ${x}/>`, tr = (d, c, w = 1.4, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`, em = (x, y, s, t) => `<g transform="translate(${x} ${y}) scale(${s})">${t}</g>`;
  const monte = (x, y, s, neve = 1) => em(x, y, s, p('M-30 6 L-12 -26 L-4 -20 L6 -44 L18 -20 L24 -24 L38 6Z', '#4d4657', `stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"`) + p('M6 -44 L18 -20 L24 -24 L38 6 H12 C16 -10 4 -22 6 -44Z', '#7a5a5c') + (neve ? p('M6 -44 L-1 -28 L4 -31 L8 -24 L11 -30 L14 -28Z', '#e6e3ea') : '') + tr('M-12 -26 L-10 -8 M-4 -20 L-2 -4', INK, 1.2, 'opacity=".5"'));
  const pinho = (x, y, s, q) => em(x, y, s, `<ellipse cx="2" cy="1" rx="8" ry="2.4" fill="#0f0a12" opacity=".4"/>` + (q ? tr('M0 0 L0 -20 M0 -9 L-6 -16 M0 -12 L6 -18', '#1c1418', 2.4) : p('M0 -26 L9 -9 H5 L11 1 H-11 L-5 -9 H-9Z', '#33463f', `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`) + p('M0 -26 L9 -9 H5 L11 1 H2Z', '#5d6048')));
  const casa = (x, y, s, c = '#8a6a58') => em(x, y, s, p('M-9 0 V-10 H9 V0Z', c, `stroke="${INK}" stroke-width="1.6"`) + p('M-12 -9 L0 -21 L12 -9Z', '#5b2c2f', `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`) + p('M0 -21 L12 -9 H3Z', '#a04b3c') + '<path class="jl" d="M-5 -3 v-5 h4 v5z M2 -3 v-5 h4 v5z"/>');
  const torre = (x, y, s, h = 34, c = '#6f6676') => em(x, y, s, p(`M-7 0 V${-h} H7 V0Z`, c, `stroke="${INK}" stroke-width="1.6"`) + p(`M2 0 V${-h} H7 V0Z`, '#a77766') + p(`M-10 ${-h} L0 ${-h - 18} L10 ${-h}Z`, '#3a2b3f', `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`) + `<path class="jl" d="M-3 ${-h + 13} v-6 h4 v6z"/>`);
  const muro = (x, y, w, s = 1) => em(x, y, s, p(`M${-w} 0 V-11 h5 v-4 h5 v4 h5 v-4 h5 v4 H${w - 20} v-4 h5 v4 h5 v-4 h5 v4 h5 V0Z`, '#5f5766', `stroke="${INK}" stroke-width="1.6"`) + p('M-5 0 V-6 q5 -5 10 0 V0Z', '#1a1219'));
  const CID = {
    olmeda: () => casa(-26, -8, .9) + casa(24, -10, .85) + em(2, -16, 1, p('M-2 0 V-14 H2 V0Z', '#5a4030') + `<circle cx="0" cy="-22" r="13" fill="#4d5c40" stroke="${INK}" stroke-width="1.6"/><path d="M4 -34 A13 13 0 0 1 4 -10 A17 17 0 0 0 4 -34Z" fill="#8a8050"/>`) + casa(-12, 4, 1.05, '#96735c') + em(18, 6, 1, p('M-12 0 V-14 H12 V0Z', '#574049', `stroke="${INK}" stroke-width="1.6"`) + p('M-15 -13 L-9 -23 H10 L15 -13Z', '#33232c', `stroke="${INK}" stroke-width="1.6"`) + p('M-6 0 V-8 q6 -6 12 0 V0Z', '#ffb45e') + p('M7 -22 V-34 H12 V-22Z', '#33232c') + tr('M9 -38 C4 -46 14 -50 9 -60', '#b9a9b0', 3, 'opacity=".5"')),
    pontenegra: () => casa(-30, -12, .9, '#7d6a72') + torre(-14, -12, .8, 26) + casa(28, -12, .95, '#8d7466') + casa(12, -20, .8) + em(0, 6, 1, p('M-36 6 V-4 H36 V6 H28 q-6 -9 -12 0 h-5 q-6 -9 -12 0 h-5 q-6 -9 -12 0Z', '#4a4250', `stroke="${INK}" stroke-width="1.6"`) + tr('M-36 -7 H36', '#a77766', 2.4)),
    valdaco: () => torre(-20, -4, .9, 34) + em(0, -6, 1, p('M-14 0 V-26 H14 V0Z', '#746a78', `stroke="${INK}" stroke-width="1.6"`) + p('M4 0 V-26 H14 V0Z', '#a77766') + p('M-18 -25 L0 -42 L18 -25Z', '#35506a', `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`) + `<circle class="jl" cx="0" cy="-17" r="4"/>`) + torre(21, -3, .9, 28) + muro(0, 6, 34),
    corvaria: () => p('M-52 12 C-40 -14 -20 -20 0 -20 C24 -20 44 -10 54 12Z', '#4a3f4c', `stroke="${INK}" stroke-width="1.8"`) + torre(-20, -14, 1, 34) + torre(20, -14, 1, 38) + torre(0, -14, 1.25, 48, '#7d7384') + tr('M0 -97 V-110', INK, 1.6) + p('M0 -110 L14 -106 L0 -101Z', '#a63633') + muro(0, -2, 40, 1.05) + casa(-32, 10, .7) + casa(32, 10, .7) + casa(0, 12, .7),
    cinzal: () => em(-20, 0, 1, p('M-10 0 V-14 L-5 -10 L0 -17 L4 -9 V0Z', '#2b2028', `stroke="${INK}" stroke-width="1.6"`)) + em(18, -8, 1, p('M-9 0 V-22 L-3 -16 L2 -24 L4 -10 L9 -8 V0Z', '#33252c', `stroke="${INK}" stroke-width="1.6"`)) + em(0, 6, 1, p('M-9 0 V-9 L0 -14 L9 -7 V0Z', '#3d2c32', `stroke="${INK}" stroke-width="1.6"`) + '<path class="jl" d="M-3 -1 v-4 h4 v4z"/>') + em(28, 6, 1, tr('M0 0 V-12 M-4 -8 H4', '#8d8088', 2.4)) + `<g fill="#ff6a2c"><circle cx="-26" cy="-3" r="1.6"/><circle cx="12" cy="-3" r="1.4"/><circle cx="24" cy="-14" r="1.4"/></g>`,
    mina: () => p('M-26 6 C-22 -20 -6 -28 6 -26 C20 -22 26 -8 28 6Z', '#574c55', `stroke="${INK}" stroke-width="1.8"`) + p('M6 -26 C20 -22 26 -8 28 6 H14 C18 -8 12 -18 6 -26Z', '#8a665c') + p('M-9 6 V-7 q8 -8 16 0 V6Z', '#0f0a10') + tr('M-10 6 V-8 H8 V6', '#8a5d3f', 3),
    bosque: () => pinho(-22, 0, .95) + pinho(20, -2, 1) + pinho(-8, -8, 1.05) + pinho(8, 6, 1.15) + pinho(-16, 9, 1),
    passo: () => monte(-20, 4, .8) + monte(18, 6, .9) + em(0, 6, 1, tr('M0 0 V-14', '#5a4030', 2.4) + p('M0 -14 L11 -11 L0 -7Z', '#a63633')),
  };
  function svg() {
    const pin = [[30, 470], [52, 452], [24, 600], [48, 622], [150, 575], [132, 650], [170, 668], [236, 664], [250, 640], [30, 660], [70, 676], [150, 500], [30, 400], [140, 372], [250, 470], [350, 420], [370, 440], [228, 296], [246, 272], [366, 250], [352, 214], [130, 640], [100, 650]].map(([x, y]) => [y, pinho(x, y, .85)]), que = [[270, 548], [350, 540], [372, 590], [274, 636], [350, 640], [378, 648], [330, 664]].map(([x, y]) => [y, pinho(x, y, .9, 1)]);
    const mts = [[30, 110, 1.15], [90, 90, 1.35], [150, 120, 1.1], [56, 170, 1.05], [118, 176, .95], [24, 224, .9], [196, 84, 1], [380, 90, .9], [150, 62, .9]].map(([x, y, s]) => [y, monte(x, y, s)]);
    const lug = Object.entries(LUG).map(([k, l]) => [l.y, `<g class="lug" id="l-${k}" transform="translate(${l.x} ${l.y})"><ellipse class="halo" cx="0" cy="4" rx="46" ry="17"/>${em(0, 0, l.cid ? 1.12 : .95, CID[k]())}</g>`]);
    return `<defs><linearGradient id="mterra" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#5a5262"/><stop offset=".35" stop-color="#5b5a4c"/><stop offset=".75" stop-color="#66603f"/><stop offset="1" stop-color="#4d5138"/></linearGradient><radialGradient id="queima"><stop offset="0" stop-color="#1d1419"/><stop offset=".65" stop-color="#1d1419" stop-opacity=".85"/><stop offset="1" stop-color="#1d1419" stop-opacity="0"/></radialGradient><linearGradient id="agua" x1="0" x2="1"><stop offset="0" stop-color="#4f7488"/><stop offset="1" stop-color="#2f4b62"/></linearGradient><radialGradient id="borda" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#120b12" stop-opacity="0"/><stop offset="1" stop-color="#120b12" stop-opacity=".75"/></radialGradient></defs>
    <rect width="400" height="700" fill="url(#mterra)"/>
    <g opacity=".22" fill="#a08a5c"><ellipse cx="110" cy="540" rx="96" ry="42"/><ellipse cx="230" cy="350" rx="110" ry="46"/><ellipse cx="300" cy="170" rx="90" ry="40"/></g><g opacity=".2" fill="#1c1720"><ellipse cx="60" cy="440" rx="80" ry="22"/><ellipse cx="340" cy="470" rx="80" ry="24"/><ellipse cx="180" cy="280" rx="70" ry="18"/></g>
    <ellipse cx="318" cy="598" rx="118" ry="80" fill="url(#queima)"/>
    ${tr('M150 176 C176 200 140 236 176 262 C216 290 214 330 260 350 C300 368 330 366 356 384 C380 400 392 420 420 424', INK, 21)}${tr('M150 176 C176 200 140 236 176 262 C216 290 214 330 260 350 C300 368 330 366 356 384 C380 400 392 420 420 424', 'url(#agua)', 17)}${tr('M170 250 C206 288 206 326 256 346 M300 362 C330 362 350 374 364 388', '#9fc4cf', 1.6, 'opacity=".7"')}
    ${EST.map(e => tr(e[2], INK, 7, 'opacity=".45"') + tr(e[2], '#c9a57c', 3.4, 'stroke-dasharray="7 6"')).join('')}
    ${[...mts, ...pin, ...que, ...lug].sort((a, b) => a[0] - b[0]).map(q => q[1]).join('')}
    <g opacity=".5" fill="#d9d2dc"><path d="M330 60 q14 -14 30 -4 q16 -8 24 6 q18 0 18 12 h-84 q-4 -12 12 -14z"/><path d="M-20 330 q12 -12 26 -4 q14 -8 22 6 q14 0 14 10 h-72 q-2 -10 10 -12z"/></g>
    <rect id="tinta" width="400" height="700" opacity="0" style="mix-blend-mode:soft-light"/><rect width="400" height="700" fill="url(#borda)"/>
    ${Object.entries(LUG).map(([k, l]) => `<g class="rot" transform="translate(${l.x} ${l.y + (l.cid ? 34 : 26)})"><text class="${l.cid ? 'c' : ''}">${l.n}</text>${l.cid ? `<circle id="f-${k}" cx="0" cy="8" r="4" stroke="${INK}" stroke-width="1.6"/>` : ''}</g>`).join('')}
    <g id="teo"><path d="M0 0 L-9 -14 A17 17 0 1 1 9 -14Z" fill="#f1e6da" stroke="${INK}" stroke-width="1.8"/><svg x="-14" y="-43" width="28" height="28" viewBox="156 100 90 90"><clipPath id="rd"><circle cx="201" cy="145" r="44"/></clipPath><g clip-path="url(#rd)"><rect x="150" y="90" width="100" height="110" fill="#3b2a35"/><use href="#cabeca"/></g></svg></g>
    ${Object.entries(LUG).map(([k, l]) => `<rect class="toq" data-l="${k}" x="${l.x - 48}" y="${l.y - 44}" width="96" height="92" rx="14" tabindex="0" role="button" aria-label="${l.n}"/>`).join('')}`;
  }
  function rota(a, b) { const v = { [a]: null }, f = [a]; while (f.length) { const q = f.shift(); if (q === b) break; EST.forEach((e, i) => { const o = e[0] === q ? e[1] : e[1] === q ? e[0] : null; if (o && !(o in v) && !(LUG[o].tranca && o !== b)) { v[o] = [q, i, e[1] === q]; f.push(o); } }); } const r = []; for (let q = b; v[q]; q = v[q][0]) r.unshift(v[q]); return r; }
  return { LUG, EST, EV, FAMA, svg, rota };
})();
