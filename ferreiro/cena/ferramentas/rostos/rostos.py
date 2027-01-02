# recorte 640x640 em tamanho real do rosto de cada personagem, e a volta: alinha o que o FLUX devolveu e aproveita só olhos ou boca
import cv2,sys,numpy as np
A='/home/user/cria-da-base/ferreiro/cena/arte/'
R={'bran':('bran-frente',(.33,.235,.71,.452),.7),'edric':('edric-frente',(.3247,.2548,.7046,.4749),.85),'jovem':('bran-jovem',(.33,.2347,.7046,.4348),.8),'menino':('edric-menino',(.3247,.3098,.7147,.5048),1.),'velho':('bran-velho',(.33,.2548,.7099,.4548),.75)}
T=640; PR=np.array([70,66,64],'float32')
def abre(k):
    im=cv2.imread(A+R[k][0]+'.webp',-1).astype('float32'); a=im[...,3:]/255 if im.shape[2]==4 else 1.; im=im[...,:3]*a+PR*(1-a); H,W=im.shape[:2]; x0,y0,x1,y1=R[k][1]; cx=int((x0+x1)/2*W); cy=int((y0+y1)/2*H); return im,cx-T//2,cy-T//2
def recorta(k): im,x,y=abre(k); return 255*(im[y:y+T,x:x+T].clip(0,255)/255)**R[k][2]
if __name__=='__main__':
    for k in R: cv2.imwrite(k+'.png',recorta(k).astype('uint8'))
    cv2.imwrite('todos.png',np.hstack([cv2.imread(k+'.png') for k in R]))
