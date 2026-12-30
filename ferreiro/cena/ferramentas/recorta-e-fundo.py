import numpy as np,cv2
W,H=941,1672
def L(n): return cv2.imread(n+'.png').astype('float32')
def pol(P,bl):
    m=np.zeros((H,W),'float32'); cv2.fillPoly(m,[np.array([[x*W,y*H] for x,y in P],'int32')],1.); return cv2.GaussianBlur(m,(0,0),bl)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); lum=lambda im:im@np.array([.2,.4,.4],'float32')
# ---- recortes
def salva(n,a): cv2.imwrite(n+'_m.png',cv2.GaussianBlur(a.astype('float32'),(0,0),.7).clip(0,1)*255)
Y=np.linspace(0,1,H)[:,None].astype('float32')
im=L('frentem'); a0=cv2.imread('frentem_a.png',0)/255.
h=pol([(.05,.21),(.16,.16),(.3,.065),(.4,.035),(.56,.05),(.72,.12),(.86,.24),(.885,.36),(.8,.4),(.6,.5),(.2,.5),(.12,.42),(.088,.34),(.088,.235)],5); s=pol([(.3,.15),(.45,.08),(.6,.09),(.71,.17),(.73,.28),(.73,.36),(.86,.375),(1,.42),(1,1),(0,1),(0,.44),(.06,.41),(.2,.4),(.21,.3),(.23,.21)],4)
fm=np.maximum(s,h*(1-ss(17,33,lum(im)))); fm=np.maximum(fm,pol([(0,.38),(.2,.36),(.25,.46),(0,.5)],8)*ss(.5,.85,a0)); fm=np.maximum(fm,pol([(.8,.34),(1,.36),(1,.46),(.8,.46)],8)*ss(.5,.85,a0)); salva('frentem',fm)
im=L('frente'); h=pol([(.04,.34),(.07,.2),(.12,.12),(.26,.075),(.4,.035),(.56,.045),(.74,.11),(.845,.2),(.86,.29),(.915,.33),(.86,.37),(.6,.5),(.2,.5),(.15,.42),(.14,.368),(.05,.352)],5); s=pol([(.27,.16),(.4,.08),(.6,.08),(.71,.15),(.75,.25),(.76,.35),(.84,.375),(1,.405),(1,1),(0,1),(0,.46),(.08,.415),(.18,.4),(.23,.3),(.24,.22)],4); r=ss(60,130,im[...,2])*ss(70,20,im[...,0])
fr=np.maximum(s,h*(1-ss(18+14*ss(.1,.2,Y),30+22*ss(.1,.2,Y),lum(im)))); salva('frente',fr)
pt=cv2.imread('porta_a.png',0)/255.; pt=np.maximum(ss(.25,.8,pt),pol([(0,.6),(.3,.56),(.95,.5),(1,.5),(1,1),(0,1)],8)); salva('porta',pt)
im=L('perfil'); g=im[...,:2].max(2); mx=im.max(2); s=pol([(0,.1),(.12,.07),(.35,.045),(.55,.05),(.75,.11),(.85,.17),(.83,.31),(.87,.39),(.82,.565),(.62,.56),(.7,.64),(.9,.72),(1,.84),(1,1),(0,1)],3); s0=pol([(-.1,-.1),(.35,-.02),(.6,.03),(.92,.12),(1.02,.27),(.97,.42),(.88,.5),(.86,.57),(.8,.62),(1.1,.8),(1.1,1.1),(-.1,1.1)],4); d=ss(2.5,8,np.maximum(g,mx*.3)); d=cv2.morphologyEx(d.astype('float32'),cv2.MORPH_CLOSE,np.ones((9,9))); salva('perfil',np.maximum(s,s0*d))
# ---- céu limpo
def limpa(im,a,ex=None):
    m=(cv2.dilate(a.astype('float32'),np.ones((25,25)))>.06); m=m|(ex>.2) if ex is not None else m; k=6; sm=cv2.resize(im,(W//k,H//k),interpolation=cv2.INTER_AREA).astype('uint8'); mm=cv2.dilate(cv2.resize(m.astype('uint8'),(W//k,H//k)),np.ones((3,3))); f=cv2.inpaint(sm,mm,7,cv2.INPAINT_TELEA); f=cv2.resize(cv2.GaussianBlur(f,(0,0),2.2),(W,H),interpolation=cv2.INTER_CUBIC).astype('float32'); w=cv2.GaussianBlur(m.astype('float32'),(0,0),9)[...,None].clip(0,1); w=np.maximum(w,m[...,None]*1.); return im*(1-w)+f*w
fre=L('frente'); ru=pol([(-.05,.29),(.16,.33),(.16,.5),(-.05,.5)],2)+pol([(.84,.02),(1.05,.02),(1.05,.5),(.8,.5)],2)+pol([(.8,.05),(.92,.05),(.92,.1),(.8,.1)],2); ceu=limpa(fre,fr,ru)
mir=ceu[:,::-1]; k=ss(.44,.6,np.linspace(0,1,W)[None,:].astype('float32'))[...,None]; ceu=ceu*(1-k)+mir*k*.86
def vila(b,y0,x0,x1,esc,sem,cor=(26,14,24)):
    S=2; o=np.zeros((H*S,W*S,4),'float32'); rg=np.random.default_rng(sem); jan=np.zeros((H*S,W*S),'float32')
    for camada,(dy,k,c) in enumerate([(-.012,.7,(44,26,48)),(0,1,cor)]):
        x=x0*W-60
        while x<x1*W+40:
            w=rg.uniform(70,130)*esc*k; hh=rg.uniform(50,105)*esc*k; t=rg.uniform(45,80)*esc*k; y=(y0+dy)*H; P=np.array([[x,y+900],[x,y-hh],[x-8*esc,y-hh+4],[x+w*.5,y-hh-t],[x+w+8*esc,y-hh+4],[x+w,y-hh],[x+w,y+900]])*S; cv2.fillPoly(o,[P.astype('int32')],(*c,1.)); 
            if rg.random()<.6: cx=x+w*rg.uniform(.6,.8); cv2.rectangle(o,(int(cx*S),int((y-hh-t*.95)*S)),(int((cx+10*esc*k)*S),int((y-hh)*S)),(*c,1.),-1)
            if camada:
                for q in range(rg.integers(1,3)):
                    wx=x+w*rg.uniform(.15,.7); wy=y-hh*rg.uniform(.35,.8); cv2.rectangle(jan,(int(wx*S),int(wy*S)),(int((wx+9*esc)*S),int((wy+14*esc)*S)),1.,-1)
            x+=w*rg.uniform(.75,1.02)
    o=cv2.resize(o,(W,H),interpolation=cv2.INTER_AREA); jan=cv2.resize(jan,(W,H),interpolation=cv2.INTER_AREA); a=o[...,3:]; b=b*(1-a)+o[...,:3]*(1 if a.max()<=1 else 1); b=b+jan[...,None]*np.array([70,165,255.]); return b+cv2.GaussianBlur(jan,(0,0),9)[...,None]*np.array([30,90,190.])
def fim(n,b,bl): b=cv2.GaussianBlur(b.astype('float32'),(0,0),bl); b=b+np.random.default_rng(1).normal(0,1.6,b.shape[:2])[...,None]; cv2.imwrite(n,b.clip(0,255))
A=vila(ceu,.47,0,1,1.5,5); fim('b_aldeia.png',A,1.6)
po=L('porta'); B=limpa(po,pt,pol([(-.05,.33),(.09,.33),(.12,.5),(-.05,.5)],2)); esq=pol([(-.1,.2),(.335,.2),(.335,1),(-.1,1)],2)[...,None]; B=B*(1-esq)+vila(B,.455,0,.34,1.0,9)*esq; fim('b_porta.png',B,.8)
pd=po[0:int(.42*H),int(.42*W):]; m2=limpa(po,pt)[0:int(.42*H),int(.40*W):]; D=cv2.resize(m2,(int(W*1.1),H)); C=vila(cv2.resize(ceu[:int(.6*H)],(W,H)),.62,0,1,2.2,3); C=cv2.GaussianBlur(C,(0,0),7); D=cv2.GaussianBlur(D,(0,0),5); x=int(.56*W); edge=ss(x-14,x+14,np.arange(W)[None,:].astype('float32'))[...,None]; C=C*(1-edge)+D[:,:W]*edge*.8; fim('b_perfil.png',C,1)
# ---- prova
V=[]
for n,b in [('porta','b_porta'),('perfil','b_perfil'),('frentem','b_aldeia'),('frente','b_aldeia')]:
    f=L(n); a=cv2.imread(n+'_m.png',0)[...,None]/255.
    if n=='frentem': f=np.clip(f*np.array([1.0,1.14,1.12]),0,255)
    V.append(f*a+L(b)*(1-a))
cv2.imwrite('rec.png',cv2.resize(np.hstack(V),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)); cv2.imwrite('fun.png',cv2.resize(np.hstack([L('b_porta'),L('b_perfil'),L('b_aldeia')]),None,fx=.4,fy=.4))
