/* Verso Perdido: tela, toques e salvamento. As regras ficam em motor.js. */
{
  const $ = i => document.getElementById(i), KEY = 'verso-perdido-v1', esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const nf = v => { v = Math.floor(v); return v < 1e4 ? v.toLocaleString('pt-BR') : v < 1e6 ? (v / 1e3).toFixed(1).replace('.', ',') + ' mil' : (v / 1e6).toFixed(2).replace('.', ',') + ' mi'; };
  const pct = v => (Math.round(v * 10) / 10).toString().replace('.', ','), bon = (o, q = 1) => Object.entries(o).map(([k, v]) => '+' + pct(v * q) + '% ' + M.BON[k]).join(', ');
  const clN = s => M.segunda(s) && M.CLS[s.cls].seg || M.CLS[s.cls].n, tempo = t => t >= 3600 ? Math.floor(t / 3600) + ' h ' + Math.floor(t % 3600 / 60) + ' min' : Math.max(1, Math.floor(t / 60)) + ' min';
  let S = null, J = null, tab = 'mapa', logs = [], fila = [], solto = true, ult = 0, sel = { p: 0, c: 0 }, passo = 0, pausa = false;
  const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ---------- salvar: neste aparelho e, dentro do Claude, na conta ---------- */
  let nova = false, achado = null, nuvem = null, ocup = 0, sT = 0;
  const vale = x => x && x.v === 1 && x.at && x.eq && Array.isArray(x.bag);
  function local() { try { const x = JSON.parse(localStorage.getItem(KEY)); return vale(x) ? x : null; } catch (e) { return null; } }
  function salva(ja) { if (!S || pausa) return; S.ts = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } if (nuvem && (ja || Date.now() - sT > 20000)) sobe(); }
  async function sobe() { if (ocup) return; ocup = 1; sT = Date.now(); try { await nuvem.set({ json: JSON.stringify(S), ts: S.ts }); } catch (e) { } ocup = 0; }
  /* dá erro na dúvida: sem certeza do que está guardado na conta, o jogo não grava por cima */
  async function leNuvem(ref) { const r = await ref.get(); if (!r.exists) { if (r.metadata && r.metadata.fromCache) throw Error('sem resposta'); return null; } const x = JSON.parse(r.data().json); if (!vale(x)) throw Error('save ilegível'); return x; }
  const prazo = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms, null))]);
  async function liga() {
    if (!window.claude || !claude.use) return; const [db, us] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !us) return; const id = await us.id(); if (!id) return;
    const ref = db.doc('data/users/' + id + '/verso'); let q; for (let i = 0; ; i++) try { q = await leNuvem(ref); break; } catch (e) { if (i > 4) return; await new Promise(r => setTimeout(r, 4000)); }
    if (q && nova && S) return mostra(() => { achado = { q, ref }; abreM(`<h2>Achamos um progresso seu</h2><p>${esc(q.n)}, nível ${+q.l}, está guardado na sua conta. Com qual você quer ficar?</p><div class="bts">${bt('novoS', 'O novo', 'l')}${bt('velhoS', 'O guardado', 'r')}</div>`); });
    nuvem = ref; if (q && (!S || q.ts > (S.ts0 || 0))) abre(q); else if (S) sobe(); suja = 1;
  }

  /* ---------- luta na tela ---------- */
  const cv = $('cv'), x = cv.getContext('2d'), Z = 4; let fl = [], part = [], bg = 0, gH = 0, gM = 0, fH = 0, fM = 0, mv = 0, tremor = 0, morre = null, brilho = null;
  const flut = (t, X, c, z = 26) => { if (fl.length < 24) fl.push({ t, x: X + (Math.random() - .5) * 90, y: 270 + Math.random() * 30, v: 1, c, z }); };
  function ev(t, d) {
    if (t === 'golpe') gH = 1; else if (t === 'dano') { fM = 1; flut(nf(d.d) + (d.cr ? '!' : ''), 690, d.q ? '#b6f06a' : d.cr ? '#ffd23f' : d.hab ? '#8ff0e4' : '#fff', d.cr ? 40 : 28); if (d.cr) tremor = 1; }
    else if (t === 'levou') { gM = 1; if (d) { fH = 1; flut('-' + nf(d), 270, '#ff8f9f'); } else flut('esquivou', 270, '#d9ecff', 24); } else if (t === 'cura') flut('+' + nf(d), 270, '#8ff0a8', 30);
    else if (t === 'hab') brilho = { n: d.n, v: 1, q: d.m ? 690 : 270 };
    else if (t === 'vence') { morre = { id: d.m.id, v: 1, g: d.modo !== 'mapa' }; for (let i = 0; i < 10; i++) part.push({ x: 690, y: 370, a: Math.random() * 8 - 4, b: -Math.random() * 9 - 2, v: 1 }); flut('+' + nf(d.g) + ' ouro', 690, '#ffd23f', 24); suja = 1; }
    else if (t === 'log') { logs.unshift(d); logs.length = Math.min(logs.length, 30); suja = 1; } else if (t === 'nivel') { avisa('Nível ' + d + '!'); suja = 1; if (d === 10 && S.cls === 'nov') avisa('Você já pode escolher uma classe em Herói'); }
    else if (t === 'carta') avisa('Carta de ' + M.CARTA[d].n + '!'); else if (t === 'ovo') avisa('Nasceu: ' + M.PET[d].n + '!'); else if (t === 'item') suja = 1;
    else if (t === 'fim') { suja = 1; if (d.modo === 'chefe' && d.ok) versos(); else if (!d.ok && d.modo !== 'mapa') avisa(d.tempo ? 'Faltou dano: o tempo acabou' : 'Você caiu. Fortaleça o herói e volte'); salva(1); }
  }
  function boneco(img, X, chao, z, br, op = 1) { const w = img.width * z; x.globalAlpha = op; x.drawImage(br ? img.branco : img, Math.round(X - w / 2), Math.round(chao - 42 * z), w, w); x.globalAlpha = 1; }
  function sombra(X, w) { x.fillStyle = '#26102f55'; x.beginPath(); x.ellipse(X, 452, w, 11, 0, 0, 7); x.fill(); }
  function pinta(dt) {
    const F = J.F, r = Math.floor(S.pos / 3), f = ARTE.fundo(F.modo === 'torre' ? 6 : r), t = performance.now() / 1000, an = F.anda > 0 && !F.ko, m = F.m; mv += dt; if (an) bg = (bg + dt * 60) % 480;
    [gH, gM, fH, fM].forEach(() => { }); gH = Math.max(0, gH - dt * 5); gM = Math.max(0, gM - dt * 4); fH = Math.max(0, fH - dt * 7); fM = Math.max(0, fM - dt * 9); tremor = Math.max(0, tremor - dt * 5);
    x.setTransform(1, 0, 0, 1, 0, 0); x.imageSmoothingEnabled = false; if (tremor && !calmo) x.translate((Math.random() - .5) * 10 * tremor, (Math.random() - .5) * 6 * tremor);
    const b = Math.floor(bg); x.drawImage(f, -b * Z, 0, 480 * Z, 520); x.drawImage(f, (480 - b) * Z, 0, 480 * Z, 520);
    const pu = calmo ? 0 : an ? Math.abs(Math.sin(t * 11)) * 12 : Math.sin(t * 3) * 3, h = ARTE.heroi(S.look, S.cls, M.segunda(S));
    if (S.pet) { sombra(118, 34); boneco(ARTE.bicho(S.pet), 118, 450 - (calmo ? 0 : an ? Math.abs(Math.sin(t * 11 + 1)) * 9 : 0), 2); }
    sombra(270, 62); if (F.ko > 0) { x.save(); x.translate(270, 430); x.rotate(-Math.PI / 2); boneco(h, 0, 84, 5, 0, .75); x.restore(); } else boneco(h, 270 + gH * 46, 452 - pu, 5, fH > .5);
    if (morre) { morre.v -= dt * 3; if (morre.v <= 0) morre = null; else { const z = morre.g ? 7 : 5; boneco(ARTE.bicho(morre.id), 690 + (1 - morre.v) * 70, 452 - (1 - morre.v) * 30, z, morre.v > .7, morre.v); } }
    if (!F.ko && m.hp > 0 && !(morre && an)) { const z = F.modo === 'mapa' ? 5 : 7, X = an ? 690 + F.anda * 380 : 690; sombra(X, z * 13); boneco(ARTE.bicho(m.id), X - gM * 46, 452 + (calmo ? 0 : Math.sin(t * 2.6 + 1) * 3), z, fM > .5); if (F.st > 0) txt('atordoado', X, 200, 22, '#ffe27a'); }
    part = part.filter(p => (p.v -= dt * 1.6) > 0); part.forEach(p => { p.x += p.a * dt * 60; p.y += p.b * dt * 60; p.b += dt * 26; x.fillStyle = p.v > .5 ? '#ffd23f' : '#e9a13b'; x.fillRect(p.x, p.y, 12, 12); });
    if (brilho) { brilho.v -= dt * 1.1; if (brilho.v <= 0) brilho = null; else { x.strokeStyle = '#fff'; x.globalAlpha = Math.max(0, brilho.v - .4); x.lineWidth = 8; x.beginPath(); x.arc(brilho.q, 350, (1 - brilho.v) * 220 + 30, 0, 7); x.stroke(); x.globalAlpha = 1; txt(brilho.n, 270, 190, 28, '#fff'); } }
    fl = fl.filter(p => (p.v -= dt * 1.15) > 0); fl.forEach(p => { p.y -= dt * 80; x.globalAlpha = Math.min(1, p.v * 2); txt(p.t, p.x, p.y, p.z, p.c); x.globalAlpha = 1; });
  }
  function txt(t, X, Y, z, c) { x.font = '400 ' + z + 'px "Titan One",sans-serif'; x.textAlign = 'center'; x.lineWidth = 7; x.lineJoin = 'round'; x.strokeStyle = '#26102f'; x.strokeText(t, X, Y); x.fillStyle = c; x.fillText(t, X, Y); }

  /* ---------- números sempre vivos ---------- */
  let hudA = '', hudH = '';
  const poe = (i, t) => { const e = $(i); if (e.textContent !== t) e.textContent = t; }, larg = (i, v) => { $(i).style.width = Math.max(0, Math.min(100, v * 100)) + '%'; };
  function hud() {
    const F = J.F, C = J.C, m = F.m; poe('tN', S.n + ', ' + clN(S) + ' nv. ' + S.l); poe('dG', nf(S.g)); poe('dF', nf(S.fe)); poe('dR', nf(S.ra)); larg('bX', S.x / M.xpN(S.l)); larg('bH', F.hp / C.hp); poe('nH', F.ko > 0 ? 'Levantando...' : nf(F.hp) + ' / ' + nf(C.hp)); larg('bM', m.hp / m.mhp); poe('nM', m.n + ' nv. ' + m.l); poe('tM', m.t ? 'Tempo: ' + Math.ceil(m.t) + ' s' : '');
    const h = S.bar.map(i => '<span>' + M.HAB[i].n + '<i data-i="' + i + '"></i></span>').join(''); if (h !== hudH) $('hab').innerHTML = hudH = h; document.querySelectorAll('#hab i').forEach(e => { const q = M.HAB[e.dataset.i]; e.style.transform = 'scaleX(' + Math.max(0, (F.cd[q.id] || 0) / q.c) + ')'; });
    const a = F.modo !== 'mapa' ? '<button class="bt" data-a="foge">Sair</button>' : S.pos % 3 === 2 && !F.ko ? '<button class="bt r" data-a="chefe">Chefe</button>' : ''; if (a !== hudA) $('acao').innerHTML = hudA = a;
  }

  /* ---------- painéis ---------- */
  const bt = (a, t, c = '', off = 0) => `<button class="bt ${c}" data-a="${a}" ${off ? 'disabled' : ''}>${t}</button>`;
  const tile = (i, a) => `<button class="it q${i.r}" data-a="${a}" aria-label="${i.n}, ${M.RAR[i.r]}, nível ${i.l}"><img src="${ARTE.itemU(i.s, S.cls)}" alt="">${!S.eq[i.s] || M.nota(i) > M.nota(S.eq[i.s]) ? '<u>▲</u>' : ''}<em>${i.l}</em></button>`;
  const premio = o => [o.g && nf(o.g) + ' de ouro', o.fe && o.fe + ' de minério', o.ra && o.ra + ' de ração', o.ovo && 'ovo de ' + M.PET[o.ovo].n].filter(Boolean).join(' e ');
  const P = {
    mapa() {
      const q = M.META[S.q], v = q ? Math.min(q[1](S), q[2]) : 0, r0 = Math.floor(S.pos / 3), fal = S.max <= S.pos ? Math.max(0, S.wait - S.kills) : 0;
      return (q ? `<div class="cx meta"><div class="lin"><div><h3>${q[0]}</h3><p class="sub">${nf(v)} de ${nf(q[2])}. Prêmio: ${premio(q[3])}</p></div>${v >= q[2] ? bt('meta', 'Pegar', 'r') : ''}</div><div class="bar"><i style="width:${v / q[2] * 100}%"></i></div></div>` : '')
        + `<div class="cx"><div class="lin"><div><h2>${M.REG[r0].n}</h2><p class="sub">Área ${S.pos % 3 + 1} de 3. ${fal && S.pos < 30 ? 'Faltam ' + fal + ' monstros para ' + (S.pos % 3 < 2 ? 'a próxima área' : 'tentar o chefe sozinho') : 'Área liberada'}</p></div></div><label class="op" for="auto">Avançar e enfrentar chefes sozinho<input type="checkbox" id="auto" data-c="auto" ${S.auto ? 'checked' : ''}></label></div>`
        + `<div class="cx"><h3>Torre dos Sinos</h3><p class="sub">Andar ${S.tor + 1}. Um inimigo forte por andar, 45 segundos cada. Dá ração e minério, e um ovo a cada 10 andares.</p><div class="bts" style="margin-top:8px">${bt('torre', 'Subir', 'm', J.F.modo !== 'mapa')}</div></div>`
        + `<h2>Regiões</h2><div class="g w">` + M.REG.map((r, i) => { const ab = i * 3 <= S.max; return `<div class="cx reg ${ab ? '' : 'x'}"><img src="${ARTE.bichoU(r.c[0])}" alt=""><div><h3>${ab ? r.n : '???'}</h3><p class="sub">Nível ${r.l}${S.max > i * 3 + 2 ? ', chefe vencido' : ''}</p></div><div class="ars" style="grid-column:1/-1">${[0, 1, 2].map(k => `<button data-a="ir:${i * 3 + k}" class="${S.pos === i * 3 + k ? 'on' : ''}" ${i * 3 + k > S.max ? 'disabled' : ''}>Área ${k + 1}</button>`).join('')}</div></div>`; }).join('') + '</div>'
        + `<div class="cx"><h3>Aconteceu agora</h3><div class="log">${logs.slice(0, 10).map(l => `<span class="${l[1]}">${esc(l[0])}</span>`).join('') || '<span>A caminhada começou.</span>'}</div></div>`;
    },
    heroi() {
      const C = J.C, hs = Object.values(M.HAB).filter(h => h.cl === S.cls);
      return `<div class="cx lin"><img src="${ARTE.heroiU(S.look, S.cls, M.segunda(S))}" width="88" height="88" alt=""><div><h2>${esc(S.n)}</h2><p>${clN(S)}, nível ${S.l}${S.ren ? ', ' + S.ren + 'ª volta' : ''}</p><p class="sub">Poder ${nf(M.poder(S))}. Faltam ${nf(M.xpN(S.l) - S.x)} de experiência</p></div></div>`
        + (S.cls === 'nov' ? (S.l >= 10 ? `<h2>Escolha sua classe</h2><div class="g w">` + Object.entries(M.CLS).filter(([k]) => k !== 'nov').map(([k, c]) => `<div class="cx lin"><img src="${ARTE.heroiU(S.look, k, false)}" width="72" height="72" alt=""><div><h3>${c.n}</h3><p class="sub">${c.d}</p></div>${bt('cls:' + k, 'Ser', 'm')}</div>`).join('') + '</div>' : '<p class="sub">No nível 10 você escolhe entre Guerreiro, Mago, Arqueiro, Ladino e Curandeiro.</p>') : '')
        + `<div class="cx"><div class="lin"><h2>Atributos</h2><b>${S.pt} pontos</b></div><div class="atr">` + Object.entries(M.ATR).map(([k, a]) => `<div><b style="font-size:16px">${a[0]}${M.CLS[S.cls].k === k ? ' (principal)' : ''}</b><p class="sub">${a[1]}</p></div><b>${S.at[k]}</b><button class="mais" data-a="at:${k}" aria-label="Aumentar ${a[0]}" ${S.pt ? '' : 'disabled'}>+</button>`).join('') + `</div><div class="bts" style="margin-top:10px">${bt('dist', 'Distribuir por mim', 'm', !S.pt)}${bt('zera', 'Refazer pontos', 'l')}</div><label class="op" for="autoP">Distribuir sempre ao subir de nível<input type="checkbox" id="autoP" data-c="autoP" ${S.autoP ? 'checked' : ''}></label></div>`
        + `<div class="lin"><h2>Habilidades</h2><b>${S.sp} pontos</b></div><p class="sub">Leve até 4 para a luta. O herói usa sozinho, na ordem em que você ligou.</p><div class="g w">` + hs.map(h => { const l = S.sk[h.id] || 0, tr = h.seg && !M.segunda(S), on = S.bar.indexOf(h.id); return `<div class="cx"><div class="lin"><div><h3>${h.n}</h3><p class="sub">${tr ? 'Libera no nível 40' : 'Nível ' + l + ' de 10' + (h.c ? ', recarga ' + pct(h.c / C.rec) + ' s' : '')}</p></div><button class="mais" data-a="sk:${h.id}" aria-label="Melhorar ${h.n}" ${M.podeHab(S, h.id) ? '' : 'disabled'}>+</button></div><p style="font-size:15px">${h.d}</p>${h.pas ? `<p class="sub">${bon(h.pas, Math.max(1, l))}</p>` : l ? `<div class="bts" style="margin-top:8px">${bt('bar:' + h.id, on < 0 ? 'Levar para a luta' : 'Na luta (' + (on + 1) + 'ª). Tirar', on < 0 ? 'l' : 'm', on < 0 && S.bar.length > 3)}</div>` : ''}</div>`; }).join('') + '</div>'
        + `<div class="cx"><h2>Números</h2><div class="st">` + [['Ataque', nf(C.atk)], ['Vida', nf(C.hp)], ['Defesa', nf(C.def)], ['Golpes por s', C.vel.toFixed(2).replace('.', ',')], ['Crítico', pct(C.crit) + '%'], ['Dano crítico', Math.round(C.dcrit * 100) + '%'], ['Esquiva', pct(C.esq) + '%'], ['Roubo de vida', pct(C.vamp) + '%'], ['Experiência', Math.round(C.xp * 100) + '%'], ['Ouro', Math.round(C.ouro * 100) + '%'], ['Itens', Math.round(C.drop * 100) + '%'], ['Monstros vencidos', nf(S.st.k)]].map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('') + '</div></div>';
    },
    mochila() {
      return `<h2>Vestindo</h2><div class="eqs">` + Object.entries(M.SLOT).map(([k, n]) => { const i = S.eq[k]; return `<div>${i ? `<button class="it q${i.r}" data-a="slot:${k}" aria-label="${i.n}"><img src="${ARTE.itemU(k, S.cls)}" alt=""><em>+${S.rf[k] || 0}</em></button>` : `<button class="it q0" data-a="slot:${k}" aria-label="${n} vazio"><img src="${ARTE.itemU(k, S.cls)}" alt="" style="opacity:.25"></button>`}<small>${n}</small></div>`; }).join('') + `</div><p class="sub">Toque numa peça para refinar ou encaixar carta. O refino fica no lugar: trocar de item não perde nada.</p>`
        + `<div class="lin"><h2>Mochila</h2><b>${S.bag.length} de 40</b></div><div class="bts">${bt('melhor', 'Vestir os melhores', 'm', !S.bag.some(i => !S.eq[i.s] || M.nota(i) > M.nota(S.eq[i.s])))}${bt('desm', 'Desmanchar os piores', 'l', !S.bag.length)}</div>`
        + `<label class="op cx" for="sell">Desmanchar na hora<select id="sell" data-c="sell">${['Nada', 'Comuns', 'Até incomuns', 'Até raros'].map((t, i) => `<option value="${i}" ${S.sell === i ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`
        + (S.bag.length ? `<div class="g p">${[...S.bag].sort((a, b) => b.r - a.r || M.nota(b) - M.nota(a)).map(i => tile(i, 'item:' + i.id)).join('')}</div>` : '<p class="cx">Vazia por enquanto. Monstros largam itens e chefes sempre largam pelo menos um raro.</p>');
    },
    colecao() {
      return `<h2>Mascotes</h2><div class="g w">` + Object.entries(M.PET).map(([k, p]) => { const l = S.pets[k], c = M.petC(l); return `<div class="cx cta-l ${l ? '' : 'x'}"><div class="lin"><img src="${ARTE.bichoU(k)}" width="60" height="60" alt="" style="${l ? '' : 'filter:brightness(0) opacity(.3)'}"><div><h3>${p.n}</h3><p class="sub">${l ? 'Nível ' + l + '. ' + bon(M.petB(k, l)) : 'Ainda no ovo. ' + bon(p.b)}</p></div></div>${l ? `<div class="bts" style="margin-top:8px">${bt('pet:' + k, S.pet === k ? 'Com você' : 'Chamar', S.pet === k ? 'm' : 'l')}${bt('come:' + k, l >= M.PMAX ? 'Nível máximo' : 'Alimentar (' + c + ')', '', l >= M.PMAX || S.ra < c)}</div>` : ''}</div>`; }).join('') + '</div><p class="sub">Só o mascote que está com você dá bônus. Ovos vêm de chefes, da Torre e de objetivos.</p>'
        + `<div class="lin"><h2>Cartas</h2><b>${Object.keys(S.cards).length} de 30</b></div><p class="sub">Cada monstro pode largar a própria carta. Encaixe uma por peça, em Mochila.</p><div class="g" style="grid-template-columns:repeat(auto-fill,minmax(100px,1fr))">` + Object.values(M.CARTA).map(c => { const n = S.cards[c.id]; return `<div class="cx cta ${n ? '' : 'x'}"><img src="${ARTE.bichoU(c.id)}" alt=""><b>${n ? c.n + (n > 1 ? ' x' + n : '') : '???'}</b><p class="sub" style="font-size:13px">${n ? bon(c.b) : M.REG[c.reg].n}</p></div>`; }).join('') + '</div>';
    },
    toada() {
      const n = S.vs || 0;
      return `<div class="lin"><h2>A toada</h2><b>${n} de 10 versos</b></div><div class="g w">` + HIST.versos.map((v, i) => i < n ? `<button class="cx" style="text-align:left" data-a="verso:${i}"><h3 style="color:var(--rosa)">${v[1]}</h3><p class="verso">${v[3].join('\n')}</p></button>` : `<div class="cx"><h3>Verso cortado</h3><p class="sub">Guardado em ${i * 3 <= S.max ? M.REG[i].n : 'algum lugar do Vale'}</p></div>`).join('') + '</div>'
        + `<div class="cx"><h2>Renascer</h2><p>Vença o Boitatá para poder voltar com outro rosto. Você recomeça no nível 1 e escolhe outra classe, mas guarda equipamento, refino, cartas, mascotes e a Torre. Cada volta dá +15% de dano e vida, +25% de experiência e pontos extras.</p><div class="bts" style="margin-top:8px">${bt('ren', S.max >= 30 ? 'Renascer' : 'Falta vencer o Boitatá', 'r', S.max < 30)}</div></div>`
        + `<div class="cx"><h2>Seu progresso</h2><p class="sub">${nuvem ? 'Salvo na sua conta e neste aparelho.' : 'Salvo só neste aparelho. Copie o código para não perder.'} Com o jogo fechado, o herói continua lutando por até 12 horas.</p><div class="bts" style="margin-top:8px">${bt('copia', 'Copiar código', 'l')}${bt('cola', 'Usar um código', 'l')}${bt('pro', 'Rever o começo', 'l')}${bt('zerar', 'Apagar tudo', 'l')}</div></div>`;
    },
  };
  let suja = 1, htm = '', navH = '', baixo = false;
  function tela(ja) {
    if (!S || (baixo && !ja) || (!ja && document.activeElement?.tagName === 'SELECT')) return; suja = 0; const h = P[tab]();
    if (h !== htm) { const f = document.activeElement, k = f && $('p').contains(f) ? (f.dataset.a ? `[data-a="${f.dataset.a}"]` : f.id ? '#' + f.id : null) : null; $('p').innerHTML = htm = h; if (k) $('p').querySelector(k)?.focus({ preventScroll: true }); }
    const q = M.META[S.q], pt = { mapa: q && q[1](S) >= q[2], heroi: S.pt || Object.keys(M.HAB).some(i => M.podeHab(S, i)) || (S.cls === 'nov' && S.l >= 10), mochila: S.bag.some(i => !S.eq[i.s] || M.nota(i) > M.nota(S.eq[i.s])), colecao: S.pet && S.pets[S.pet] < M.PMAX && S.ra >= M.petC(S.pets[S.pet]), toada: S.max >= 30 };
    const n = [['mapa', 'Mapa', ARTE.itemU('arma', 'gue')], ['heroi', 'Herói', ARTE.heroiU(S.look, S.cls, M.segunda(S))], ['mochila', 'Mochila', ARTE.itemU('corpo')], ['colecao', 'Coleção', ARTE.bichoU('geleco')], ['toada', 'Toada', ARTE.bichoU('dita')]].map(([k, t, i]) => `<button data-a="tab:${k}" class="${tab === k ? 'on' : ''} ${pt[k] ? 'pt' : ''}" ${tab === k ? 'aria-current="page"' : ''}><img src="${i}" alt="">${t}</button>`).join(''); if (n !== navH) $('nav').innerHTML = navH = n;
  }

  /* ---------- janelas ---------- */
  function abreM(h) { $('mod').innerHTML = '<div>' + h + '</div>'; $('mod').querySelector('button.r,button.m')?.focus({ preventScroll: true }); }
  function fecha() { $('mod').innerHTML = ''; tela(1); if (fila.length) fila.shift()(); }
  const mostra = f => { if ($('mod').innerHTML) fila.push(f); else f(); };
  function avisa(t) { const d = document.createElement('div'); d.textContent = t; $('av').append(d); while ($('av').children.length > 3) $('av').firstChild.remove(); setTimeout(() => d.remove(), 2600); }
  const jan = (img, t, c, b) => `<div class="quadro"><img src="${img}" alt=""></div>${t ? `<h2>${t}</h2>` : ''}${c}<div class="bts">${b}</div>`;
  const vVerso = i => { const v = HIST.versos[i]; abreM(jan(ARTE.bichoU(v[0]), v[1], `<p>${v[2]}</p><p class="verso" style="color:var(--rosa)">${v[3].join('\n')}</p>`, bt('fecha', 'Seguir', 'r'))); };
  function versos() { const n = Math.min(10, Math.floor(S.max / 3)), a = S.vs || 0; if (n <= a) return; S.vs = n; for (let i = a; i < n; i++) mostra(() => vVerso(i)); }
  function prologo() { const p = HIST.prologo[passo], u = passo === HIST.prologo.length - 1; abreM(jan(p[0] === 'heroi' ? ARTE.heroiU(S ? S.look : sel, 'nov', false) : ARTE.bichoU(p[0]), '', `<p>${p[1]}</p>`, (S ? bt('fecha', 'Fechar', 'l') : bt('cria', 'Pular', 'l')) + bt(u ? (S ? 'fecha' : 'cria') : 'pro+', 'Continuar', 'r'))); }
  function criar() {
    const v = $('nome')?.value || ''; abreM(jan(ARTE.heroiU(sel, 'nov', false), 'Que rosto você tem agora?', `<label for="nome">Nome</label><input type="text" id="nome" maxlength="14" autocomplete="off" value="${esc(v)}" placeholder="Seu nome"><div class="lin"><span>Pele</span><div class="sel" style="flex:none">${ARTE.PELE.map((c, i) => `<button data-a="pele:${i}" aria-label="Tom de pele ${i + 1}" class="${sel.p === i ? 'on' : ''}" style="background:${c}"></button>`).join('')}</div></div><div class="lin"><span>Cabelo</span><div class="sel" style="flex:none">${ARTE.CAB.map((c, i) => `<button data-a="cab:${i}" aria-label="Cor de cabelo ${i + 1}" class="${sel.c === i ? 'on' : ''}" style="background:${c}"></button>`).join('')}</div></div>`, bt('comeca', 'Pegar a estrada', 'r')));
  }
  const linhas = i => { const b = M.base(i); return [b.ba && nf(b.ba) + ' de ataque', b.bd && nf(b.bd) + ' de defesa', b.bh && nf(b.bh) + ' de vida', Object.keys(i.a).length && bon(i.a)].filter(Boolean).join(', '); };
  function vItem(id) { const i = S.bag.find(q => q.id === id); if (!i) return; const o = S.eq[i.s]; abreM(`<h2 class="tq${i.r}">${i.n}</h2><p>${M.RAR[i.r]}, nível ${i.l}, nota ${nf(M.nota(i))}</p><p>${linhas(i)}</p>${o ? `<div class="cx"><p class="sub">Você está usando</p><b class="tq${o.r}">${o.n}</b><p>Nota ${nf(M.nota(o))}. ${linhas(o)}</p></div>` : ''}<div class="bts">${bt('veste:' + id, 'Vestir', 'm')}${bt('quebra:' + id, 'Desmanchar (+' + M.desm(i) + ')', 'l')}${bt('fecha', 'Fechar', 'l')}</div>`); }
  function vSlot(k, msg = '') {
    const i = S.eq[k], n = S.rf[k] || 0, c = M.refC(n), cs = S.cs[k], liv = Object.keys(S.cards).filter(q => M.livres(S, q) > 0);
    abreM(`<h2 class="${i ? 'tq' + i.r : ''}">${i ? i.n + ' +' + n : M.SLOT[k] + ' vazio'}</h2>${i ? `<p>${linhas(i)}</p><div class="cx"><h3>Refino</h3><p class="sub">${n >= M.RMAX ? 'No máximo.' : 'Cada nível dá +8% na peça. Próximo: ' + nf(c.g) + ' de ouro e ' + c.fe + ' de minério, chance de ' + Math.round(c.p * 100) + '%. Falhar gasta o material, mas não quebra nada.'}</p>${msg ? `<p role="status"><b>${msg}</b></p>` : ''}<div class="bts" style="margin-top:8px">${bt('ref:' + k, 'Refinar', 'm', n >= M.RMAX || S.g < c.g || S.fe < c.fe)}</div></div>` : '<p>Vista alguma coisa primeiro.</p>'}<div class="cx"><h3>Carta</h3><p class="sub">${cs ? M.CARTA[cs].n + ': ' + bon(M.CARTA[cs].b) : 'Nenhuma encaixada.'}</p>${cs ? `<div class="bts" style="margin-top:8px">${bt('tira:' + k, 'Tirar', 'l')}</div>` : ''}${liv.length ? `<div class="g" style="margin-top:8px">${liv.map(q => `<button class="cx cta" data-a="enc:${k}:${q}"><img src="${ARTE.bichoU(q)}" alt=""><b>${M.CARTA[q].n}</b><br>${bon(M.CARTA[q].b)}</button>`).join('')}</div>` : ''}</div><div class="bts">${bt('fecha', 'Fechar', 'l')}</div>`);
  }
  function resumo(r) { if (r.t < 120) return; abreM(jan(ARTE.heroiU(S.look, S.cls, M.segunda(S)), 'Enquanto você esteve fora', `<p>${esc(S.n)} lutou por ${tempo(r.t)}${r.t >= M.OFF ? ', o máximo' : ''}.</p><div class="st">${[['Monstros', nf(r.k)], ['Ouro', '+' + nf(r.g)], ['Níveis', '+' + r.l], ['Minério', '+' + nf(r.fe)], ['Ração', '+' + nf(r.ra)], ['Cartas', '+' + r.c], ['Chefes', r.b], ['Quedas', r.m]].map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('')}</div>`, bt('fecha', 'Continuar', 'r'))); }

  /* ---------- toques ---------- */
  let certeza = null; const confirma = (t, s, f) => { certeza = f; abreM(`<h2>${t}</h2><div class="bts">${bt('fecha', 'Não', 'l')}${bt('sim', s, 'r')}</div>`); };
  const troca = () => { J.recalc(); salva(); tela(1); };
  const A = {
    tab(t) { tab = t; $('rol').scrollTop = 0; tela(1); }, fecha, sim() { const f = certeza; certeza = null; $('mod').innerHTML = ''; f(); },
    'pro+'() { passo++; prologo(); }, pro() { passo = 0; prologo(); }, cria: criar, pele(i) { sel.p = +i; criar(); }, cab(i) { sel.c = +i; criar(); },
    comeca() { const n = $('nome').value.trim() || 'Sem Nome'; if (S && S.renasce) { delete S.renasce; S.n = n; S.look = { ...sel }; } else { S = M.novo(n, { ...sel }); nova = true; } $('mod').innerHTML = ''; monta(); salva(1); tela(1); },
    ir(p) { J.ir(+p); tela(1); }, chefe() { J.chefe(); }, foge() { J.foge(); tela(1); }, torre() { S.torA = true; J.torre(); $('rol').scrollTop = 0; tela(1); },
    meta() { const p = J.meta(); if (p) avisa('Ganhou ' + premio(p)); troca(); }, at(k) { if (S.pt > 0) { S.at[k]++; S.pt--; troca(); } }, dist() { M.distribui(S); troca(); }, zera() { M.zera(S); S.pt += S.ren * 10; troca(); }, sk(i) { M.sobeHab(S, i); troca(); }, bar(i) { const n = S.bar.indexOf(i); if (n >= 0) S.bar.splice(n, 1); else if (S.bar.length < 4) S.bar.push(i); troca(); },
    cls(c) { confirma('Virar ' + M.CLS[c].n + '? A escolha vale até você renascer.', 'Virar ' + M.CLS[c].n, () => { M.classe(S, c); S.pt += S.ren * 10; M.distribui(S); troca(); avisa('Agora você é ' + M.CLS[c].n); }); },
    item: vItem, veste(i) { M.equipa(S, i); J.recalc(); salva(); fecha(); }, quebra(i) { M.desmancha(S, [i]); salva(); fecha(); }, melhor() { const n = M.melhores(S); avisa(n + (n === 1 ? ' peça trocada' : ' peças trocadas')); troca(); },
    desm() { const p = S.bag.filter(i => S.eq[i.s] && M.nota(i) <= M.nota(S.eq[i.s]) && i.r < 3); if (!p.length) return avisa('Nada pior do que você já usa'); confirma('Desmanchar ' + p.length + (p.length === 1 ? ' item pior' : ' itens piores') + ' que os seus? Épicos e lendários ficam.', 'Desmanchar', () => { avisa('+' + M.desmancha(S, p.map(i => i.id)) + ' de minério'); troca(); }); },
    slot(k) { vSlot(k); }, ref(k) { const r = M.refina(S, k); if (r === null) return; J.recalc(); salva(); vSlot(k, r ? 'Deu certo!' : 'Falhou desta vez.'); }, enc(k, c) { M.encaixa(S, k, c); J.recalc(); salva(); vSlot(k); }, tira(k) { M.encaixa(S, k); J.recalc(); salva(); vSlot(k); },
    pet(k) { S.pet = k; troca(); }, come(k) { M.alimenta(S, k); troca(); }, verso(i) { vVerso(+i); },
    ren() { confirma('Renascer agora? O nível volta a 1 e o Vale recomeça.', 'Renascer', () => { if (!M.renasce(S)) return; S.renasce = 1; sel = { ...S.look }; J.recalc(); J.ir(0); salva(1); abreM(jan(ARTE.bichoU('boitata'), '', `<p>${HIST.renascer}</p>`, bt('cria', 'Acordar', 'r'))); }); },
    velhoS() { nuvem = achado.ref; abre(achado.q); }, novoS() { nuvem = achado.ref; fecha(); sobe(); },
    async copia() { const t = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); try { await navigator.clipboard.writeText(t); avisa('Código copiado'); } catch (e) { abreM(`<h2>Copie o código</h2><textarea id="cod" rows="6" readonly>${t}</textarea><div class="bts">${bt('fecha', 'Fechar', 'l')}</div>`); $('cod').select(); } },
    cola() { abreM(`<h2>Usar um código</h2><p>O progresso atual será trocado pelo do código.</p><textarea id="cod" rows="5" aria-label="Código"></textarea><div class="bts">${bt('fecha', 'Cancelar', 'l')}${bt('cola2', 'Usar', 'r')}</div>`); }, cola2() { let q; try { q = JSON.parse(decodeURIComponent(escape(atob($('cod').value.trim())))); } catch (e) { } if (!vale(q)) return avisa('Código inválido'); $('mod').innerHTML = ''; q.ts = Date.now(); abre(q); salva(1); },
    zerar() { confirma('Apagar todo o progresso? Não tem volta.', 'Apagar tudo', async () => { try { localStorage.removeItem(KEY); } catch (e) { } if (nuvem) try { await nuvem.delete(); } catch (e) { } S = J = null; $('app').hidden = true; passo = 0; prologo(); }); },
  };
  addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const [a, ...r] = b.dataset.a.split(':'); A[a]?.(...r); });
  addEventListener('change', e => { const c = e.target.dataset.c; if (!c || !S) return; if (c === 'sell') S.sell = +e.target.value; else S[c] = e.target.checked; if (c === 'autoP' && S.autoP) M.distribui(S); e.target.blur(); troca(); });
  addEventListener('pointerdown', () => baixo = true); for (const q of ['pointerup', 'pointercancel']) addEventListener(q, () => setTimeout(() => baixo = false, 60));
  addEventListener('keydown', e => { if (e.key === 'Escape' && S && !S.renasce && !$('mod').querySelector('[data-a=velhoS]') && $('mod').innerHTML) fecha(); });

  /* ---------- começo e relógio ---------- */
  function monta() { S.ts0 = S.ts; J = M.jogo(S, ev); $('app').hidden = false; ult = performance.now(); fl = []; hudH = hudA = navH = htm = ''; suja = 1; }
  function abre(q) { S = q; $('mod').innerHTML = ''; fila = []; monta(); const f = (Date.now() - S.ts) / 1000; if (S.renasce) { sel = { ...S.look }; tela(1); return criar(); } if (f > 5) { const r = J.ausente(f); resumo(r); } S.ts = Date.now(); versos(); tela(1); }
  let ac = 0, seg = 0;
  function quadro(t) {
    requestAnimationFrame(quadro); if (!J || pausa || S.renasce) { ult = t; return; } let dt = Math.max(0, (t - ult) / 1000); ult = t;
    if (dt > 20) { const r = J.ausente(dt); versos(); if (!$('mod').innerHTML) resumo(r); else suja = 1; dt = 0; }
    ac += dt; let n = 0; while (ac >= .05) { if (++n > 30) J.mudo = true; J.step(.05); ac -= .05; } J.mudo = false; pinta(Math.min(dt, .1)); hud(); seg += dt; if (seg > (suja ? .4 : 1)) { seg = 0; tela(); }
  }
  let saiu = 0;
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden) { saiu = Date.now(); salva(1); return; } if (!S || !nuvem || Date.now() - saiu < 60000) return;
    pausa = true; const t0 = S.ts, volta = Date.now(); let q = null; try { q = await prazo(leNuvem(nuvem), 6000); } catch (e) { } pausa = false; /* jogou em outro aparelho nesse meio tempo? vale o mais novo */
    if (q && q.ts > t0 + 1000) abre(q); else if (volta - saiu > 20000) { const r = J.ausente((volta - saiu) / 1000); versos(); if (!$('mod').innerHTML) resumo(r); tela(1); salva(1); }
  });
  addEventListener('pagehide', () => salva()); setInterval(() => { if (!document.hidden) salva(); }, 5000);
  (async () => { const h = window.claude && claude.hot; if (h && h.snapshot) h.snapshot(() => { salva(); return {}; }); const l = local(); if (l) abre(l); requestAnimationFrame(quadro); if (!l) abreM('<h1 style="font-size:36px">Verso Perdido</h1><p>Procurando seu progresso...</p>'); try { await prazo(liga(), l ? 60000 : 8000); } catch (e) { } if (!S) prologo(); })();
}
