from rostos import *
# expressão antiga (folha 4x2) colada no recorte: serve de ponto de partida
F={'bran':('bran-expressoes',dict(triste=7,choque=6,leve=2)),'edric':('edric-expressoes',dict(choque=1,triste=2,frio=6)),'jovem':('bran-jovem-expressoes',dict(leve=1,triste=6)),'menino':('edric-menino-expressoes',dict(leve=1,triste=6)),'velho':('bran-velho-expressoes',dict(triste=7,leve=2))}
if __name__=='__main__':
    V=[]
    for k,(a,q) in F.items():
        im,x,y=abre(k); H,W=im.shape[:2]; s=cv2.imread(A+a+'.webp').astype('float32'); ch,cw=s.shape[0]//2,s.shape[1]//4; x0,y0,x1,y1=R[k][1]
        for n,i in q.items():
            c=s[(i-1)//4*ch:(i-1)//4*ch+ch,(i-1)%4*cw:(i-1)%4*cw+cw]; w,h=round((x1-x0)*W),round((y1-y0)*H); c=cv2.resize(c,(w,h),interpolation=cv2.INTER_CUBIC); o=im.copy(); X,Y=round(x0*W),round(y0*H); m=np.zeros((h,w),'float32'); m[16:-16,16:-16]=1; m=cv2.GaussianBlur(m,(0,0),6)[...,None]; o[Y:Y+h,X:X+w]=o[Y:Y+h,X:X+w]*(1-m)+c*m
            z=255*(o[y:y+T,x:x+T].clip(0,255)/255)**R[k][2]; cv2.imwrite(f'r/{k}-{n}.png',z.astype('uint8')); V.append(cv2.resize(z,(400,400)))
    V+=[V[0]*0]*(12-len(V)); cv2.imwrite('v3.png',np.vstack([np.hstack(V[:6]),np.hstack(V[6:])]))
