"""Rodar nesta pasta. hospedaria.png (pintada a partir de hospedaria-planta.png) -> arte/int-hospedaria.webp, com a segunda mesa copiada no sentido das tábuas."""
import cv2,numpy as np
A=cv2.imread('hospedaria.png').astype('float32'); B=A.copy(); dx,dy=318,118
m=np.zeros(A.shape[:2],'float32'); cv2.ellipse(m,(214,518),(136,102),0,0,360,1,-1); m=cv2.GaussianBlur(m,(0,0),5)[...,None]
T=np.float32([[1,0,dx],[0,1,dy]]); w=(A.shape[1],A.shape[0]); a=cv2.warpAffine(A,T,w); k=cv2.warpAffine(m,T,w)[...,None]
B=A*(1-k)+a*k*np.float32([.9,.88,.86]); B=B[24:,16:752]
cv2.imwrite('../../../arte/int-hospedaria.webp',B.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,86])
