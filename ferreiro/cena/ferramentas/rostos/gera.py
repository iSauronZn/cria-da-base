"""FLUX.2 klein 4B (Apache 2.0) só com processador. gera.py lista.json  ->  [{ "ref": "bran.png" ou null, "sai": "x.png", "pedido": "...", "lado": 640 ou [l,a], "semente": 7 }]"""
import sys,json,time,gc,os,torch
from PIL import Image
from diffusers import Flux2KleinPipeline
torch.set_num_threads(4); D='k'; T=torch.bfloat16
L=[q for q in json.load(open(sys.argv[1])) if not os.path.exists(q['sai'])]; N=160
if not L: sys.exit()
with torch.inference_mode():
    t=time.time(); p=Flux2KleinPipeline.from_pretrained(D,transformer=None,vae=None,torch_dtype=T); E={}
    for q in L:
        if q['pedido'] not in E: E[q['pedido']]=p.encode_prompt(q['pedido'],device='cpu',max_sequence_length=N)[0]
    del p; gc.collect(); print('textos',round(time.time()-t),flush=True)
    p=Flux2KleinPipeline.from_pretrained(D,text_encoder=None,tokenizer=None,torch_dtype=T); p.set_progress_bar_config(disable=True)
    for q in L:
        t=time.time(); l=q.get('lado',640); w,h=(l,l) if isinstance(l,int) else l; r=q.get('ref'); r=[Image.open(x).convert('RGB') for x in (r if isinstance(r,list) else [r])] if r else None
        im=p(image=r,prompt_embeds=E[q['pedido']],width=w,height=h,num_inference_steps=q.get('passos',4),guidance_scale=1.,generator=torch.Generator().manual_seed(q.get('semente',7))).images[0]
        im.save(q['sai']); print(q['sai'],round(time.time()-t),'s',flush=True)
