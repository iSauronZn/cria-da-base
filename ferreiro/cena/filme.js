/* Vídeo do fim de cada capítulo (cena/video/): tela cheia, botão de pular. Se não carregar, o jogo segue sem ele. */
const FILME = (() => {
  const pronto = {}; let raiz, v, chama, fim = null, sai = 0;
  const url = src => pronto[src] || (pronto[src] = fetch(src).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => URL.createObjectURL(b)).catch(() => { delete pronto[src]; return src; }));
  function monta() {
    raiz = document.createElement('div'); raiz.className = 'cena filme'; raiz.hidden = true; raiz.innerHTML = '<video playsinline webkit-playsinline disablepictureinpicture preload="auto"></video><div class="mh-fio"><i></i></div><button class="fl-toca" hidden>Tocar o vídeo</button><button class="mh-pula">Pular</button>'; document.body.append(raiz);
    v = raiz.querySelector('video'); chama = raiz.querySelector('.fl-toca'); v.disableRemotePlayback = true; raiz.querySelector('.mh-pula').onclick = () => acaba(true); v.onended = () => acaba(true); v.onerror = () => acaba(false); v.ontimeupdate = () => { raiz.querySelector('i').style.width = v.currentTime / (v.duration || 1) * 100 + '%'; };
    chama.onclick = toca; addEventListener('keydown', e => { if (e.key === 'Escape' && fim) { e.stopImmediatePropagation(); acaba(true); } }, true); document.addEventListener('visibilitychange', () => { if (!fim) return; if (document.hidden) v.pause(); else toca(); });
  }
  /* sem toque recente o navegador recusa vídeo com som: aí aparece o botão */
  function toca() { chama.hidden = true; const p = v.play(); if (p) p.catch(e => { if (fim && e.name === 'NotAllowedError') chama.hidden = false; }); }
  function acaba(ok) { if (!fim) return; const f = fim; fim = null; clearTimeout(sai); v.pause(); raiz.hidden = true; v.removeAttribute('src'); v.load(); f(ok); }
  return {
    prepara: src => { url(src); }, get on() { return !!fim; }, get t() { return v ? v.currentTime : 0; }, pula: () => acaba(true),
    async toca(src, o = {}) { if (!raiz) monta(); raiz.hidden = false; const p = new Promise(r => fim = r); /* internet parada: não prende ninguém */ sai = setTimeout(() => { if (v.readyState < 2) acaba(false); }, 25000); url(src).then(u => { if (!fim) return; v.muted = !!o.mudo; v.src = u; toca(); }); raiz.querySelector('.mh-pula').focus({ preventScroll: true }); return p; },
  };
})();
