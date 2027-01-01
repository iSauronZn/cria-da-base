"""beno/t-batedor-nit.png (FLUX.2, já no nitidez.py) -> cena/arte/t-batedor.webp e t-batedor-po.webp (a marca coberta de pó, para antes da cena). uso: python3 batedor.py"""
import os,cv2,numpy as np
A=os.path.dirname(os.path.abspath(__file__)); R=os.path.normpath(A+'/../../arte')+'/'
I=cv2.resize(cv2.imread(A+'/beno/t-batedor-nit.png'),(1200,1200),interpolation=cv2.INTER_AREA); J=I.astype('float32'); K=np.median(np.concatenate([J[:20].reshape(-1,3),J[:500,-20:].reshape(-1,3)]),0)
q,L,S,_=cv2.connectedComponentsWithStats((np.abs(J-K).max(2)<20).astype('uint8'),connectivity=4); b=set(np.concatenate([L[0],L[:900,0],L[:900,-1]]))-{0}|{i for i in range(1,q) if S[i,4]>260 and S[i,1]<800 and np.abs(J[L==i]-K).max(1).mean()<7}; d=(~np.isin(L,list(b))).astype('uint8'); d=cv2.morphologyEx(d,cv2.MORPH_OPEN,np.ones((5,5),'uint8'))
q,L,S,_=cv2.connectedComponentsWithStats(d); d=(L==1+S[1:,4].argmax()).astype('uint8'); a=cv2.GaussianBlur(cv2.erode(d,np.ones((5,5),'uint8')).astype('float32'),(0,0),1.3); y,x=np.where(d); y0,x0,x1=y.min(),x.min(),x.max()+1
m=np.zeros(I.shape[:2],'uint8'); z=I[180:370,540:700].astype(int); m[180:370,540:700]=(z[...,2]-z[...,1]>95)*255; m=cv2.dilate(m,np.ones((15,15),'uint8')); P=cv2.inpaint(I,m,9,cv2.INPAINT_TELEA).astype('float32')
r=np.random.default_rng(3); n=cv2.GaussianBlur(r.random(I.shape[:2]).astype('float32'),(0,0),5); n=(n-n.min())/(n.max()-n.min()); f=cv2.GaussianBlur(m.astype('float32')/255,(0,0),14)*np.clip((n-.35)*2.4,0,1)*.75; P=P*(1-f[...,None])+np.array([222,228,232],'float32')*f[...,None]
for nome,F in (('t-batedor',J),('t-batedor-po',P)): cv2.imwrite(R+nome+'.webp',np.dstack([F,a*255])[y0:,x0:x1].clip(0,255).astype('uint8'),[cv2.IMWRITE_WEBP_QUALITY,88])
print(x1-x0,1200-y0)
