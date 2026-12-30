import cv2,sys,numpy as np
N=sys.argv[1]
B=cv2.imread({'jovem':'jovem2.png','menino':'menino3.png'}[N]).astype('float32'); H,W=B.shape[:2]; X0,X1,Y0,Y1={'jovem':(.33,.705,.235,.435),'menino':(.325,.715,.31,.505)}[N]
px=lambda p:np.array([[x*W,y*H] for x,y in p],'float32'); YY,XX=np.mgrid[0:H,0:W].astype('float32'); 
ax,bx,ay,by=int(X0*W),int(X1*W),int(Y0*H),int(Y1*H); XX=XX[ay:by,ax:bx]; YY=YY[ay:by,ax:bx]
cr=lambda im:im[ay:by,ax:bx]
def pol(p,bl=0):
    m=np.zeros((H,W),'float32'); m8=np.zeros((H,W),'uint8'); cv2.fillPoly(m8,[(px(p)*16).astype('int32')],255,cv2.LINE_AA,4); m=m8.astype('float32')/255; return cr(cv2.GaussianBlur(m,(0,0),bl) if bl else m)
def warp(im,C):
    dx=np.zeros_like(XX); dy=np.zeros_like(XX)
    for x,y,rx,ry,mx,my in C: g=np.exp(-((XX/W-x)/rx)**2-((YY/H-y)/ry)**2); dx+=g*mx*W; dy+=g*my*H
    return cv2.remap(im,XX-ax-dx,YY-ay-dy,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def tira(im,ps,q=5):
    m=sum(pol(p) for p in ps)>.5; k=3; s=cv2.resize(im,None,fx=1/k,fy=1/k,interpolation=cv2.INTER_AREA).clip(0,255).astype('uint8'); mm=cv2.resize(m.astype('uint8'),(s.shape[1],s.shape[0])); f=cv2.GaussianBlur(cv2.inpaint(s,mm,q,cv2.INPAINT_TELEA),(0,0),2); f=cv2.resize(f,(im.shape[1],im.shape[0]),interpolation=cv2.INTER_CUBIC).astype('float32'); a=cv2.GaussianBlur(m.astype('float32'),(0,0),1.6)[...,None]; return im*(1-a)+f*a
def cor(im,p,c,op=1,bl=.8): a=(pol(p,bl)*op)[...,None]; return im*(1-a)+np.array(c,'float32')*a
def linha(pts,n=40):
    p=np.array(pts,float); t=np.linspace(0,1,len(p)); u=np.linspace(0,1,n); d=len(p)-1; k=np.polyfit(t,p,min(d,3)); return np.stack([np.polyval(k[:,0],u),np.polyval(k[:,1],u)],1)
def traco(im,pts,w,c=(6,5,9),op=1):
    q=linha(pts); d=np.gradient(q,axis=0)*[W,H]; nrm=np.stack([-d[:,1],d[:,0]],1)/np.hypot(*d.T)[:,None]/[W,H]; e=(np.sin(np.linspace(0,np.pi,len(q)))**.6*w/2)[:,None]*W; return cor(im,list(map(tuple,q+nrm*e))+list(map(tuple,(q-nrm*e)[::-1])),c,op)

K={'jovem':dict(c=.516,w=.058,yt=.3838,pele=(.60,.345),somb=(.485,.33),bp=[[(.45,.3765),(.516,.3755),(.582,.3765),(.582,.3895),(.45,.3895)],[(.482,.3935),(.551,.3935),(.551,.4035),(.482,.4035)]],
 O=[dict(U=[(.3875,.2825),(.41,.2822),(.435,.2835),(.4585,.2895)],Q=[(.3875,.2945),(.41,.2957),(.435,.295),(.4585,.2925)],fim=[(.4585,.294),(.43,.2985),(.40,.2995),(.3875,.298)]),dict(U=[(.567,.2895),(.585,.284),(.615,.2825),(.6445,.283)],Q=[(.567,.2935),(.59,.2945),(.62,.2955),(.6445,.291)],fim=[(.6445,.2935),(.63,.298),(.61,.298),(.585,.2965),(.567,.2955)])],
 bi=(.478,.274),bd=(.552,.272),be=(.375,.264),bf=(.65,.262),olhoy=.283,ruga=[[(.488,.262),(.505,.266),(.507,.272),(.500,.279),(.4925,.279),(.4985,.271)],[(.526,.266),(.533,.266),(.5405,.2745),(.5435,.280),(.537,.281),(.528,.275)]]),
'menino':dict(c=.521,w=.0465,yt=.4608,pele=(.57,.40),somb=(.495,.41),bp=[[(.468,.4535),(.52,.4525),(.575,.4535),(.575,.4675),(.468,.4675)],[(.49,.4700),(.55,.4700),(.55,.4805),(.49,.4805)]],
 O=[dict(U=[(.356,.3605),(.385,.3575),(.42,.3585),(.453,.367)],Q=[(.356,.3635),(.38,.3765),(.41,.3775),(.453,.3725)],fim=[(.453,.375),(.42,.38),(.385,.381),(.36,.372)]),dict(U=[(.575,.366),(.60,.3575),(.64,.3555),(.672,.3575)],Q=[(.575,.369),(.60,.3725),(.64,.3735),(.672,.365)],fim=[(.672,.368),(.65,.376),(.62,.3765),(.585,.3735)])],
 bi=(.46,.342),bd=(.565,.339),be=(.36,.332),bf=(.67,.328),olhoy=.357,ruga=[])}[N]
base=cr(B).copy(); pele=B[int(K['pele'][1]*H),int(K['pele'][0]*W)]; somb=B[int(K['somb'][1]*H),int(K['somb'][0]*W)]; print(pele,somb); OLH=K['O']; bocap=K['bp']
def boca(im,ab,larg=1,cv=0,dentes=1):
    im=tira(im,bocap,6); c=K['c']; w=K['w']*larg; yt=K['yt']; T=[(c-w,yt+.0012+cv),(c-w*.45,yt-.0008),(c,yt),(c+w*.45,yt-.001),(c+w,yt+.0006+cv)]; L=linha(T); vm=(lambda p:list(map(tuple,p)))
    if ab: B2=linha([(c-w,yt+.0012+cv),(c-w*.6,yt+ab*.78),(c,yt+ab),(c+w*.6,yt+ab*.78),(c+w,yt+.0006+cv)]); im=cor(im,vm(L)+vm(B2[::-1]),(24,14,34))
    if ab and dentes: D=[(x,min(y+.0046,y+ab*.4)) for x,y in L[7:-7]]; im=cor(im,vm(L[7:-7])+D[::-1],(176,186,198))
    if ab>.017: D=[(x,yt+ab*.97-.0035*np.sin(np.pi*k/10)) for k,x in enumerate(np.linspace(c-w*.34,c+w*.34,11))]; im=cor(im,D+[(c+w*.34,yt+ab*.93),(c,yt+ab),(c-w*.34,yt+ab*.93)],(150,160,174))
    elif ab>.008: im=cor(im,[(c-w*.4,yt+ab*.97),(c-w*.2,yt+ab*.72),(c+w*.25,yt+ab*.72),(c+w*.42,yt+ab*.97)],(66,56,122),1,2)
    im=cor(im,[(c-w*.85,yt+cv*.8),(c-w*.3,yt-.0046),(c,yt-.0036),(c+w*.3,yt-.0046),(c+w*.85,yt+cv*.8),(c,yt)],somb,.8); im=traco(im,T,.0052)
    if ab: im=traco(im,[(c-w*.72,yt+ab*.68),(c,yt+ab),(c+w*.72,yt+ab*.68)],.0036)
    y=yt+ab*.96+.0123; im=cor(im,[(c-.027,y),(c,y+.001),(c+.027,y-.0002),(c+.013,y+.005),(c-.013,y+.005)],somb,.85); return traco(im,[(c-.021,y),(c,y),(c+.021,y-.0002)],.0024)
def palp(im,k):
    o=im.copy(); yy=YY/H
    for q in OLH:
        U=linha(q['U']); Q=linha(q['Q']); M=U*(1-k)+Q*k; up=[(x,y-.0022) for x,y in U]
        if k>.8: p=up+q['fim']
        else: p=up+list(map(tuple,M[::-1]))
        a=pol(p,2.4 if k>.8 else 1.2)[...,None]; y0=min(u[1] for u in up); y1=max(v[1] for v in q['fim']); t=np.clip((yy-y0)/(y1-y0),0,1); t=(t*t*(3-2*t))[...,None]; o=o*(1-a)+(((somb*1.05) if N=='jovem' else (somb*.35+pele*.55))*(1-t)+(pele*.95)*t)*a
        o=traco(o,list(map(tuple,U[::13])),.0016,(40,30,58),.6); o=traco(o,list(map(tuple,M[::13])),.0075 if k>.8 else .0088)
        if k>.8: o=traco(o,[(x,y+.0036) for x,y in M[::13]][1:],.0013,(44,34,62),.5)
    return o
def lagr(im,f=1):
    for q in OLH: im=traco(im,[(x,y-.0024) for x,y in q['Q']],.0026,(250,250,248),.8*f)
    return im
def desce(im,f=1):
    x,y=OLH[1]['Q'][2]; return cor(im,[(x-.0035,y+.012),(x,y+.004),(x+.0035,y+.012),(x+.0042,y+.024),(x,y+.029),(x-.0042,y+.024)],(250,246,240),.42*f,1.6)
def sorr(im,k): # olho fechado sorrindo: arco para cima
    im=palp(im,.95); return im
x=K; mv=lambda p,rx,ry,dx,dy:(*p,rx,ry,dx,dy)
calmo=[mv(x['bi'],.036,.012,-.001,-.0035),mv(x['bd'],.036,.012,.001,-.0035)]
triste=[mv(x['bi'],.036,.016,0,-.0098),mv(x['bd'],.036,.016,0,-.0098),mv(x['be'],.03,.012,0,.003),mv(x['bf'],.03,.012,0,.004)]
alto=[mv(x['bi'],.045,.014,0,-.006),mv(x['bd'],.045,.014,0,-.006),mv(x['be'],.045,.012,0,-.006),mv(x['bf'],.045,.012,0,-.006)]
S=-.0036; lim=tira(base,K['ruga'],4) if K['ruga'] else base; m=1 if N=='jovem' else .9
F=[warp(boca(lim,0,1.1,S),calmo),warp(boca(lim,.0062*m,1.0,S*.8),calmo),warp(boca(lim,.0115*m,.92,S*.8),calmo),palp(warp(boca(lim,0,1.1,S),calmo),.95),warp(palp(boca(lim,.0165*m,1.12,S*1.5),.95),alto),
 lagr(warp(boca(lim,0,.92,.0022),triste)),lagr(warp(boca(lim,.0078*m,.8,.0012),triste)),warp(palp(boca(lim,0,.92,.0022),.95),triste)]
if N=='menino': F[6]=desce(F[6]); F[7]=desce(F[7])
from PIL import Image
w,h=570,int(round((by-ay)*570/(bx-ax))); F2=[cv2.resize(v,(w,h),interpolation=cv2.INTER_AREA).clip(0,255) for v in F]; A=np.vstack([np.hstack(F2[:4]),np.hstack(F2[4:])]).astype('uint8'); Image.fromarray(A[...,::-1]).save('/home/user/cria-da-base/ferreiro/cena/arte/'+{'jovem':'bran-jovem','menino':'edric-menino'}[N]+'-expressoes.webp',quality=90); cv2.imwrite('x_'+N+'.png',cv2.resize(A,None,fx=.7,fy=.7,interpolation=cv2.INTER_AREA)); print(ax/W,ay/H,bx/W,by/H)
