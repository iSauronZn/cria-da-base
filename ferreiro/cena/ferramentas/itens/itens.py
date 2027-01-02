"""it-*.png (FLUX.2, fundo cinza liso) -> arte/itens/*.webp, 256 px, sem fundo. uso: python3 itens.py"""
import os,glob,cv2,numpy as np
A=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.normpath(A+'../../..')+'/arte/itens/'; os.makedirs(R,exist_ok=True)
FURADO={'ferradura','faixa'}  # só estes têm buraco de verdade por dentro
for f in sorted(glob.glob(A+'it-*.png')):
    n=os.path.basename(f)[3:-4]; I=cv2.resize(cv2.imread(f),(768,768),interpolation=cv2.INTER_CUBIC).astype('float32')
    # o fundo às vezes vem com um brilho suave: a tinta espalha de ponto em ponto pelas bordas e para no contorno preto do item
    B=cv2.GaussianBlur(I,(0,0),1.2).clip(0,255).astype('uint8'); M=np.zeros((770,770),'uint8')
    for p in [(x,y) for t in range(0,768,16) for x,y in((t,0),(t,767),(0,t),(767,t))]:
        if not M[p[1]+1,p[0]+1] and B[p[1],p[0]].min()>120: cv2.floodFill(B,M,p,0,(3,3,3),(3,3,3),4|cv2.FLOODFILL_MASK_ONLY|(1<<8))
    K=np.median(np.concatenate([I[:12].reshape(-1,3),I[-12:].reshape(-1,3)]),0); q,L,S,_=cv2.connectedComponentsWithStats((np.abs(I-K).max(2)<16).astype('uint8'),connectivity=4)
    furo=[k for k in range(1,q) if n in FURADO and S[k,4]>150 and np.abs(I[L==k]-K).max(1).mean()<14]; fundo=cv2.dilate(M[1:-1,1:-1],np.ones((3,3),'uint8'))>0; b=np.isin(L,furo)|fundo
    d=cv2.morphologyEx((~b).astype('uint8'),cv2.MORPH_OPEN,np.ones((3,3),'uint8')); q,L,S,_=cv2.connectedComponentsWithStats(d); m=S[1:,4].max(); d=np.isin(L,[i for i in range(1,q) if S[i,4]>m*.02]).astype('uint8')
    a=cv2.GaussianBlur(cv2.erode(d,np.ones((3,3),'uint8')).astype('float32'),(0,0),1.1); y,x=np.where(d); y0,y1,x0,x1=y.min(),y.max()+1,x.min(),x.max()+1; P=np.dstack([I*a[...,None],a*255])[y0:y1,x0:x1]
    h,w=P.shape[:2]; l=max(h,w); O=np.zeros((l,l,4),'float32'); O[(l-h)//2:(l-h)//2+h,(l-w)//2:(l-w)//2+w]=P; O=cv2.resize(O,(256,256),interpolation=cv2.INTER_AREA); O[...,:3]/=np.maximum(O[...,3:]/255,.01)
    cv2.imwrite(R+n+'.webp',O.clip(0,255).astype('uint8'),[cv2.IMWRITE_WEBP_QUALITY,88])
L=sorted(glob.glob(R+'*.webp')); print(len(L),sum(map(os.path.getsize,L))//1024,'KB')
