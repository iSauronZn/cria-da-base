"""esgoto.png (FLUX.2 no traço de baixo.png) passada no nitidez.py -> arte/esgoto.webp e arte/luta-esgoto.webp (fundo de luta: paredão fora de foco, some embaixo). uso: python3 esgoto.py esgoto-nitida.png"""
import os,sys,cv2,numpy as np
R0=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'))+'/'
I=cv2.resize(cv2.imread(sys.argv[1]),(2560,1440),interpolation=cv2.INTER_AREA); Q=[cv2.IMWRITE_WEBP_QUALITY,84]
cv2.imwrite(R0+'arte/esgoto.webp',cv2.resize(I,(1920,1080),interpolation=cv2.INTER_AREA),Q)
F=cv2.resize(I[0:560,980:2324],(1920,800)).astype('float32'); F=cv2.GaussianBlur(F,(0,0),2.4); F=34+(F-34)*.8
Y=np.arange(800,dtype='float32'); a=np.clip((740-Y)/130,0,1); a=a*a*(3-2*a)
cv2.imwrite(R0+'arte/luta-esgoto.webp',np.dstack([F,np.repeat((a*255)[:,None],1920,1)]).clip(0,255).astype('uint8'),Q)
print([os.path.getsize(R0+'arte/'+n)//1024 for n in ('esgoto.webp','luta-esgoto.webp')],'KB')
