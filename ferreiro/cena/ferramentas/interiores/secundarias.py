"""Pinturas das missões secundárias do capítulo 2 (FLUX.2): python3 secundarias.py PASTA
Salas e fundo de luta -> arte/, quadrinhos -> cena/arte/, itens -> arte/itens/. Pula o que não existe."""
import os,sys,cv2
R=os.path.normpath(os.path.dirname(os.path.abspath(__file__))+'/../../..')+'/';P=sys.argv[1]+'/'
def g(a,b,h,q=84):
    if not os.path.exists(P+a+'.png'): return print('falta',a)
    I=cv2.imread(P+a+'.png');cv2.imwrite(R+b+'.webp',cv2.resize(I,(round(I.shape[1]*h/I.shape[0]),h),interpolation=cv2.INTER_LANCZOS4 if h>I.shape[0] else cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,q]);print(b)
g('tv-sala','arte/int-taverna',1296);g('iv-quarto','arte/int-ivo',1296,82);g('sp-sala','arte/int-tear',1296,82);g('sp-sala2','arte/int-tear',1296,82);g('tv-luta','arte/luta-taverna',800,80)
for n,a in(('moeda','moeda'),('porta','porta2'),('ivo','ivo2'),('cabo','cabo')): g('sc-'+a,'cena/arte/sec-'+n,1700)
