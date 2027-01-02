"""quadrinho animado: python3 quad.py parte total saida | python3 quad.py foto t0 t1 ..."""
import cv2,numpy as np,sys,os,subprocess
cv2.setNumThreads(1);W,HH,FPS=1080,1620,24;rng=np.random.default_rng(4)
JAN={'fica':[(755,130,785,190),(960,238,982,272),(885,315,905,355),(1148,280,1164,345),(1215,252,1240,302),(1392,270,1410,310)],'foge':[(22,133,53,193),(232,238,250,272),(153,317,175,352),(413,282,430,342),(485,257,512,303),(567,245,587,283),(662,272,685,312)]}
def le(n):
    I=cv2.imread(n+'.png');G=cv2.imread(n+'-g.png');G=cv2.resize(I,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC) if G is None else G;P=cv2.imread(n+'-p.png');d=cv2.imread(n+'-pd.png',0).astype('float32')/255;m=cv2.imread(n+'-m.png',0).astype('float32')/255;m=np.clip((m-.35)/.45,0,1);H,L=I.shape[:2];hsv=cv2.cvtColor(I,cv2.COLOR_BGR2HSV)
    b=m.copy();g=m.copy()
    if n=='fica': m2=m.copy();m2[630:760,540:748]=0;b[:,700:]=0;g=m2;g[:,:700]=0
    else:
        b[:,575:]=0;MP=[(575,812),(581,806),(587,796),(595,792),(600,786),(605,786),(607.5,793),(606,802),(598,809),(594,820),(597,827),(608,829),(620,830),(632,828),(641,826),(650,820),(660,817),(665,819),(666,823),(662,827),(657,833),(655,838),(648,846),(643,852),(636,854),(628,861),(618,865),(609,871),(597,870),(575,874)]
        z=np.zeros((H*4,L*4),'uint8');cv2.fillPoly(z,[np.int32([(x*4+2,y*4+2) for x,y in MP])],255);mao=cv2.GaussianBlur(cv2.resize(z,(L,H),interpolation=cv2.INTER_AREA).astype('float32')/255,(0,0),.6);b=np.maximum(b,mao);g[:,:590]=0;g=g*(1-np.minimum(mao,1))
    q=cv2.GaussianBlur((cv2.dilate((np.maximum(b,g)>.02).astype('uint8'),np.ones((9,9)))).astype('float32'),(0,0),3)
    fl=None
    if n=='foge':
        z=np.zeros((H,L),'uint8');z[1175:1280,828:1012]=1;f=((hsv[...,2]>105)&(hsv[...,1]<95)|((hsv[...,0]>22)&(hsv[...,0]<50)&(hsv[...,2]>45)&(hsv[...,1]>40))).astype('uint8')*z;f=cv2.morphologyEx(f,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(13,13)));cs,_=cv2.findContours(f,0,2);cv2.drawContours(f,cs,-1,1,-1);nn,lb,st,_=cv2.connectedComponentsWithStats(f);f=np.isin(lb,[i for i in range(1,nn) if st[i,4]>60]).astype('float32');fl=cv2.GaussianBlur(f,(0,0),.9);r=np.zeros((H,L),'float32');r[1165:1290,818:1020]=1;q=np.maximum(q,cv2.GaussianBlur(r,(0,0),4))
    B,GG,R=[P[...,i].astype('float32') for i in range(3)];fg=np.clip((R-B-70)/90,0,1)*(np.arange(H)[:,None]<700);fg=cv2.GaussianBlur(cv2.dilate(fg,np.ones((15,15))),(0,0),9)
    for a in JAN[n]:
        x0,y0,x1,y1=[int(v*1.397) for v in((a[0]-733,a[1],a[2]-733,a[3]) if n=='fica' else a)];w=np.zeros((H,L),'float32');w[max(0,y0-10):y1+10,max(0,x0-10):x1+10]=1;fg*=1-cv2.GaussianBlur(w,(0,0),5)
    nv={}
    for e in(2,1.25):
        t=(int(L*e),int(H*e));g2=cv2.resize(G,t,interpolation=cv2.INTER_AREA) if e<2 else G;p2=cv2.resize(P,t,interpolation=cv2.INTER_CUBIC);a=cv2.resize(q,t)[...,None];nv[e]=(g2,(g2*(1-a)+p2*a).clip(0,255).astype('uint8'))
    return dict(nv=nv,b=b,g=g,fl=fl,d=cv2.GaussianBlur(d,(0,0),5),fg=fg,hl=(H,L))
C={};yy,xx=np.mgrid[0:HH,0:W].astype('float32')
bw=lambda a,sg:cv2.GaussianBlur(np.tile(a,(3,3)),(0,0),sg)[512:1024,512:1024]
def rn(sg): r=bw(rng.normal(size=(512,512)).astype('float32'),sg);return r/r.std()
ruido=rn(14);fum=.35*rn(6)+.6*rn(14)+rn(34);fum=(fum-fum.min())/(fum.max()-fum.min())
def am(img,x,y,e,borda=cv2.BORDER_REFLECT): return cv2.remap(img,(x*e+(e-1)/2).astype('float32'),(y*e+(e-1)/2).astype('float32'),cv2.INTER_LINEAR,borderMode=borda)
def rw(T,x,y): return cv2.remap(T,(x%511).astype('float32'),(y%511).astype('float32'),cv2.INTER_LINEAR)
sv=lambda t:t*t*(3-2*t); mix=lambda a,b,t:a+(b-a)*t
luz=lambda t:1+.05*np.sin(t*11.3)+.04*np.sin(t*17.9+1)+.035*np.sin(t*5.1+2)
P0=rng.uniform(size=(240,7))
def brasas(t,f=1.):
    B=np.zeros((HH//2,W//2),'float32');F=np.zeros_like(B)
    for i,(a,b,c,d,e,g,h) in enumerate(P0[:int(85*f)+8]):
        per=i<9;v=(.10+.16*b)*(2.2 if per else 1);y=(c-t*v)%1.1;x=(a+.05*np.sin(t*(1+2*d)+e*6)+t*.03*(g-.3)*2)%1.05;s=.5+.5*np.sin(t*(5+9*h)+e*9);q=(int(x*W/2*8),int(y*HH/2*8));r=(4+7*g) if per else .7+1.5*g;cv2.circle(F if per else B,q,int(r*8),float((.35 if per else 1)*(.45+.55*s)),-1,cv2.LINE_AA,3)
    o=cv2.GaussianBlur(B,(0,0),.8)+cv2.GaussianBlur(B,(0,0),5)*1.6+cv2.GaussianBlur(F,(0,0),7);return cv2.resize(o,(W,HH))[...,None]*np.array([45,120,255],'float32')
def quadro(sc,t,tl,cx,cy,w,dolly=0,pan=0,men=None,flor=None,esc=1,soB=0):
    if sc not in C: C[sc]=le(sc)
    k=1/(1+.3*dolly);mg=w/2*k+12+abs(pan);cx=float(np.clip(cx,mg,1024-mg)) if mg<512 else 512;mh=w*.75*k+12;cy=float(np.clip(cy,mh,1536-mh)) if mh<768 else 768
    S=C[sc];e=2 if w<640 else 1.25;G,PL=S['nv'][e];s=W/w;tr=(.9*np.sin(t*7.1)+.6*np.sin(t*12.7))*.5;X=(xx-W/2)/s+cx+tr*.6;Y=(yy-HH/2)/s+cy+.5*np.sin(t*5.3)
    def proj(z): k=1+dolly*z;return (X-cx)/k+cx-pan*z,(Y-cy)/k+cy
    z=am(S['d'],X,Y,1);x,y=proj(z);z=am(S['d'],x,y,1);x,y=proj(z)
    M=am(S['fg'],x,y,1,cv2.BORDER_REPLICATE);n=rw(ruido,x*.9+t*40,y*.9+t*260);x2=x+M*(5*n+3*np.sin(y*.05+t*9));T=.85;A=46*M*(1+.25*n)
    o=0
    for k in(0,.5): ph=(t/T+k)%1;o=o+am(PL,x2,y+A*(ph-.5),e).astype('float32')*(1-abs(2*ph-1))
    o*=(1+(luz(t)-1)*(1+2.4*M))[...,None]
    br=cv2.resize(np.clip(o[...,2]-150,0,105)*(o[...,2]-o[...,0]>60),(W//6,HH//6),interpolation=cv2.INTER_AREA);o+=cv2.resize(cv2.GaussianBlur(br,(0,0),9),(W,HH))[...,None]*np.array([.10,.32,.85],'float32')*.55*luz(t*1.3)
    f=rw(fum,x*.35-t*16,y*.35+t*34)*np.clip(1-abs(y-430)/520,0,1);f=(f*.30)[...,None];o=o*(1-f)+np.array([26,26,40],'float32')*f
    def capa(al,x,y,lz):
        nonlocal o
        a=am(al,x,y,1,cv2.BORDER_CONSTANT)[...,None];c=am(G,x,y,e).astype('float32')*lz;o=o*(1-a)+c*a
    if men is not False and S['g'] is not None:
        mx,my,me,corre=men or (0,0,1,0);zz=.52 if sc=='fica' else .26;x,y=proj(zz);px,py=(870,1290) if sc=='fica' else (735,990)
        if corre: an=.045*np.sin(tl*11);x,y=x-mx,y-my+7*abs(np.sin(tl*11));x,y=(x-px)*np.cos(an)-(y-py)*np.sin(an)+px,(x-px)*np.sin(an)+(y-py)*np.cos(an)+py
        x=(x-px)/me+px;y=(y-py)/me+py;y=y+(py-y)*.0035*np.sin(t*3.4)
        topo,alt=(470,820) if sc=='fica' else (555,440);u=np.clip((y-topo)/alt,0,1);cab=np.clip((u-.12)/.25,0,1)*np.clip((.52-u)/.15,0,1)*np.clip(abs(x-px)/(70 if sc=='fica' else 45)-.55,0,1);bar=np.clip((u-.5)/.35,0,1)*np.clip((.93-u)/.03,0,1);v=2.1 if not corre else 5
        x=x+cab*(5+4*(corre>0))*np.sin(y*.028-t*v*1.3)+bar*(3+3*(corre>0))*np.sin(x*.02+y*.012-t*v);capa(S['g'],x,y,luz(t)*esc)
    x,y=proj(.72);res=np.sin(t*2.1);y=y+(1330-y)*.0045*res;cab=np.clip((700-y)/120,0,1)*np.clip((x-250)/80,0,1)*np.clip((.0+abs(x-400)+(640-y)*.6)/130-.35,0,1);cp=np.clip((470-x)/330,0,1)*np.clip((y-780)/420,0,1)
    x=x+cab*3.2*np.sin(y*.05-t*3.1)*(x>0)+cp*9*np.sin(y*.011+x*.006-t*2.2);y=y+cp*5*np.sin(x*.016-t*2.6);capa(S['b'],x,y,luz(t+.07))
    if flor:
        fx,fy,an,fe=flor;k=1/fe;x,y=(X-fx)*k,(Y-fy)*k;x,y=x*np.cos(an)+y*np.sin(an)+920,-x*np.sin(an)+y*np.cos(an)+1228;sm=am(S['fl'],x-5,y-14,1,cv2.BORDER_CONSTANT)[...,None]*.35;o*=1-sm;capa(S['fl'],x,y,1.04)
    return o
CORTES=[0,2.9,5.3,7.6,11.0,12.8,15.6,18.2];FIM=18.2
def frame(t):
    i=max(k for k in range(7) if t>=CORTES[k]);a=t-CORTES[i];u=a/(CORTES[i+1]-CORTES[i]);f=1
    if i==0: o=quadro('fica',t,a,mix(430,452,u),mix(640,622,u),mix(400,330,sv(u)),.05*u,men=False)
    if i==1: v=sv(np.clip((u-.12)/.75,0,1));o=quadro('fica',t,a,mix(600,838,v),mix(830,690,v),mix(430,400,u),.04*u,10*(u-.5))
    if i==2: o=quadro('fica',t,a,mix(836,842,u),mix(585,565,u),mix(390,330,u),.05*u)
    if i==3: o=quadro('fica',t,a,mix(520,600,sv(u)),mix(775,745,sv(u)),mix(930,800,sv(u)),.10*u,24*(u-.5));f=1.2
    if i==4:
        q=min(1,u/.62);h=q*q;ro=(1-h)*-2.3+np.sin(a*3)*.12*(1-h);fy=1228-(1-h)*520;b=0 if q<1 else abs(np.sin((u-.62)*16))*9*np.exp(-(u-.62)*14);o=quadro('foge',t,a,mix(880,905,u),mix(1180,1205,u),mix(470,420,u),.04*u,men=False,flor=(920-(1-h)*40+14*np.sin(a*5)*(1-h),fy-b,ro,1+.25*(1-h)))
    if i==5: v=u**1.15;o=quadro('foge',t,a,mix(520,545,u),mix(770,735,u),mix(930,850,sv(u)),.07*u,18*(u-.5),men=(-46*v,-62*v,1-.30*v,1),flor=(920,1228,0,1));f=1.2
    if i==6: o=quadro('foge',t,a,mix(600,585,u),mix(815,800,u),mix(520,430,sv(u)),.05*u,men=False)
    o+=brasas(t,f)
    r=((xx/W-.5)**2+((yy/HH-.5)*1.05)**2);o=o*1.16+2;o*=(1-.8*np.clip(r-.14,0,1))[...,None]
    o+=np.random.default_rng(int(t*FPS)).normal(0,3.2,(HH//2,W//2)).astype('float32').repeat(2,0).repeat(2,1)[...,None]
    if i==4 and a<.28: o=o+(255-o)*(.85*(1-a/.28)**2)*np.array([.75,.88,1],'float32')
    fd=min(1,t/.8)*min(1,max(0,(FIM-t)/1.3));ce=min([abs(t-c) for c in(2.9,5.3,7.6,12.8,15.6)]);fd*=min(1,.25+ce/.11) ;o*=fd
    return o.clip(0,255).astype('uint8')
if __name__=='__main__':
    if sys.argv[1]=='foto':
        cv2.imwrite('../ver.png',np.hstack([cv2.resize(frame(float(t)),(400,600),interpolation=cv2.INTER_AREA) for t in sys.argv[2:]]))
    else:
        p,n=int(sys.argv[1]),int(sys.argv[2]);N=int(FIM*FPS);a,b=N*p//n,N*(p+1)//n;ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{HH}','-r',str(FPS),'-i','-','-c:v','libx264','-crf','14','-preset','veryfast','-pix_fmt','yuv420p',sys.argv[3]],stdin=subprocess.PIPE)
        for k in range(a,b): ff.stdin.write(frame(k/FPS).tobytes())
        ff.stdin.close();ff.wait()
