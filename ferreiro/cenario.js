/* Cenário pintado: casas, árvores, coisas e chão em imagem. O que não tiver pintura continua no desenho por código. */
const CENARIO = (() => {
  let M = {}, folha = null, ok = 0; const tex = {}, pats = new WeakMap();
  const img = (u, f) => new Promise(r => { const i = new Image(); i.onload = () => { f(i); r(); }; i.onerror = () => r(); i.src = u; });
  let pronto = Promise.resolve();
  const carrega = (m, t) => { M = m; pronto = Promise.all([Object.keys(m).length ? img('arte/cenario.webp', i => { folha = i; ok = 1; }) : 0, ...t.map(n => img(`arte/chao-${n}.webp`, i => tex[n] = i))]); };
  /* folha de um capítulo: só desce quando ele começa */
  const junta = (n, m) => M[Object.keys(m)[0]] ? Promise.resolve() : img('arte/' + n + '.webp', i => { for (const k in m) M[k] = [...m[k], i]; });
  const quente = h => { const n = parseInt((h || '#a8562c').slice(1), 16), r = n >> 16, g = n >> 8 & 255; return r > g * 1.22; };
  /* que pintura serve para o objeto, e a altura dela no mundo */
  function escolhe(o) {
    if (o.arte) return M[o.arte] ? [o.arte, o.alt || 0, o.alt ? 0 : (o.w || 150) * 1.14] : escolhe({ ...o, arte: 0 });
    if (o.neve || o.q && o.t !== 'casa') return null;
    switch (o.t) {
      case 'casa': { const n = o.q ? 'casaq' : o.forja ? 'forja' : (o.teto ? parseInt(o.teto.slice(1), 16) >> 16 < 106 : o.x % 2) ? 'casa2' : 'casa1'; return [n, 0, (o.w || 150) * 1.32]; }
      case 'arvore': return [quente(o.cor) ? 'outono' : 'carvalho', 136]; case 'pinho': return ['pinho', 146];
      case 'pedra': return ['pedra', 36]; case 'poco': return ['poco', 88]; case 'barril': return ['barril', 42]; case 'caixa': return ['caixa', 38]; case 'carroca': return ['carroca', 88]; case 'banca': return ['banca', 88]; case 'minerio': return ['minerio', 38]; case 'bigorna': return ['bigorna', 38]; case 'mural': return ['mural', 90]; case 'barraca': return ['barraca', 86]; case 'estatua': return o.q ? null : ['estatua', 158];
    }
    return null;
  }
  function objeto(c, o) { if (!ok) return false; const e = o._p === undefined ? (o._p = escolhe(o)) : o._p; if (!e || !M[e[0]]) return false; const [x, y, w, h, outra] = M[e[0]], s = (o.s || 1) * (e[2] ? e[2] / w : e[1] / h), v = e[0] === 'carvalho' || e[0] === 'outono' || e[0] === 'pinho', vira = v && ((o.x * 7 + o.y * 3 | 0) & 1); c.save(); c.translate(o.x, o.y + 4 * (o.s || 1)); if (vira) c.scale(-1, 1); c.imageSmoothingQuality = 'high'; c.drawImage(outra || folha, x, y, w, h, -w * s / 2, -h * s, w * s, h * s); c.restore(); return true; }
  /* pincel de textura: null se a pintura não carregou */
  function chao(c, n, esc = .42) { const i = tex[n]; if (!i) return null; const p = c.createPattern(i, 'repeat'); p.setTransform(new DOMMatrix().scale(esc)); return p; }
  return { carrega, junta, objeto, chao, get pronto() { return pronto; }, get ok() { return ok; } };
})();
