"""Gente da casa sem porta, com outra roupa: nino -> tome (camisa de lã marrom, marca na testa), p-mulher -> tecela (cinza). python3 tear.py"""
import os,json,cv2,numpy as np
R0=os.path.normpath(os.path.dirname(os.path.abspath(__file__))+'/../../..')+'/'
def tinge(a,b,sel,cor,cab=None):
    I=cv2.imread(R0+f'arte/{a}.webp',-1); H=cv2.cvtColor(I[...,:3],cv2.COLOR_BGR2HSV); m=sel(H).astype('float32'); m=cv2.GaussianBlur(m,(0,0),.8)[...,None]; v=(H[...,2:3]/255.).astype('float32'); N=np.clip(np.array(cor,'float32')*v*1.5,0,255); O=I.astype('float32'); O[...,:3]=O[...,:3]*(1-m)+N*m
    if cab:   # cabelo ruivo vira castanho bem escuro: só o que é laranja forte, no alto da folha
        m=((H[...,0]<14)&(H[...,1]>120)).astype('float32'); m[46:]=0; m=cv2.GaussianBlur(m,(0,0),.9)[...,None]; g=O[...,:3].mean(2,keepdims=True); O[...,:3]=O[...,:3]*(1-m)+g*np.array(cab,'float32')*m
    cv2.imwrite(R0+f'arte/{b}.webp',O.clip(0,255).astype('uint8'),[cv2.IMWRITE_WEBP_QUALITY,90]); D[b]=D[a]
p=R0+'arte/medidas.js'; t=open(p).read(); i=t.index('{"'); D,f=json.JSONDecoder().raw_decode(t[i:]); az=lambda H:(H[...,0]>88)&(H[...,0]<135)&(H[...,1]>45)
tinge('nino','tome',az,(70,96,132),(.42,.46,.56)); tinge('p-mulher','tecela',az,(112,100,98))
open(p,'w').write(t[:i]+json.dumps(D,separators=(',',':'))+t[i+f:])
