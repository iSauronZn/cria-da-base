"""Rodar nesta pasta. guilda.png (salão feito pela pessoa) + guilda-vazio.png (a mesma pintura sem quem está em pé, FLUX.2 klein 4B) -> arte/int-guilda.webp. Só os pedaços onde havia gente em pé vêm da segunda."""
import cv2,numpy as np
A=cv2.imread('guilda.png').astype('float32'); h,w=A.shape[:2]; V=cv2.resize(cv2.imread('guilda-vazio.png'),(w,h),interpolation=cv2.INTER_CUBIC).astype('float32')
for x0,y0,x1,y1 in [(274,358,304,428),(396,345,458,420),(126,602,202,714),(1006,362,1036,434),(1162,414,1198,498),(844,532,882,610),(1266,618,1322,712)]:
    m=np.zeros((h,w),'float32'); m[y0:y1,x0:x1]=1; m=cv2.GaussianBlur(m,(0,0),3)[...,None]
    b=(cv2.dilate(m[...,0],np.ones((15,15)))>.5)&(m[...,0]<.05); t=(A[b].mean(0)-V[b].mean(0)); A=A*(1-m)+(V+t.clip(-14,14))*m   # acerta a cor pela borda
O=A.copy(); E=O[:,::-1]
def cola(x0,y0,x1,y1,F,cx):   # traz de F o pedaço que mais combina com a borda de (x0,y0,x1,y1); cx: onde procurar
    global A
    b=14; t=O[y0-b:y1+b,x0-b:x1+b]; M=np.ones(t.shape[:2],'uint8'); M[b:-b,b:-b]=0
    ya,xa=y0-b-10,cx-b-45; r=cv2.matchTemplate(F[ya:y1+b+10,xa:cx+x1-x0+b+45],t,cv2.TM_SQDIFF,mask=np.dstack([M.astype('float32')]*3)); _,_,(dx,dy),_=cv2.minMaxLoc(r); f=F[ya+dy:ya+dy+t.shape[0],xa+dx:xa+dx+t.shape[1]]
    m=np.zeros(t.shape[:2],'float32'); m[b-4:-b+4,b-4:-b+4]=1; m=cv2.GaussianBlur(m,(0,0),2.5)[...,None]; k=M>0; A[y0-b:y1+b,x0-b:x1+b]=A[y0-b:y1+b,x0-b:x1+b]*(1-m)+(f+(t[k].mean(0)-f[k].mean(0)))*m
cola(466,448,506,532,E,466); cola(430,578,468,668,E,430)   # o salão é simétrico: a mesa da direita, espelhada
m=np.zeros((h,w),'float32'); m[285:322,702:749]=1; m=cv2.GaussianBlur(m,(0,0),1.2)[...,None]; A=A*(1-m)+np.roll(O,-48,1)*m; m=np.zeros((h,w),'float32'); m[322:337,702:749]=1; m=cv2.GaussianBlur(m,(0,0),1.2)[...,None]; q=O.copy(); q[318:340,698:753]=O[318:340,692:693]; A=A*(1-m)+q*m   # atrás do balcão e o pano
m=np.zeros((h,w),'float32'); m[864:984,700:750]=1; m=cv2.GaussianBlur(m,(0,0),4)[...,None]; f=np.roll(O,-58,1); k=(slice(870,975),slice(752,765)); A=A*(1-m)+f*m   # tapete ao lado
g=A.mean(2,keepdims=True); A=g+(A-g)*.8   # o jogo já puxa a cor; sem isto fica laranja demais
cv2.imwrite('../../../arte/int-guilda.webp',A.clip(0,255).astype('uint8'),[cv2.IMWRITE_WEBP_QUALITY,88])
