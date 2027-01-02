"""fundo da luta no pátio da guilda: recorte da pintura do bairro, passado no nitidez.py -> arte/luta-patio.webp (some embaixo; o chão da luta é desenhado pelo jogo). uso: python3 patio.py patio2x.png"""
import os,sys,cv2,numpy as np
R0=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'))+'/'
I=cv2.imread(sys.argv[1]).astype('float32'); h,w=I.shape[:2]
def copia(x0,y0,x1,y1,dx,dy=0):   # tampa os bonecos de treino com o chão do lado
    P=I[y0+dy:y1+dy,x0+dx:x1+dx].copy(); a=np.zeros(P.shape[:2],'float32'); a[14:-4,14:-14]=1; a=cv2.GaussianBlur(a,(0,0),7)[...,None]; I[y0:y1,x0:x1]=P*a+I[y0:y1,x0:x1]*(1-a)
copia(726,640,896,960,-150); copia(950,670,1120,960,190); copia(1530,690,1800,960,-290)
Y=np.arange(h,dtype='float32'); a=np.clip((790-Y)/110,0,1); a=a*a*(3-2*a)
I=cv2.GaussianBlur(I,(0,0),2.6); I=34+(I-34)*.72; I*=np.array([1.04,.97,.93])   # fora de foco e com menos contraste, para os lutadores aparecerem
O=np.dstack([I,np.repeat((a*255)[:,None],w,1)])[:800,160:2080].clip(0,255).astype('uint8')
cv2.imwrite(R0+'arte/luta-patio.webp',O,[cv2.IMWRITE_WEBP_QUALITY,86]); print(O.shape,os.path.getsize(R0+'arte/luta-patio.webp')//1024,'KB')
