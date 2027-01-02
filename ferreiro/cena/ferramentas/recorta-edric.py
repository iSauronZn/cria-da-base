exec(open('fundo.py').read().split("im=L('frentem'); a0=")[0]); src=open('fundo.py').read(); i=src.index("def limpa("); exec(src[i:src.index("fre=L('frente')")])
from PIL import Image
im=L('edric'); a=cv2.imread('edric_a.png',0)/255.; a=ss(.12,.8,a); a=np.maximum(a,pol([(0,.66),(.27,.6),(.74,.6),(1,.655),(1,1.1),(0,1.1)],3)*(a>-1)); cv2.imwrite('edric_m.png',a*255)
b=limpa(im,a); b=cv2.GaussianBlur(b,(0,0),2); O='/home/user/cria-da-base/ferreiro/cena/arte/'; Image.fromarray(b[...,::-1].clip(0,255).astype('uint8')).save(O+'fundo-casa.webp',quality=88)
f=cv2.resize(cv2.imread('edric2.png'),(1504,2672),interpolation=cv2.INTER_AREA); m=cv2.resize(cv2.imread('edric_m.png',0),(1504,2672),interpolation=cv2.INTER_CUBIC); Image.fromarray(np.dstack([f[...,::-1],m])).save(O+'edric-frente.webp',quality=86,method=4); Image.open('edric.png').convert('RGB').save(O+'originais/edric.webp',quality=95)
g=cv2.resize(f,(470,835)).astype(float); q=cv2.resize(m,(470,835))[...,None]/255.; cv2.imwrite('rece.png',np.hstack([g*q+np.array([90,170,60])*(1-q),cv2.resize(b,(470,835))]))
