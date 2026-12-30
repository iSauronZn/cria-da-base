import cv2,numpy as np
B=cv2.imread('frente2.png').astype('float32'); H,W=B.shape[:2]; X0,X1,Y0,Y1=.33,.71,.235,.452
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
base=cr(B).copy(); ruga=[[(.468,.25),(.5,.272),(.503,.29),(.491,.3),(.4885,.2935),(.4905,.285),(.479,.268)],[(.514,.262),(.543,.25),(.5405,.27),(.5285,.287),(.5265,.296),(.52,.299),(.514,.28)]]
pele=B[int(.345*H),int(.58*W)]; somb=B[int(.34*H),int(.485*W)]
# boca limpa
bocap=[[(.45,.385),(.51,.3835),(.58,.386),(.58,.3975),(.545,.3985),(.51,.3985),(.45,.3985)],[(.48,.402),(.548,.402),(.548,.41),(.52,.413),(.497,.413),(.48,.408)]]
def boca(im,ab,sor=0,larg=1,dentes=1):
    im=tira(im,bocap,6); c=.514; w=.058*larg; yt=.3925; s=-.0045*sor; T=[(c-w,yt+.002+s),(c-w*.45,yt-.0012),(c,yt-.0004),(c+w*.45,yt-.0014),(c+w,yt+.0015+s)]; L=linha(T)
    if ab: B2=linha([(c-w,yt+.002+s),(c-w*.6,yt+ab*.75),(c,yt+ab),(c+w*.6,yt+ab*.75),(c+w,yt+.0015+s)]); P=list(map(tuple,L))+list(map(tuple,B2[::-1])); im=cor(im,P,(16,9,24)); 
    if ab and dentes: D=[(x,min(y+.0042,y+ab*.42)) for x,y in L[7:-7]]; im=cor(im,list(map(tuple,L[7:-7]))+D[::-1],(98,106,116))
    if ab>.009: im=cor(im,[(c-w*.4,yt+ab*.97),(c-w*.2,yt+ab*.72),(c+w*.25,yt+ab*.72),(c+w*.42,yt+ab*.97)],(40,34,78),1,2)
    im=cor(im,[(c-w*.85,yt+.0005+s*.8),(c-w*.3,yt-.0042),(c,yt-.003),(c+w*.3,yt-.0042),(c+w*.85,yt+.0005+s*.8),(c,yt)],somb,.75); im=traco(im,T,.0052); 
    if ab: im=traco(im,[(c-w*.72,yt+ab*.66),(c,yt+ab*1.0),(c+w*.72,yt+ab*.66)],.0036)
    y=yt+ab*.96+.0118; im=cor(im,[(c-.026,y),(c,y+.0012),(c+.027,y-.0002),(c+.012,y+.0052),(c-.012,y+.0052)],somb,.85); return traco(im,[(c-.02,y),(c,y+.0005),(c+.021,y-.0002)],.0028)
def lagr(im,f=1):
    for q in [[(.408,.3055),(.42,.3068),(.434,.3062),(.443,.3045)],[(.575,.3035),(.59,.3042),(.605,.3042),(.62,.303)]]: im=traco(im,q,.0021,(205,200,192),.85*f)
    return im
sob=[(.476,.290,.036,.017,0,-.0085),(.537,.290,.036,.013,-.001,-.0115),(.405,.287,.028,.012,0,.0035),(.625,.281,.028,.012,0,.006)]
def piscar(im,k):
    """olho fechado: pele contínua (sombra da sobrancelha que clareia até a bochecha), dobra fina e cílios em arco"""
    o=im.copy(); xx=XX/W; yy=YY/H
    olhos=[dict(p=[(.4015,.2955),(.43,.2962),(.45,.2985),(.463,.3035),(.468,.3065),(.45,.3085),(.425,.3098),(.4015,.31)],y0=.2965,y1=.3115,dob=[(.4015,.2975),(.43,.2978),(.462,.3035)],cil=[(.4015,.3058),(.415,.3076),(.436,.3079),(.4665,.3056)],fio=[]),
           dict(p=[(.556,.3045),(.566,.3),(.585,.2965),(.61,.2945),(.641,.2925),(.6415,.3015),(.625,.3055),(.6,.3075),(.575,.307)],y0=.2955,y1=.309,dob=[(.562,.3022),(.588,.2968),(.6405,.2935)],cil=[(.558,.3045),(.58,.3066),(.61,.3062),(.6415,.3015)],fio=[])]
    for q in olhos:
        a=pol(q['p'],3.2); t=np.clip((yy-q['y0'])/(q['y1']-q['y0']),0,1); t=(t*t*(3-2*t))[...,None]; tom=(somb*1.04)*(1-t)+(pele*.93)*t; o=o*(1-a[...,None])+tom*a[...,None]
        o=traco(o,q['dob'],.0017,(26,18,34),.75); o=traco(o,q['cil'],.0072); o=traco(o,[(x,y+.0034) for x,y in q['cil'][1:]],.0013,(30,22,44),.55)
    o=traco(o,[(.6035,.279),(.6012,.293),(.6002,.304),(.6045,.319)],.0036)
    borda=((im.max(2)<46)&(xx<.4018)&(yy>.292)&(yy<.314)).astype('float32'); borda=np.maximum(borda,(xx<.3995).astype('float32')); borda=cv2.GaussianBlur(borda,(0,0),.8)[...,None]; o=o*(1-borda)+im*borda; return o
E={}
E['serio']=base
E['emoc']=lagr(warp(boca(tira(base,ruga),0,1.15),sob+[(.42,.2965,.024,.004,0,-.0012),(.605,.293,.024,.004,0,-.0012)]))
E['emocfala']=lagr(warp(boca(tira(base,ruga),.0085,.9),sob))
E['emocpisca']=warp(piscar(boca(tira(base,ruga),0,1.15),.8),sob)
ch=[(.474,.289,.036,.016,0,-.0065),(.535,.289,.034,.011,0,-.0085),(.415,.287,.03,.011,0,-.0045),(.61,.283,.03,.011,0,-.0045),(.42,.298,.03,.0035,0,-.0022),(.602,.295,.032,.0035,0,-.0022)]
E['choque']=lagr(warp(boca(tira(base,ruga),.013,-.25,.8),ch),.8)
E['pisca']=piscar(base,.96)
F=[E['pisca'],E['emoc'],lagr(warp(boca(tira(base,ruga),.0055,1.0),sob)),lagr(warp(boca(tira(base,ruga),.0105,.6,.9),sob)),E['emocpisca'],E['choque'],lagr(warp(boca(tira(base,ruga),0,-.9,.92),ch),1),warp(piscar(boca(tira(base,ruga),0,-.9,.92),.9),ch)]
if __name__=='__main__':
    from PIL import Image
    w,h=570,580; F2=[cv2.resize(v,(w,h),interpolation=cv2.INTER_AREA).clip(0,255) for v in F]; A=np.vstack([np.hstack(F2[:4]),np.hstack(F2[4:])]).astype('uint8'); Image.fromarray(A[...,::-1]).save('/home/user/cria-da-base/ferreiro/cena/arte/bran-expressoes.webp',quality=90); cv2.imwrite('expr.png',np.clip(cv2.resize(A,None,fx=.8,fy=.8,interpolation=cv2.INTER_AREA)*1.9,0,255)); Z=np.hstack([cv2.resize(np.clip(v[int(.15*v.shape[0]):int(.52*v.shape[0])]*1.8,0,255),None,fx=.9,fy=.9) for v in (F[0],F[4],F[7])]); cv2.imwrite('zoom.png',Z); print(ax/W,bx/W,ay/H,by/H)
