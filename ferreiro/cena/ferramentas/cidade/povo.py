"""Gente da capital: povo/h-*.png (fundo verde) e povo/nobre.png (três lados) -> arte/*.webp + arte/medidas.js; povo/t-*.png -> retratos sem fundo. Rodar nesta pasta: python3 povo.py"""
import os,sys,json,cv2,numpy as np
R0=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'))+'/'; sys.path.insert(0,R0+'cena/ferramentas/rostos')
from bonecos import recorta,partes,pes,corte
exec('ALT=300'+open(R0+'cena/ferramentas/rostos/novos.py').read().split('ALT=300')[1].split('J={}')[0])
def fecha(P,q): c=P[...,:3].astype('float32'); L=c.mean(2,keepdims=True); P=P.copy(); P[...,:3]=((L+(c-L)*q)*.95).clip(0,255); return P
def tira(I,n=1,limpa=False):   # fundo verde com sombra no chão, e roupa que também pode ser verde: só sai o verde ligado à borda
    I=I.astype('float32'); h,w=I.shape[:2]; K=np.median(np.concatenate([I[:10].reshape(-1,3),I[:,:8].reshape(-1,3),I[:,-8:].reshape(-1,3)]),0); v=I[...,1]-np.maximum(I[...,0],I[...,2]); y=np.arange(h)[:,None]; m=(v>7)|((y>h*.9)&(v>1.5))|(np.abs(I-K).max(2)<26)
    _,L=cv2.connectedComponents(m.astype('uint8'),connectivity=4); b=set(np.concatenate([L[0],L[:,0],L[:,-1],L[-1]]))-{0}; fora=np.isin(L,list(b)); q,L2,S,_=cv2.connectedComponentsWithStats((np.abs(I-K).max(2)<20).astype('uint8'))
    for i in range(1,q):
        if S[i,4]>60: fora|=L2==i
    d=(~fora).astype('uint8'); q,L3,S,_=cv2.connectedComponentsWithStats(d); g=np.sort(S[1:,4])[-n]; d=np.isin(L3,[i for i in range(1,q) if S[i,4]>=g]).astype('uint8'); d=cv2.morphologyEx(d,cv2.MORPH_OPEN,np.ones((3,3),'uint8')); a=cv2.GaussianBlur(cv2.erode(d,np.ones((3,3),'uint8')).astype('float32'),(0,0),.9)
    z=cv2.dilate(1-d,np.ones((7,7),'uint8'))>0; z|=(v>38)&(I.max(2)>70)&limpa; C=I.copy(); C[...,1]=np.where(z,np.minimum(C[...,1],np.maximum(C[...,0],C[...,2])+2),C[...,1]); return np.dstack([C,a*255])
J={}
for f,n,t,q in (('h-runa','runa',.92,.6),('h-merc','p-merc',.92,.5),('h-nobra','p-nobra',.95,.6),('h-corin','corin',.92,.55),*((f'h-{n}',n,.95,.9) for n in ('brask','hadrik','sela','maeve','pipa','alda'))):   # os seis vieram de originais/seis.png (desenho da pessoa)
    if not os.path.exists('povo/'+f+'.png'): continue
    A=fecha(cor(partes(tira(cv2.imread('povo/'+f+'.png'),1,f!='h-merc'),1)[0],t),q); J[n],_=grava(n,[('f',reduz(A,ALT/A.shape[0]))])
Q=partes(cor(tira(cv2.imread('povo/nobre.png'),3),.9),3); s=ALT/Q[0].shape[0]; J['nobre'],_=grava('nobre',[(n,reduz(q,s)) for n,q in zip('flc',Q)])
p=R0+'arte/medidas.js'; t=open(p).read(); i=t.index('{"'); D,f=json.JSONDecoder().raw_decode(t[i:]); D.update(J); open(p,'w').write(t[:i]+json.dumps(D,separators=(',',':'))+t[i+f:]); print(json.dumps(J))
