/* Guardar o jogo fora do aparelho, de dois jeitos.
   Nuvem: na conta do Claude de quem joga (data/users/<id>/jogo, só a própria pessoa lê). Só grava para quem é da conta ou organização dona do jogo.
   Código: texto para copiar e colar. Serve para qualquer pessoa, com ou sem conta. */
window.NUVEM = (() => {
  const $ = i => document.getElementById(i); let ref = null, on = false, rel = 0, ocupado = false, falhas = 0;
  const pacote = () => { const s = SAVE.le(); return s ? { json: JSON.stringify(s), ant: JSON.stringify(SAVE.ant()), q: s.q || 0 } : null; };
  async function envia() { clearTimeout(rel); if (!ref) return; if (ocupado) { rel = setTimeout(envia, 1500); return; } const p = pacote(); if (!p) return; ocupado = true; try { await ref.set(p); falhas = 0; if (!on) { on = true; SAVE.pinta(); } } catch (e) { on = false; /* três recusas seguidas: esta pessoa não pode gravar aqui */ if (++falhas < 3) rel = setTimeout(envia, 8000); else ref = null; } ocupado = false; }
  const sobe = () => { if (ref) { clearTimeout(rel); rel = setTimeout(envia, 1500); } };
  /* espera a resposta do servidor: o que vem da memória do navegador pode estar velho */
  const busca = r => new Promise((ok, no) => { let sai = null, fim = 0; const z = (f, v) => { if (fim) return; fim = 1; clearTimeout(tt); setTimeout(() => sai?.(), 0); f(v); }, tt = setTimeout(() => z(no, new Error('demorou')), 15000); sai = r.onSnapshot(s => { if (!s.metadata?.fromCache) z(ok, s); }, e => z(no, e)); });
  const abre = j => { try { const s = JSON.parse(j); return Array.isArray(s) ? s.filter(SAVE.vale) : SAVE.vale(s) ? s : null; } catch (e) { return null; } };
  async function liga() {
    try {
      const cc = window.claude; if (!cc?.use) return; const db = await cc.use('db'), us = await cc.use('user'); if (!db || !us) return; const id = await us.id(); if (!id) return; const r = db.doc('data/users/' + id + '/jogo');
      let sn; for (let i = 0; ; i++) try { sn = await busca(r); break; } catch (e) { if (i > 1) return; }
      const d = sn.exists ? sn.data() : null, c = d && abre(d.json), a = SAVE.le(); for (const x of (d && abre(d.ant)) || []) SAVE.separa(x); ref = r;
      if (c) { /* o da nuvem é mais novo e a pessoa ainda não começou a jogar: usa. Senão, nenhum dos dois se perde: o outro fica no botão Recuperar */ if ((!a || (c.q || 0) > (a.q || 0)) && !SAVE.jogando()) SAVE.poe(c); else if (!a || (c.q || 0) !== (a.q || 0)) SAVE.separa(c); }
      if (SAVE.le()) await envia(); else on = true; SAVE.pinta();
    } catch (e) { }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && rel) envia(); });

  /* ---------- código do jogo ---------- */
  const soma = t => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h.toString(36); };
  const faz = s => { const b = new TextEncoder().encode(JSON.stringify({ cena: s.cena, F: s.F })); let t = ''; for (const x of b) t += String.fromCharCode(x); t = btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); return 'FC1.' + t + '.' + soma(t); };
  const desfaz = c => { const m = /FC1\.([\w-]+)\.(\w+)/.exec(c.replace(/\s+/g, '')); if (!m || soma(m[1]) !== m[2]) return null; try { const j = new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), x => x.charCodeAt(0))); if (/[<>]/.test(j)) return null; const s = JSON.parse(j); return SAVE.vale(s) ? s : null; } catch (e) { return null; } };
  const avisa = t => $('caviso').textContent = t; let volta = null;
  function mostra() {
    const s = SAVE.le(); volta = document.activeElement; $('cnuvem').textContent = on ? 'Seu jogo também está guardado na sua conta do Claude.' : 'Seu jogo está guardado só neste aparelho. Use o código para não perder.'; $('cmeu').hidden = !s; if (s) $('cmeu').querySelector('b').textContent = 'Guardar: ' + SAVE.resumo(s); $('ctexto').value = ''; avisa(''); $('codigo').hidden = false; (s ? $('ccopia') : $('ctexto')).focus({ preventScroll: true });
  }
  const fecha = () => { $('codigo').hidden = true; volta?.focus?.({ preventScroll: true }); };
  function arma() {
    $('levar').onclick = $('levar2').onclick = mostra; $('csai').onclick = fecha; addEventListener('keydown', e => { if (e.key === 'Escape' && !$('codigo').hidden) { e.stopImmediatePropagation(); fecha(); } }, true);
    $('ccopia').onclick = async () => { const s = SAVE.le(); if (!s) return; const c = faz(s); try { await navigator.clipboard.writeText(c); avisa('Código copiado. Agora cole em um lugar seguro.'); } catch (e) { $('ctexto').value = c; $('ctexto').focus(); $('ctexto').select(); avisa('Não deu para copiar sozinho. Copie o código da caixa.'); } };
    $('cusa').onclick = () => { const s = desfaz($('ctexto').value); if (!s) return avisa('Esse código não está inteiro. Copie de novo e cole aqui.'); if (!SAVE.poe({ ...s, q: Date.now() })) return avisa('Este navegador não está deixando salvar o jogo.'); $('codigo').hidden = true; SAVE.titulo(); sobe(); $('cont').focus({ preventScroll: true }); };
    liga();
  }
  addEventListener('DOMContentLoaded', arma);
  return { sobe, get on() { return on; }, faz, desfaz };
})();
