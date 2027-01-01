"""it-*.png (FLUX.2, fundo cinza liso) -> arte/itens/*.webp, 256 px, sem fundo. uso: python3 itens.py"""
import os,glob,cv2,numpy as np
A=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.normpath(A+'../../..')+'/arte/itens/'; os.makedirs(R,exist_ok=True)
for f in sorted(glob.glob(A+'it-*.png')):
    n=os.path.basename(f)[3:-4]; I=cv2.resize(cv2.imread(f),(768,768),interpolation=cv2.INTER_CUBIC).astype('float32'); K=np.median(np.concatenate([I[:12].reshape(-1,3),I[-12:].reshape(-1,3),I[:,:12].reshape(-1,3),I[:,-12:].reshape(-1,3)]),0)
    q,L,S,_=cv2.connectedComponentsWithStats((np.abs(I-K).max(2)<22).astype('uint8'),connectivity=4); b=set(np.concatenate([L[0],L[:,0],L[:,-1],L[-1]]))-{0}|{i for i in range(1,q) if S[i,4]>500 and np.abs(I[L==i]-K).max(1).mean()<7}
    d=cv2.morphologyEx((~np.isin(L,list(b))).astype('uint8'),cv2.MORPH_OPEN,np.ones((3,3),'uint8')); q,L,S,_=cv2.connectedComponentsWithStats(d); m=S[1:,4].max(); d=np.isin(L,[i for i in range(1,q) if S[i,4]>m*.02]).astype('uint8')
    a=cv2.GaussianBlur(cv2.erode(d,np.ones((3,3),'uint8')).astype('float32'),(0,0),1.1); y,x=np.where(d); y0,y1,x0,x1=y.min(),y.max()+1,x.min(),x.max()+1; P=np.dstack([I*a[...,None],a*255])[y0:y1,x0:x1]
    h,w=P.shape[:2]; l=max(h,w); O=np.zeros((l,l,4),'float32'); O[(l-h)//2:(l-h)//2+h,(l-w)//2:(l-w)//2+w]=P; O=cv2.resize(O,(256,256),interpolation=cv2.INTER_AREA); O[...,:3]/=np.maximum(O[...,3:]/255,.01)
    cv2.imwrite(R+n+'.webp',O.clip(0,255).astype('uint8'),[cv2.IMWRITE_WEBP_QUALITY,88])
L=sorted(glob.glob(R+'*.webp')); print(len(L),sum(map(os.path.getsize,L))//1024,'KB')
