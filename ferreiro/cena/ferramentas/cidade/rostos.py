"""originais/rostos.png passado no nitidez.py (2x) -> cena/arte/t-NOME.webp, sem fundo e espelhados (ficam à direita da tela, olhando para o Téo). uso: python3 rostos.py rostos2x.png"""
import os,sys,cv2,numpy as np
R0=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'))+'/'
I=cv2.imread(sys.argv[1]).astype('float32'); s=I.shape[1]/1312; K=np.median(I[:int(8*s)].reshape(-1,3),0); W,H=941,1140
for n,(x0,x1,y0) in dict(brask=(14,428,5),hadrik=(450,869,34),sela=(890,1299,25),maeve=(14,428,608),pipa=(450,865,644),alda=(882,1299,606)).items():
    h=(x1-x0)*H/W; P=I[int(y0*s):int((y0+h)*s),int(x0*s):int(x1*s)]; v=P[...,1]-np.maximum(P[...,0],P[...,2]); vk=K[1]-max(K[0],K[2])
    a=1-np.clip((v-10)/(vk*.8-10),0,1); A=np.maximum(a,.05)[...,None]; C=((P-(1-a[...,None])*K)/A).clip(0,255); C[...,1]=np.minimum(C[...,1],np.maximum(C[...,0],C[...,2])+4)
    F=np.dstack([C*a[...,None],a*255]); F=cv2.resize(F,(W,H),interpolation=cv2.INTER_AREA if F.shape[1]>W else cv2.INTER_CUBIC); b=F[...,3:]/255
    F[...,:3]=np.where(b>.02,F[...,:3]/np.maximum(b,.02),0)*.95; F=F.clip(0,255)[:,::-1].astype('uint8'); cv2.imwrite(R0+f'cena/arte/t-{n}.webp',F,[cv2.IMWRITE_WEBP_QUALITY,88]); print(n,os.path.getsize(R0+f'cena/arte/t-{n}.webp')//1024,'KB')
