"""Bonecos a partir das folhas novas: python novos.py  (usa o recorte de bonecos.py)"""
import sys,json,re,cv2,numpy as np
R0='/home/user/cria-da-base/ferreiro/'; sys.path.insert(0,R0+'cena/ferramentas/rostos')
from bonecos import recorta,partes,pes,corte
ALT=300; GAMA=.56
def cor(P,t=.70):
    P=P.copy(); c=P[...,:3].clip(0,255)/255; c=((c-.045)/t).clip(0,1); L=c.mean(2,keepdims=True); s=c.max(2,keepdims=True)-c.min(2,keepdims=True)
    c=np.where(c>.62,.62+(c-.62)*.45,c); L=c.mean(2,keepdims=True); c=L+(c-L)*(1.35+.5*np.clip(s*4,0,1)); c=c.clip(0,1)**.92; pele=np.clip((c[...,2:]-c[...,:1])*5-.25,0,1); c=c*(1-pele)+c*np.array([.80,.97,1.08])*pele; P[...,:3]=255*c.clip(0,1); return P
def reduz(P,s,larg=1.08):
    pre=P.copy(); pre[...,:3]*=pre[...,3:]/255; w,h=max(1,round(P.shape[1]*s*larg)),max(1,round(P.shape[0]*s)); q=cv2.resize(pre,(w,h),interpolation=cv2.INTER_AREA); q[...,:3]/=np.maximum(q[...,3:]/255,1e-3)
    b=cv2.GaussianBlur(q[...,:3],(0,0),1); q[...,:3]+= (q[...,:3]-b)*.5; return q.clip(0,255).astype('uint8')
def grava(k,cel,maos={}):
    W=sum(q.shape[1]+4 for _,q in cel); H=max(q.shape[0] for _,q in cel); F=np.zeros((H,W,4),'uint8'); x=0; M={}
    for n,q in cel:
        h,w=q.shape[:2]; F[:h,x:x+w]=q; m={'r':[x,0,w,h],'x':round(float(pes(q,.2 if n in 'pg' else .06)),1)}
        if n in 'flc':
            m['corte']=corte(q) if n!='l' else 0; A=q[...,3]>120; r=np.where(A[int(h*.9):int(h*.965)].any(0))[0]; m['perna']=[int(r.min()),int(r.max())]; v=np.where(A[int(h*.49):int(h*.56)].any(0))[0]; m['mao']=[int(v.min()),int(v.max())]
        if n in maos: m['maos']=maos[n]
        if n=='g': m['x']=M['p']['x']
        M[n]=m; x+=w+4
    if 'l' in M: M['l']['corte']=max(M['f']['corte'],M['c']['corte'])
    cv2.imwrite(R0+f'arte/{k}.webp',F,[cv2.IMWRITE_WEBP_QUALITY,90]); return M,F
J={}
R=cor(recorta(cv2.imread('teo.png'))); Q=partes(R,5); s=ALT/Q[0].shape[0]; print([q.shape for q in Q])
J['teo'],F=grava('teo',[(n,reduz(q,s)) for n,q in zip('flcpg',Q)],{'p':[round((1063-808)*s*1.08),round((235-98)*s),10],'g':[round((1503-1156)*s*1.08),round((238-108)*s),10]})
cv2.imwrite('v-teo.png',F)
R=cor(recorta(cv2.imread('nino.png')),.54); Q=partes(R,3); s=ALT/Q[0].shape[0]; J['nino'],F=grava('nino',[(n,reduz(q,s)) for n,q in zip('flc',Q)]); cv2.imwrite('v-nino.png',F); print('nino',J['nino'])
def vinho(P):   # pano vermelho volta ao vinho fechado do desenho
    c=P[...,:3].astype('float32')/255; r=c[...,2:]; m=np.clip((.62-c[...,1:2]/np.maximum(r,.02))*6,0,1)*np.clip((r-.12)*8,0,1); L=c.mean(2,keepdims=True)
    c=c*(1-m)+(L+(c-L)*.62)*np.array([1.06,.92,.88])*m; P=P.copy(); P[...,:3]=255*c.clip(0,1); return P
def fecha(P,q):   # tira o excesso de cor do pano
    c=P[...,:3].astype('float32'); L=c.mean(2,keepdims=True); P=P.copy(); P[...,:3]=((L+(c-L)*q)*.93).clip(0,255); return P
def luta5(k,t,pp,gg,r):   # folha de cinco poses; pp e gg: punho da frente na folha inteira
    R=cor(recorta(cv2.imread(k+'.png')),t); R=vinho(R) if k=='dorran' else R; R=fecha(R,.55) if k in ('saqueador','tobias') else R; Q=partes(R,5); s=ALT/Q[0].shape[0]; A=(R[...,3]>90).astype('uint8'); _,_,B,_=cv2.connectedComponentsWithStats(A,connectivity=8)
    def org(p,q): return min(((abs(b[2]-q.shape[1])+abs(b[3]-q.shape[0]),b[0],b[1]) for b in B[1:] if b[0]<=p[0]<=b[0]+b[2] and b[1]<=p[1]<=b[1]+b[3]))[1:]
    m={}
    for x,p,q in (('p',pp,Q[3]),('g',gg,Q[4])): a=org(p,q); m[x]=[round(float((p[0]-a[0])*s*1.08)),round(float((p[1]-a[1])*s)),r]
    J[k],F=grava(k,[(n,reduz(q,s)) for n,q in zip('flcpg',Q)],m); cv2.imwrite(f'v-{k}.png',F); print(k,J[k])
luta5('garra',.58,(1120,322),(1508,248),13)
luta5('dorran',.62,(1130,256),(1508,244),13)
luta5('saqueador',.60,(980,306),(1465,297),13)
luta5('tobias',.62,(1142,262),(1642,258),13)
def anda3(k,t,q=1):   # folha de três poses
    R=cor(recorta(cv2.imread(k+'.png')),t); R=fecha(R,q) if q<1 else R; Q=partes(R,3); s=ALT/Q[0].shape[0]; J[k],F=grava(k,[(n,reduz(p,s)) for n,p in zip('flc',Q)]); cv2.imwrite(f'v-{k}.png',F); print(k,J[k])
anda3('joaquim',.58,.75)
anda3('marta',.78,.58)
anda3('otto',.82,.62)
anda3('hilda',.66,.8)
I=cv2.imread('fig1.png'); R=cor(recorta(I)); V=[]
N=[['lavrador','idosa','moca'],['lenhador','menina','velhinho']]
for i,(a,b) in enumerate([(0,765),(765,1536)]):
    T=R[a:b]; Q=partes(T,3); 
    for n,q in zip(N[i],Q): J['p-'+n],F=grava('p-'+n,[('f',reduz(q,ALT/742))]); V.append(cv2.copyMakeBorder(F,310-F.shape[0],0,0,6,cv2.BORDER_CONSTANT)); print(n,q.shape)
cv2.imwrite('v-fig.png',np.hstack(V)); V=[]
R=fecha(cor(recorta(cv2.imread('fig2.png')),.70),.72)   # soldados e o povo de Valdaço
for n,q in zip(['sold','enviado','padeiro','guarda','mulher','ruivo'],partes(R,6)): J['p-'+n],F=grava('p-'+n,[('f',reduz(q,ALT/800))]); V.append(cv2.copyMakeBorder(F,320-F.shape[0],0,0,6,cv2.BORDER_CONSTANT)); print(n,q.shape)
cv2.imwrite('v-fig2.png',np.hstack(V))
p=R0+'arte/medidas.js'; t=open(p).read(); i=t.index('{"'); D,f=json.JSONDecoder().raw_decode(t[i:]); D.update(J); open(p,'w').write(t[:i]+json.dumps(D,separators=(',',':'))+t[i+f:]); print(json.dumps(J['teo']))
