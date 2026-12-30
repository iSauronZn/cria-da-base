import cv2,numpy as np
B=cv2.imread('edric2.png').astype('float32'); H,W=B.shape[:2]; X0,X1,Y0,Y1=.325,.705,.255,.475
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
base=cr(B).copy(); pele=B[int(.36*H),int(.56*W)]; somb=B[int(.36*H),int(.49*W)]
bocap=[[(.45,.4155),(.51,.4155),(.58,.4155),(.58,.429),(.45,.429)],[(.48,.434),(.546,.434),(.546,.4428),(.48,.4428)]]
def boca(im,ab,larg=1,cv=0,dentes=1):
    im=tira(im,bocap,6); c=.513; w=.058*larg; yt=.4243; T=[(c-w,yt+.0012+cv),(c-w*.45,yt-.0008),(c,yt),(c+w*.45,yt-.001),(c+w,yt+.0006+cv)]; L=linha(T); vm=(lambda p:list(map(tuple,p)))
    if ab: B2=linha([(c-w,yt+.0012+cv),(c-w*.6,yt+ab*.78),(c,yt+ab),(c+w*.6,yt+ab*.78),(c+w,yt+.0006+cv)]); im=cor(im,vm(L)+vm(B2[::-1]),(24,14,34))
    if ab and dentes: D=[(x,min(y+.0046,y+ab*.4)) for x,y in L[7:-7]]; im=cor(im,vm(L[7:-7])+D[::-1],(176,186,198))
    if ab>.017: D=[(x,yt+ab*.97-.0035*np.sin(np.pi*k/10)) for k,x in enumerate(np.linspace(c-w*.34,c+w*.34,11))]; im=cor(im,D+[(c+w*.34,yt+ab*.93),(c,yt+ab),(c-w*.34,yt+ab*.93)],(150,160,174))
    elif ab>.008: im=cor(im,[(c-w*.4,yt+ab*.97),(c-w*.2,yt+ab*.72),(c+w*.25,yt+ab*.72),(c+w*.42,yt+ab*.97)],(66,56,122),1,2)
    im=cor(im,[(c-w*.85,yt+cv*.8),(c-w*.3,yt-.0046),(c,yt-.0036),(c+w*.3,yt-.0046),(c+w*.85,yt+cv*.8),(c,yt)],somb,.8); im=traco(im,T,.0052)
    if ab: im=traco(im,[(c-w*.72,yt+ab*.68),(c,yt+ab),(c+w*.72,yt+ab*.68)],.0036)
    y=yt+ab*.96+.0123; im=cor(im,[(c-.027,y),(c,y+.001),(c+.027,y-.0002),(c+.013,y+.005),(c-.013,y+.005)],somb,.85); return traco(im,[(c-.021,y),(c,y),(c+.021,y-.0002)],.0024)
OLH=[dict(U=[(.3435,.3035),(.37,.3015),(.40,.3025),(.4325,.3075)],Q=[(.3435,.3115),(.365,.319),(.395,.3207),(.4325,.3178)],fim=[(.4325,.32),(.4,.3228),(.375,.3238),(.352,.319),(.3435,.3135)]),dict(U=[(.566,.3115),(.592,.301),(.635,.2975),(.672,.3005)],Q=[(.566,.3135),(.595,.3172),(.636,.3178),(.672,.3055)],fim=[(.672,.308),(.655,.317),(.632,.3205),(.6,.3195),(.572,.317)])]
def palp(im,k):
    o=im.copy(); yy=YY/H
    for q in OLH:
        U=linha(q['U']); Q=linha(q['Q']); M=U*(1-k)+Q*k; up=[(x,y-.0022) for x,y in U]
        if k>.8: p=up+q['fim']
        else: p=up+list(map(tuple,M[::-1]))
        a=pol(p,2.4 if k>.8 else 1.2)[...,None]; y0=min(u[1] for u in up); t=np.clip((yy-y0)/(.3235-y0),0,1); t=(t*t*(3-2*t))[...,None]; o=o*(1-a)+((somb*1.05)*(1-t)+(pele*.95)*t)*a
        o=traco(o,list(map(tuple,U[::13])),.0016,(40,30,58),.6); o=traco(o,list(map(tuple,M[::13])),.0075 if k>.8 else .0088)
        if k>.8: o=traco(o,[(x,y+.0036) for x,y in M[::13]][1:],.0013,(44,34,62),.5)
    return o
def lagr(im,f=1):
    for q in [[(.36,.3155),(.375,.3178),(.4,.3188),(.425,.3172)],[(.585,.3148),(.6,.3158),(.625,.316),(.65,.3118)]]: im=traco(im,q,.0024,(250,250,248),.8*f)
    return im
cima=[(.47,.292,.042,.014,0,-.0065),(.555,.291,.042,.014,0,-.0065),(.375,.285,.045,.012,0,-.006),(.63,.282,.045,.012,0,-.006),(.39,.302,.04,.0042,0,-.0026),(.62,.300,.045,.0042,0,-.0026)]
triste=[(.462,.293,.036,.016,0,-.0105),(.553,.292,.036,.016,0,-.0105),(.36,.285,.03,.012,0,.003),(.655,.28,.03,.012,0,.004)]
raiva=[(.465,.293,.036,.013,.002,.0055),(.55,.292,.036,.013,-.002,.0055),(.36,.284,.03,.012,0,-.003),(.655,.279,.03,.012,0,-.003)]
F=[warp(boca(base,.0065,.72),cima),lagr(warp(boca(base,.0075,.74,.0006),triste)),palp(base,.95),boca(base,.0058,.95),boca(base,.0115,.84),palp(base,.3),warp(boca(base,.0245,.86),raiva),warp(boca(base,.0125,.95),raiva)]
if __name__=='__main__':
    from PIL import Image
    w,h=570,int(round((by-ay)*570/(bx-ax))); F2=[cv2.resize(v,(w,h),interpolation=cv2.INTER_AREA).clip(0,255) for v in F]; A=np.vstack([np.hstack(F2[:4]),np.hstack(F2[4:])]).astype('uint8'); Image.fromarray(A[...,::-1]).save('/home/user/cria-da-base/ferreiro/cena/arte/edric-expressoes.webp',quality=90); cv2.imwrite('expre.png',cv2.resize(A,None,fx=.8,fy=.8,interpolation=cv2.INTER_AREA)); print(ax/W,ay/H,bx/W,by/H)
