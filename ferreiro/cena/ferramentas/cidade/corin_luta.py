"""arte/teo-luta.webp (poses com a espada na mão) -> arte/corin-luta.webp: cabelo loiro, camisa azul, calça verde-escura, como o Corin. uso: python3 corin_luta.py"""
import os,json,cv2,numpy as np
R0=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'))+'/'
t=open(R0+'arte/medidas.js').read(); i=t.index('{"'); D,f=json.JSONDecoder().raw_decode(t[i:]); I=cv2.imread(R0+'arte/teo-luta.webp',-1); P=I[...,:3].astype('float32'); O=P.copy(); M=D['teo-luta']
S=cv2.cvtColor(I[...,:3],cv2.COLOR_BGR2HSV).astype('float32'); h,s,v=S[...,0],S[...,1],S[...,2]; L=P.mean(2); borra=lambda m:cv2.GaussianBlur(m.astype('float32'),(0,0),.8)[...,None]
Y,X=np.mgrid[:I.shape[0],:I.shape[1]]
for n,m in M.items():
    x,y,w,hh=m['r']; cel=(X>=x)&(X<x+w); ys=np.where((I[...,3]>90)&cel&(X<x+m['x']+70)&((h<14)|(h>172))&(s>140)&(v>60))[0]; topo=ys.min(); rx=X-x
    cab=cel&(Y<topo+(40 if n[0]=='p' else 38))&(((h<13)|(h>170))&(s>125)|(v<42))&(rx<m['x']+45 if n[0]=='p' else rx<m['x']+50)
    O=np.where(borra(cab)>.02,O*(1-borra(cab))+np.clip(L[...,None]*np.array([.66,1.12,1.36])*1.3+4,0,255)*borra(cab),O)
    cam=cel&(Y>topo+(33 if n[0]=='p' else 24))&(Y<topo+150)&(s<92)&(s>np.where(rx<m['x']+38,2,16))&(v>50)&(h>3)&(h<34)&(rx<m['x']+(75 if n[0]=='p' else 95)); cam=cv2.morphologyEx(cam.astype('uint8'),cv2.MORPH_OPEN,np.ones((2,2),'uint8'))>0; cam=cv2.morphologyEx(cam.astype('uint8'),cv2.MORPH_CLOSE,np.ones((6,6),'uint8'))>0; cam&=~((s>96)&(v>110)); cam&=~((n[0]=='p')&(rx>m['x']-9)&(rx<m['x']+25)&(Y>topo+68)&(Y<topo+104)); k=borra(cam); O=O*(1-k)+np.clip(L[...,None]*np.array([.52,.34,.24]),0,255)*k
    cal=cel&(Y>topo+118)&(v<75); k=borra(cal); O=O*(1-k)+np.clip(L[...,None]*np.array([1.0,1.18,1.08])+5,0,255)*k
cv2.imwrite(R0+'arte/corin-luta.webp',np.dstack([O.clip(0,255),I[...,3]]).astype('uint8'),[cv2.IMWRITE_WEBP_QUALITY,90]); D['corin-luta']=M
open(R0+'arte/medidas.js','w').write(t[:i]+json.dumps(D,separators=(',',':'))+t[i+f:])
