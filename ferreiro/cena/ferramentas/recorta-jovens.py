import cv2,numpy as np
from PIL import Image
O='/home/user/cria-da-base/ferreiro/cena/arte/'
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def pol(W,H,p,bl): m=np.zeros((H,W),'float32'); cv2.fillPoly(m,[np.array([[x*W,y*H] for x,y in p],'int32')],1.); return cv2.GaussianBlur(m,(0,0),bl)
def matte(n):
    im=cv2.imread(n+'.png').astype('float32'); H,W=im.shape[:2]; a=cv2.imread(n+'_a.png',0)/255.; bg=np.median(im[:60,:200].reshape(-1,3),0); lum=im.mean(2); esc=ss(18,60,bg.mean()-lum); perto=cv2.dilate((a>.3).astype('float32'),np.ones((61,61)))
    m=np.maximum(ss(.15,.75,a),esc*perto*(np.mgrid[0:H,0:W][0]<.62*H))
    nucleo=pol(W,H,NUC[n],3); yy=np.mgrid[0:H,0:W][0]/H; cabelo=(1-nucleo)*(1-ss(LIM[n]-.01,LIM[n],yy)); return m*(1-cabelo)+np.minimum(m,esc)*cabelo
NUC={'jovem':[(.40,.185),(.62,.185),(.70,.27),(.755,.28),(.745,.35),(.69,.355),(.67,.5),(.70,.435),(.76,.44),(.80,.5),(.80,.7),(.2,.7),(.24,.45),(.28,.43),(.35,.47),(.34,.36),(.27,.33),(.27,.28),(.35,.25)],'menino':[(.36,.27),(.52,.235),(.63,.25),(.70,.33),(.785,.35),(.78,.42),(.70,.45),(.65,.51),(.65,.6),(.38,.6),(.38,.51),(.32,.44),(.255,.41),(.255,.35),(.34,.34)]}; LIM={'jovem':.455,'menino':.505}
P=[]
for n,arq in [('jovem','bran-jovem'),('menino','edric-menino')]:
    f=cv2.imread(n+'2.png').astype('float32'); H,W=f.shape[:2]; m=matte(n)
    if n=='menino':
        rosto=[(.33,.35),(.36,.30),(.40,.27),(.48,.245),(.52,.235),(.61,.24),(.66,.27),(.69,.31),(.71,.345),(.775,.355),(.775,.41),(.715,.44),(.69,.45),(.655,.50),(.64,.56),(.39,.56),(.38,.50),(.345,.45),(.31,.43),(.262,.40),(.262,.355),(.30,.36)]
        fora=1-pol(W,H,rosto,3); R=f[...,2]; cr=cv2.GaussianBlur(R-f[...,0],(0,0),1.5); dentro=1-ss(56,70,R); fora=fora*(1-ss(30,42,cr)); yy=np.mgrid[0:H,0:W][0]/H; xx=np.mgrid[0:H,0:W][1]/W
        cab=np.maximum(fora*(1-ss(150,175,R)),(1-fora)*dentro)*(1-ss(.500,.507,yy))
        olhos=[[(.335,.352),(.40,.345),(.44,.35),(.465,.368),(.45,.385),(.36,.383)],[(.565,.372),(.59,.352),(.64,.344),(.70,.354),(.67,.378),(.58,.38)],[(.46,.445),(.58,.445),(.58,.49),(.46,.49)],[(.485,.42),(.545,.42),(.545,.437),(.485,.437)],[(.345,.40),(.43,.40),(.44,.48),(.36,.47)],[(.60,.40),(.69,.40),(.68,.47),(.61,.47)],[(.40,.50),(.64,.50),(.64,.52),(.40,.52)]]
        for q in olhos: cab*=1-pol(W,H,q,2)
        f=f*(1-cab[...,None])+np.clip(f*np.array([1.5,2.2,2.38])+np.array([-2,0,3]),0,235)*cab[...,None]
        iris=(pol(W,H,olhos[0],2)+pol(W,H,olhos[1],2))[...,None]*(ss(8,40,f[...,0]-f[...,2])[...,None]); f=f*(1-iris)+f*np.array([.98,1.14,1.02])*iris
    cv2.imwrite(n+'3.png',f.clip(0,255)); g=cv2.resize(f,(1504,2672),interpolation=cv2.INTER_AREA).clip(0,255).astype('uint8'); mm=(cv2.resize(m,(1504,2672),interpolation=cv2.INTER_CUBIC).clip(0,1)*255).astype('uint8')
    Image.fromarray(np.dstack([g[...,::-1],mm])).save(O+arq+'.webp',quality=86,method=4); Image.open(n+'.png').convert('RGB').save(O+'originais/'+arq+'.webp',quality=95)
    s=cv2.resize(g,(760,1350)).astype(float); q=cv2.resize(mm,(760,1350))[...,None]/255.; P.append(s*q+np.array([30,70,140])*(1-q))
cv2.imwrite('figs.png',np.hstack([p[60:760] for p in P]))
