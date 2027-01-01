"""cola o desenho da Pedreira Real em arte/mapa.webp, como tinta. Rodar uma vez, nesta pasta, depois do mapa.py."""
import cv2,numpy as np
A='../../../arte/mapa.webp'; M=cv2.imread(A).astype('f4'); I=cv2.imread('pedreira.png')[112:334,28:494].astype('f4'); fundo=cv2.imread('pedreira.png')[360:480,60:440].reshape(-1,3).mean(0)
w=142; h=round(w*I.shape[0]/I.shape[1]); T=cv2.resize(np.clip(I/fundo*1.03,0,1),(w,h),interpolation=cv2.INTER_AREA)*np.array([.9,.97,1],'f4'); m=np.zeros((h,w),'f4'); m[5:-5,5:-5]=1; m=cv2.GaussianBlur(m,(0,0),2.5)[...,None]
x,y=400-w//2,892; M[y:y+h,x:x+w]*=T*m+1-m; cv2.imwrite(A,M.clip(0,255).astype('uint8'),[cv2.IMWRITE_WEBP_QUALITY,88]); print(h)
