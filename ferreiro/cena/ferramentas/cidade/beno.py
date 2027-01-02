"""O nome riscado: beno/*.png (FLUX.2, passadas no nitidez.py) -> cena/arte/t-beno.webp (sem fundo) e risc-*.webp. uso: python3 beno.py PASTA_DAS_NITIDAS"""
import os,sys,cv2,numpy as np
R0=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'))+'/cena/arte/'; G=sys.argv[1]+'/'; Q=[cv2.IMWRITE_WEBP_QUALITY,84]
for n in ('risc-quadro','risc-caneca','risc-mao'):
    I=cv2.imread(G+n+'-nit.png'); k=1150/I.shape[1]; cv2.imwrite(R0+n+'.webp',cv2.resize(I,None,fx=k,fy=k,interpolation=cv2.INTER_AREA),Q)
I=cv2.resize(cv2.imread(G+'t-beno-nit.png'),(1200,1200),interpolation=cv2.INTER_AREA).astype('float32'); K=np.median(np.concatenate([I[:20].reshape(-1,3),I[:500,-20:].reshape(-1,3)]),0)
q,L,S,_=cv2.connectedComponentsWithStats((np.abs(I-K).max(2)<26).astype('uint8'),connectivity=4); b=set(np.concatenate([L[0],L[:,0],L[:,-1]]))-{0}; d=(~np.isin(L,list(b))).astype('uint8'); d=cv2.morphologyEx(d,cv2.MORPH_OPEN,np.ones((5,5),'uint8'))
q,L,S,_=cv2.connectedComponentsWithStats(d); d=(L==1+S[1:,4].argmax()).astype('uint8'); a=cv2.GaussianBlur(cv2.erode(d,np.ones((5,5),'uint8')).astype('float32'),(0,0),1.3); y,x=np.where(d); y0,x0,x1=y.min(),x.min(),x.max()+1
cv2.imwrite(R0+'t-beno.webp',np.dstack([I,a*255])[y0:,x0:x1].clip(0,255).astype('uint8'),[cv2.IMWRITE_WEBP_QUALITY,88]); print(x1-x0,1200-y0)
