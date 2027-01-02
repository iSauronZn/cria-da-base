import json
Q={'bran':'man','edric':'man','jovem':'young man','menino':'boy','velho':'old man'}
Z=lambda k:f" Same {Q[k]}, same hair, same skin marks, same manhwa line art, same lighting and framing."
L=[]
def g(k,n,ref,p): L.append(dict(ref=ref,sai=f'g/{k}-{n}.png',pedido=p+Z(k)))
lab=' thin natural lips without lipstick.'
for k in ['bran','edric','menino','jovem','velho']:
    b=k+'.png'; r=lambda n:f'r/{k}-{n}.png'
    if k!='bran': g(k,'A',b,"Make him sleepy: eyes closed, relaxed upper eyelids lowered completely, a single dark lash line. His mouth is slightly open as he talks, small dark opening,"+lab)
    g(k,'C',r('triste'),"Redraw cleanly: heartbroken look, worried eyebrows with the inner ends raised, open glistening eyes looking at the viewer. His mouth makes a small rounded \"oh\" while speaking,"+lab)
    g(k,'B',r('triste'),"Redraw cleanly: his eyes are gently closed in sorrow, worried eyebrows with the inner ends raised. He is speaking: mouth open, dark opening with a thin strip of upper teeth,"+lab)
    if k!='edric': g(k,'G',r('triste'),"Redraw cleanly: he is about to cry but holds it back, worried eyebrows with the inner ends raised, open watery shining eyes with a thin line of water on the lower eyelid, slightly reddened eyelids. Dry clean cheeks, no tears falling. Lips pressed together, corners of the mouth pulled down,"+lab)
    if k!='velho': g(k,'D',r('choque') if k in('bran','edric') else r('triste'),"Redraw cleanly: shocked look, eyes wide open with small irises, eyebrows raised high. "+("He is shouting in anger, mouth wide open, upper and lower teeth visible." if k=='edric' else "His mouth is wide open in a gasp."))
    if k!='edric': g(k,'E',r('leve'),"Redraw cleanly: tender warm look, relaxed eyebrows, soft kind eyes looking at the viewer. Lips closed in a gentle smile, corners turned slightly up,"+lab)
    if k=='edric':
        g(k,'F',r('frio'),"Redraw cleanly: cold cruel contemptuous glare, lowered eyebrows, half-lidded narrowed eyes looking down at the viewer. Teeth clenched in disgust, lips pulled back,"+lab)
        g(k,'G',r('triste'),"Redraw cleanly: broken with guilt, worried eyebrows with the inner ends raised, open watery shining eyes, slightly reddened eyelids. Dry clean cheeks, no tears falling. Lips pressed together, corners of the mouth pulled down,"+lab)
    if k in('jovem','menino'): g(k,'H',r('leve'),"Redraw cleanly: he is laughing happily, relaxed eyebrows, eyes squeezed shut with joy, open mouth laughing with upper teeth visible,"+lab)
E=" Dark fantasy Korean manhwa illustration, clean ink line art, cel shading with painterly light, muted colors, dramatic, highly detailed, no text, no speech bubbles."
def c(n,refs,p): L.append(dict(ref=refs,sai=f'g/{n}.png',pedido=p+E,lado=[608,1088]))
J='/tmp/claude-0/s/172913270867/scratchpad/fx/'
c('orfaos',[J+'p-jovem.png',J+'p-menino.png'],"Vertical scene, winter dusk, falling snow. Seen from behind: a fourteen year old boy with messy black hair and a small five year old boy with brown hair hold hands in front of two simple wooden grave markers on a snowy hill. A poor medieval mountain village with lit windows lies in the valley below.")
c('praca',[],"Vertical scene, medieval mountain village square on a cold grey morning. A royal herald in a red cloak and steel armor stands on a wooden platform reading aloud from a long parchment scroll. Armored soldiers with spears stand behind him under red banners. In the foreground, seen from behind, a crowd of poor frightened villagers.")
c('partida',[J+'p-jovem.png',J+'p-menino.png'],"Vertical scene, early morning light, dirt road leaving a medieval village. In the foreground, seen from behind, a twelve year old boy with messy brown hair stands alone at the door of a blacksmith forge holding a small iron toy soldier. Far down the road a young man with black hair and a bundle on his back walks away with a column of soldiers toward the mountains.")
json.dump(L,open('lista.json','w')); print(len(L))
