"""Folhas dos bonecos: tira o fundo de cor chapada (transparência suave), separa as poses, acerta tamanho e pés e junta tudo num arquivo por personagem + bonecos.json"""
import cv2,json,os,sys,numpy as np
ALT=300  # altura do boneco em pé, em pixels
POSES={'v':['f','l','c'],'l':['p','g'],'k':['kf','kl']}
CFG=json.load(open('bonecos-ajuste.json')) if os.path.exists('bonecos-ajuste.json') else {}
def recorta(im):
    I=im.astype('float32'); h,w=I.shape[:2]; b=np.concatenate([I[:8].reshape(-1,3),I[-8:].reshape(-1,3),I[:,:6].reshape(-1,3),I[:,-6:].reshape(-1,3)]); K=np.median(b,0)
    verde=K[1]>max(K[0],K[2]); forca=(lambda X:X[...,1]-np.maximum(X[...,0],X[...,2])) if verde else (lambda X:np.minimum(X[...,0],X[...,2])-X[...,1])
    t=forca(I)/forca(K[None,None])[0,0]; a=1-np.clip((t-.1)/.72,0,1); ar=a[...,None]
    C=np.where(ar>.02,(I-(1-ar)*K)/np.maximum(ar,.02),0).clip(0,255); s=forca(C); m=(s>0)
    if verde: C[...,1]=np.where(m,C[...,1]-s*np.where(a<.98,1,.0),C[...,1])
    else:
        for c in (0,2): C[...,c]=np.where(m&(a<.98),C[...,c]-s,C[...,c])
    a[a<.06]=0; return np.dstack([C,a*255])
def partes(R,n):
    M=(R[...,3]>90).astype('uint8'); q,L,S,_=cv2.connectedComponentsWithStats(M,connectivity=8); g=sorted(range(1,q),key=lambda i:-S[i,4]); gr=sorted(g[:n],key=lambda i:S[i,0]+S[i,2]/2); dono=np.zeros(q,int)
    for i in range(1,q):
        if i in gr: dono[i]=gr.index(i)+1; continue
        if S[i,4]<60: continue
        cx,cy=S[i,0]+S[i,2]/2,S[i,1]+S[i,3]/2; d=[max(S[j,0]-cx,cx-S[j,0]-S[j,2],0)+max(S[j,1]-cy,cy-S[j,1]-S[j,3],0) for j in gr]
        if min(d)<26: dono[i]=int(np.argmin(d))+1
    D=dono[L]; out=[]
    for k in range(1,n+1):
        m=cv2.dilate((D==k).astype('uint8'),np.ones((5,5),'uint8'))*((D==0)|(D==k)); P=R.copy(); P[...,3]*=m; ys,xs=np.where(P[...,3]>20); out.append(P[ys.min():ys.max()+1,xs.min():xs.max()+1])
    return out
def pes(P,f=.06):
    h=P.shape[0]; r=np.where(P[int(h*(1-f)):,:,3].max(0)>120)[0]; return (r.min()+r.max())/2
def punhos(q,n):
    # pele: matiz quente, clara; fora do rosto (alto) e das pernas
    h,w=q.shape[:2]; H=cv2.cvtColor(q[...,:3],cv2.COLOR_BGR2HSV); m=((q[...,3]>200)&(H[...,0]<22)&(H[...,1]>25)&(H[...,1]<150)&(H[...,2]>165)).astype('uint8')
    if n=='p': m[:int(h*.25)]=0; m[int(h*.56):]=0; m[:,:int(w*.25)]=0
    else: m[:int(h*.12)]=0; m[int(h*.5):]=0; m[:,:int(w*.62)]=0
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),'uint8')); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),'uint8')); z,_,S,C=cv2.connectedComponentsWithStats(m); L=[i for i in range(1,z) if S[i,4]>50]
    if not L: return None
    L=sorted(L,key=lambda i:-S[i,4])[:2]; x0,y0=min(S[i,0] for i in L),min(S[i,1] for i in L); x1,y1=max(S[i,0]+S[i,2] for i in L),max(S[i,1]+S[i,3] for i in L); return [int((x0+x1)/2),int((y0+y1)/2),int(max(x1-x0,y1-y0)/2+4)]
def corte(q):
    # altura (0 a 1) em que as pernas se separam no meio: abaixo da barra da roupa
    h,w=q.shape[:2]; A=q[...,3]>90; c=int(pes(q)); d=int(w*.12); y=int(h*.93)
    while y>h*.7 and (~A[y,max(0,c-d):c+d]).sum()>=2: y-=1
    return round(min(.94,max(.74,(y+2)/h)),3)
def faz(k):
    cel,meta=[],{}; cf=CFG.get(k,{}); esc=None
    for t in 'vlk':
        arq=f's/{k}-{t}.png'
        if not os.path.exists(arq): continue
        R=recorta(cv2.imread(arq)); Q=partes(R,len(POSES[t])); vira=cf.get('vira',[]); alt=cf.get('alt',1.)*ALT; s=alt/Q[0].shape[0] if t=='v' else alt*cf.get('l',.93)/Q[0].shape[0] if t=='l' else alt*.66/Q[0].shape[0]
        for n,P in zip(POSES[t],Q):
            if n in vira: P=P[:,::-1].copy()
            pre=P.copy(); pre[...,:3]*=pre[...,3:]/255; w,h=max(1,round(P.shape[1]*s)),max(1,round(P.shape[0]*s)); q=cv2.resize(pre,(w,h),interpolation=cv2.INTER_AREA); q[...,:3]/=np.maximum(q[...,3:]/255,1e-3); cel.append((n,q.clip(0,255).astype('uint8')))
    if not cel: return None
    W=sum(q.shape[1]+4 for _,q in cel); H=max(q.shape[0] for _,q in cel); F=np.zeros((H,W,4),'uint8'); x=0
    for n,q in cel:
        h,w=q.shape[:2]; F[:h,x:x+w]=q; m={'r':[x,0,w,h],'x':round(pes(q),1)}
        if n in 'flc':
            m['corte']=corte(q) if n!='l' else 0
            A=q[...,3]>120; f=A[int(h*.9):int(h*.965)].any(0); r=np.where(f)[0]; m['perna']=[int(r.min()),int(r.max())]; v=np.where(A[int(h*.49):int(h*.56)].any(0))[0]; m['mao']=[int(v.min()),int(v.max())]
        if n in 'pg':
            a=cf.get('maos_'+n) or punhos(q,n)
            if a: m['maos']=a
            else: print('SEM PUNHO',k,n)
        meta[n]=m; x+=w+4
    if 'l' in meta and 'f' in meta: meta['l']['corte']=max(meta['f']['corte'],meta['c']['corte'])
    cv2.imwrite(f'b2/{k}.webp',F,[cv2.IMWRITE_WEBP_QUALITY,86]); cv2.imwrite(f'b2/{k}.png',F); return meta
if __name__=='__main__':
    J=json.load(open('b2/bonecos.json')) if os.path.exists('b2/bonecos.json') else {}
    for k in sys.argv[1:]:
        m=faz(k)
        if m: J[k]=m; print(k,{n:v['r'][2:] for n,v in m.items()},os.path.getsize(f'b2/{k}.webp')//1024,'KB')
    json.dump(J,open('b2/bonecos.json','w'))
    # armas: cada peça em pé, com o punho medido do pé da imagem
    if '--armas' in sys.argv:
        A=partes(recorta(cv2.imread('s/armas1-x.png')),4); B=partes(recorta(cv2.imread('s/armas2-x.png')),4)
        def semcabo(P):
            l=(P[...,3]>120).sum(1); c=np.argmax(l); y=next(y for y in range(c,len(l)) if l[y]<l.max()*.14); return P[:y]
        cinza=semcabo(B[0]).copy(); g=cinza[...,:3].mean(2,keepdims=True); cinza[...,:3]=np.clip(g*np.array([1.02,.95,.9]),0,255)
        roxo=semcabo(B[1]).copy(); hs=cv2.cvtColor(roxo[...,:3].clip(0,255).astype('uint8'),cv2.COLOR_BGR2HSV); m=((hs[...,1]<70)&(hs[...,2]>45))[...,None]; roxo[...,:3]=np.where(m,np.clip(roxo[...,:3]*np.array([1.15,.5,1.05]),0,255),roxo[...,:3])
        L=[('espada',66,.13,A[0]),('curta',44,.13,A[0]),('lanca',88,.42,A[2]),('arco',50,.5,A[3]),('esc-verde',34,.5,semcabo(B[0])),('esc-roxo',34,.5,roxo),('esc-cinza',34,.5,cinza),('forcado',80,.42,B[2]),('pa',70,.42,B[3])]
        cel=[]; JA={}
        for n,alt,pu,P in L:
            s=alt*4.6/P.shape[0]; pre=P.copy(); pre[...,:3]*=pre[...,3:]/255; q=cv2.resize(pre,(max(1,round(P.shape[1]*s)),max(1,round(P.shape[0]*s))),interpolation=cv2.INTER_AREA); q[...,:3]/=np.maximum(q[...,3:]/255,1e-3); cel.append((n,alt,pu,q.clip(0,255).astype('uint8')))
        W=sum(q.shape[1]+4 for *_,q in cel); H=max(q.shape[0] for *_,q in cel); F=np.zeros((H,W,4),'uint8'); x=0
        for n,alt,pu,q in cel: h,w=q.shape[:2]; F[:h,x:x+w]=q; JA[n]={'r':[x,0,w,h],'alt':alt,'punho':pu}; x+=w+4
        cv2.imwrite('b2/armas.webp',F,[cv2.IMWRITE_WEBP_QUALITY,88]); cv2.imwrite('b2/armas.png',F); J['armas']={'armas':JA}; json.dump(J,open('b2/bonecos.json','w'))
