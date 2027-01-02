"""Companheiros: grupo/*.png (FLUX.2, fundo cinza, a partir do desenho da pessoa) -> arte/sela-luta.webp, lado e costas de sela e corin nas folhas deles, e arte/rata.webp. uso: python3 grupo.py"""
import os,sys,json,cv2,numpy as np
R0=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'))+'/'; G=os.path.join(os.path.dirname(os.path.abspath(__file__)),'grupo/')
def tira(n,partes=1,buraco=90):   # só sai o cinza ligado à borda; buraco grande da mesma cor também
    I=cv2.imread(G+n+'.png').astype('float32'); K=np.median(np.concatenate([I[:8].reshape(-1,3),I[:,-8:].reshape(-1,3)]),0); m=(np.abs(I-K).max(2)<24).astype('uint8'); q,L,S,_=cv2.connectedComponentsWithStats(m,connectivity=4)
    b=set(np.concatenate([L[0],L[:,0],L[:,-1],L[-1]]))-{0}; f=np.isin(L,list(b|{i for i in range(1,q) if S[i,4]>buraco and np.abs(I[L==i]-K).max(1).mean()<9})); d=(~f).astype('uint8'); d=cv2.morphologyEx(d,cv2.MORPH_OPEN,np.ones((3,3),'uint8'))
    q,L,S,_=cv2.connectedComponentsWithStats(d); o=sorted(range(1,q),key=lambda i:-S[i,4])[:partes]; R=[]
    for i in sorted(o,key=lambda i:S[i,0]):
        e=(L==i).astype('uint8'); a=cv2.GaussianBlur(cv2.erode(e,np.ones((3,3),'uint8')).astype('float32'),(0,0),.9); x,y,w,h=S[i][:4]; x=max(0,x-1); R.append((np.dstack([I,a*255])[y:y+h,x:x+w],x,y))
    return R
def muda(A,k): P=A.copy(); P[...,:3]*=A[...,3:]/255; P=cv2.resize(P,(max(1,round(A.shape[1]*k)),max(1,round(A.shape[0]*k))),interpolation=cv2.INTER_AREA); P[...,:3]/=np.maximum(P[...,3:]/255,.01); return P.clip(0,255)
def folha(L): h=max(q.shape[0] for q in L); w=sum(q.shape[1]+4 for q in L)-4; O=np.zeros((h,w,4),'float32'); X=[]; x=0; \
    [(X.append(x),O.__setitem__((slice(0,q.shape[0]),slice(x,x+q.shape[1])),q),x:=x+q.shape[1]+4) for q in L]; return O,X
def grava(n,O): cv2.imwrite(R0+'arte/'+n+'.webp',O.astype('uint8'),[cv2.IMWRITE_WEBP_QUALITY,90])
p=R0+'arte/medidas.js'; t=open(p).read(); i=t.index('{"'); D,f=json.JSONDecoder().raw_decode(t[i:])
k=.46; (a,ax,_),(b,bx,_)=tira('sela-p')[0],tira('sela-g')[0]; a,b=muda(a,k),muda(b,k); O,X=folha([a,b]); grava('sela-luta',O)
D['sela-luta']={n:{'r':[x,0,q.shape[1],q.shape[0]],'x':round((c-o)*k,1),'pe':q.shape[0]-.5} for n,x,q,c,o in (('p-curta',X[0],a,318,ax),('g-curta',X[1],b,258,bx))}
for n in ('sela','corin'):
    if not os.path.exists(G+n+'-l.png'): continue
    F=cv2.imread(R0+'arte/'+n+'.webp',-1).astype('float32'); w=D[n]['f']['r'][2]; F=F[:300,:w]; L=[F]
    for z in 'lc':
        q=tira(n+'-'+z)[0][0]; q=muda(q,300/q.shape[0]); q[...,:3]*=.78 if n=='corin' else 1; L.append(q)   # o Corin saiu mais claro que o desenho de frente
    O,X=folha(L); grava(n,O)
    for z,x,q in zip('lc',X[1:],L[1:]):
        h,W=q.shape[:2]; pe=np.where(q[int(h*.93):,:,3].max(0)>120)[0]; perna=np.where(q[int(h*(.86 if n=='sela' else .76)):,:,3].max(0)>120)[0]; cen=float(np.average(np.arange(W),weights=q[:int(h*.5),:,3].sum(0))); ref=D[n]['f']
        D[n][z]={'r':[x,0,W,h],'x':round(cen if z=='l' else W/2,1),'corte':(.86 if n=='sela' else ref['corte']),'perna':[int(perna.min()),int(perna.max())]}
if os.path.exists(G+'mae.png'):
    (a,_,_),(b,_,_)=tira('mae',2); k=190/a.shape[0]; O,X=folha([muda(a,k),muda(b,k)]); grava('rata',O); q=R0+'arte/bichos.js'; s=open(q).read(); j=s.index('{"'); B,g=json.JSONDecoder().raw_decode(s[j:]); wa,wb=round(a.shape[1]*k),round(b.shape[1]*k); B['rata']={'p':[0,0,wa,round(a.shape[0]*k)],'g':[X[1],0,wb,round(b.shape[0]*k)]}; open(q,'w').write(s[:j]+json.dumps(B,separators=(',',':'))+s[j+g:])
open(p,'w').write(t[:i]+json.dumps(D,separators=(',',':'))+t[i+f:]); print(D['sela-luta'],D['sela'],D['corin'])
