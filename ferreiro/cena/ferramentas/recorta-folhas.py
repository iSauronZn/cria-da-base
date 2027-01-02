# recorta figuras de fundo cinza liso. uso: folhas.py sold|vila|velho
import cv2,sys,numpy as np
from PIL import Image
O='/home/user/cria-da-base/ferreiro/cena/arte/'
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def recorta(f):
    H,W=f.shape[:2]; bg=cv2.GaussianBlur(np.median(np.concatenate([f[:12].reshape(-1,3),f[:int(H*.3),:8].reshape(-1,3),f[:int(H*.3),-8:].reshape(-1,3)]),0).reshape(1,1,3),(1,1),0).reshape(3).astype('float32')
    g=cv2.GaussianBlur(f,(0,0),1.); d=np.abs(g-bg).max(2); liso=(((d<12)&(np.abs(f-bg).max(2)<14))|((np.abs(g[...,2]-g[...,0])<5.5)&(g.mean(2)>150)&(np.abs(g.mean(2)-bg.mean())<26))).astype('uint8'); n,lab,st,_=cv2.connectedComponentsWithStats(liso,connectivity=4); ok=[]; borda=set(np.unique(np.concatenate([lab[0],lab[:int(H*.5),0],lab[:int(H*.5),-1]])))
    larg=np.isin(lab,list(borda-{0})).astype('uint8'); pr=cv2.dilate(cv2.resize(larg,(W//4,H//4)),np.ones((61,61))); pr=cv2.resize(pr,(W,H))>0
    for i in range(1,n):
        if i in borda or (st[i,4]>H*W*.00002 and st[i,1]<H*.8 and (lambda r:pr[st[i,1]:st[i,1]+st[i,3],st[i,0]:st[i,0]+st[i,2]][r].mean()>.4 and d[st[i,1]:st[i,1]+st[i,3],st[i,0]:st[i,0]+st[i,2]][r].mean()<19)(lab[st[i,1]:st[i,1]+st[i,3],st[i,0]:st[i,0]+st[i,2]]==i)): ok.append(i)
    fora=np.isin(lab,ok); perto=cv2.dilate(fora.astype('uint8'),np.ones((7,7)))>0; a=np.where(perto,ss(9,62,np.abs(f-bg).max(2)),1.).astype('float32'); a[fora&(np.abs(f-bg).max(2)<9)]=0; a=cv2.GaussianBlur(a,(0,0),.6)
    c=np.clip((f-bg*(1-a[...,None]))/np.maximum(a[...,None],.12),0,255); c=np.where(a[...,None]<.99,np.minimum(c,f),f); return np.where(a[...,None]<.02,f,c),a
def salva(c,a,nome,w=None,q=86):
    if w: h=round(c.shape[0]*w/c.shape[1]); c=cv2.resize(c,(w,h),interpolation=cv2.INTER_AREA); a=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA)
    Image.fromarray(np.dstack([c[...,::-1].clip(0,255),a*255]).astype('uint8')).save(O+nome+'.webp',quality=q,method=4); v=c*a[...,None]+np.array([40,60,120])*(1-a[...,None]); return v
T=sys.argv[1]
def cheio(c,a,f): # miolo da cabeça nunca é furado (só no velho, de cabelo quase da cor do fundo)
    H,W=a.shape; m=np.zeros((H,W),'float32')
    for p in [[(.35,.1),(.62,.06),(.72,.11),(.8,.2),(.79,.3),(.72,.36),(.3,.36),(.22,.28),(.22,.2),(.28,.12)],[(.785,.405),(.835,.405),(.835,.435),(.785,.435)]]: cv2.fillPoly(m,[np.array([[x*W,y*H] for x,y in p],'int32')],1.)
    m=cv2.GaussianBlur(m,(0,0),2); return c*(1-m[...,None])+f*m[...,None],np.maximum(a,m).astype('float32')
if T=='velho':
    V=[salva(*(lambda f:cheio(*recorta(f),f))(cv2.imread(n+'2.png').astype('float32')),o,1504) for n,o in [('vnu','bran-velho'),('vmasc','bran-velho-mascara')]]; cv2.imwrite('r_velho.png',cv2.resize(np.hstack([v[:2660] for v in V]),None,fx=.42,fy=.42,interpolation=cv2.INTER_AREA))
else:
    N={'sold':['oswin','lute','garrick','pell','rurik','menino-inimigo'],'vila':['lina','nessa','ansel','voss','isolda','guarda']}[T]; CX={'sold':(.518,),'vila':(.5,)}[T][0]
    C={'sold':[(.0,.329),(.334,.652),(.6525,.993)],'vila':[(.0,.3255),(.3315,.657),(.6615,.9875)]}[T]; f=cv2.imread(T+'2.png' if len(sys.argv)<3 else T+'.png').astype('float32'); H,W=f.shape[:2]; V=[]
    for i,n in enumerate(N):
        y0,y1=C[i//2]; k=f[int(y0*H):int(y1*H),(int(CX*W) if i%2 else 0):(W if i%2 else int(CX*W))]; c,a=recorta(k); h,w=a.shape; mi=np.zeros((h,w),'float32'); [cv2.rectangle(mi,(int(x0*w),int(y0*h)),(int(x1*w),int(y1*h)),1.,-1) for x0,y0,x1,y1 in [(.4,.15 if n=='lute' else .2,.6,1),(.36,.38,.64,.46),(.13,.84,.87,1)]]; mi=cv2.GaussianBlur(mi,(0,0),2); c=c*(1-mi[...,None])+k*mi[...,None]; a=np.maximum(a,mi).astype('float32'); a*=(1-ss(.955,.99,np.mgrid[0:h,0:w][0]/h)); azul=n in('pell','menino-inimigo') and salva(np.where((np.mgrid[0:h,0:w][0]>h*.545)[...,None]&(((c[...,2]-c[...,0]>12)&(cv2.GaussianBlur(c.max(2).astype('float32'),(0,0),3)<122)&((np.mgrid[0:h,0:w][0]>h*.7)|(np.abs(np.mgrid[0:h,0:w][1]/w-.48)>.19))) if n=='pell' else (c[...,0]>=c[...,2]-4))[...,None],np.dstack([c.max(2)*1.02,c.mean(2)*.92,c.min(2)*.95]),c),a.astype('float32'),'g-'+('soldado-azul' if n=='pell' else 'ultimo'),760); V.append(cv2.resize(salva(c,a.astype('float32'),'g-'+n,760),(300,360),interpolation=cv2.INTER_AREA))
    cv2.imwrite('r_'+T+'.png',np.vstack([np.hstack(V[:6])]))
