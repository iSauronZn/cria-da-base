import cv2,numpy as np
from PIL import Image
O='/home/user/cria-da-base/ferreiro/cena/arte/'; W,H=1504,2672
for n,s in [('porta','bran-porta'),('perfil','bran-perfil'),('frentem','bran-frente-mascara'),('frente','bran-frente')]:
    f=cv2.resize(cv2.imread(n+'2.png'),(W,H),interpolation=cv2.INTER_AREA).astype('float32'); a=cv2.resize(cv2.imread(n+'_m.png',0),(W,H),interpolation=cv2.INTER_CUBIC)
    if n=='frentem': f=np.clip(f*np.array([1.,1.14,1.12]),0,255)
    Image.fromarray(np.dstack([f[...,::-1].astype('uint8'),a])).save(O+s+'.webp',quality=86,method=4)
for n in ['porta','perfil','aldeia']: Image.open(f'b_{n}.png').convert('RGB').save(O+f'fundo-{n}.webp',quality=88)
