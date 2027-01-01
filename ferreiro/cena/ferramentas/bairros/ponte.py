"""lembrança da ponte (pinturas do FLUX.2): uso python3 ponte.py PASTA -> arte/luta-ponte.webp (fundo da luta) e cena/arte/ponte-{pe,segura,fim}.webp"""
import os,sys,cv2,numpy as np
R0=os.path.normpath(os.path.dirname(os.path.abspath(__file__))+'/../../..')+'/'; P=sys.argv[1]+'/'; Q=[cv2.IMWRITE_WEBP_QUALITY,84]; le=lambda f:cv2.imread(P+f+'.png') if os.path.exists(P+f+'.png') else None
F=le('pt-luta')[0:534]; F=cv2.resize(F,(1920,801),interpolation=cv2.INTER_LANCZOS4)[:800].astype('float32'); F=cv2.GaussianBlur(F,(0,0),1.3); F=34+(F-34)*.86
Y=np.arange(800,dtype='float32'); a=np.clip((796-Y)/150,0,1); a=a*a*(3-2*a); cv2.imwrite(R0+'arte/luta-ponte.webp',np.dstack([F,np.repeat((a*255)[:,None],1920,1)]).clip(0,255).astype('uint8'),Q)
for o,L in (('pe',['pt-pe']),('segura',['pt-segura2','pt-segura']),('fim',['pt-fim2','pt-fim'])):
    I=next(i for i in map(le,L) if i is not None).astype('float32')
    if o=='pe':   # a neve vermelha parecia sangue: vira neve no pôr do sol, só embaixo, longe da bota
        h=cv2.cvtColor(I/255,cv2.COLOR_BGR2HSV); m=((h[...,0]>335)|(h[...,0]<12))*np.clip((h[...,1]-.25)/.2,0,1); y=np.linspace(0,1,I.shape[0])[:,None]; m=cv2.GaussianBlur((m*np.clip((y-.55)/.04,0,1)).astype('float32'),(0,0),1.5)[...,None]
        g=I.max(2,keepdims=True); I=I*(1-m*.78)+g*np.array([.92,.84,.9],'float32')*m*.78
    h=1700; I=cv2.resize(I.clip(0,255).astype('uint8'),(round(I.shape[1]*h/I.shape[0]),h),interpolation=cv2.INTER_LANCZOS4); cv2.imwrite(R0+f'cena/arte/ponte-{o}.webp',I,Q)
