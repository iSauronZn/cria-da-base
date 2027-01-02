"""Brask de luta. uso: python3 brask_luta.py PASTA (com bk-p.png e bk-g2.png do FLUX.2, 896, fundo cinza) -> grupo/bk-p.png, grupo/bk-g.png, arte/brask-luta.webp e medidas em arte/bichos.js
a espada da pintura do golpe saiu errada: aqui ela recebe a lâmina da pose de guarda"""
import os,sys,cv2,numpy as np
P=sys.argv[1]+'/'; D=os.path.dirname(os.path.abspath(__file__))+'/'; a,b=cv2.imread(P+'bk-p.png'),cv2.imread(P+'bk-g2.png'); K=896/720
bg=np.median(b[:60,:200].reshape(-1,3),0); b=cv2.copyMakeBorder(b,0,0,0,300,cv2.BORDER_CONSTANT,value=bg.tolist())
pol=lambda *q:np.int32([[x*K,y*K] for x,y in q])
cv2.fillPoly(b,[pol((612,188),(740,150),(740,225),(612,222))],bg.tolist())
# lâmina da guarda: da base (457,211) à ponta (643,24); vai para a mão da frente, na direção do cabo
m=np.zeros(a.shape[:2],'uint8'); cv2.fillPoly(m,[pol((443,205),(470,228),(650,40),(650,18),(630,18))],255); dif=np.abs(a.astype(int)-np.median(a[:60,:200].reshape(-1,3),0)).max(2); m[dif<26]=0; m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),'uint8'))
p0,p1=np.array([457,216])*K,np.array([643,24])*K; q0=np.array([612,207])*K; ang=-np.radians(16); u=(p1-p0)/np.linalg.norm(p1-p0); v=np.array([np.cos(ang),np.sin(ang)]); R=np.array([[u@v,-(u[0]*v[1]-u[1]*v[0])],[u[0]*v[1]-u[1]*v[0],u@v]]); t=q0-R@p0; M=np.hstack([R,t[:,None]]); s=(b.shape[1],b.shape[0])
L=cv2.warpAffine(a,M,s,flags=cv2.INTER_CUBIC); A=cv2.GaussianBlur(cv2.warpAffine(m,M,s),(0,0),.8)[...,None]/255.; b=(b*(1-A)+L*A).astype('uint8')
n=np.array([-v[1],v[0]]); g0,g1=[tuple(int(c) for c in q0+n*k*K) for k in(-25,25)]
for cor,w in(((16,12,14),17),((74,66,66),9)): cv2.line(b,g0,g1,cor,w,cv2.LINE_AA)
cv2.imwrite(D+'grupo/bk-p.png',a); cv2.imwrite(D+'grupo/bk-g.png',b)
_f=D+'grupo.py'; _s=open(_f).read(); __file__=_f; exec(_s[:_s.index("p=R0+'arte/medidas.js'")])
(a,_,_),(b,_,_)=tira('bk-p')[0],tira('bk-g')[0]; e=300/a.shape[0]; a,b=muda(a,e),muda(b,e); O,X=folha([a,b]); grava('brask-luta',O)
q=R0+'arte/bichos.js'; s=open(q).read(); j=s.index('{"'); B,g=json.JSONDecoder().raw_decode(s[j:]); B['brask-luta']={c:[x,0,w.shape[1],w.shape[0]] for c,x,w in zip('pg',X,[a,b])}; open(q,'w').write(s[:j]+json.dumps(B,separators=(',',':'))+s[j+g:]); print(B['brask-luta'])
