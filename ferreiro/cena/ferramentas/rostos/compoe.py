"""junta as folhas de 5 colunas x 4 linhas: cada desenho do FLUX é alinhado ao rosto original e só entra na região dos olhos ou da boca"""
import cv2,sys,os,numpy as np
from rostos import *
# em pixels do recorte 640: olhos (com sobrancelha), pálpebras [cx,cy,rx,ry] x2, boca [cx,cy,rx,ry]
M={'bran':dict(olho=(300,180,235,118),pal=[(165,205,72,30),(445,196,76,32)],boca=(312,462,125,72)),
'edric':dict(olho=(320,150,275,110),pal=[(145,182,98,60),(470,176,100,60)],boca=(318,474,142,92)),
'jovem':dict(olho=(320,172,250,108),pal=[(180,192,92,42),(455,190,95,42)],boca=(320,462,125,68)),
'menino':dict(olho=(320,180,290,125),pal=[(155,205,102,56),(480,200,102,56)],boca=(322,478,110,62)),
'velho':dict(olho=(320,155,265,105),pal=[(170,168,90,40),(480,166,90,40)],boca=(325,474,125,58))}
YY,XX=np.mgrid[0:T,0:T].astype('float32')
def elip(e,f=.22): x,y,a,b=e; r=np.sqrt(((XX-x)/a)**2+((YY-y)/b)**2) if f>.3 else (((XX-x)/a)**4+((YY-y)/b)**4)**.25; return np.clip((1-r)/f,0,1)[...,None]
def alinha(d,b,fora):
    g=lambda i:cv2.GaussianBlur(cv2.cvtColor(i.clip(0,255).astype('uint8'),cv2.COLOR_BGR2GRAY).astype('float32'),(0,0),1.2); W=np.eye(2,3,dtype='float32')
    try: c,W=cv2.findTransformECC(g(b),g(d),W,cv2.MOTION_AFFINE,(3,120,1e-5),(fora*255).astype('uint8'),5)
    except cv2.error: c=0
    return cv2.warpAffine(d,W,(T,T),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE),c,W
def cor(d,b,fora):
    # 1) mapa de cor da imagem toda (reta por canal, refeita sem os pontos fora da curva); 2) resto suave, medido fora das regiões que mudam
    o=d.copy(); Q=np.concatenate([np.linspace(.5,99.5,40)])
    for c in range(3):
        x,y=np.percentile(d[...,c][fora],Q),np.percentile(b[...,c][fora],Q); x,i=np.unique(x,return_index=True); y=y[i]; g=np.clip((y[-1]-y[-6])/(x[-1]-x[-6]+1e-3),.6,1.15); x=np.concatenate([[0],x,[255]]); y=np.concatenate([[max(0,y[0]-x[1])],y,[min(250,y[-1]+(255-x[-2])*g)]]); o[...,c]=np.interp(d[...,c],x,y)
    f=fora.astype('float32')*(np.abs(o-b).max(2)<20)*(b.max(2)>90); s=45; n=cv2.GaussianBlur(f,(0,0),s)+1e-3; k=cv2.GaussianBlur((b-o)*f[...,None],(0,0),s)/n[...,None]; return o+k
def cilio(fech,e):
    """a linha dos cílios do olho fechado: o traço mais escuro de cada coluna, ajustado por uma curva"""
    x,y,a,b=e; X=np.arange(int(x-a*.72),int(x+a*.72)); g=cv2.GaussianBlur(cv2.cvtColor(fech.clip(0,255).astype('uint8'),cv2.COLOR_BGR2GRAY).astype('float32'),(0,0),1.5); y0,y1=int(y-b*.45),int(y+b*.95); Y=g[y0:y1,X].argmin(0)+y0; p=np.polyfit(X,Y,2)
    for _ in range(4): r=np.abs(np.polyval(p,X)-Y); k=r<max(3,np.percentile(r,70)); p=np.polyfit(X[k],Y[k],2)
    return p
def meio(ab,fech,pal,sobe=.8):
    """olho a meio caminho: a pálpebra fechada, erguida, cobre só a parte de cima do olho aberto"""
    o=ab.copy()
    for e in pal:
        x,y,a,b=e; p=cilio(fech,e); s=sobe*b*.9; m=np.float32([[1,0,0],[0,1,s]]); f=cv2.warpAffine(fech,m,(T,T),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE); linha=np.polyval(p,XX)-s; q=np.clip((linha+5.5-YY)/2.5,0,1)*np.clip(1-np.abs(XX-x)/a,0,1)**.35; topo=np.clip((YY-(y-b*.62))/(b*.35),0,1); al=(q*topo*(elip(e,.3)[...,0]>0))[...,None]; o=o*(1-al)+f*al
    return o
def palido(o,b,fora):
    e=lambda i:i[...,2]-(i[...,0]+i[...,1])/2; lim=np.percentile(e(b)[fora&(b.max(2)>110)],75)+6; x=np.maximum(e(o)-lim,0)*.75; o=o.copy(); o[...,2]-=x*.8; o[...,1]+=x*.25; o[...,0]+=x*.2; return o
def folha(k,qual=None):
    b=recorta(k); m=M[k]; eo=elip(m['olho'],.2); eb=elip(m['boca'],.28); ep=np.maximum(*[elip(e,.35) for e in m['pal']]); fora=((eo[...,0]+eb[...,0])<.01)&(b.max(2)>25); D={}
    for i in 'ABCDEFGH':
        a=f'g/{k}-{i}.png'
        if not os.path.exists(a): continue
        d,c,W=alinha(cv2.resize(cv2.imread(a),(T,T)).astype('float32'),b,fora); D[i]=cor(d,b,fora); print(k,i,'alinhamento',round(float(c),3),np.round(W[:,2],1),'erro fora',round(float(np.abs(D[i]-b)[fora].mean()),1))
    mx=lambda x,y,a:x*(1-a)+y*a; tem=lambda *q:next((D[i] for i in q if i in D),b)
    O={2:mx(b,tem('A'),ep)}; O[1]=meio(b,O[2],m['pal']); O[3]=mx(b,tem('C'),eo); O[5]=mx(O[3],tem('B'),ep); O[4]=meio(O[3],O[5],m['pal']); O[6]=mx(b,tem('D','C'),eo); O[7]=mx(b,tem('E','C'),eo); O[8]=mx(b,tem('F','G'),eo); O[8]=palido(O[8],b,fora) if 'F' not in D else O[8]; O[9]=mx(O[7],tem('B'),ep); O[10]=mx(O[8],tem('A') if 'F' in D else tem('B'),ep)
    qb={1:'A',2:'B',3:'C',4:'E',5:'G',6:'DB',7:'HE',8:'FA'}; x,y,r1,r2=m['boca']; eg=elip((x,y+4,r1*1.28,r2*1.22),.2); B={n:mx(b,tem(*i),eg if n in(6,7) else eb) for n,i in qb.items()}
    return b,O,B
def corta(k,im):
    H,W=abre(k)[0].shape[:2]; _,x,y=abre(k); x0,y0,x1,y1=R[k][1]; a=np.float32([[1,0,x-x0*W],[0,1,y-y0*H]]); w,h=int(round((x1-x0)*W)),int(round((y1-y0)*H)); return im[int(round(y0*H-y)):int(round(y0*H-y))+h,int(round(x0*W-x)):int(round(x0*W-x))+w]
if __name__=='__main__':
    for k in sys.argv[1:]:
        b,O,B=folha(k); P=[corta(k,O[i]) for i in range(1,11)]+[corta(k,B.get(i,b)) for i in range(1,11)]; h=P[0].shape[0]//2*2; cw,ch=568,h//2*568//P[0].shape[1]//2*2; C=[cv2.resize(p[:h//2] if n<10 else p[h//2:h],(cw,ch),interpolation=cv2.INTER_AREA) for n,p in enumerate(P)]
        F=np.vstack([np.hstack(C[i:i+5]) for i in range(0,20,5)]).clip(0,255); cv2.imwrite(f'f_{k}.png',F.astype('uint8')); F=255*(F/255)**(1/R[k][2]); cv2.imwrite(f'folha_{k}.png',F.round().astype('uint8'))
