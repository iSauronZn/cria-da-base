"""pinturas do arquivo (FLUX.2): python3 arquivo.py PASTA -> arte/int-arquivo.webp (de aq-sala-g.png, ampliada por bairros/nitidez.py) e cena/arte/arq-*.webp. Pula o que não existe"""
import os,sys,cv2
R=os.path.normpath(os.path.dirname(os.path.abspath(__file__))+'/../../..')+'/';P=sys.argv[1]+'/';Q=[cv2.IMWRITE_WEBP_QUALITY,84]
for a,b,h in(('aq-sala-g','arte/int-arquivo',1664),('aq-gaveta2','cena/arte/arq-gaveta',1700),('aq-papel','cena/arte/arq-papel',1700),('aq-rosto2','cena/arte/arq-rosto',1700)):
    if not os.path.exists(P+a+'.png'): continue
    I=cv2.imread(P+a+'.png');cv2.imwrite(R+b+'.webp',cv2.resize(I,(round(I.shape[1]*h/I.shape[0]),h),interpolation=cv2.INTER_LANCZOS4 if h>I.shape[0] else cv2.INTER_AREA),Q)
