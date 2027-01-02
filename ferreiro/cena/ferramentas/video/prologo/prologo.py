"""video do prologo: python3 prologo.py foto t0 t1.. | python3 prologo.py parte total saida"""
import sys,subprocess;sys.path.insert(0,'../vt')
import motor as m
from motor import *
import quad as q0
import os
def antigo(*a,**k):
    d=os.getcwd();os.chdir('../vt')
    try: return q0.quadro(*a,**k)
    finally: os.chdir(d)
CAPA1=[(400,820,110,200,9,4,.020,3.0,0),(650,830,110,200,9,4,.020,3.2,2),(520,470,110,70,3,1,.05,4,0)]
def c1(t,a,u):
    q=Q('c1',t,512,mix(760,730,sv(u)),mix(1010,800,sv(u)),.16*u,10*(u-.5),hor=640,jan=[(806,40,962,600)]);q.fundo()
    resp=lambda A,v,p,py:(lambda x,y:(x+A*np.sin(t*v+p),y+(py-y)*.006*np.sin(t*v*1.3+p)))
    q.camada(masc('c1','gs',[(0,420),(310,420),(310,600),(150,640),(0,650)]),.35,resp(2.5,2.3,0,720)).camada(masc('c1','gs2',[(690,420),(1024,420),(1024,690),(930,700),(925,835),(850,835),(850,790),(690,640)]),.35,resp(2.5,2.1,2,820))
    q.camada(masc('c1','b',[(345,380),(640,380),(650,640),(655,740),(745,860),(745,1060),(292,1060),(292,880),(345,740)]),.5,lambda x,y:onda(x,y+(1020-y)*.006*np.sin(t*2.2),t,CAPA1))
    pa=8*sv(u);q.camada(masc('c1','gi',[(0,650),(150,640),(345,640),(345,1340),(0,1340)]),.85,lambda x,y:(x-pa+3*np.sin(t*2+1),y+(1310-y)*.007*np.sin(t*2.6))).camada(masc('c1','gi2',[(655,645),(690,650),(840,785),(895,845),(925,720),(1024,690),(1024,1450),(655,1450)]),.9,lambda x,y:(x+pa+3*np.sin(t*2.2),y+(1430-y)*.007*np.sin(t*2.4+1)));return final(q.o,t,1.1)
def olhos(t,a,u):
    q=Q('c3',t,525,620,mix(600,540,u),0,hor=1500);q.fundo(0,nevoa=0,mexe=lambda x,y:pisca(x,y,0));return final(q.o,t,.7)
def riscos(o,t,f,cx=.5,cy=.5,ang=None):
    """linhas de velocidade: finas, trocam a cada dois quadros"""
    g=np.random.default_rng(int(t*12)+5)
    if ang is not None:
        T=np.zeros(HH,'float32')
        for y in g.integers(0,HH,46): T[y:y+int(g.integers(1,7))]=g.uniform(.25,.8)
        b=T[:,None]*np.clip(np.sin(xx*.0021+g.uniform()*6)*.6+.6,0,1);r=np.abs(yy/HH-.5)*2;k=np.clip(r*1.7-.25,0,1)
    else:
        T=np.zeros(1440,'float32')
        for q in g.integers(0,1436,70): T[q:q+int(g.integers(1,4))]=g.uniform(.25,.8)
        an=(np.arctan2(yy-cy*HH,xx-cx*W)/np.pi*.5+.5)*1439;b=T[an.astype('int32')];r=np.hypot((xx-cx*W)/W,(yy-cy*HH)/HH);k=np.clip((r-.42)*4,0,1)
    return o*(1-f*.35*k)[...,None]+(b*k*f*150)[...,None]*np.array([.6,.8,1],'float32')
TG=(.58,.52,.72);TB=(.78,.78,.98)
def fundoc1(t,cx,cy,w,bor,**k):
    q=Q('c1',t,cx,cy,w,hor=640,jan=[(806,40,962,600)],**k);q.fundo();kx=int(bor)|1
    if bor: q.o=cv2.blur(q.o,(kx,max(1,kx//6)))
    return q
def guarda(t,a,u):
    q=fundoc1(t,mix(560,470,u),790,700,90,treme=3);px=mix(290,520,1-(1-u)**2);q.pose('fD2',px,1180,mix(1.0,1.22,u),(330,840),ang=-.03,tinta=TG,rastro=mix(15,1,u),sombra=230,fn=lambda x,y:onda(x,y,t*3,[(300,520,120,120,5,3,.03,5,0)]));return final(riscos(q.o,t,.9,ang=1),t,1)
def golpe(t,a,u):
    # 1 puxa, 2 gira, 3 acaba: poses em dois e tres quadros, como anime
    k=0 if a<.50 else 1 if a<.625 else 2;n=('fC1','fC2','fC3')[k];an=((250,930),(260,935),(340,935))[k];q=fundoc1(t,512,790,(mix(800,745,lim(a/.5)),700,690)[k],0 if k==0 else 60,treme=(0,7,9)[k]);onde=((215,760,120,200,10,5,.02,5,0),(90,600,110,200,13,8,.02,6,1),(380,600,90,160,9,5,.02,6,2))
    q.pose(n,505+(-8*lim(a/.5) if k==0 else 0),1230,1.02,an,tinta=TB,sombra=300,rastro=(0,9,0)[k],fn=lambda x,y:onda(x,y+(930-y)*(.01*lim(a/.5) if k==0 else 0),t,onde))
    if k:
        v=lim((a-.5)/.2);x,y=q.proj(.5);dx,dy=(x-515)/400,(y-745)/150;r=np.sqrt(dx*dx+dy*dy);an=np.arctan2(dy,dx);fim=mix(-2.9,.55,v);w=np.clip(1-abs(r-1)/.13,0,1)*np.clip((an+3.05)/.2,0,1)*(an<fim)*np.clip(1-(fim-an)/2.6,0,1);q.o=q.o+(w**1.3*235*(1-.5*lim((a-.72)/.2)))[...,None]*np.array([.82,.92,1],'float32')
    o=final(riscos(q.o,t,.25 if k==0 else .9),t,1);return o
GOLP=[(300,660,130,90,14,9,.016,3,0),(760,770,120,100,14,9,.016,3.3,1),(520,500,120,50,5,2,.04,4,0),(640,860,90,70,8,5,.03,3,2)]
def impacto(t,a,u):
    e=1-np.exp(-a*1.5);e=e/(1-np.exp(-1.5*2.9));tl=t*.45;q=Q('c2',t,512,mix(770,750,u),mix(900,975,e),.05*e,ang=mix(.03,-.012,e),treme=7*np.exp(-a*4),hor=640,jan=[(806,40,962,600)])
    def vent(x,y): w=np.exp(-((x-930)/130)**2-((y-580)/140)**2);return x-w*18*e,y-w*-14*e
    q.fundo(mexe=vent)
    def voa(vx,vy,gi,px,py): return lambda x,y:(lambda X,Y:(X*np.cos(gi*e)-Y*np.sin(gi*e)+px,X*np.sin(gi*e)+Y*np.cos(gi*e)+py))(x-px-vx*e,y-py-vy*e)
    q.camada(masc('c2','ge',[(0,340),(200,340),(200,440),(345,560),(300,612),(200,600),(0,640)]),.3,voa(-34,-22,.10,120,480));q.camada(masc('c2','l1',[(185,80),(400,80),(400,130),(230,370),(185,350)]),.3,voa(14,-50,.5,298,220)).camada(masc('c2','l2',[(770,260),(925,420),(890,445),(770,300)]),.3,voa(40,-44,-.45,844,357)).camada(masc('c2','l6',[(25,630),(70,630),(140,820),(100,840)]),.4,voa(-30,30,.5,81,736))
    q.camada(masc('c2','b',[(140,440),(600,440),(640,560),(1024,700),(1024,800),(915,800),(910,900),(700,870),(745,1000),(640,1000),(520,930),(300,1080),(200,1075),(200,1020),(310,870),(140,860)]),.5,lambda x,y:onda(x,y+(1020-y)*.004*np.sin(t*2),t,GOLP))
    q.camada(masc('c2','l4',[(800,930),(960,825),(990,850),(830,980)]),.6,voa(46,-26,.6,896,900)).camada(masc('c2','l5',[(545,1085),(720,1030),(740,1050),(560,1115)]),.6,voa(26,34,-.4,643,1070)).camada(masc('c2','l3',[(380,1080),(430,1080),(790,1390),(760,1430),(380,1130)]),.9,voa(-30,70,.16,582,1255))
    q.camada(masc('c2','gi',[(0,880),(180,880),(190,1000),(345,1150),(460,1290),(440,1360),(340,1350),(0,1230)]),.85,voa(-60,44,-.09,150,1120)).camada(masc('c2','gd',[(590,1120),(700,1050),(790,1010),(930,870),(1024,870),(1024,1420),(900,1400),(640,1280)]),.9,voa(64,40,.10,900,1150))
    o=final(riscos(q.o,t,.5*np.exp(-a*3)),tl*2,1.5,vel=.5)
    if a<.22: o=o+(255-o)*(.95*(1-a/.22)**1.5)*np.array([.75,.88,1],'float32')
    return o
def cai(t,a,u):
    q=fundoc1(t,mix(520,560,u),800,660,40,treme=2)
    if a<.33: v=a/.33;q.pose('fD3',mix(430,500,v),1180,1.1,(175,830),ang=.05+.10*v,tinta=TG,rastro=9,sombra=200)
    else: v=lim((a-.33)/.2);b=6*np.exp(-max(0,a-.53)*9)*np.sin((a-.53)*50) if a>.53 else 0;q.pose('fD4',mix(530,570,v),mix(1110,1190,v*v)+b,1.12,(220,830),ang=.12*(1-v),tinta=TG,sombra=260)
    o=final(q.o,t,1.2);p=lim((a-.53)/.5)
    if a>.53: n=rw(fum,xx*.4+t*60,yy*.4);w=np.exp(-((xx/W-.55)/(.2+.3*p))**2-((yy/HH-.83)/.09)**2)*n*(1-p)*1.1;o=o*(1-w[...,None]*.6)+(w*95)[...,None]*np.array([.55,.7,1],'float32')
    return o
OL=((392,605,650),(654,605,650))
def pisca(x,y,b):
    if b<=.01: return x,y
    for cx,to,ba in OL:
        w=np.sqrt(np.clip(1-((x-cx)/88)**2,0,1));lo=to+(ba-to)*b*w;alt=to-70;k=(y>alt)&(y<lo)&(w>0);y=np.where(k,alt+(y-alt)*(to-alt)/np.maximum(lo-alt,1),y)
    return x,y
def bl(a,ts):
    b=0
    for s in ts: d=a-s;b=max(b,lim(d/.07) if d<.12 else lim(1-(d-.12)/.12)) if d>0 else b
    return b
CAB=[(150,520,150,260,7,3,.016,2.4,0),(880,560,150,260,7,3,.016,2.6,2),(520,130,260,110,4,3,.02,2.8,1),(450,560,26,90,3,0,.03,3,0),(700,520,26,90,3,0,.03,3.2,1)]
def rosto(n,t,b,res): return lambda x,y:onda(*(lambda X,Y:(X,Y))(*pisca(x,y-res*np.clip((y-250)/900,0,1),b)),t,CAB)
def cansado(t,a,u):
    q=Q('c3',t,mix(512,520,u),mix(790,740,u),mix(900,770,sv(u)),hor=1500);q.fundo(0,nevoa=0,mexe=rosto('c3',t,bl(a,(.75,1.0,2.25)),9*np.sin(t*3.1)));return final(q.o,t,.8,ganho=1.16)
def perde(t,a,u):
    p=lim((a-.35)/.9);bat=sum(np.exp(-max(0,a-s)*6)*(a>s) for s in(.35,1.15,1.75,2.2));z=mix(770,600,u**1.5);fn=rosto('c4',t,bl(a,(.1,)) if a<.35 else 0,7*np.sin(t*5))
    k=dict(cx=520,cy=mix(740,690,u),w=z-16*bat,treme=1+5*u*u+5*bat);q=Q('c3',t,hor=1500,**k);q.fundo(0,nevoa=0,mexe=fn);o=q.o
    if p>0:
        q2=Q('c4',t,hor=1500,**k);q2.fundo(0,nevoa=0,mexe=fn);x,y=q2.X,q2.Y;r=np.minimum(np.hypot(x-392,y-625),np.hypot(x-654,y-625))+60*rw(ruido,x*.8,y*.8);w=np.clip((p*p*1500-r)/90,0,1)[...,None];o=o*(1-w)+q2.o*w
        B=q2.o;g=np.clip(B[...,2]-B[...,0]-95,0,160)*(np.abs(y-780)<330)*(np.abs(x-520)<300);g=cv2.resize(cv2.GaussianBlur(cv2.resize(g.astype('float32'),(W//6,HH//6),interpolation=cv2.INTER_AREA),(0,0),5),(W,HH))*p;o=o+g[...,None]*np.array([.10,.18,1],'float32')*(.9+1.5*bat)
        f=rw(fum,x*.5+t*20,y*.5+t*120);f=np.clip(f*1.7-.55,0,1)*np.clip((abs(x-512)-170)/260,0,1)*p*.75;o=o*(1-f[...,None])
    return final(o,t,1.1,cor=(30,int(mix(120,45,p)),255),vel=mix(1,2.2,p),ganho=1.16)
J5=[(40,235,62,292),(190,235,220,300),(450,235,468,272),(585,230,610,275),(636,236,662,275),(846,208,872,265),(985,203,1012,265)]
CP5=[(330,980,200,230,13,6,.013,3.2,0),(250,1180,170,150,18,9,.013,3.6,1),(470,1230,130,120,11,6,.016,3.4,2),(500,690,110,60,4,2,.04,3.5,0)]
def aldeia(t,a,u):
    q=Q('c5',t,512,mix(740,700,u),mix(1000,900,sv(u)),.13*u,hor=330,jan=J5)
    def medo(x,y):
        dx=dy=0
        for i,(cx,cy) in enumerate(((180,420),(340,400),(492,410),(700,410),(868,440))): w=np.exp(-((x-cx)/62)**2-((y-cy)/95)**2);dx=dx+w*(2.2*np.sin(t*(21+i*2)+i)*np.clip((500-y)/170,0,1)+4*np.sin(t*1.7+i*2));dy=dy+w*(-5*u+1.2*np.sin(t*2.4+i))
        return x-dx,y-dy
    q.fundo(mexe=medo);x,y=q.proj(.7);p=.5+.5*np.sin(t*4.5)
    for s,k in((1,.0),(-1,.5)):
        ph=(t*.55+k)%1;n=rw(fum,x*.6+s*t*18,y*.6+t*170);d=np.hypot((x-500)/300,(y-990)/430);w=np.clip(1.15-d,0,1)*np.clip(n*2.1-.85,0,1);q.o=q.o*(1-.55*w[...,None])+(w*(70+60*p))[...,None]*np.array([.08,.06,1],'float32')
    q.camada(masc('c5','b',[(0,590),(1024,590),(1024,1536),(0,1536)],(.1,.7)),.7,lambda x,y:onda(x,y+(1420-y)*.006*np.sin(t*2.6),t,CP5),br=1.02+.10*p);return final(q.o,t,1.2,cor=(35,70,255),vel=1.5,ganho=1.28)
def explode(t,a,u):
    e=1-np.exp(-a*2.6);q=Q('c6',t,512,mix(720,690,u),mix(880,1000,e),.10*(1-e),treme=14*np.exp(-a*1.6)+2,hor=330,jan=J5);q.fundo(empurra=(505,820,170,1.9),nevoa=.15);x,y=q.proj(.4)
    fr=e*900;d=np.hypot((x-505)/1.25,y-850);on=np.exp(-((d-fr)/70)**2)*(1-.7*u)*(.35+.9*rw(fum,x*.7,y*.7))*np.clip((y-330)/90,0,1)*.36
    for i,(cx,cy,vx,pol) in enumerate(((125,400,-60,[(55,320),(190,320),(190,480),(55,480)]),(320,357,-34,[(260,285),(380,285),(380,428),(260,428)]),(505,355,16,[(455,285),(555,285),(555,425),(455,425)]),(728,395,44,[(665,312),(790,312),(790,475),(665,475)]),(912,415,80,[(840,330),(985,330),(985,500),(840,500)]))):
        v=a*.8;me=1-.16*v;g=.13*np.sin(a*15+i*1.7);pu=7*abs(np.sin(a*15+i*1.7))
        def f(x,y,cx=cx,cy=cy,vx=vx,g=g,pu=pu): X,Y=(x-cx-vx*v)/me,(y-cy+16*v+pu)/me;p=np.clip((Y-15)/55,0,1);X=X-p*9*np.sin(a*15+i*1.7)*np.sign(X+.01);return X*np.cos(g)-Y*np.sin(g)+cx,X*np.sin(g)+Y*np.cos(g)+cy
        q.camada(masc('c6',f'v{i}',pol),.1,f)
    q.o=q.o+(on*210)[...,None]*np.array([.25,.22,1],'float32')
    q.camada(masc('c6','b',[(0,590),(1024,590),(1024,1536),(0,1536)],(.35,.5)),.7,lambda x,y:onda(x,y,t*1.6,[(c[0],c[1],c[2],c[3],c[4]*1.5,c[5]*1.5,*c[6:]) for c in CP5]),br=1.1+.5*np.exp(-a*3))
    o=final(riscos(q.o,t,.6*np.exp(-a*1.5),.5,.55),t,2.2,cor=(25,45,255),vel=3.5,ganho=1.2)
    if a<.25: o=o+(np.array([90,110,255])-o)*(.95*(1-a/.25))
    f=lim((u-.8)/.2);return o*(1-f)
CP7=[(260,1130,170,90,9,4,.015,1.8,0),(770,1120,170,90,9,4,.015,2,1),(500,690,130,60,3,1,.04,2,0)]
def silencio(t,a,u):
    q=Q('c7',t,mix(500,505,u),mix(800,905,sv(u)),mix(1000,680,sv(u)),.10*u,hor=585,ganho=1.18);q.fundo(nevoa=.45);tr=1.3*np.sin(t*23)*np.sin(t*3)
    def f(x,y):
        y=y+(1190-y)*.010*np.sin(t*2.3);w=np.exp(-((x-500)/130)**2-((y-945)/55)**2);return onda(x+w*tr,y+w*tr*.7,t,CP7)
    q.camada(masc('c7','b',[(0,620),(815,620),(880,1060),(930,1120),(900,1260),(0,1260)]),.6,f);o=final(q.o,t,.9,vel=.55,ganho=1.16);ci=cinza(t);o=o*(1-ci*.75)+np.array([120,125,140])*ci*.75;return o*min(1,a/.9)
def cinza(t):
    B=np.zeros((HH//2,W//2),'float32')
    for a,b,c,d,e,g,h in P0[:95]: y=(c+t*(.05+.07*b))%1.05;x=(a+.03*np.sin(t*(.8+d)+e*6)+t*.012)%1.02;cv2.circle(B,(int(x*W/2*8),int(y*HH/2*8)),int((.6+2.0*g**2)*8),float(.35+.5*h),-1,cv2.LINE_AA,3)
    return cv2.resize(cv2.GaussianBlur(B,(0,0),.7),(W,HH))[...,None]
def aparece(t,a,u):
    v=sv(lim((a-.9)/1.3));q=Q('c8',t,mix(470,728,v),mix(900,545,v),mix(760,460,v),.06*u,hor=560,ganho=1.15,jan=[(575,345,895,700)])
    def f(x,y):
        w=np.exp(-((x-730)/45)**2-((y-530)/62)**2);yy2=np.where(y<569,y,569);k=w*(y<569);return x-k*(1.2*np.sin(t*27)+2*np.sin(t*2.1)),y-k*(7*(1-sv(lim((a-1.7)/.5)))*-1+1.2*np.sin(t*2.8))
    q.fundo(mexe=f,nevoa=.35)
    if v<1: q.camada(masc('c8','b',[(0,600),(1024,600),(1024,1290),(0,1290)]),.6,lambda x,y:onda(x,y+(1230-y)*.007*np.sin(t*2.3),t,[(220,1140,150,90,8,4,.015,2,0),(700,1150,130,70,8,4,.015,2,1),(470,660,60,60,4,2,.04,2.4,0)]))
    o=final(q.o,t,.9,vel=.6,ganho=1.14);ci=cinza(t);return o*(1-ci*.6)+np.array([120,125,140])*ci*.6
def cruz_de_antes(o,t,f=1.): return final(o,t,f,ganho=1.16)
def mao(t,a,u): v=sv(lim((u-.1)/.75));return final(antigo('fica',t,a,mix(600,838,v),mix(830,690,v),mix(430,400,u),.04*u,10*(u-.5)),t,1,ganho=1.16)
def fborr(t,sc,cx,cy,w):
    o=antigo(sc,t,0,cx,cy,w,men=False) if 0 else None
def lina(n,t,a,u,cx,cy,esc0,esc1,an,fn=None,br=1.,flor=None):
    q=Q('c10',t,700,520,520,hor=700);q.fundo(nevoa=.4);q.o=cv2.GaussianBlur(q.o,(0,0),9)*.9;q.s=1;I,A=(C.get(('s','gBg'+n)) or carga(n));e=mix(esc0,esc1,u);x=(xx-W/2)/e+cx;y=(yy-HH/2)/e+cy
    if fn: x,y=fn(x,y)
    k=2;al=am(A,x,y,1,cv2.BORDER_CONSTANT);c=am(I,x,y,k if I.shape[0]>1100 else 1).astype('float32')*np.array([.92,.90,1.0],'float32')*br*luz(t);lz=np.clip((x-x.mean())/400+.5,0,1)[...,None]*np.array([.0,.05,.14],'float32')+1;q.cola(al,c*lz);return q
def carga(n):
    s=im('gB'+n);G=im('fBt-g',1);A=s[...,3].astype('float32')/255;a=[0,390,728,1105][int(n)-1];b=a+s.shape[1]
    I=cv2.resize(s[...,:3],None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC)
    if G is not None: I[:G.shape[0]]=G[:,a*2:b*2]
    C['s','gBg'+n]=(I,A);return I,A
CBL=[(70,330,60,140,6,2,.03,2.4,0),(330,330,60,140,6,2,.03,2.6,2)]
def medo(t,a,u):
    if a<1.25: u=a/1.25;q=lina('1',t,a,u,198,mix(215,205,u),2.55,2.8,0,lambda x,y:onda(x+.9*np.sin(t*25)*(y<420),y+(600-y)*.006*np.sin(t*5),t,CBL))
    else: a-=1.25;u=lim(a/.75);q=lina('2',t,a,u,178,mix(255,262,u),2.8,2.95,0,lambda x,y:onda(x+1.3*np.sin(t*29)*(y<450),y+(600-y)*.004*np.sin(t*6),t,CBL))
    return final(q.o,t,.9,ganho=1.1)
def espera_(t,a,u): return final(antigo('fica',t,a,mix(520,560,sv(u)),mix(775,760,sv(u)),mix(930,860,sv(u)),.08*u,16*(u-.5)),t,1.1,ganho=1.16)
def solta_flor(t,a,u):
    pu=1-(1-lim(a/.3))**2;q=lina('3',t,a,u,mix(205,188,pu),mix(330,345,u),1.95,2.05,0,lambda x,y:onda(x,y+(700-y)*.004*np.sin(t*6),t,[(c[0]-20,*c[1:]) for c in CBL]));al=lim(1-(a-.0)/1)
    S=q0.C.get('foge') or antigo('foge',t,0,500,700,900,men=False) is not None and q0.C['foge'];S=q0.C['foge'];fx,fy=mix(560,590,lim(a)),800+1500*(a*.8)**2;an=-.5+a*2.6;k=1/2.1;x,y=(xx-fx)*k,(yy-fy)*k;x,y=x*np.cos(an)+y*np.sin(an)+905,-x*np.sin(an)+y*np.cos(an)+1228;A=am(S['fl'],x,y,1,cv2.BORDER_CONSTANT);q.cola(A,am(S['nv'][2][0],x,y,2).astype('float32')*1.1);return final(q.o,t,1,ganho=1.1)
def flor_cai(t,a,u):
    w=min(1,u/.6);h=w*w;b=0 if w<1 else abs(np.sin((u-.6)*16))*9*np.exp(-(u-.6)*14);return final(antigo('foge',t,a,mix(880,905,u),mix(1180,1205,u),mix(470,420,u),.04*u,men=False,flor=(920-(1-h)*40+14*np.sin(a*5)*(1-h),1228-(1-h)*520-b,(1-h)*-2.3+np.sin(a*3)*.12*(1-h),1+.25*(1-h))),t,1,ganho=1.16)
def vira(t,a,u):
    q=lina('4',t,a,u,mix(200,150,u*u),330,2.0,2.1,0,lambda x,y:onda(x,y,t,[(90,280,90,160,12,6,.025,7,0),(120,640,110,90,9,4,.02,6,1)]));o=q.o
    if u>.55: o=cv2.blur(o,(int(70*(u-.55)/.45)|1,1))
    return final(o,t,1,ganho=1.1)
def foge(t,a,u):
    sc=lambda:None;o=antigo('foge',t,a,mix(560,600,u),mix(780,720,u),mix(900,720,sv(u)),.07*u,14*(u-.5),men=False,flor=(920,1228,0,1))
    # a menina em quatro poses, cada vez menor
    cx,cy,w,dl,pn=mix(560,600,u),mix(780,720,u),mix(900,720,sv(u)),.07*u,14*(u-.5);k=1/(1+.3*dl);mg=w/2*k+12+abs(pn);cx=float(np.clip(cx,mg,1024-mg));mh=w*.75*k+12;cy=float(np.clip(cy,mh,1536-mh));s=W/w;z=.26;kk=1+dl*z
    i=int(a*9)%4;n,esp=((1,0),(2,0),(3,1),(4,1))[i];I,A=solta(f'gA{n}');v=u**.9;e=mix(.62,.27,v);px=mix(742,690,v);py=mix(1000,748,v);ys=np.where(A.max(1)>.5)[0];pe=(898,790,893,838)[n-1];xc=(193,182,175,182)[n-1];topo=ys.min();sb=(0,26,0,26)[i]
    X=((xx-W/2)/s+cx-pn*z-cx)/kk+cx;Y=((yy-HH/2)/s+cy-cy)/kk+cy;sm=np.exp(-(((X-px)/(150*e))**2+((Y-py)/(26*e))**2));o=o*(1-.5*sm[...,None]);x=(X-px)/e*(-1 if esp else 1)+xc;y=(Y-py)/e+898-sb*.0
    if n in(2,4): y=y-(898-pe)+34
    al=am(A,x,y,1,cv2.BORDER_CONSTANT)[...,None];c=am(I,x,y).astype('float32')*np.array([.80,.72,.78],'float32')*luz(t);fz=.30*v;c=c*(1-fz)+np.array([34,40,72],'float32')*fz;
    bra=am(q0.C['foge']['b'],(xx-W/2)/s+cx,(yy-HH/2)/s+cy,1,cv2.BORDER_CONSTANT)[...,None]*0;o=o*(1-al)+c*al;return final(o,t,1.2,ganho=1.16)
def vazia(t,a,u):
    q=Q('c11',t,512,mix(700,830,sv(u)),mix(860,800,u),.10*u,hor=880,ganho=1.2);q.fundo(nevoa=.25,mexe=lambda x,y:onda(x,y,t,[(470,990,110,120,4,2,.02,2,0),(840,1210,70,25,2,2,.03,3,0),(880,420,110,200,8,3,.015,2.2,0)]))
    d=sv(lim((a-.9)/2.0));tr=(1-d)*1.5*np.sin(t*21)
    def f(x,y):
        y=y+70*d;p=np.clip((y-430)/300,0,1);return x+tr*p+14*d*p*np.sign(460-x)*np.clip(abs(x-460)/120,0,1)*-1,y-tr*.5+p*p*34*d
    q.camada(masc('c11','m'),.9,f,br=1.12);o=final(q.o,t,1,vel=.6,ganho=1.22);ci=cinza(t);o=o*(1-ci*.6)+np.array([110,120,140])*ci*.6;return o*(1-lim((u-.74)/.2))
def titulo(o,a):
    if 'T' not in C:
        from PIL import Image,ImageDraw,ImageFont
        M=Image.new('L',(W,HH));d=ImageDraw.Draw(M);f=ImageFont.truetype(FONTE,112);g=ImageFont.truetype(FONTE,64);d.text((W/2,HH/2-70),'FERREIRO',font=f,fill=255,anchor='mm');d.text((W/2,HH/2+40),'das cinzas'.upper(),font=g,fill=255,anchor='mm');C['T']=np.asarray(M).astype('float32')/255
    T=C['T'];p=lim(a/1.1);n=rw(fum,xx*.6,yy*.6);w=T*np.clip((p*1.5-n)/.3,0,1);b=T*np.clip(1-abs(p*1.5-.15-n)/.12,0,1);g=cv2.GaussianBlur(w,(0,0),14);return o+w[...,None]*np.array([196,214,232])+b[...,None]*np.array([0,60,160])+g[...,None]*np.array([20,60,150])*.6
FONTE='fonte.ttf'
LISTA=[(c1,3.0),(guarda,.55),(golpe,.9),(impacto,2.5),(cai,1.0),(cansado,2.8),(perde,2.7),(aldeia,2.7),(explode,2.4),(silencio,3.3),(aparece,3.0),(mao,2.1),(medo,2.0),(espera_,1.3),(solta_flor,.85),(flor_cai,1.3),(vira,.45),(foge,2.5),(vazia,4.45)]
INI=np.concatenate([[0],np.cumsum([d for _,d in LISTA])]);FIM=float(INI[-1]);SECO={1,2,3,4,16,17}
def frame(t):
    i=min(len(LISTA)-1,int(np.searchsorted(INI,t+1e-6)-1));f,d=LISTA[i];a=t-INI[i];o=f(t,a,a/d)
    if i==0: o=o*min(1,a/.8)
    if i==len(LISTA)-1 and a>2.5: o=titulo(o,a-2.5)*min(1,max(0,(FIM-t)/.35))
    ce=min([abs(t-INI[k]) for k in range(1,len(LISTA)) if k not in SECO|{9}]);return (o*min(1,.35+ce/.08)).clip(0,255).astype('uint8')
if __name__=='__main__':
    if sys.argv[1]=='foto': cv2.imwrite(sys.argv[2],np.hstack([cv2.resize(frame(float(t)),(360,540),interpolation=cv2.INTER_AREA) for t in sys.argv[3:]]))
    elif sys.argv[1]=='tempos': print(FIM,[(f.__name__,round(float(x),2)) for (f,_),x in zip(LISTA,INI)])
    else:
        p,n=int(sys.argv[1]),int(sys.argv[2]);N=int(FIM*FPS);a,b=N*p//n,N*(p+1)//n;ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{HH}','-r',str(FPS),'-i','-','-c:v','libx264','-crf','15','-preset','veryfast','-pix_fmt','yuv420p',sys.argv[3]],stdin=subprocess.PIPE)
        for k in range(a,b): ff.stdin.write(frame(k/FPS).tobytes())
        ff.stdin.close();ff.wait()
