"""motor do quadrinho animado: cenas em camadas, fogo que sobe, reflexo no chao, ondas de pano, poses soltas"""
import cv2,numpy as np,os
cv2.setNumThreads(1);W,HH,FPS=1080,1620,24;rng=np.random.default_rng(4);PASTA='.'
yy,xx=np.mgrid[0:HH,0:W].astype('float32')
bw=lambda a,sg:cv2.GaussianBlur(np.tile(a,(3,3)),(0,0),sg)[512:1024,512:1024]
def rn(sg): r=bw(rng.normal(size=(512,512)).astype('float32'),sg);return r/r.std()
ruido=rn(14);fum=.35*rn(6)+.6*rn(14)+rn(34);fum=(fum-fum.min())/(fum.max()-fum.min())
am=lambda img,x,y,e=1,borda=cv2.BORDER_REFLECT:cv2.remap(img,(x*e+(e-1)/2).astype('float32'),(y*e+(e-1)/2).astype('float32'),cv2.INTER_LINEAR,borderMode=borda)
rw=lambda T,x,y:cv2.remap(T,(x%511).astype('float32'),(y%511).astype('float32'),cv2.INTER_LINEAR)
sv=lambda t:t*t*(3-2*t);mix=lambda a,b,t:a+(b-a)*t;lim=lambda t:float(np.clip(t,0,1))
luz=lambda t:1+.05*np.sin(t*11.3)+.04*np.sin(t*17.9+1)+.035*np.sin(t*5.1+2)
P0=rng.uniform(size=(240,7));im=lambda n,f=-1:cv2.imread(f'{PASTA}/{n}.png',f)
def brasas(t,f=1.,cor=(45,120,255),vel=1.):
    B=np.zeros((HH//2,W//2),'float32');F=np.zeros_like(B)
    for i,(a,b,c,d,e,g,h) in enumerate(P0[:int(85*f)+8]):
        per=i<9;v=(.10+.16*b)*(2.2 if per else 1)*vel;y=(c-t*v)%1.1;x=(a+.05*np.sin(t*(1+2*d)+e*6)+t*.03*(g-.3)*2)%1.05;s=.5+.5*np.sin(t*(5+9*h)+e*9);r=(4+7*g) if per else .7+1.5*g;cv2.circle(F if per else B,(int(x*W/2*8),int(y*HH/2*8)),int(r*8),float((.35 if per else 1)*(.45+.55*s)),-1,cv2.LINE_AA,3)
    o=cv2.GaussianBlur(B,(0,0),.8)+cv2.GaussianBlur(B,(0,0),5)*1.6+cv2.GaussianBlur(F,(0,0),7);return cv2.resize(o,(W,HH))[...,None]*np.array(cor,'float32')
C={}
def cena(n,hor=600,jan=(),ganho=1.,fogo=1.):
    """fundo limpo, profundidade, mapa do fogo (acima de hor) e do reflexo (abaixo)"""
    if n in C: return C[n]
    I=im(n,1);P=im(n+'-p',1);P=I if P is None else P;H,L=I.shape[:2];d=im(n+'-pd',0).astype('float32')/255
    B,G,R=[P[...,i].astype('float32') for i in range(3)];q=np.clip((R-B-90)/90,0,1)*np.clip((G-45)/60,0,1);Y=np.arange(H)[:,None]
    f=cv2.GaussianBlur(cv2.dilate(q*(Y<hor),np.ones((15,15))),(0,0),9)*fogo
    for a in jan: w=np.zeros((H,L),'float32');w[a[1]-6:a[3]+6,a[0]-6:a[2]+6]=1;f*=1-cv2.GaussianBlur(w,(0,0),5)
    r=cv2.GaussianBlur(cv2.dilate(q*(Y>=hor),np.ones((9,25))),(0,0),8)
    C[n]=dict(I=I,P=P,G=cv2.resize(I,None,fx=1.25,fy=1.25,interpolation=cv2.INTER_CUBIC),PG=cv2.resize(P,None,fx=1.25,fy=1.25,interpolation=cv2.INTER_CUBIC),d=cv2.GaussianBlur(d,(0,0),5),f=f,r=r,hl=(H,L),ganho=ganho,hor=hor);return C[n]
def masc(n,nome,pol=None,cut=(.3,.45)):
    """recorte da mascara da cena; pol limita a um poligono"""
    k=(n,nome)
    if k not in C:
        m=im(n+'-m',0).astype('float32')/255;m=np.clip((m-cut[0])/cut[1],0,1)
        if pol: z=np.zeros(m.shape,'uint8');cv2.fillPoly(z,[np.int32(pol)],255);m=m*cv2.GaussianBlur(z,(0,0),1)/255.
        C[k]=m.astype('float32')
    return C[k]
def solta(n):
    if ('s',n) not in C: s=im(n);C['s',n]=(s[...,:3],s[...,3].astype('float32')/255)
    return C['s',n]
def onda(x,y,t,L):
    """L: (cx,cy,rx,ry,ampx,ampy,freq,vel,fase) ondas suaves em volta de um ponto"""
    dx=dy=0
    for cx,cy,rx,ry,ax,ay,f,v,p in L:
        w=np.exp(-((x-cx)/rx)**2-((y-cy)/ry)**2);s=np.sin((x*.55+y)*f-t*v+p);dx=dx+w*ax*s;dy=dy+w*ay*np.sin((x+y*.4)*f*.9-t*v*1.15+p+1)
    return x+dx,y+dy
class Q:
    def __init__(s,n,t,cx,cy,w,dolly=0,pan=0,ang=0,treme=0,solo=0,**k):
        S=s.S=cena(n,**k);s.t=t;s.dolly=dolly;s.pan=pan;kk=1/(1+.3*dolly);mg=w/2*kk+10+abs(pan)+treme;cx=float(np.clip(cx,mg,1024-mg)) if mg<512 else 512;mh=w*.75*kk+10+treme;cy=float(np.clip(cy,mh,1536-mh)) if mh<768 else 768
        s.cx,s.cy=cx,cy;s.s=W/w;a=.45;jx=a*np.sin(t*7.1)+a*.6*np.sin(t*12.7)+treme*np.sin(t*71);jy=a*np.sin(t*5.3)+treme*np.sin(t*83+1);u,v=(xx-W/2)/s.s,(yy-HH/2)/s.s;u,v=(u*np.cos(ang)-v*np.sin(ang),u*np.sin(ang)+v*np.cos(ang)) if ang else (u,v);s.X=u+cx+jx;s.Y=v+cy+jy;s.o=None
    def proj(s,z): k=1+s.dolly*z;return (s.X-s.cx)/k+s.cx-s.pan*z,(s.Y-s.cy)/k+s.cy
    def fundo(s,limpo=1,mexe=None,corre=0,nevoa=.3,empurra=None):
        S,t=s.S,s.t;x,y=s.proj(am(S['d'],s.X,s.Y));z=am(S['d'],x,y);x,y=s.proj(z)
        if mexe: x,y=mexe(x,y)
        M=am(S['f'],x,y,1,cv2.BORDER_REPLICATE);R=am(S['r'],x,y,1,cv2.BORDER_REPLICATE);n=rw(ruido,x*.9+t*40,y*.9+t*260);x=x+M*(5*n+3*np.sin(y*.05+t*9))+R*(5*np.sin(y*.17-t*5)+3*n);G=S['PG'] if limpo else S['G'];A=46*M*(1+.25*n);o=0
        for k in(0,.5):
            ph=(t/.85+k)%1;yy2=y+A*(ph-.5);xx2=x
            if empurra: cx,cy,am0,v=empurra;q=(t*v+k)%1;ph=q;dx,dy=x-cx,y-cy;r=np.sqrt(dx*dx+dy*dy)+1;w=am0*np.clip((r-90)/160,0,1)*np.clip((y-430)/120,0,1);xx2=x-dx/r*w*(q-.5);yy2=y-dy/r*w*(q-.5)
            o=o+am(G,xx2,yy2,1.25).astype('float32')*(1-abs(2*ph-1))
        o*=S['ganho'];o*=(1+(luz(t)-1)*(1+2.4*M+1.5*R))[...,None];br=cv2.resize(np.clip(o[...,2]-150,0,105)*(o[...,2]-o[...,0]>60),(W//6,HH//6),interpolation=cv2.INTER_AREA);o+=cv2.resize(cv2.GaussianBlur(br,(0,0),9),(W,HH))[...,None]*np.array([.10,.32,.85],'float32')*.45*luz(t*1.3)
        if nevoa: h=S['hor'];f=rw(fum,x*.35-t*16,y*.35+t*34)*np.clip(1-abs(y-h*.72)/(h*.85),0,1);f=(f*nevoa)[...,None];o=o*(1-f)+np.array([24,26,42],'float32')*f
        s.o=o;return s
    def cola(s,al,c,br=1.): a=al[...,None];s.o=s.o*(1-a)+c*(br*a);return s
    def camada(s,al,z,fn=None,br=1.,img=None,mult=None):
        x,y=s.proj(z)
        if fn: x,y=fn(x,y)
        a=am(al,x,y,1,cv2.BORDER_CONSTANT);c=am(s.S['G'],x,y,1.25).astype('float32')*s.S['ganho'];return s.cola(a*(1 if mult is None else mult),c,br)
    def pose(s,n,px,py,esc,ancora,z=.5,ang=0,esp=0,tinta=(1,1,1),fn=None,br=1.,rastro=0,sombra=0,al=1.):
        """pose solta: ancora (x,y) da folha fica em (px,py) da cena"""
        I,A=solta(n);x,y=s.proj(z)
        if sombra: a=np.exp(-(((x-px)/(sombra))**2+((y-py)/(sombra*.16))**2)*1.4);s.o*=(1-.55*a)[...,None]
        u,v=(x-px)/esc,(y-py)/esc;u,v=(u*np.cos(ang)+v*np.sin(ang),-u*np.sin(ang)+v*np.cos(ang)) if ang else (u,v);u=-u if esp else u;u,v=u+ancora[0],v+ancora[1]
        if fn: u,v=fn(u,v)
        a=am(A,u,v,1,cv2.BORDER_CONSTANT)*al;c=am(I,u,v).astype('float32');c=(c/255)**1.3*285
        if al==1.: rm=a*(1-am(A,u+5,v-7,1,cv2.BORDER_CONSTANT));c=c+rm[...,None]*np.array([30,85,190],'float32')*.75
        if rastro: kx=int(abs(rastro))|1;a=cv2.blur(a,(kx,1));c=cv2.blur(c,(kx,1))
        return s.cola(a,c*np.array(tinta,'float32'),br*luz(s.t))
def final(o,t,f=1.,cor=(45,120,255),vel=1.,vin=.8,ganho=1.12):
    o=o+brasas(t,f,cor,vel);r=(xx/W-.5)**2+((yy/HH-.5)*1.05)**2;o=o*ganho+1.5;o*=(1-vin*np.clip(r-.14,0,1))[...,None]
    return o+np.random.default_rng(int(t*FPS)).normal(0,3,(HH//2,W//2)).astype('float32').repeat(2,0).repeat(2,1)[...,None]
