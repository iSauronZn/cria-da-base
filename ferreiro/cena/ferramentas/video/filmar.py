#!/usr/bin/env python3
"""Vídeo do fim do capítulo 1 de Ferreiro das Cinzas. Precisa só do Python e do ComfyUI aberto.
   python3 filmar.py            as cinco cenas
   python3 filmar.py 3          só a cena 3
   python3 filmar.py 3 5 --nova outra versão das cenas 3 e 5
   --pasta /caminho/ComfyUI     onde o ComfyUI está, se ele não achar sozinho
   --endereco http://...:8188   se o ComfyUI abrir em outro endereço"""
import argparse, json, os, random, shutil, sys, time, urllib.error, urllib.parse, urllib.request, uuid

AQUI = os.path.dirname(os.path.abspath(__file__))
FONTE = 'https://huggingface.co/Comfy-Org/Wan_2.2_ComfyUI_Repackaged/resolve/main/split_files/'
ALTO, BAIXO = 'wan2.2_i2v_high_noise_14B_fp8_scaled.safetensors', 'wan2.2_i2v_low_noise_14B_fp8_scaled.safetensors'
LALTO, LBAIXO = 'wan2.2_i2v_lightx2v_4steps_lora_v1_high_noise.safetensors', 'wan2.2_i2v_lightx2v_4steps_lora_v1_low_noise.safetensors'
TEXTO, VAE = 'umt5_xxl_fp8_e4m3fn_scaled.safetensors', 'wan_2.1_vae.safetensors'
MODELOS = [('vae', VAE, .25), ('loras', LALTO, 1.23), ('loras', LBAIXO, 1.23), ('text_encoders', TEXTO, 6.74), ('diffusion_models', ALTO, 14.29), ('diffusion_models', BAIXO, 14.29)]
ESTILO = ' Dark mature anime style, fine ink lines, muted colors, smooth animation, consistent character design.'
NAO = '色调艳丽，过曝，静态，细节模糊不清，字幕，整体发灰，最差质量，低质量，JPEG压缩残留，丑陋的，残缺的，多余的手指，画得不好的手部，画得不好的脸部，畸形的，毁容的，形态畸形的肢体，手指融合，静止不动的画面，杂乱的背景，三条腿, text, watermark, extra fingers, talking, camera shake'
CENAS = [
    ('ferreiro-1-ferro.png', 'A hand closes slowly around the handle of a broken blade lying on a stone floor beside an anvil. The metal lights up from the inside, orange light runs along the edge of the blade and spreads over the stones, embers rise. The camera pushes in slowly.'),
    ('ferreiro-2-aura.png', 'A young red-haired man holds a broken glowing blade and stares straight ahead without blinking. Fire rises around him, his hair and shirt move in the hot air, his golden eyes burn brighter, the red mark on his forehead pulses with light. The camera pushes in slowly on his face.'),
    ('ferreiro-3-recua.png', 'A frightened hooded boy steps back against a dark stone wall, raising a trembling hand to protect himself. Tears run down his face, he breathes fast, his eyes stay wide open. Orange firelight flickers on his face and on the wall. The camera stays still.'),
    ('ferreiro-4-medo.png', 'A young red-haired man looks down at his own open hand, shocked. Small flames burn between his fingers and slowly go out, leaving thin smoke and a few embers. His fingers tremble, his face falls into shadow. The camera stays still.'),
    ('ferreiro-5-capital.png', 'Seen from behind, a red-haired traveler stands on a hill in front of a huge walled medieval city at sunset. His long torn cloak waves strongly in the wind, his hair moves, clouds drift slowly, mist moves over the river, the red banners sway. The camera pulls back very slowly.'),
]

def fala(t): print(t, flush=True)
def para(t): fala('\n' + t); sys.exit(1)
def pede(rota, corpo=None, tipo='application/json', cru=False):
    r = urllib.request.Request(ENDERECO + rota, data=corpo, headers={'Content-Type': tipo} if corpo else {})
    with urllib.request.urlopen(r, timeout=60) as x: d = x.read()
    return d if cru else json.loads(d)

def grafo(imagem, texto, semente, nome, larg, alt, quadros):
    n = lambda c, **i: {'class_type': c, 'inputs': i}
    return {
        '1': n('UNETLoader', unet_name=ALTO, weight_dtype='default'), '2': n('UNETLoader', unet_name=BAIXO, weight_dtype='default'),
        '3': n('LoraLoaderModelOnly', model=['1', 0], lora_name=LALTO, strength_model=1.0), '4': n('LoraLoaderModelOnly', model=['2', 0], lora_name=LBAIXO, strength_model=1.0),
        '5': n('ModelSamplingSD3', model=['3', 0], shift=5.0), '6': n('ModelSamplingSD3', model=['4', 0], shift=5.0),
        '7': n('CLIPLoader', clip_name=TEXTO, type='wan', device='default'), '8': n('VAELoader', vae_name=VAE), '9': n('LoadImage', image=imagem),
        '10': n('CLIPTextEncode', clip=['7', 0], text=texto + ESTILO), '11': n('CLIPTextEncode', clip=['7', 0], text=NAO),
        '12': n('WanImageToVideo', positive=['10', 0], negative=['11', 0], vae=['8', 0], start_image=['9', 0], width=larg, height=alt, length=quadros, batch_size=1),
        '13': n('KSamplerAdvanced', model=['5', 0], positive=['12', 0], negative=['12', 1], latent_image=['12', 2], add_noise='enable', noise_seed=semente, steps=4, cfg=1.0, sampler_name='euler', scheduler='simple', start_at_step=0, end_at_step=2, return_with_leftover_noise='enable'),
        '14': n('KSamplerAdvanced', model=['6', 0], positive=['12', 0], negative=['12', 1], latent_image=['13', 0], add_noise='disable', noise_seed=0, steps=4, cfg=1.0, sampler_name='euler', scheduler='simple', start_at_step=2, end_at_step=4, return_with_leftover_noise='disable'),
        '15': n('VAEDecodeTiled', samples=['14', 0], vae=['8', 0], tile_size=256, overlap=64, temporal_size=64, temporal_overlap=8),
        '16': n('CreateVideo', images=['15', 0], fps=16.0), '17': n('SaveVideo', video=['16', 0], filename_prefix='ferreiro/' + nome, format='auto', codec='auto'),
    }

def acha_pasta(dada, st):
    argv = (st.get('system') or {}).get('argv') or ['']
    L = [dada] if dada else [os.path.dirname(os.path.abspath(argv[0])) if os.path.isabs(argv[0]) else '', os.path.expanduser('~/ComfyUI'), os.path.join(AQUI, '..', 'ComfyUI'), os.path.join(AQUI, '..'), os.path.expanduser('~/Documentos/ComfyUI'), os.path.expanduser('~/Documents/ComfyUI'), os.path.expanduser('~/Downloads/ComfyUI')]
    for p in L:
        if p and os.path.isdir(os.path.join(p, 'models')) and os.path.isfile(os.path.join(p, 'main.py')): return os.path.abspath(p)
    para('Não achei a pasta do ComfyUI. Rode de novo dizendo onde ela está, por exemplo:\n  python3 filmar.py --pasta ~/programas/ComfyUI')

def baixa(url, destino, nome):
    parte = destino + '.parte'; os.makedirs(os.path.dirname(destino), exist_ok=True)
    for tenta in range(6):
        ja = os.path.getsize(parte) if os.path.exists(parte) else 0
        try:
            r = urllib.request.Request(url, headers={'Range': f'bytes={ja}-'} if ja else {})
            with urllib.request.urlopen(r, timeout=60) as x:
                if ja and x.status != 206: ja = 0
                total = ja + int(x.headers['Content-Length']); mostra = 0
                with open(parte, 'ab' if ja else 'wb') as f:
                    while True:
                        b = x.read(1 << 20)
                        if not b: break
                        f.write(b); ja += len(b)
                        if time.time() - mostra > 1: mostra = time.time(); print(f'\r  {nome[:44]:44} {ja / 1e9:6.2f} de {total / 1e9:.2f} GB', end='', flush=True)
            print()
            if ja == total: os.replace(parte, destino); return
        except urllib.error.HTTPError as e:
            if e.code == 416: os.remove(parte)
        except OSError: pass
        fala('\n  A internet falhou. Tentando de novo de onde parou...'); time.sleep(5)
    para('Não consegui baixar ' + nome + '. Rode o mesmo comando de novo: ele continua de onde parou.')

def modelos(pasta_dada, st):
    def tem():
        L = set()
        for no, campo in (('UNETLoader', 'unet_name'), ('LoraLoaderModelOnly', 'lora_name'), ('CLIPLoader', 'clip_name'), ('VAELoader', 'vae_name')):
            c = pede('/object_info/' + no)[no]['input']['required'][campo]; v = c[0] if isinstance(c[0], list) else c[1].get('options', [])
            L |= set(v)
        return L
    ha = tem(); falta = [m for m in MODELOS if m[1] not in ha]
    if not falta: fala('Os modelos já estão no lugar.'); return
    pasta = acha_pasta(pasta_dada, st); gb = sum(m[2] for m in falta); livre = shutil.disk_usage(pasta).free / 1e9
    fala(f'\nFaltam {len(falta)} arquivos do modelo de vídeo Wan 2.2 (livre, licença Apache 2.0): {gb:.0f} GB.\nVão para {pasta}/models. Espaço livre no disco: {livre:.0f} GB.')
    if livre < gb + 5: para('Não há espaço no disco para baixar.')
    if input('Baixar agora? (s/n) ').strip().lower()[:1] != 's': sys.exit()
    for d, n, _ in falta: baixa(FONTE + d + '/' + n, os.path.join(pasta, 'models', d, n), n)
    ha = tem()
    if any(m[1] not in ha for m in MODELOS): para('Os arquivos foram baixados, mas o ComfyUI ainda não os vê. Feche o ComfyUI, abra de novo e rode este programa outra vez.')

def manda_imagem(arq):
    m = uuid.uuid4().hex; d = open(os.path.join(AQUI, 'imagens', arq), 'rb').read()
    c = (f'--{m}\r\nContent-Disposition: form-data; name="overwrite"\r\n\r\ntrue\r\n--{m}\r\nContent-Disposition: form-data; name="image"; filename="{arq}"\r\nContent-Type: image/png\r\n\r\n').encode() + d + f'\r\n--{m}--\r\n'.encode()
    r = pede('/upload/image', c, 'multipart/form-data; boundary=' + m); return (r['subfolder'] + '/' if r.get('subfolder') else '') + r['name']

def espera(pid, k):
    t0 = time.time()
    while True:
        time.sleep(3); print(f'\r  cena {k}: gerando há {(time.time() - t0) / 60:.1f} min   ', end='', flush=True)
        try: h = pede('/history/' + pid).get(pid)
        except (OSError, ValueError):
            if time.time() - t0 > 60:
                try: pede('/system_stats')
                except OSError: para('O ComfyUI fechou no meio (muitas vezes é falta de memória RAM). Me mande as últimas linhas do terminal dele.')
            continue
        if not h: continue
        print()
        if h['status'].get('status_str') != 'success':
            for t, d in h['status'].get('messages', []):
                if t == 'execution_error': para(f"Deu erro na cena {k}, na etapa {d.get('node_type')}:\n  {d.get('exception_message')}\nMe mande essa mensagem.")
            para(f'A cena {k} parou antes do fim.')
        for s in h['outputs'].values():
            for L in s.values():
                if isinstance(L, list):
                    for a in L:
                        if isinstance(a, dict) and str(a.get('filename', '')).endswith('.mp4'): return a
        para('A cena terminou, mas não achei o vídeo. Olhe em ComfyUI/output/ferreiro.')

def principal():
    global ENDERECO
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('cenas', nargs='*', type=int, choices=range(1, 6), metavar='cena'); p.add_argument('--nova', action='store_true'); p.add_argument('--pasta'); p.add_argument('--endereco', default='http://127.0.0.1:8188')
    p.add_argument('--tamanho', default='480x832'); p.add_argument('--quadros', type=int, default=81); a = p.parse_args(); ENDERECO = a.endereco.rstrip('/')
    try: st = pede('/system_stats')
    except (OSError, ValueError): para('O ComfyUI não está aberto. Abra ele primeiro, deixe a janela aberta e rode este programa em outro terminal.')
    ram = st.get('system', {}).get('ram_total', 0) / 2**30
    for d in st.get('devices', []): fala(f"Placa: {d.get('name')}, {d.get('vram_total', 0) / 2**30:.0f} GB")
    fala(f'Memória RAM: {ram:.0f} GB')
    if st.get('devices') and all(d.get('type') == 'cpu' for d in st['devices']): para('O ComfyUI está usando o processador, não a placa de vídeo. Assim levaria horas. Me avise para a gente arrumar isso antes.')
    if 0 < ram < 28: fala('Aviso: com menos de 32 GB de RAM pode faltar memória. Se o ComfyUI fechar sozinho, me avise que eu troco por um modelo menor.')
    modelos(a.pasta, st); larg, alt = map(int, a.tamanho.split('x')); saida = os.path.join(AQUI, 'prontos'); os.makedirs(saida, exist_ok=True); feitos = []
    for k in a.cenas or range(1, 6):
        arq, texto = CENAS[k - 1]; destino = os.path.join(saida, f'cena-{k}.mp4')
        if os.path.exists(destino) and not a.nova and not a.cenas: fala(f'Cena {k} já está pronta.'); continue
        v = 2
        while os.path.exists(destino): destino = os.path.join(saida, f'cena-{k}-versao{v}.mp4'); v += 1
        g = grafo(manda_imagem(arq), texto, random.randrange(2**48) if a.nova else 1100 + k, f'cena-{k}', larg, alt, a.quadros)
        try: r = pede('/prompt', json.dumps({'prompt': g}).encode())
        except urllib.error.HTTPError as e: para('O ComfyUI recusou o pedido. Me mande isto:\n' + e.read().decode()[:1500])
        s = espera(r['prompt_id'], k); q = urllib.parse.urlencode({'filename': s['filename'], 'subfolder': s.get('subfolder', ''), 'type': s.get('type', 'output')})
        with open(destino, 'wb') as f: f.write(pede('/view?' + q, cru=True))
        fala('  pronto: ' + destino); feitos.append(destino)
    fala('\nTerminou. Mande para mim, na conversa, os vídeos da pasta:\n  ' + saida)

if __name__ == '__main__':
    try: principal()
    except KeyboardInterrupt: para('Parado. Rode o mesmo comando para continuar.')
