// missões secundárias do capítulo 2, seguindo a seta como a pessoa faria.
// uso: PASTA=dir node teste-secundarias.js URL missao op(0,1,2) [LxA] [saq] [rec = recarrega a cada passo]
const { chromium } = require('playwright'), [, , U, M, OP = '0', TAM = '390x844', SAQ = 'pao', EX = ''] = process.argv, [w, h] = TAM.split('x').map(Number), D = process.env.PASTA || '.';
const INI = { ivo: ['mercado', 'Entrar: hospedaria', 'al'], cabo: ['ferreiros', 'ferreiros', 'ha'], moeda: ['baixo', '', 'pz'], aposta: ['guilda', 'Entrar: guilda', 'co'], porta: ['baixo', '', '=Olhar a janela acesa'], divida: ['mercado', '', 'rfm'], nino: ['guilda', 'Entrar: guilda', '=Falar com o atendente'], paginas: ['guilda', 'Entrar: guilda', 'ma'] }[M];

/* roda dentro da página: faz uma jogada e diz o que fez */
function jogada([op, I, M]) {
  const $ = i => document.getElementById(i), J = JOGO, c2 = J.F.c2, lat = c2.lat?.[M], W = window, vis = e => e && !e.hidden;
  if (!$('mundo').hidden) { const i = $('mundo').querySelector('.mm-ir'); if (!i.hidden && !W.__m) { W.__m = 1; i.click(); return 'viaja'; } return ''; } W.__m = 0;
  if (!$('carta').hidden) { const q = $('carta').querySelectorAll('.ops button'); if (q.length) { const k = q[Math.min(op, q.length - 1)], t = k.textContent; k.click(); return '? carta: ' + t; } $('carta').querySelector('.papel').click(); return ''; }
  if (!$('escolhas').hidden) {
    const t = $('texto').textContent, q = [...$('escolhas').children]; let k = Math.min(op, q.length - 1); if (q.some(x => /Agora não|Ainda não/.test(x.textContent))) k = 0;
    if (/tijolo solto/.test(t)) k = (W.__b = (W.__b || 0) + 1) > 1 ? 1 : 0; if (/Quem cortou/.test(t)) k = (W.__q = (W.__q || 0) + 1) > 1 ? Math.min(2, op + 1) : 0; if (/Tentar de novo/.test(q[0].textContent)) k = 0; const o = q[k].textContent; q[k].click(); return '? ' + t + ' → ' + o;
  }
  if (J.estado.modo === 'luta') {
    const a = [...$('alvos').children]; if (a.length) { a[0].click(); return ''; }
    if (vis($('acoes'))) { const q = [...$('acoes').querySelectorAll('button:not(:disabled)')], B = J.B, pes = B.ini.some(e => e.hp > 0 && e.i === 'pesado'), f = x => q.find(z => z.textContent.startsWith(x)), z = pes && f('Defender') || f('Atacar') || q[0]; if (z) z.click(); return 'L ' + B.ini.map(e => e.nome).join() + ' | ' + q.map(x => x.textContent).join('/').slice(0, 80) + ' vida ' + Math.round(B.h.hp); }
  }
  if (!$('toca').hidden) { const t = ($('nome').textContent || '-') + ': ' + $('texto').textContent; $('toca').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); return t; }
  if (!J.estado.livre || J.estado.modo !== 'mapa' || J.estado.T < (W.__t || 0)) return '';
  const m = J.mapa(), obj = J.objetivo; W.__t = J.estado.T + .6; if (lat?.f > 98) return 'FIM';
  const go = o => { W.__t = J.estado.T + 1.2; J.heroi.rota = null; J.heroi.x = o.x + 6; J.heroi.y = o.y + 16; J.roda(o.usar); }, todos = [...m.gente.map(g => J.quem(g.id)).filter(g => g && g.usar), ...m.objs.filter(o => o.usar)].filter(o => !o.vis || o.vis()), tx = '# ' + (c2.dentro || c2.b) + ' ' + (lat ? lat.f + '/' + (lat.n || lat.v || 0) : '-') + ' | ' + (obj ? obj.tx : 'sem seta');
  if (!lat) {
    const [, porta, quem] = I; if (!c2.dentro && porta) { const d = todos.find(o => (o.verbo || '').startsWith(porta) || porta === 'ferreiros' && /Hadrik/.test(o.verbo || '')); if (!d) return 'SEM PORTA ' + porta; go(d); return tx; }
    if (M === 'paginas' && c2.dentro === 'guilda') { go(todos.find(o => /Subir ao arquivo/.test(o.verbo))); return tx; }
    const g = quem[0] === '=' ? todos.find(o => o.verbo === quem.slice(1)) : J.quem(quem); if (!g) return 'SEM PESSOA ' + quem; const pede = !!g.pede?.(); go(g); return tx + ' pede=' + pede;
  }
  if (!obj) return tx;
  if (obj.x == null) { /* esconderijos ou quarto: olha um lugar de cada vez */
    const L = M === 'ivo' ? todos : todos.filter(o => /^Olhar (atrás|embaixo|os barris|dentro)/.test(o.verbo || '')), k = (c2.dentro || c2.b) + (lat.n || 0); W.__i ||= {}; const i = W.__i[k] ?? 0; if (!L.length) return tx + ' NADA'; const o = L[L.length - 1 - i % L.length]; W.__i[k] = i + 1; go(o); return tx + ' · ' + o.verbo;
  }
  const longe = o => Math.hypot(o.x - obj.x, o.y - obj.y), P = todos.map(o => [longe(o), o]).sort((a, b) => a[0] - b[0])[0], Z = (m.zonas || []).filter(z => !z.se || z.se()).map(z => [Math.hypot(Math.max(z.x - obj.x, 0, obj.x - z.x - z.w), Math.max(z.y - obj.y, 0, obj.y - z.y - z.h)), z]).sort((a, b) => a[0] - b[0])[0];
  if (P && P[0] < 90 && (!Z || P[0] <= Z[0])) { go(P[1]); return tx + ' · ' + (P[1].verbo || P[1].nome); } if (Z && Z[0] < 230) { W.__t = J.estado.T + 1.5; J.roda(Z[1].fn); return tx + ' · saída'; }
  return tx + ' PERDIDO ' + [obj.x | 0, obj.y | 0, P?.[0] | 0, Z?.[0] | 0];
}

(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } }); let erros = 0, nf = 0; const t0 = Date.now(), foto = n => p.screenshot({ path: `${D}/sec-${M}${OP}${w > 600 ? 'L' : ''}-${String(nf++).padStart(2, '0')}-${n}.png` });
  p.on('pageerror', e => { erros++; console.log('ERRO', e.stack.slice(0, 400)); }); p.on('response', r => r.status() > 399 && console.log('FALTA', r.url().split('/').slice(-2).join('/'))); p.on('console', m => m.text().startsWith('cena ') && console.log('  ' + m.text()));
  await p.addInitScript(([b0, saq, bat]) => { if (!localStorage.getItem('ferreiro-prologo-1')) localStorage.setItem('ferreiro-prologo-1', JSON.stringify({ cena: 'c2mundo', q: 5, F: { k: 0, saq, quem: 'dois', c2: { b: b0, de: 'sul', hl: 1, batida: bat, vistos: { entrada: 1, mercado: 1, guilda: 1, ferreiros: 1, alto: 1, baixo: 1, pedreira: 1 }, p: 11, g: 4, q: 3, maeve: 'sabe', ponte: 'junto', brask: 'vivo', alda: 1, bk: 1, corin: 1, loja: 1, i_guilda: 1, i_estalagem: 1, i_hadrik: 1, i_arquivo: 1 }, t: { nv: 20, xp: 0, hp: 400, moedas: 140, arma: { n: 'x', f: 68, r: 'Raro' }, veste: { n: 'y', v: 126, r: 'Raro' }, mat: { ferro: 12, madeira: 5, couro: 9, erva: 3, aco: 7 }, pocao: 3, serv: 6, desenho: 1, m5: 1, m9: 1, m15: 1, auraL: 1, rec: {}, lugar: 'cidade', de: 'norte' } } })); }, [INI[0], SAQ, M === 'porta' && OP === '1' ? 1 : 0]);
  const abre = async () => { await p.goto(U); await p.waitForTimeout(600); await p.click('#cont', { timeout: 5000 }); await p.evaluate(() => { JOGO.vel = 5; JOGO.cena = async n => { console.log('cena ' + n); return true; }; }); }; await abre();
  let perdido = 0, ult = '', passo = '', parado = Date.now(); const V = {};
  while (Date.now() - t0 < 75000 && perdido < 6) {
    await p.waitForTimeout(25); const r = await p.evaluate(jogada, [+OP, INI, M]);
    if (r && r !== ult) {
      if (r[0] !== 'L') console.log('  ' + r.slice(0, 260)); ult = r; parado = Date.now(); if (/PERDIDO|NADA|sem seta · /.test(r)) perdido++;
      if (r[0] === '#' || r[0] === 'L') {
        const k = r.slice(0, 26).replace(/[^a-zA-Z0-9]/g, ''); if (!V[k]) { V[k] = 1; await p.waitForTimeout(r[0] === 'L' ? 700 : 60); await foto(k.slice(0, 16)); }
        if (EX === 'rec' && r[0] === '#') { const q = r.match(/# \S+ (\S+)/)[1]; if (passo && q !== passo && /^\d/.test(q)) { passo = q; await p.waitForTimeout(900); console.log('  recarrega'); await abre(); continue; } passo = q; }
      }
    }
    if (r === 'FIM') break; if (Date.now() - parado > 9000) { console.log('PARADO', await p.evaluate(() => JSON.stringify([JOGO.estado, JOGO.objetivo]))); await foto('parado'); break; }
  }
  await p.waitForTimeout(600); await foto('fim'); await p.evaluate(() => document.getElementById('missoes').click()); await p.waitForTimeout(500); await foto('menu');
  console.log('fim', M, OP, await p.evaluate(() => { const c = JOGO.F.c2; return JSON.stringify([c.lat, c.segue, JOGO.F.k, JOGO.F.nino, c.rasgado, c.faixa, c.pipa, c.balde, c.tear, c.ronda, c.rufo, c.carta2, c.pag, c.papel, c.camag, JOGO.F.t.moedas]); }), 'erros', erros, ((Date.now() - t0) / 1000 | 0) + 's'); await b.close();
})();
