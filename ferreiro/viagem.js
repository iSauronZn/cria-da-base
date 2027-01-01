/* Mapa do mundo e viagem. O desenho é arte/mapa.webp (1000 x 1400); aqui ficam os lugares, os caminhos e a névoa do que ainda não foi visto.
   Lugar novo: uma linha em LUG e outra em CAM. Quem decide o que já foi visto é a história (cap1b.js). */
window.VIAGEM = (() => {
  const $ = i => document.getElementById(i), NS = 'http://www.w3.org/2000/svg';
  /* x y: o pino. n: [x, y] do nome. r: quanto da névoa o lugar abre */
  const LUG = {
    cinzal: { nome: 'Cinzal', x: 330, y: 400, n: [330, 462], r: 125, tx: 'Casa. Voltar é crime.' },
    estrada: { nome: 'A estrada velha', curto: 'Estrada', x: 330, y: 575, n: [430, 655], r: 105, tx: 'Lobos e javalis. Lenha e erva.' },
    bosque: { nome: 'Bosque Torto', x: 150, y: 555, n: [140, 700], r: 150, tx: 'Lobos, javalis e saqueadores. Couro, lenha e erva.', nv: 2 },
    mina: { nome: 'Mina Velha', x: 602, y: 530, n: [625, 604], r: 125, tx: 'Ratazanas e saqueadores. Ferro.', nv: 4 },
    cidade: { nome: 'Valdaço', x: 330, y: 760, n: [330, 824], r: 135, tx: 'Loja, hospedaria, forja e mural.' },
    corvaria: { nome: 'Corvária', x: 661, y: 950, n: [661, 1040], r: 230, tx: 'A capital. Três dias de estrada. Ainda não.' },
  };
  /* d vai de a para b. dias pesa no tempo e no perigo da viagem */
  const CAM = [
    { a: 'cinzal', b: 'estrada', d: 'M330 420 L330 575', dias: .5 }, { a: 'estrada', b: 'cidade', d: 'M330 575 L330 745', dias: .5 },
    { a: 'estrada', b: 'bosque', d: 'M330 575 C270 560 220 580 185 575', dias: .5 }, { a: 'estrada', b: 'mina', d: 'M330 575 C420 560 500 560 575 545', dias: .5 },
    { a: 'cidade', b: 'corvaria', d: 'M405 765 C480 775 490 900 540 935', dias: 3 },
  ];
  const rota = (de, para) => { const veio = { [de]: null }, fila = [de]; while (fila.length) { const x = fila.shift(); if (x === para) break; for (const k of CAM) { const o = k.a === x ? k.b : k.b === x ? k.a : 0; if (o && !(o in veio)) { veio[o] = { k, x }; fila.push(o); } } } if (!(para in veio)) return null; const p = []; for (let x = para; veio[x]; x = veio[x].x) p.unshift({ ...veio[x], para: x }); return { passos: p, dias: p.reduce((s, q) => s + q.k.dias, 0), de: p.length ? p[p.length - 1].x : de }; };
  /* pedaço do desenho que aparece (x y largura altura, sempre 5:7). Nos próximos capítulos, abrir até 0 0 1000 1400 */
  const VER = [0, 200, 800, 1120], px = x => (x - VER[0]) / VER[2] * 100 + '%', py = y => (y - VER[1]) / VER[3] * 100 + '%';
  const el = (n, a, pai) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); pai?.append(e); return e; };
  let pino, folha, fecha = null, svg;
  const poe = (x, y) => { pino.style.left = px(x); pino.style.top = py(y); };
  function monta(o) {
    folha = $('mundo').querySelector('.mm-folha'); folha.replaceChildren(); svg = el('svg', { viewBox: VER.join(' '), 'aria-hidden': 'true' }, folha);
    svg.innerHTML = '<defs><radialGradient id="mmF"><stop offset=".55" stop-color="#000"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><mask id="mmM"><rect width="1000" height="1400" fill="#fff"/><g></g></mask></defs><image href="arte/mapa.webp" width="1000" height="1400"/><image href="arte/mapa-nevoa.webp" width="1000" height="1400" mask="url(#mmM)"/>';
    const furos = svg.querySelector('mask g'); for (const k in LUG) if (o.vistos[k]) el('circle', { cx: LUG[k].x, cy: LUG[k].y + 12, r: LUG[k].r * 1.25, fill: 'url(#mmF)' }, furos);
    for (const k of CAM) if (o.vistos[k.a] && o.vistos[k.b]) el('path', { d: k.d, fill: 'none', stroke: '#000', 'stroke-width': 90, 'stroke-linecap': 'round' }, furos);
    svg.append(el('path', { id: 'mmR', class: 'mm-rota', d: 'M0 0' }));
    for (const k in LUG) { const l = LUG[k], v = o.vistos[k]; if (!v && !o.sabe[k]) continue; const b = document.createElement('button'); b.className = 'mm-lug' + (v ? '' : ' mm-nao') + (o.missao === k ? ' mm-alvo' : ''); b.dataset.k = k; b.style.cssText = `left:${px(l.n[0])};top:${py(l.n[1])}`; b.innerHTML = '<span></span>'; b.firstChild.textContent = l.curto || l.nome; b.setAttribute('aria-label', l.nome + (v ? '' : ', ainda não visitado') + (o.missao === k ? ', sua missão está aqui' : '')); folha.append(b);
      /* a figura do lugar também é toque */ const a = document.createElement('i'); a.className = 'mm-area'; a.style.cssText = `left:${px(l.x)};top:${py(l.y)}`; a.onclick = () => b.click(); folha.prepend(a); }
    pino = document.createElement('div'); pino.className = 'mm-pino'; folha.append(pino); poe(LUG[o.aqui].x, LUG[o.aqui].y);
  }
  /* devolve o lugar escolhido, ou null. o: aqui, vistos, sabe, missao, foco, trava(k) → motivo ou '' */
  function abre(o) {
    const k0 = $('mundo'); monta(o); k0.hidden = false; k0.classList.remove('mm-anda'); let sel = null; const ir = k0.querySelector('.mm-ir'), h = k0.querySelector('.mm-pe b'), p = k0.querySelector('.mm-pe p');
    const marca = k => { sel = k; const l = LUG[k], v = o.vistos[k], t = o.trava(k), R = rota(o.aqui, k); folha.querySelectorAll('.mm-lug').forEach(b => b.classList.toggle('mm-sel', b.dataset.k === k)); h.textContent = l.nome + (k === o.aqui ? ' · você está aqui' : ''); p.textContent = (t || (v ? l.tx + (l.nv ? ` Nível ${l.nv} ou mais.` : '') : 'Você só ouviu falar. Da primeira vez, tem que ir andando.')) + (o.missao === k ? ' Sua missão está aqui.' : ''); ir.hidden = k === o.aqui || !v || !!t; $('mmR').setAttribute('d', ir.hidden ? 'M0 0' : R.passos.map(q => q.k.d).join(' ')); };
    folha.querySelectorAll('.mm-lug').forEach(b => b.onclick = () => { SOM.toca('tique'); marca(b.dataset.k); }); marca(o.foco || o.aqui); SOM.toca('papel'); (ir.hidden ? k0.querySelector('.mm-sai') : ir).focus({ preventScroll: true });
    const rola = k0.querySelector('.mm-rola'), y = (LUG[o.aqui].y - VER[1]) / VER[3] * folha.offsetHeight; rola.scrollTop = y - rola.clientHeight / 2;
    return new Promise(ok => { fecha = v => { fecha = null; if (!v) k0.hidden = true; ok(v); }; ir.onclick = () => { if (!ir.hidden && fecha) { SOM.toca('ok'); fecha(sel); } }; k0.querySelector('.mm-sai').onclick = () => { if (fecha) { SOM.toca('ok'); fecha(null); } }; });
  }
  /* o pino anda pela estrada */
  const caminha = R => new Promise(ok => { const k0 = $('mundo'); k0.classList.add('mm-anda'); const P = R.passos.map(q => { const e = el('path', { d: q.k.d }), t = e.getTotalLength(); return { e, t, volta: q.k.b !== q.para, s: .55 + q.k.dias * .5 }; }); let i = 0, t0 = performance.now(), passo = 0; const q = ag => { if (k0.hidden) return ok(); const a = P[i]; if (!a) return ok(); const p = Math.min(1, (ag - t0) / 1000 / a.s), z = a.e.getPointAtLength(a.t * (a.volta ? 1 - p : p)); poe(z.x, z.y); if (ag - passo > 230) { passo = ag; SOM.toca('passo'); } if (p >= 1) { i++; t0 = ag; } requestAnimationFrame(q); }; requestAnimationFrame(q); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && fecha) { e.stopImmediatePropagation(); fecha(null); } }, true);
  return { LUG, rota, abre, caminha, some: () => { $('mundo').hidden = true; }, get on() { return !!fecha; } };
})();
