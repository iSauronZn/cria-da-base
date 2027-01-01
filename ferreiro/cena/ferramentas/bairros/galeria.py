"""gal1.png e gal2.png (FLUX.2 no traço de esgoto.png). uso: python3 galeria.py prepara (apaga as lanternas e põe a do meio -> gal1-tres.png) | final gal1-nitida.png gal2-nitida.png (-> arte/gal1.webp, gal2.webp, luta-galeria.webp)"""
import os,sys,cv2,numpy as np
A=os.path.dirname(os.path.abspath(__file__))+'/'; R0=os.path.normpath(A+'../../..')+'/arte/'; Q=[cv2.IMWRITE_WEBP_QUALITY,84]
if sys.argv[1]=='prepara':
    I=cv2.imread(A+'gal1.png')
    for x0,y0,x1,y1 in ((411,378,431,408),(844,381,863,414)):   # vidro aceso vira vidro escuro
        z=I[y0:y1,x0:x1].astype('float32'); g=z.mean(2,keepdims=True); m=cv2.GaussianBlur(np.clip((z[...,2]-135)/45,0,1),(0,0),.7)[...,None]; I[y0:y1,x0:x1]=(z*(1-m)+np.array([74,60,50],'float32')*(.6+g/500)*m).clip(0,255)
    J=I.astype('float32'); Y,X=np.mgrid[0:720,0:1280]
    for cx,cy in ((430,500),(828,510)):   # tira o brilho amarelo do chão
        w=np.exp(-(((X-cx)/110.)**2+((Y-cy)/75.)**2))[...,None]; J=J*(1-w*np.array([0,.06,.14]))
    for cx,cy in ((421,393),(854,397)):   # e o halo em volta do vidro
        w=np.exp(-(((X-cx)/32.)**2+((Y-cy)/32.)**2))[...,None]; r=np.clip(J[...,2:3]-J[...,:1],0,None)*(J[...,2:3]-J[...,:1]<75); J=J-w*r*np.array([0,.55,1.15])
    I=J.clip(0,255).astype('uint8'); E={}
    for n,(x0,y0,x1,y1) in (('e',(388,338,484,494)),('d',(818,338,938,496))): E[n]=I[y0:y1,x0:x1].copy()
    def cola(P,I,cx,cy): M=np.zeros(P.shape[:2],'uint8'); M[4:-4,4:-4]=255; return cv2.seamlessClone(P,I,M,(int(cx),int(cy)),cv2.NORMAL_CLONE)
    for x0,y0,x1,y1 in ((380,330,494,502),(810,330,946,504)): I=cola(I[y0-4:y1-4,560:560+x1-x0].copy(),I,(x0+x1)//2,(y0+y1)//2)   # chão limpo por cima dos postes grandes
    k=.62   # poste menor: quase o dobro de uma pessoa era demais
    for n,bx,by,ox,oy in (('e',432,478,44,140),('e',649,430,44,140),('d',848,482,30,144)):
        P=cv2.resize(E[n],None,fx=k,fy=k,interpolation=cv2.INTER_AREA); h,w=P.shape[:2]; I=cola(P,I,bx-ox*k+w/2,by-oy*k+h/2)
    cv2.imwrite(A+'gal1-tres.png',I)
else:
    for n,f in (('gal1',sys.argv[2]),('gal2',sys.argv[3])): cv2.imwrite(R0+n+'.webp',cv2.resize(cv2.imread(f),(1920,1080),interpolation=cv2.INTER_AREA),Q)
    F=cv2.resize(cv2.resize(cv2.imread(sys.argv[3]),(2560,1440),interpolation=cv2.INTER_AREA)[0:560,980:2324],(1920,800)).astype('float32'); F=cv2.GaussianBlur(F,(0,0),2.4); F=34+(F-34)*.8
    Y=np.arange(800,dtype='float32'); a=np.clip((740-Y)/130,0,1); a=a*a*(3-2*a); cv2.imwrite(R0+'luta-galeria.webp',np.dstack([F,np.repeat((a*255)[:,None],1920,1)]).clip(0,255).astype('uint8'),Q)
    print([os.path.getsize(R0+n+'.webp')//1024 for n in ('gal1','gal2','luta-galeria')],'KB')
