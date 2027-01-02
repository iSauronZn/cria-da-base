"""O Balde: o Corin com um balde na cabeça (aposta da taverna). arte/corin*.webp -> arte/balde*.webp + medidas. python3 balde.py"""
import os,json,cv2,numpy as np
R0=os.path.normpath(os.path.dirname(os.path.abspath(__file__))+'/../../..')+'/'; Q=4
def balde(I,cx,topo,base,larg,olhos):
    """desenha em 4x e reduz: aduelas, dois aros de ferro, fundo em cima (o balde está virado) e a fresta"""
    h,w=I.shape[:2]; C=np.zeros((h*Q,w*Q,3),'uint8'); A=np.zeros((h*Q,w*Q),'uint8'); p=lambda x,y:(int(x*Q),int(y*Q)); a,b=larg*.4,larg*.5; T=np.array([p(cx-a,topo+4),p(cx+a,topo+4),p(cx+b,base-4),p(cx-b,base-4)])
    def el(M,x,y,rx,ry,c,e=-1): cv2.ellipse(M,p(x,y),p(rx,ry),0,0,360,c,e,cv2.LINE_AA)
    for M,c in((A,255),(C,(58,92,134))): cv2.fillPoly(M,[T],c,cv2.LINE_AA); el(M,cx,base-4,b,5,c)
    for i in range(6):
        t=-1+2*i/6; u=t+2/6; k=.62+.5*np.exp(-((t+.1)/.6)**2); cv2.fillPoly(C,[np.array([p(cx+a*t,topo+4),p(cx+a*u,topo+4),p(cx+b*u,base+2),p(cx+b*t,base+2)])],tuple(int(v*k) for v in(62,98,142)),cv2.LINE_AA); cv2.line(C,p(cx+a*t,topo+4),p(cx+b*t,base),(14,18,26),Q,cv2.LINE_AA)
    for f in(.24,.8):
        y=topo+4+(base-topo-8)*f; r=a+(b-a)*f
        for e,c in((6*Q,(16,14,18)),(3*Q+2,(118,112,108))): cv2.ellipse(C,p(cx,y),p(r,4),0,0,180,c,e,cv2.LINE_AA)
    for M,c in((A,255),(C,(74,112,156))): el(M,cx,topo+4,a,4.5,c)
    el(C,cx,topo+4,a,4.5,(14,16,22),int(1.5*Q)); cv2.polylines(C,[T[[0,3]],T[[1,2]]],False,(14,16,22),int(1.8*Q),cv2.LINE_AA); cv2.ellipse(C,p(cx,base-4),p(b,5),0,0,180,(14,16,22),int(1.8*Q),cv2.LINE_AA)
    if olhos: x0,x1=olhos; y=topo+(base-topo)*.52; cv2.rectangle(C,p(cx+x0*b,y-2.2),p(cx+x1*b,y+2.2),(10,8,10),-1)
    C=cv2.resize(C,(w,h),interpolation=cv2.INTER_AREA).astype('float32'); A=cv2.resize(A,(w,h),interpolation=cv2.INTER_AREA).astype('float32')/255
    al=I[...,3]/255.; n=A+al*(1-A); I[...,:3]=(C*A[...,None]+I[...,:3]*(al*(1-A))[...,None])/np.maximum(n,1e-3)[...,None]; I[...,3]=n*255; return I
L=lambda n:cv2.imread(R0+f'arte/{n}.webp',-1).astype('float32')
def apaga(I,x0,y0,x1,y1): I[y0:y1,x0:x1,3]=0
B=L('corin'); [apaga(B,*q) for q in((40,0,88,18),(140,0,186,18),(232,0,272,18))]
for q in((62,8,48,40,(-.7,.7)),(163,8,48,40,(.2,1)),(252,8,48,40,None)): balde(B,*q)
F=L('corin-luta'); [apaga(F,*q) for q in((46,0,92,14),(228,34,268,46),(494,0,531,10),(640,12,686,24))]
for q in((69,4,45,42,(.1,1)),(249,39,75,42,(.1,1)),(512,3,43,42,(.1,1)),(663,16,54,42,(.1,1))): balde(F,*q)
for n,I in(('balde',B),('balde-luta',F)): cv2.imwrite(R0+f'arte/{n}.webp',I.clip(0,255).astype('uint8'),[cv2.IMWRITE_WEBP_QUALITY,90])
p=R0+'arte/medidas.js'; t=open(p).read(); i=t.index('{"'); D,f=json.JSONDecoder().raw_decode(t[i:]); D['balde']=D['corin']; D['balde-luta']=D['corin-luta']; open(p,'w').write(t[:i]+json.dumps(D,separators=(',',':'))+t[i+f:])
