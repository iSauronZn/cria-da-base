/* Salvar e carregar: o botão Salvar, as três vagas, a nuvem e o código.
   Vagas: '-v1' a '-v3' no aparelho, e data/users/<id>/vagas na nuvem (documento à parte, para janela velha não apagar).
   Nuvem: na conta do Claude de quem joga (data/users/<id>/jogo, só a própria pessoa lê). Só grava para quem é da conta ou organização dona do jogo.
   Código: texto para copiar e colar. Serve para qualquer pessoa, com ou sem conta. */
window.NUVEM = (() => {
  const $ = i => document.getElementById(i); let ref = null, refV = null, sujas = false, on = false, rel = 0, ocupado = false, falhas = 0;
  const pacote = () => { const s = SAVE.le(); return s ? { json: JSON.stringify(s), ant: JSON.stringify(SAVE.ant()), q: s.q || 0 } : null; };
  async function envia() { clearTimeout(rel); if (!ref) return; if (ocupado) { rel = setTimeout(envia, 1500); return; } const p = pacote(); if (!p) return; ocupado = true; try { await ref.set(p); if (sujas && refV) { sujas = false; try { await refV.set(juntaVagas()); } catch (e) { sujas = true; throw e; } } falhas = 0; if (!on) { on = true; SAVE.pinta(); } } catch (e) { on = false; /* três recusas seguidas: esta pessoa não pode gravar aqui */ if (++falhas < 3) rel = setTimeout(envia, 8000); else ref = null; } ocupado = false; }
  const juntaVagas = () => Object.fromEntries([1, 2, 3].map(n => ['v' + n, JSON.stringify(SAVE.vaga(n))]));
  /* espera a gravação que já está indo e manda a de agora */
  const confirma = async () => { while (ocupado) await new Promise(z => setTimeout(z, 150)); await envia(); return on && !falhas; };
  const sobe = () => { if (ref) { clearTimeout(rel); rel = setTimeout(envia, 1500); } };
  /* espera a resposta do servidor: o que vem da memória do navegador pode estar velho */
  const busca = r => new Promise((ok, no) => { let sai = null, fim = 0; const z = (f, v) => { if (fim) return; fim = 1; clearTimeout(tt); setTimeout(() => sai?.(), 0); f(v); }, tt = setTimeout(() => z(no, new Error('demorou')), 15000); sai = r.onSnapshot(s => { if (!s.metadata?.fromCache) z(ok, s); }, e => z(no, e)); });
  const abre = j => { try { const s = JSON.parse(j); return Array.isArray(s) ? s.filter(SAVE.vale) : SAVE.vale(s) ? s : null; } catch (e) { return null; } };
  async function liga() {
    try {
      const cc = window.claude; if (!cc?.use) return; const db = await cc.use('db'), us = await cc.use('user'); if (!db || !us) return; const id = await us.id(); if (!id) return; const r = db.doc('data/users/' + id + '/jogo');
      let sn; for (let i = 0; ; i++) try { sn = await busca(r); break; } catch (e) { if (i > 1) return; }
      const d = sn.exists ? sn.data() : null, c = d && abre(d.json), a = SAVE.le(); for (const x of (d && abre(d.ant)) || []) SAVE.separa(x); ref = r;
      /* vagas: em cada uma fica a mais nova. Se a leitura falhar, não grava por cima */
      try { const rv = db.doc('data/users/' + id + '/vagas'), sv = await busca(rv), dv = sv.exists ? sv.data() : {}; for (const n of [1, 2, 3]) { const la = dv['v' + n] && abre(dv['v' + n]), ca = SAVE.vaga(n); if (la && (!ca || (la.q || 0) > (ca.q || 0))) SAVE.poeVaga(n, la); else if (ca && (!la || (ca.q || 0) > (la.q || 0))) sujas = true; } refV = rv; } catch (e) { }
      if (c) { /* o da nuvem é mais novo e a pessoa ainda não começou a jogar: usa. Senão, nenhum dos dois se perde: o outro fica no botão Recuperar */ if ((!a || (c.q || 0) > (a.q || 0)) && !SAVE.jogando()) SAVE.poe(c); else if (!a || (c.q || 0) !== (a.q || 0)) SAVE.separa(c); }
      if (SAVE.le()) await envia(); else on = true; SAVE.pinta();
    } catch (e) { }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && rel) envia(); });

  /* ---------- código do jogo ---------- */
  const soma = t => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h.toString(36); };
  const faz = s => { const b = new TextEncoder().encode(JSON.stringify({ cena: s.cena, F: s.F })); let t = ''; for (const x of b) t += String.fromCharCode(x); t = btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); return 'FC1.' + t + '.' + soma(t); };
  const desfaz = c => { const m = /FC1\.([\w-]+)\.(\w+)/.exec(c.replace(/\s+/g, '')); if (!m || soma(m[1]) !== m[2]) return null; try { const j = new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), x => x.charCodeAt(0))); if (/[<>]/.test(j)) return null; const s = JSON.parse(j); return SAVE.vale(s) ? s : null; } catch (e) { return null; } };
  const avisa = t => $('caviso').textContent = t; let volta = null, pede = '', noJogo = false;
  const LUGAR = { estrada: 'Estrada', cidade: 'Valdaço', bosque: 'Bosque Torto', mina: 'Mina Velha', entrada: 'Portão de Corvária', mercado: 'Mercado', guilda: 'Bairro da guilda', ferreiros: 'Rua dos ferreiros', alto: 'Bairro nobre', baixo: 'Bairro baixo', pedreira: 'Pedreira Real', esgoto: 'Esgotos', gal1: 'Galerias da pedreira', gal2: 'Fundo das galerias' };
  const hora = q => q ? new Date(q).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '', onde = s => LUGAR[s.cena === 'c2mundo' ? s.F.c2?.b : s.cena === 'c1mundo' ? s.F.t?.lugar : ''];
  const conta = () => $('cnuvem').textContent = on ? 'Seu jogo está guardado na sua conta do Claude. Ele abre em qualquer aparelho com a sua conta.' : 'Seu jogo está guardado neste aparelho. Para ter ele também na nuvem, entre com a sua conta do Claude. Para levar a outro aparelho, use o código.';
  function pinta() {
    conta(); const s = SAVE.le(); $('cmeu').hidden = !s; if (s) $('cmeu').querySelector('b').textContent = 'Guardar: ' + SAVE.resumo(s);
    $('cvagas').replaceChildren(...[1, 2, 3].map(n => {
      const v = SAVE.vaga(n), li = document.createElement('li'), t = document.createElement('div'), b = document.createElement('b'), p = document.createElement('p'), l = document.createElement('div'); l.className = 'b'; b.textContent = 'Vaga ' + n; p.textContent = v ? [SAVE.resumo(v), onde(v), hora(v.q)].filter(Boolean).join(' · ') : 'Vazia'; t.append(b, p); li.append(t, l);
      const bt = (id, nome, certo, perg, fn) => { const x = document.createElement('button'), ja = pede === id + n; x.textContent = ja ? certo : nome; x.className = ja ? 'tem' : ''; x.setAttribute('aria-label', x.textContent + ', vaga ' + n); x.onclick = () => { if (perg && !ja) { pede = id + n; pinta(); } else { pede = ''; fn(); } $('cvagas').children[n - 1]?.querySelectorAll('button')[id === 'c' && noJogo ? 1 : 0]?.focus({ preventScroll: true }); }; l.append(x); };
      if (noJogo && s) bt('s', 'Salvar aqui', 'Trocar este jogo', !!v, () => { const ok = SAVE.poeVaga(n, { ...SAVE.le(), q: Date.now() }); sujas = true; pinta(); avisa(ok ? 'Jogo salvo na vaga ' + n + '.' : 'Este navegador não está deixando salvar o jogo.'); if (ok) envia(); });
      if (v) bt('c', 'Carregar', 'Carregar mesmo', noJogo, () => { $('codigo').hidden = true; if (!SAVE.carrega(v)) { $('codigo').hidden = false; avisa('Este navegador não está deixando carregar o jogo.'); } }); if (!l.children.length) l.remove(); return li;
    }));
  }
  function mostra(tit) { volta = document.activeElement; pede = ''; noJogo = SAVE.jogando(); $('codigo').querySelector('h2').textContent = tit; $('codigo').querySelector('details').open = false; $('ctexto').value = ''; avisa(''); pinta(); $('codigo').hidden = false; $('codigo').scrollTop = 0; $('csai').focus({ preventScroll: true }); }
  /* grava, mostra, e só diz "na sua conta" quando a nuvem confirma */
  async function salva() {
    const r = SAVE.agora(); mostra('Salvar jogo'); if (!r) return avisa('Este navegador não está deixando salvar o jogo.'); const h = hora(SAVE.le()?.q).split(' ').pop(), txt = r === 'agora' ? 'Jogo salvo às ' + h : 'Você está no meio de uma cena. Vale o último ponto salvo, às ' + h; avisa(ref ? txt + '. Mandando para a sua conta…' : txt + ', neste aparelho.'); if (!ref) return;
    const ok = await Promise.race([confirma(), new Promise(z => setTimeout(() => z(false), 10000))]); if (!$('caviso').textContent.startsWith(txt)) return; conta(); avisa(txt + (ok ? ', na sua conta.' : ', neste aparelho. A sua conta não respondeu agora.'));
  }
  const fecha = () => { $('codigo').hidden = true; volta?.focus?.({ preventScroll: true }); };
  function arma() {
    $('levar').onclick = () => mostra('Jogos salvos'); $('levar2').onclick = salva; $('csai').onclick = fecha; addEventListener('keydown', e => { if (e.key === 'Escape' && !$('codigo').hidden) { e.stopImmediatePropagation(); fecha(); } }, true);
    $('ccopia').onclick = async () => { const s = SAVE.le(); if (!s) return; const c = faz(s); try { await navigator.clipboard.writeText(c); avisa('Código copiado. Agora cole em um lugar seguro.'); } catch (e) { $('ctexto').value = c; $('ctexto').focus(); $('ctexto').select(); avisa('Não deu para copiar sozinho. Copie o código da caixa.'); } };
    $('cusa').onclick = () => { const s = desfaz($('ctexto').value); if (!s) return avisa('Esse código não está inteiro. Copie de novo e cole aqui.'); if (!SAVE.poe({ ...s, q: Date.now() })) return avisa('Este navegador não está deixando salvar o jogo.'); $('codigo').hidden = true; SAVE.titulo(); sobe(); $('cont').focus({ preventScroll: true }); };
    liga();
  }
  addEventListener('DOMContentLoaded', arma);
  return { sobe, get on() { return on; }, faz, desfaz };
})();
