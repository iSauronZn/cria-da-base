/* Robô que joga o prólogo inteiro pela tela. uso: node teste.js http://localhost:8123/ pasta [largura altura escolha vel] */
const { chromium } = require('playwright'), [, , url, pasta, w = 390, h = 844, esc = 0, vel = 6, de = '', ate = ''] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: +w, height: +h }, hasTouch: true }), erros = []; p.on('pageerror', e => erros.push(e.stack.slice(0, 400))); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()) && erros.push(m.text()));
  if (de) await p.addInitScript(d => localStorage.getItem('ferreiro-prologo-1') || localStorage.setItem('ferreiro-prologo-1', JSON.stringify({ cena: d.de, F: JSON.parse(d.F) })), { de, F: process.env.F || '{}' }); await p.goto(url); await p.waitForTimeout(900); const foto = async n => p.screenshot({ path: `${pasta}/${n}.png` }); await foto('00-titulo'); await p.click(de ? '#cont' : '#novo'); await p.evaluate(v => JOGO.vel = v, +vel);
  const ini = Date.now(), vistos = {}, log = []; let ult = '', parado = 0, turno = 0, k = 0;
  while (Date.now() - ini < 60000) {
    const s = await p.evaluate(({ esc, turno }) => {
      const $ = i => document.getElementById(i), v = i => !$(i).hidden, e = JOGO.estado; let fez = '';
      if (FILME.on) { if (FILME.t > 1) FILME.pula(); return { ...e, modo: 'filme', fez: 'filme' }; }
      if (CENA.estado.on) { const x = CENA.estado; if (x.t > .6) CENA.pula(); return { ...e, modo: 'cena', fez: 'cena de ' + x.n }; }
      if ($('acoes').dataset.dilema && v('acoes')) { const B = $('acoes').children; if (B.length > esc % 2) { fez = 'dilema ' + B[esc % 2].textContent; B[esc % 2].click(); } return { ...e, fez }; }
      if (v('carta')) { const B = $('carta').querySelectorAll('.ops button'), q = $('carta').querySelector('.papel'); if (B.length) { const n = B[Math.min(esc, B.length - 1)]; fez = 'carta ' + n.textContent; const r = { ...e, fez }; n.click(); return r; } q.click(); return { ...e, fez: 'escrevendo' }; }
      if (v('fim')) return { ...e, fez: 'FIM' };
      if (v('mundo')) { const B = $('mundo').querySelector('.mm-ir'); if (VIAGEM.on && !B.hidden) { fez = 'viaja ' + $('mundo').querySelector('.mm-pe b').textContent; B.click(); } return { ...e, fez }; }
      if (v('lista')) { const B = [...$('lista').querySelectorAll('ul button')].find(b => !b.disabled && b.textContent === 'Aceitar') || $('lista').querySelector('.bt'); fez = 'lista ' + B.textContent; B.click(); return { ...e, fez }; }
      if (v('escolhas')) { const B = [...$('escolhas').children], q = $('texto').textContent; let i = Math.min(esc, B.length - 1); if (/Vamos subir|ensaiou/.test(q)) i = 0; if (/Vi você|prontos/.test(q)) i = 0; fez = 'escolha ' + B[i].textContent; const r = { ...e, fez, larg: document.documentElement.scrollWidth }; setTimeout(() => B[i].click(), 60); return r; }
      if (v('toca')) { $('toca').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); return { ...e, fez: 'fala ' + $('texto').textContent.slice(0, 50) }; }
      if ($('alvos').children.length) { $('alvos').children[0].click(); return { ...e, fez: 'alvo' }; }
      if (v('acoes')) { const L = [...$('acoes').children].filter(x => !x.disabled); if (L.length) { const nomes = L.map(x => x.textContent), pes = JOGO.B?.ini.some(x => x.hp > 0 && x.i === 'pesado'); let i = nomes.findIndex(n => n.startsWith('Fio')); if (i < 0) i = pes ? nomes.indexOf('Defender') : turno % 3 === 1 ? nomes.findIndex(n => /Golpes|Corte amplo|Falar/.test(n)) : -1; if (turno % 4 === 2 && nomes.includes('Lembrar')) i = nomes.indexOf('Lembrar'); if (i < 0) i = 0; L[i].click(); return { ...e, fez: 'ação ' + nomes[i] + ' de ' + nomes.length + ' vida ' + Math.round(JOGO.B?.h.hp), acao: 1 }; } }
      if (JOGO.B?.ap && JOGO.B.ap.p > .85) { dispatchEvent(new PointerEvent('pointerdown')); return { ...e, fez: 'apara' }; }
      if (e.modo === 'mapa' && e.livre) { const o = JOGO.objetivo, H = JOGO.heroi; if (!$('agir').hidden && !/guarda/.test($('agir').textContent) && (!o || !o.x || Math.hypot(o.x - H.x, o.y - H.y) < 90)) { fez = 'agir ' + $('agir').textContent; $('agir').click(); return { ...e, fez }; } if (o && !o.x && !H.rota) JOGO.vaiAte(500, 815); if (o && o.x && !H.rota) { JOGO.vaiAte(o.x, o.y); fez = 'anda ' + o.tx; } }
      return { ...e, fez };
    }, { esc: +esc, turno });
    if (s.acao) turno++; if (s.larg > +w) erros.push('estouro lateral ' + s.larg);
    const chave = s.cena + '-' + s.modo + (s.falando ? '-fala' : ''); vistos[chave] = (vistos[chave] || 0) + 1; if (vistos[chave] === 6 || vistos[chave] === 45) await foto(String(++k).padStart(2, '0') + '-' + chave + vistos[chave]);
    if (s.fez && s.fez !== ult) { log.push(`${s.cena} ${Math.round(s.T)}s ${s.fez}`); ult = s.fez; parado = 0; } else if (++parado > 500) { log.push('PAROU ' + JSON.stringify(s)); console.log('PAROU', s.cena, s.fez); await foto('parou'); break; }
    if (ate && s.cena === ate) { console.log('chegou em', ate); break; } if (s.fez === 'FIM') { await p.waitForTimeout(700); await foto('99-fim'); break; } await p.waitForTimeout(45);
  }
  require('fs').writeFileSync(pasta + '/log.txt', log.join('\n')); console.log(log.slice(-6).join('\n')); console.log('erros:', erros.length ? [...new Set(erros)].slice(0, 5) : 'nenhum', '| tempo', (Date.now() - ini) / 1000 | 0); await b.close();
})();
