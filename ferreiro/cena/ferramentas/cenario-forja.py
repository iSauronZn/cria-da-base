import cv2
from PIL import Image
O='/home/user/cria-da-base/ferreiro/cena/arte/'
for n in ['forja','mao']:
    g=cv2.resize(cv2.imread(n+'2.png'),(1504,2672),interpolation=cv2.INTER_AREA); Image.fromarray(g[...,::-1]).save(O+n+'.webp',quality=84,method=4); Image.open(n+'.png').convert('RGB').save(O+'originais/'+n+'.webp',quality=95)
    if n=='forja': b=cv2.GaussianBlur(cv2.resize(g,(752,1336),interpolation=cv2.INTER_AREA),(0,0),5); Image.fromarray(b[...,::-1]).save(O+'fundo-forja.webp',quality=86)
