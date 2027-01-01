"""Gente da capital: povo/h-*.png (fundo verde) e povo/nobre.png (três lados) -> arte/*.webp + arte/medidas.js; povo/t-*.png -> retratos sem fundo. Rodar nesta pasta: python3 povo.py"""
import os,sys,json,cv2,numpy as np
R0=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'))+'/'; sys.path.insert(0,R0+'cena/ferramentas/rostos')
from bonecos import recorta,partes,pes,corte
exec('ALT=300'+open(R0+'cena/ferramentas/rostos/novos.py').read().split('ALT=300')[1].split('J={}')[0])
def fecha(P,q): c=P[...,:3].astype('float32'); L=c.mean(2,keepdims=True); P=P.copy(); P[...,:3]=((L+(c-L)*q)*.95).clip(0,255); return P
J={}
for f,n,t,q in (('h-runa','runa',.92,.6),('h-merc','p-merc',.92,.5),('h-nobra','p-nobra',.95,.6),('h-corin','corin',.92,.55)):
    A=fecha(cor(partes(recorta(cv2.imread('povo/'+f+'.png')),1)[0],t),q); J[n],_=grava(n,[('f',reduz(A,ALT/A.shape[0]))])
Q=partes(cor(recorta(cv2.imread('povo/nobre.png')),.9),3); s=ALT/Q[0].shape[0]; J['nobre'],_=grava('nobre',[(n,reduz(q,s)) for n,q in zip('flc',Q)])
p=R0+'arte/medidas.js'; t=open(p).read(); i=t.index('{"'); D,f=json.JSONDecoder().raw_decode(t[i:]); D.update(J); open(p,'w').write(t[:i]+json.dumps(D,separators=(',',':'))+t[i+f:]); print(json.dumps(J))
