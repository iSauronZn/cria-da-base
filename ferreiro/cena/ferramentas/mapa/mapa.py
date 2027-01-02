"""Rodar dentro desta pasta. Monta arte/mapa.webp e mapa-nevoa.webp: recorta os desenhos de m-7.png e cola, como tinta, sobre o pergaminho limpo."""
import cv2,numpy as np,sys,os
F=cv2.imread('m-7.png').astype('f4'); papel=(cv2.imread('m-papel.png')[30:-30,22:-22]*np.array([.84,.91,.95])).astype('uint8') if os.path.exists('m-papel.png') else np.full((896,640,3),(178,213,236),'uint8')
W,H=1000,1400; M=cv2.resize(papel,(W,H),interpolation=cv2.INTER_CUBIC).astype('f4')
def tinta(x0,y0,x1,y1,tira=(),src=None):
    a=(src if src is not None else F)[y0:y1,x0:x1].copy(); k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(45,45)); cl=cv2.GaussianBlur(cv2.dilate(cv2.copyMakeBorder(a,40,40,40,40,cv2.BORDER_REFLECT),k),(0,0),16)[40:-40,40:-40]
    t=np.minimum(a/cl,1.0); t=1-np.clip((1-t)-.05,0,1)*1.07
    for (p,q,r,s) in tira: t[q-y0:s-y0,p-x0:r-x0]=1
    return np.clip(t,0,1)
def cola(box,cx,base,esc=1.25,tira=(),vira=0,pena=12,src=None):
    t=tinta(*box,tira=tira,src=src); h,w=t.shape[:2]; m=np.ones((h,w),'f4'); k=np.linspace(0,1,pena); m[:pena]*=k[:,None]; m[-pena:]*=k[::-1,None]; m[:,:pena]*=k; m[:,-pena:]*=k[::-1]
    t=1-(1-t)*m[...,None]; t=cv2.resize(t,None,fx=esc,fy=esc,interpolation=cv2.INTER_CUBIC).clip(0,1); t=t[:,::-1] if vira else t
    h,w=t.shape[:2]; x=int(cx-w/2); y=int(base-h); X0,Y0,X1,Y1=max(0,x),max(0,y),min(W,x+w),min(H,y+h); M[Y0:Y1,X0:X1]*=t[Y0-y:Y1-y,X0-x:X1-x]
def curva(cs,n=60):
    p=[]
    for a,b,c,d in cs:
        for t in np.linspace(0,1,n): p.append([(1-t)**3*a[i]+3*(1-t)**2*t*b[i]+3*(1-t)*t*t*c[i]+t**3*d[i] for i in(0,1)])
    return np.array(p)
rng=np.random.default_rng(4)
def camada(f,ss=3):
    g=np.zeros((H*ss,W*ss),'uint8'); f(g,ss); return cv2.resize(g,(W,H),interpolation=cv2.INTER_AREA).astype('f4')/255
def pinta(a,cor,f): M[:]=M*(1-a[...,None]*f)+np.array(cor,'f4')*a[...,None]*f
R=curva([((150,640),(210,612),(270,628),(330,622)),((330,622),(460,606),(620,690),(760,730)),((760,730),(900,780),(920,960),(850,1030)),((850,1030),(780,1100),(560,1095),(420,1130)),((420,1130),(300,1165),(230,1200),(100,1262))])
R[:,1]+=np.sin(np.arange(len(R))*.19)*3; R[:,0]+=np.sin(np.arange(len(R))*.13)*3
mar=np.array([[-5,1120],[40,1142],[72,1186],[100,1245],[135,1290],[158,1340],[230,1405],[-5,1405]],float)
gk=np.exp(-.5*(np.arange(-30,31)/12)**2); gk/=gk.sum()
def gf(a,*_,**k): return np.stack([np.convolve(np.pad(a[:,i],30,mode='edge'),gk,'valid') for i in(0,1)],1)
mar=np.concatenate([gf(np.repeat(mar[:-1],30,0)+rng.normal(0,2.,(210,2)),12,axis=0),mar[-1:]]);mar[0]=[-5,1120]
L=np.linspace(9,15,len(R))
def rio(g,s):
    for i in range(len(R)-1): cv2.line(g,tuple((R[i]*s).astype(int)),tuple((R[i+1]*s).astype(int)),255,int(L[i]*s))
    cv2.ellipse(g,(140*s,643*s),(36*s,17*s),0,0,360,255,-1)
def agua(g,s): rio(g,s); cv2.fillPoly(g,[(mar*s).astype(int)],255)
A=camada(agua); borda=np.clip(cv2.dilate(A,np.ones((5,5)))-cv2.erode(A,np.ones((2,2))),0,1)
pinta(A,(178,176,140),.62); dentro=cv2.GaussianBlur(A,(0,0),7); pinta(A*np.clip(1.25-dentro,0,1),(128,112,78),.5)
def ondas(g,s):
    for i in range(20,len(R)-4,7):
        if i%60>50: continue
        d=R[i+3]-R[i]; n=np.array([-d[1],d[0]])/(np.hypot(*d)+1e-6)*rng.uniform(-3,3); cv2.line(g,tuple(((R[i]+n)*s).astype(int)),tuple(((R[i+3]+n)*s).astype(int)),255,s)
    for _ in range(70):
        x,y=rng.uniform(5,210),rng.uniform(1160,1390)
        if cv2.pointPolygonTest(mar.astype('f4'),(x,y),False)>0 and cv2.pointPolygonTest(mar.astype('f4'),(x,y),True)>14: cv2.ellipse(g,(int(x*s),int(y*s)),(8*s,3*s),0,190,350,255,s)
pinta(camada(ondas),(70,58,44),.55); pinta(borda,(34,48,72),.85)
# estradas
E=[('j',[((330,490),(330,520),(330,550),(330,575)),((330,575),(330,630),(330,660),(330,690))]),('j',[((330,575),(290,562),(250,566),(215,572))]),('j',[((330,575),(420,560),(480,560),(545,548))]),('v',[((405,765),(480,775),(490,900),(540,935))]),('v',[((540,978),(460,985),(410,1040),(385,1118))]),('v',[((400,392),(540,385),(770,385),(755,285)),((755,285),(745,238),(640,222),(575,224))])]
for tipo,c in E:
    p=curva(c); d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]
    def f(g,s):
        for z in np.arange(0,d[-1]-8,21): a=[np.interp(z,d,p[:,i]) for i in(0,1)]; b=[np.interp(z+12,d,p[:,i]) for i in(0,1)]; cv2.line(g,tuple(int(v*s) for v in a),tuple(int(v*s) for v in b),255,4*s)
    pinta(camada(f),(40,58,96) if tipo=='j' else (36,44,120),.8)
cola((0,75,352,205),215,245,1.2); cola((440,55,800,188),785,232,1.15,tira=[(440,168,565,188)])
cola((340,130,462,205),505,250,1.1)
cola((180,280,322,352),330,425,1.35,tira=[(305,280,322,352)]); cola((40,395,238,485),145,585,1.25,tira=[(180,452,238,485)]); cola((180,562,332,642),330,795,1.3,tira=[(180,562,196,610)]); cola((30,660,280,800),170,1010,1.15)
for cx,b in((262,1120),(415,1205)): cola((190,855,260,900),cx,b,1.3)
def ponte(g,s): cv2.ellipse(g,(335*s,1178*s),(46*s,34*s),-22,180,360,255,11*s)
def fio(g,s):
    for k in(40,28): cv2.ellipse(g,(335*s,1178*s),((k+12)*s,k*s),-22,180,360,255,2*s)
pinta(camada(ponte),(140,180,205),.95); pinta(camada(fio),(34,48,72),.9)
for n,cx,b,e in(('m-mina.png',602,580,.8),('m-capital.png',661,1012,.62)):
    if os.path.exists(n):
        q=cv2.imread(n).astype('f4'); cola((0,0,q.shape[1],q.shape[0]),cx,b,e,src=q)
# água parada, pedreira e estacas ficam para quando os capítulos existirem
M[:]=M.clip(0,255); 
A='../../../arte/'; cv2.imwrite(A+'mapa.webp',M.astype('uint8'),[cv2.IMWRITE_WEBP_QUALITY,84])
# névoa: o mesmo pergaminho, mais escuro e manchado
n=sum(cv2.resize(rng.random((7*k,5*k)).astype('f4'),(W,H),interpolation=cv2.INTER_CUBIC)/k for k in(1,2,4,8)); n=(n-n.min())/np.ptp(n)
N=cv2.resize(papel,(W,H),interpolation=cv2.INTER_CUBIC).astype('f4')*np.array([.74,.8,.84],'f4')*(.74+.4*n[...,None]); cv2.imwrite(A+'mapa-nevoa.webp',N.clip(0,255).astype('uint8'),[cv2.IMWRITE_WEBP_QUALITY,70])
