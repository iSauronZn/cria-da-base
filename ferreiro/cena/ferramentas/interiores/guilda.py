"""Rodar nesta pasta. guilda.png (salão feito pela pessoa) + guilda-vazio.png (a mesma pintura sem quem está em pé, FLUX.2 klein 4B) -> arte/int-guilda.webp. Só os pedaços onde havia gente em pé vêm da segunda."""
import cv2,numpy as np
A=cv2.imread('guilda.png').astype('float32'); h,w=A.shape[:2]; V=cv2.resize(cv2.imread('guilda-vazio.png'),(w,h),interpolation=cv2.INTER_CUBIC).astype('float32')
for x0,y0,x1,y1 in [(274,358,304,428),(396,345,458,420),(466,448,506,532),(430,578,468,668),(126,602,202,714),(1006,362,1036,434),(1162,414,1198,498),(844,532,882,610),(1266,618,1322,712),(698,864,750,984),(700,283,754,336)]:
    m=np.zeros((h,w),'float32'); m[y0:y1,x0:x1]=1; m=cv2.GaussianBlur(m,(0,0),3)[...,None]
    b=(cv2.dilate(m[...,0],np.ones((15,15)))>.5)&(m[...,0]<.05); t=(A[b].mean(0)-V[b].mean(0)); A=A*(1-m)+(V+t.clip(-14,14))*m   # acerta a cor pela borda
g=A.mean(2,keepdims=True); A=g+(A-g)*.8   # o jogo já puxa a cor; sem isto fica laranja demais
cv2.imwrite('../../../arte/int-guilda.webp',A.clip(0,255).astype('uint8'),[cv2.IMWRITE_WEBP_QUALITY,88])
