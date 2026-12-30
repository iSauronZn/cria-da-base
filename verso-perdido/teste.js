/* Robô que joga sozinho e mostra o ritmo: node teste.js [horas] */
const M = require('./motor.js'), H = +process.argv[2] || 60;
for (const c of ['gue', 'mag', 'arq', 'lad', 'cur']) {
  const s = M.novo('Robô', {}), marc = [], J = M.jogo(s); J.mudo = true; let pm = 0, l10 = 0, l40 = 0, l60 = 0;
  for (let t = 0; t < H * 3600; t += 30) {
    for (let i = 0; i < 150; i++) J.step(.2);
    if (s.cls === 'nov' && s.l >= 10) M.classe(s, c); M.distribui(s); M.melhores(s);
    const hs = Object.values(M.HAB).filter(h => h.cl === s.cls); let u = 1; while (s.sp && u) { u = 0; for (const h of hs) if (M.sobeHab(s, h.id)) u = 1; }
    for (const k in M.SLOT) M.refina(s, k); if (s.pet) M.alimenta(s, s.pet); for (const k in M.SLOT) if (!s.cs[k]) { const x = Object.keys(s.cards).find(i => M.livres(s, i) > 0); if (x) s.cs[k] = x; }
    while (M.META[s.q] && J.meta()); J.recalc(); if (t % 900 === 0) { s.torA = true; J.torre(); }
    if (s.max > pm && s.max % 3 === 0) marc.push((t / 3600).toFixed(1) + 'h/n' + s.l); pm = s.max;
    if (!l10 && s.l >= 10) l10 = t / 60; if (!l40 && s.l >= 40) l40 = t / 3600; if (!l60 && s.l >= 60) l60 = t / 3600;
    for (const v of [s.g, s.fe, s.x, J.F.hp, J.C.atk]) if (!Number.isFinite(v)) throw Error('número quebrado');
  }
  console.log(c, `n10 ${l10.toFixed(0)}min n40 ${l40.toFixed(1)}h n60 ${l60.toFixed(1)}h | fim n${s.l} torre ${s.tor} mortes ${s.st.m} cartas ${Object.keys(s.cards).length} meta ${s.q} ref ${Object.values(s.rf)} ouro ${s.g} fe ${s.fe}\n   chefes: ${marc.join(' ')}`);
}
const s = M.novo('x', {}), J = M.jogo(s); console.time('12h ausente'); console.log(J.ausente(99999)); console.timeEnd('12h ausente');
