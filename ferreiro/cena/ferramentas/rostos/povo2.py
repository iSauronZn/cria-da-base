"""Morador, mineiros e o Bran jovem da memória, a partir de folhas/povo2: python povo2.py"""
import os,sys,json,cv2,numpy as np
R0=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'))+'/'; sys.path.insert(0,R0+'cena/ferramentas/rostos')
from bonecos import recorta,partes,pes,corte
exec('ALT=300'+open(R0+'cena/ferramentas/rostos/novos.py').read().split('ALT=300')[1].split('J={}')[0])   # cor, reduz e grava
def fecha(P,q): c=P[...,:3].astype('float32'); L=c.mean(2,keepdims=True); P=P.copy(); P[...,:3]=((L+(c-L)*q)*.93).clip(0,255); return P
le=lambda f:cv2.imread(R0+f'cena/ferramentas/folhas/povo2/{f}.webp'); J={}
def um(f,t,q): return fecha(cor(partes(recorta(le(f)),1)[0],t),q)
A=um('morador',.90,.45); J['p-morador'],_=grava('p-morador',[('f',reduz(A,ALT/A.shape[0]))])
for n,j in (('1',.86),('2',.81)):   # j: de joelhos a figura saiu maior
    A,B=um('mina'+n,.92,.5),um(f'mina{n}-j',.92,.5); s=ALT/A.shape[0]; J['p-mina'+n],_=grava('p-mina'+n,[('f',reduz(A,s)),('kf',reduz(B,s*j))])
Q=partes(cor(recorta(le('jovem')),.70),3); s=ALT/Q[0].shape[0]; J['jovem2'],_=grava('jovem2',[(n,reduz(q,s)) for n,q in zip('flc',Q)])
p=R0+'arte/medidas.js'; t=open(p).read(); i=t.index('{"'); D,f=json.JSONDecoder().raw_decode(t[i:]); D.update(J); open(p,'w').write(t[:i]+json.dumps(D,separators=(',',':'))+t[i+f:]); print(json.dumps(J))
