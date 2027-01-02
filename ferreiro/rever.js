/* Rever cenas: lista das cenas que a pessoa já viu, na pausa e na tela inicial.
   Cena nova: uma linha em L. [nome da cena, título, momento do jogo em que ela toca, marca]. Com marca, vale T[marca] em vez de já ter passado do momento.
   '-cenas' no aparelho guarda o que foi visto e as escolhas que mudam a cena; o resto sai dos jogos salvos (também os da nuvem). */
window.REVER = (() => {
  const $ = id => document.getElementById(id), K = 'ferreiro-prologo-1-cenas', FILMES = { filme0: 'cena/video/prologo.mp4', filme: 'cena/video/capitulo-1.mp4' };
  const L = [
    ['Prólogo'], ['promessa', 'A promessa', 'promessa'], ['arauto', 'O arauto na praça', 'infancia'], ['despedida', 'A despedida', 'infancia'], ['inverno', 'O primeiro inverno', 'lenda'], ['ponte', 'A ponte', 'lenda'], ['mascara', 'A máscara', 'lenda'], ['devolvida', 'A carta devolvida', 'lenda'], ['porta', 'Dez anos depois, a porta', 'porta'], ['morte', 'A fogueira', 'campo'], ['verdade', 'As cartas', 'campo'], ['filme0', 'Vídeo do fim do prólogo', 'cinzas'],
    ['Capítulo 1'], ['c1forja', 'O sonho do martelo', 'c1forja'], ['c1marca', 'A marca na testa', 'c1forja'], ['c1festa', 'A lenda do Ferreiro', 'c1festa'], ['c1heranca', 'A pergunta do enviado', 'c1heranca'], ['c1nega', 'A resposta do barão', 'c1heranca'], ['c1jura', 'A jura', 'c1heranca'], ['c1ferradura', 'A ferradura', 'c1partida'], ['c1portao', 'O portão', 'c1partida'], ['c1sonho', 'Naquela noite', 'c1mundo', 'm5'], ['c1memoria', 'A espada que escutou', 'c1memoria', 'm9'], ['c1aura', 'O ferro quente', 'c1garra'], ['c1medo', 'Um passo para trás', 'c1preco'], ['c1capital', 'No terceiro dia, a capital', 'c1preco'], ['filme', 'Vídeo do fim do capítulo 1', 'c1fim'],
    ['Capítulo 2'], ['c2riscado', 'O nome riscado', 'c2mundo', 'x'], ['c2cela', 'Doze riscos', 'c2mundo', 'x'], ['c2batedor', 'Quem bate no fundo', 'c2mundo', 'x'], ['c2ponte', 'A tábua vira pedra', 'c2mundo', 'x'], ['c2segura', 'Ninguém passa', 'c2mundo', 'x'], ['c2manha', 'De manhã', 'c2mundo', 'x'], ['c2corda', 'A corda', 'c2mundo', 'x'], ['c2fogo', 'O fogo na ponte', 'c2mundo', 'x'], ['c2junto', 'Costas com costas', 'c2mundo', 'x'], ['c2remendo', 'O remendo', 'c2mundo', 'x'], ['c2gaveta', 'A gaveta sem nome', 'c2mundo', 'x'], ['c2ivo', 'O quarto de Ivo', 'c2mundo', 'x'], ['c2cabo', 'O cabo oco', 'c2mundo', 'x'], ['c2moeda', 'A moeda de Pipa', 'c2mundo', 'x'], ['c2porta', 'A casa sem porta', 'c2mundo', 'x']
  ];
  const le = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { return {}; } }, ordem = () => JOGO.cenas;
  const viu = (n, o) => { try { const v = le(); v[n] = o || 1; localStorage.setItem(K, JSON.stringify(v)); } catch (e) { } };
  const jogos = () => [JOGO.estado.cena && { cena: JOGO.estado.cena, F: JOGO.F }, SAVE.le(), ...SAVE.ant(), ...[1, 2, 3].map(SAVE.vaga)].filter(Boolean);
  function vistas() { const v = le(), S = jogos(), O = ordem(), at = Math.max(-1, ...S.map(s => O.indexOf(s.cena))); return new Set(L.filter(([n, tit, onde, marca]) => tit && (v[n] || (marca ? at > O.indexOf('c1mundo') && at > O.indexOf(onde) || S.some(s => s.F?.t?.[marca]) : at > O.indexOf(onde)))).map(a => a[0])); }
  /* as escolhas da pessoa, quando a cena foi vista antes de existir o '-cenas' */
  const deF = n => { const F = c => jogos().map(s => s.F || {}).find(f => f[c] !== undefined) || {}; return n === 'c1nega' ? { calou: F('heranca').heranca === 'calou' } : n === 'verdade' ? { c1: F('c1').c1, c5: F('c5').c5 } : n === 'porta' || n === 'morte' ? (f => f ? { frase: f } : {})(F('frase').frase) : {}; };
  let on = false, toca = false, volta = null;
  function pinta() {
    const V = vistas(), li = []; let sec = null; for (const [n, tit] of L) { if (!tit) { sec = n; continue; } if (!V.has(n)) continue; if (sec) { const s = document.createElement('li'); s.className = 'sec'; s.textContent = sec; li.push(s); sec = null; } const i = document.createElement('li'), b = document.createElement('button'); b.textContent = tit; b.dataset.n = n; b.onclick = () => passa(n, b); i.append(b); li.push(i); }
    $('rever').querySelector('ul').replaceChildren(...li); $('rever').querySelector('p').textContent = li.length ? 'Toque em uma cena. Ver de novo não muda nada no seu jogo.' : 'As cenas aparecem aqui depois que você vê cada uma no jogo.';
  }
  async function passa(n, b) {
    if (toca) return; toca = true; const r = $('rever'), p = r.querySelector('p'); p.textContent = 'Carregando a cena…'; const o = { ...deF(n), ...(typeof le()[n] === 'object' ? le()[n] : {}) }, mudo = !JOGO.som; SOM.mudo(true); let ok = false; try { ok = FILMES[n] ? await FILME.toca(FILMES[n], { mudo }) : await CENA.toca(n, { ...o, mudo }); } catch (e) { }
    SOM.mudo(mudo); toca = false; p.textContent = ok === false ? 'Não consegui abrir essa cena agora. Veja a internet e tente de novo.' : 'Toque em uma cena. Ver de novo não muda nada no seu jogo.'; b.focus({ preventScroll: true });
  }
  function abre() { if (on) return; on = true; volta = document.activeElement; pinta(); $('rever').hidden = false; $('rever').querySelector('div').scrollTop = 0; $('rsai').focus({ preventScroll: true }); }
  function fecha() { on = false; $('rever').hidden = true; volta?.focus?.({ preventScroll: true }); }
  $('rever1').onclick = $('rever2').onclick = abre; $('rsai').onclick = fecha;
  /* com a lista aberta, nenhuma tecla chega no jogo; com a cena tocando, as teclas são dela */
  addEventListener('keydown', e => { if (!on || toca) return; if (e.key === 'Escape') { e.stopImmediatePropagation(); fecha(); } else if (/^(m|j|e)$/i.test(e.key)) e.stopImmediatePropagation(); }, true);
  return { viu, vistas, abre, L };
})();
