"""Pintura de bairro -> arte do jogo. uso, nesta pasta: python3 nitidez.py mercado.png /tmp/2x.png RealESRGAN_x4plus_anime_6B.pth && python3 bairro.py mercado /tmp/2x.png
mistura a versão nítida com a original (o filtro engrossa o traço) e tira um pouco da cor, que o jogo já puxa."""
import cv2,sys,numpy as np
N=cv2.imread(sys.argv[2]).astype('float32'); O=cv2.resize(cv2.imread(sys.argv[1]+'.png'),(N.shape[1],N.shape[0]),interpolation=cv2.INTER_LANCZOS4).astype('float32')
A=N*.6+O*.4; g=A.mean(2,keepdims=True); A=(g+(A-g)*.8)*1.06+4
cv2.imwrite('../../../arte/bairro-'+sys.argv[1]+'.webp',A.clip(0,255).astype('uint8'),[cv2.IMWRITE_WEBP_QUALITY,80])
