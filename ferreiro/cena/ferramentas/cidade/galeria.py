"""Galerias: grupo/maeve-*.png, batedor.png e aranha.png (FLUX.2, fundo cinza) -> arte/maeve-luta.webp, lado e costas de maeve, arte/batedor.webp e arte/aranha.webp. uso: python3 galeria.py"""
import re,os
_f=os.path.join(os.path.dirname(os.path.abspath(__file__)),'grupo.py'); _s=open(_f).read(); __file__=_f; exec(_s[:_s.index("p=R0+'arte/medidas.js'")])   # tira, muda, folha, grava
p=R0+'arte/medidas.js'; t=open(p).read(); i=t.index('{"'); D,f=json.JSONDecoder().raw_decode(t[i:])
k=.46; (a,ax,_),(b,bx,_)=tira('maeve-p')[0],tira('maeve-g')[0]; a,b=muda(a,k),muda(b,k); O,X=folha([a,b]); grava('maeve-luta',O)
D['maeve-luta']={n:{'r':[x,0,q.shape[1],q.shape[0]],'x':round((c-o)*k,1),'pe':q.shape[0]-.5} for n,x,q,c,o in (('p-arco',X[0],a,240,ax),('g-arco',X[1],b,232,bx))}
n='maeve'; F=cv2.imread(R0+'arte/maeve.webp',-1).astype('float32'); r=D[n]['f']['r']; F=F[:r[3],:r[2]]; L=[F]
for z in 'lc': q=tira('maeve-'+z)[0][0]; q=muda(q,r[3]/q.shape[0]); q[...,:3]*=.8; L.append(q)   # saíram mais claras que o desenho de frente
O,X=folha(L); grava(n,O)
for z,x,q in zip('lc',X[1:],L[1:]):
    h,W=q.shape[:2]; perna=np.where(q[int(h*.9):,:,3].max(0)>120)[0]; cen=float(np.average(np.arange(W),weights=q[:int(h*.5),:,3].sum(0))); D[n][z]={'r':[x,0,W,h],'x':round(cen if z=='l' else W/2,1),'corte':.86,'perna':[int(perna.min()),int(perna.max())]}
open(p,'w').write(t[:i]+json.dumps(D,separators=(',',':'))+t[i+f:])
def bicho(n,alto,tom=None,buraco=90,vira=0):
    if not os.path.exists(G+n+'.png'): return
    (a,_,_),(b,_,_)=tira(n,2,buraco); k=alto/a.shape[0]; L=[muda(a,k),muda(b,k)]
    if vira: L=[q[:,::-1].copy() for q in L]
    if tom:
        for q in L: q[...,:3]*=np.array(tom,'float32')
    O,X=folha(L); grava(n,O); q=R0+'arte/bichos.js'; s=open(q).read(); j=s.index('{"'); B,g=json.JSONDecoder().raw_decode(s[j:]); B[n]={c:[x,0,w.shape[1],w.shape[0]] for c,x,w in zip('pg',X,L)}; open(q,'w').write(s[:j]+json.dumps(B,separators=(',',':'))+s[j+g:]); print(n,B[n],B.get('rata'))
bicho('batedor',300,(.70,.77,.85),700); bicho('aranha',170,vira=1)
print(D['maeve'],D['maeve-luta'],D['sela'])
