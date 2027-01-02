# expressões do Bran velho (mesma ordem do adulto): 1 piscando, 2 comovido, 3 e 4 falando, 5 comovido piscando, 6 choque, 7 triste, 8 triste piscando
import re,numpy as np,cv2
s=open('expr.py').read(); i=s.index("base=cr(B).copy()"); s=s[:i].replace("frente2.png","vnu2.png").replace("X0,X1,Y0,Y1=.33,.71,.235,.452","X0,X1,Y0,Y1=.33,.71,.255,.455"); exec(s)
base=cr(B).copy(); pele=B[int(.33*H),int(.42*W)]; somb=B[int(.303*H),int(.55*W)]; print(pele,somb,H,W)
yt=.4068; c=.516; w=.064
T=[(.452,.4115),(.485,.4075),(.516,.4068),(.547,.4072),(.581,.4118)]
def boca(im,ab):
    if not ab: return im
    im=warp(im,[(.516,.432,.075,.020,0,ab*1.15),(.49,.418,.05,.012,0,ab*.35),(.545,.418,.05,.012,0,ab*.35)]); L=linha(T)[5:-5]; x0,x1=L[0][0],L[-1][0]
    inf=[(x,y+ab*np.sin(np.pi*(x-x0)/(x1-x0))**.55) for x,y in L]; vm=list(map(tuple,L)); im=cor(im,vm+inf[::-1],(26,16,34)); D=[(x,min(y+.0036,y+.45*(q[1]-y))) for (x,y),q in zip(vm[6:-6],inf[6:-6])]; im=cor(im,vm[6:-6]+D[::-1],(128,136,146),.9)
    im=traco(im,vm[::5],.005); return traco(im,inf[4:-4:5],.0034)
OL=[dict(p=[(.387,.2945),(.41,.2925),(.435,.2945),(.4585,.302),(.452,.3068),(.42,.3085),(.387,.3072)],y0=.293,y1=.308,cil=[(.387,.3035),(.405,.3055),(.43,.3056),(.4585,.3035)],dob=[(.388,.2955),(.415,.2938),(.44,.297)]),
    dict(p=[(.570,.3035),(.585,.2965),(.61,.292),(.635,.292),(.659,.295),(.659,.302),(.63,.3075),(.6,.3075)],y0=.292,y1=.308,cil=[(.570,.3045),(.59,.3058),(.62,.3055),(.657,.3012)],dob=[(.586,.298),(.61,.2938),(.648,.2948)])]
def pisc(im):
    o=im.copy(); yy=YY/H; xx=XX/W
    for q in OL:
        a=pol(q['p'],2.6)[...,None]; t=np.clip((yy-q['y0'])/(q['y1']-q['y0']),0,1); t=(t*t*(3-2*t))[...,None]; o=o*(1-a)+((somb*.55+pele*.32)*(1-t)+pele*.93*t)*a
        o=traco(o,q['dob'],.0017,(26,18,34),.7); o=traco(o,q['cil'],.0072); o=traco(o,[(x,y+.0034) for x,y in q['cil'][1:]],.0013,(30,22,44),.5)
    esc=((im.max(2)<44)&(((xx<.392)&(yy>.2985)&(yy<.312))|((xx>.649)&(yy<.312)))).astype('float32'); esc=cv2.GaussianBlur(esc,(0,0),.8)[...,None]; return o*(1-esc)+im*esc
def lagr(im,f=1):
    for q in [[(.40,.3035),(.42,.3045),(.443,.303)],[(.588,.3035),(.61,.3045),(.633,.303)]]: im=traco(im,q,.0024,(222,216,206),.85*f)
    return im
def gota(im):
    x,y=.6115,.306; im=traco(im,[(x,y),(x+.0005,y+.012),(x-.0004,y+.026)],.0024,(214,204,200),.55); return cor(im,[(x-.0016,y+.0245),(x,y+.0215),(x+.0016,y+.0245),(x+.0012,y+.0275),(x-.0012,y+.0275)],(240,232,226),.7,.9)
em=[(.476,.283,.036,.014,0,-.0065),(.54,.284,.036,.013,0,-.0075),(.38,.279,.03,.012,0,.003),(.65,.277,.03,.012,0,.004)]
F=[pisc(base),lagr(warp(base,em)),lagr(warp(boca(base,.0065),em)),lagr(warp(boca(base,.0098),em)),warp(pisc(base),em),lagr(warp(boca(base,.009),em)),gota(lagr(warp(base,em))),gota(warp(pisc(base),em))]
from PIL import Image
a=570; h=int(round((by-ay)*a/(bx-ax))); F2=[cv2.resize(v,(a,h),interpolation=cv2.INTER_AREA).clip(0,255) for v in F]; A=np.vstack([np.hstack(F2[:4]),np.hstack(F2[4:])]).astype('uint8'); Image.fromarray(A[...,::-1]).save('/home/user/cria-da-base/ferreiro/cena/arte/bran-velho-expressoes.webp',quality=90); cv2.imwrite('x_v.png',cv2.resize(A,None,fx=.8,fy=.8,interpolation=cv2.INTER_AREA)); print(ax/W,ay/H,bx/W,by/H)
