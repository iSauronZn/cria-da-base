"""Prédios da capital: originais/*.png (fundo branco, FLUX.2 klein 4B a partir de uma casa do cenário) -> arte/cidade.webp + arte/cidade.js. Rodar nesta pasta: python3 cidade.py"""
import cv2,json,glob,os,numpy as np
A='../../../arte/'; LARG={'c-castelo':760,'c-guilda':620,'c-portao':560,'c-estal':440,'c-nobre':380,'c-nobre2':340,'c-muro':760,'c-fonte':230,'c-poste':90,'c-edric':220}
def corta(n):
    I=cv2.imread(n).astype('float32'); h,w=I.shape[:2]; d=255-I.min(2); m=np.zeros((h+2,w+2),'uint8'); q=(d<26).astype('uint8')*255; b=cv2.copyMakeBorder(q,1,1,1,1,cv2.BORDER_CONSTANT,value=255); k=np.zeros((h+4,w+4),'uint8'); cv2.floodFill(b,k,(0,0),128); fora=(b[1:-1,1:-1]==128)
    dentro=(~fora).astype('uint8'); t,L,S,_=cv2.connectedComponentsWithStats(dentro); dentro=(L==1+np.argmax(S[1:,4])).astype('uint8'); borda=cv2.dilate(1-dentro,np.ones((3,3),'uint8'))*dentro
    a=dentro.astype('float32'); a[borda>0]=np.clip(d[borda>0]/170,.0,1); C=I.copy(); z=borda>0; C[z]=((I[z]-255*(1-a[z][:,None]))/np.maximum(a[z][:,None],.05)).clip(0,255)
    if 'portao' in n: o=cv2.GaussianBlur(((d<60)&(dentro>0)).astype('float32'),(0,0),1.1)[...,None]; o=np.minimum(1,o*1.6); C=C*(1-o)+np.float32([26,20,24])*o   # branco atrás da grade
    C=C*np.float32([.97,.93,.92]); R=np.dstack([C,a*255]); y,x=np.where(a>.1); R=R[y.min():y.max()+1,x.min():x.max()+1]
    if 'muro' in n: R=R[:,int(R.shape[1]*.03):int(R.shape[1]*.97)]
    return R
def reduz(R,l):
    s=min(1,l/R.shape[1]); a=R[...,3:]/255; P=np.dstack([R[...,:3]*a,R[...,3]]); P=cv2.resize(P,(round(R.shape[1]*s),round(R.shape[0]*s)),interpolation=cv2.INTER_AREA); a=P[...,3:]/255; P[...,:3]=np.where(a>.01,P[...,:3]/np.maximum(a,.01),0); return P.clip(0,255).astype('uint8')
F={os.path.basename(f)[:-4]:reduz(corta(f),LARG.get(os.path.basename(f)[:-4],300)) for f in sorted(glob.glob('originais/*.png'))}
W=1600; x=y=alt=0; pos={}
for n in sorted(F,key=lambda n:-F[n].shape[0]):
    h,w=F[n].shape[:2]
    if x+w>W: x=0; y+=alt+4; alt=0
    pos[n]=[x,y,w,h]; x+=w+4; alt=max(alt,h)
T=np.zeros((y+alt,W,4),'uint8')
for n,(x,y,w,h) in pos.items(): T[y:y+h,x:x+w]=F[n]
cv2.imwrite(A+'cidade.webp',T,[cv2.IMWRITE_WEBP_QUALITY,88]); open(A+'cidade.js','w').write('/* feito por cena/ferramentas/cidade/cidade.py */\nwindow.CIDADE_ARTE = '+json.dumps(pos)+';\n'); print(T.shape,os.path.getsize(A+'cidade.webp')//1024,'KB',{n:round(p[3]/p[2],2) for n,p in pos.items()})
