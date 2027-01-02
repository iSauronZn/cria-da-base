"""a ponte do Brask (pinturas do FLUX.2): python3 corda.py PASTA -> arte/luta-corda.webp, luta-torre.webp, ponte-velha.webp (mapa, já ampliado em cd-mapa-nit.png) e cena/arte/corda-*.webp. Pula o que não existe"""
import os,sys,cv2,numpy as np
R0=os.path.normpath(os.path.dirname(os.path.abspath(__file__))+'/../../..')+'/'; P=sys.argv[1]+'/'; Q=[cv2.IMWRITE_WEBP_QUALITY,84]
def le(*L): return next((cv2.imread(P+f+'.png') for f in L if os.path.exists(P+f+'.png')),None)
for o,f in (('corda','cd-luta2'),('torre','cd-torre2')):
    I=le(f)
    if I is None: continue
    F=cv2.resize(I[:534],(1920,801),interpolation=cv2.INTER_LANCZOS4)[:800].astype('float32'); F=34+(cv2.GaussianBlur(F,(0,0),1.3)-34)*.86; a=np.clip((796-np.arange(800,dtype='float32'))/150,0,1); a=a*a*(3-2*a); cv2.imwrite(R0+f'arte/luta-{o}.webp',np.dstack([F,np.repeat((a*255)[:,None],1920,1)]).clip(0,255).astype('uint8'),Q)
for o,f in (('corta','cd-corda'),('aura','cd-aura'),('junto','cd-junto'),('remendo','cd-remendo2')):
    I=le(f)
    if I is not None: cv2.imwrite(R0+f'cena/arte/corda-{o}.webp',cv2.resize(I,(round(I.shape[1]*1700/I.shape[0]),1700),interpolation=cv2.INTER_LANCZOS4),Q)
I=le('cd-mapa-nit')
if I is not None: cv2.imwrite(R0+'arte/ponte-velha.webp',cv2.resize(I,(2560,1440),interpolation=cv2.INTER_AREA),Q)
