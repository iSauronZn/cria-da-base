"""Poses de luta com a arma já nas mãos: python armados.py  (lê folhas/armados)
   Grava arte/<nome>-luta.webp e a entrada "<nome>-luta" em arte/medidas.js. Poses: p-<arma> guarda, g-<arma> golpe."""
import os,sys,json,cv2,numpy as np
R0=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'))+'/'; sys.path.insert(0,R0+'cena/ferramentas/rostos')
from bonecos import recorta
ALT=300
def carrega(f,ap=()):
    I=cv2.imread(R0+'cena/ferramentas/folhas/armados/'+f.replace('.png','.webp'))
    R=recorta(I); 
    for x0,y0,x1,y1 in ap: R[y0:y1,x0:x1,3]=0
    A=(R[...,3]>90).astype('uint8'); q,L,S,_=cv2.connectedComponentsWithStats(A,connectivity=8); g=1+np.argmax(S[1:,4]); m=cv2.dilate((L==g).astype('uint8'),np.ones((5,5),'uint8')); R[...,3]*=m; return R
def gira(R,g,cx,cy): return cv2.warpAffine(R,cv2.getRotationMatrix2D((cx,cy),g,1),(R.shape[1],R.shape[0]),flags=cv2.INTER_LANCZOS4)
def encurta(R,cabo,ponta,q):
    """lâmina menor: leva a ponta para perto da guarda; cabo e ponta são pontos da linha da espada; q é quanto sobra"""
    d=np.array(ponta,float)-cabo; n=np.hypot(*d); d/=n; h,w=R.shape[:2]; Y,X=np.mgrid[0:h,0:w].astype('float32'); s=(X-cabo[0])*d[0]+(Y-cabo[1])*d[1]; t=abs(-(X-cabo[0])*d[1]+(Y-cabo[1])*d[0]); k=(s>0)&(t<26)
    P=R.copy(); P[...,:3]*=P[...,3:]/255; e=np.where(k,s/q-s,0).astype('float32'); O=cv2.remap(P.astype('float32'),X+e*d[0].astype('float32'),Y+e*d[1].astype('float32'),cv2.INTER_AREA,borderValue=0); O[...,:3]/=np.maximum(O[...,3:]/255,1e-3); O[...,3][k&(s>n*q+4)]=0; return O
exec(open(R0+'cena/ferramentas/rostos/novos.py').read().split('ALT=300')[1].split('def grava')[0].replace('; GAMA=.56',''))   # cor e reduz
def cinza(P,q):   # apaga a cor do pano escuro; pele e madeira (claras) ficam
    c=P[...,:3]; L=c.mean(2,keepdims=True); k=q+(1-q)*np.clip((L-52)/25,0,1); P=P.copy(); P[...,:3]=L+(c-L)*k; return P
def cabeca(de,para,p0,p1,ang,x0):
    """leva a cabeça do machado de uma pose para a outra: p0 e p1 são o mesmo ponto do cabo, x0 é onde a cabeça antiga começa"""
    A=de.copy(); d=np.array([np.cos(np.radians(41.5)),-np.sin(np.radians(41.5))]); h,w=A.shape[:2]; Y,X=np.mgrid[0:h,0:w]; A[...,3][((X-p0[0])*d[0]+(Y-p0[1])*d[1])<0]=0; A[...,:3]*=A[...,3:]/255
    T=cv2.getRotationMatrix2D(p0,ang,1); T[:,2]+=np.array(p1)-p0; A=cv2.warpAffine(A.astype('float32'),T,(w+80,h),flags=cv2.INTER_AREA); B=cv2.copyMakeBorder(para,0,0,0,80,cv2.BORDER_CONSTANT); B[:240,x0:,3]=0
    a=A[...,3:]/255; b=B[...,3:]/255; o=a+b*(1-a); C=(A[...,:3]+B[...,:3]*b*(1-a))/np.maximum(o,1e-3); return np.dstack([C,o*255])
def vinho(P):
    c=P[...,:3].astype('float32')/255; r=c[...,2:]; m=np.clip((.62-c[...,1:2]/np.maximum(r,.02))*6,0,1)*np.clip((r-.12)*8,0,1); L=c.mean(2,keepdims=True)
    c=c*(1-m)+(L+(c-L)*.62)*np.array([1.06,.92,.88])*m; P=P.copy(); P[...,:3]=255*c.clip(0,1); return P
def fecha(P,q): c=P[...,:3].astype('float32'); L=c.mean(2,keepdims=True); P=P.copy(); P[...,:3]=((L+(c-L)*q)*.93).clip(0,255); return P
def casa(q,k):
    """leva a cor da roupa para perto da pose que já estava no jogo; pele e aço (claros) quase não mudam"""
    A=cv2.imread(R0+f'arte/{k}.webp',-1); x,y,w,h=D[k]['p']['r']; A=A[y:y+h,x:x+w]; lab=lambda i:cv2.cvtColor(i[...,:3].astype('float32')/255,cv2.COLOR_BGR2LAB); a,b=lab(A),lab(q)
    ma,mb=(A[...,3]>200)&(a[...,0]<45),(q[...,3]>200)&(b[...,0]<45); d=a[ma].mean(0)-b[mb].mean(0); d[0]*=.8; e=np.clip((62-b[...,:1])/22,0,1)*np.clip(b[...,:1]/12,0,1); f=np.clip(a[ma].std(0)/b[mb].std(0),.75,1.25); m=b[mb].mean(0); f[0]=1
    b=b+e*((b-m)*(f-1)+d); o=q.copy(); o[...,:3]=(cv2.cvtColor(b.astype('float32'),cv2.COLOR_LAB2BGR)*255).clip(0,255); return o
def monta(k,poses,t,pano=None):
    """poses: {'p-espada': imagem RGBA}; a figura de referência tinha 540 px na guarda, e o pé da frente é o ponto mais baixo"""
    H0=D[k]['p']['r'][3]; s=H0/540; cel=[]; M={}; x=0
    for n,R in poses.items():
        R=cor(R,t); R=vinho(R) if pano=='vinho' else fecha(R,pano) if pano else R; ys,xs=np.where(R[...,3]>20); y0=ys.min(); chao=np.where((R[...,3]>120).sum(1)>8)[0].max()+1; q=reduz(R[y0:ys.max()+1,xs.min():xs.max()+1],s); q=casa(q,k); h,w=q.shape[:2]
        b=q[-int(H0*.2):,:,3].max(0)>120; r=np.where(b)[0]; M[n]={'r':[x,0,w,h],'x':round(float((r.min()+r.max())/2),1),'pe':round(float((chao-y0)*s),1)}; cel.append(q); x+=w+4
    F=np.zeros((max(q.shape[0] for q in cel),x,4),'uint8')
    for q,m in zip(cel,M.values()): F[:q.shape[0],m['r'][0]:m['r'][0]+q.shape[1]]=q
    cv2.imwrite(R0+f'arte/{k}-luta.webp',F,[cv2.IMWRITE_WEBP_QUALITY,90]); D[k+'-luta']=M; print(k,F.shape,M)
arq=R0+'arte/medidas.js'; txt=open(arq).read(); ini=txt.index('{"'); D,fim=json.JSONDecoder().raw_decode(txt[ini:])

if __name__=='__main__':
    c=carrega
    p,g=c('f-teo-p.png'),c('o-teo-g1.png'); monta('teo',{'p-espada':p,'g-espada':g,'p-curta':encurta(p,(366,205),(512,29),.68),'g-curta':encurta(g,(447,144),(617,12),.68)},.70)
    monta('tobias',{'p-curta':encurta(c('f-tobias-p.png'),(374,203),(521,28),.76),'g-curta':c('o-tobias-ge.png')},.62,.55)
    monta('saqueador',{'p-curta':encurta(c('f-saqueador-p.png'),(374,203),(521,28),.78),'g-curta':c('o-saqueador-ge.png'),'p-lanca':c('o-saqueador-gl.png'),'g-lanca':c('o-saqueador-gl.png')},.60,.55)
    monta('dorran',{'p-lanca':c('o-dorran-pl.png'),'g-lanca':c('o-dorran-gl.png')},.62,'vinho')
    gp=c('o-garra-pe.png',[(130,340,194,415)]); monta('garra',{'p-machado':gp,'g-machado':cabeca(gp,cinza(c('o-garra-gm3.png'),.25),(497,95),(516,157),-30,509)},.74)
    open(arq,'w').write(txt[:ini]+json.dumps(D,separators=(',',':'))+txt[ini+fim:])
