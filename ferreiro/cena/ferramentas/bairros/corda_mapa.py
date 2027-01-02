"""o mapa da ponte velha: a pintura (cd-mapa4.png) saiu com a ponte terminando no ar. Aqui o penhasco da torre vem até ela. uso: python3 corda_mapa.py cd-mapa4.png SAIDA.png"""
import sys,cv2,numpy as np
I=cv2.imread(sys.argv[1]).astype('float32'); H,W=I.shape[:2]; K=1.28; dx,dy=-122,34
def masc(P,f): m=np.zeros((H,W),'uint8'); cv2.fillPoly(m,[np.int32([[x*K,y*K] for x,y in P])],255); return cv2.GaussianBlur(m,(0,0),f).astype('float32')[...,None]/255
M=lambda a:cv2.warpAffine(a,np.float32([[1,0,dx*K],[0,1,dy*K]]),(W,H),borderMode=cv2.BORDER_REPLICATE)
c=masc([(596,-90),(600,60),(566,118),(564,190),(572,232),(556,270),(548,330),(556,400),(620,410),(690,440),(800,455),(880,540),(900,700),(1200,700),(1200,-90)],4)
f=masc([(461,312),(474,312),(476,333),(524,333),(526,312),(537,312),(540,380),(541,470),(600,466),(636,490),(640,530),(660,600),(320,600),(330,520),(350,480),(390,462),(449,470),(452,400),(460,360)],1.6)
a=M(c)[...,None] if M(c).ndim==2 else M(c); o=I*(1-a)+M(I)*a; o=o*(1-f)+I*f
o=o[int(dy*K):,:int((1000+dx)*K)].clip(0,255).astype('uint8') # corta a sobra da direita e de cima
m=np.zeros(o.shape[:2],'uint8'); cv2.polylines(m,[np.int32([(392,284),(430,314),(470,344),(510,364),(566,386)])],False,255,13); cv2.rectangle(m,(538,408),(586,446),255,-1); o=cv2.inpaint(o,m,5,cv2.INPAINT_TELEA) # cordas que ficaram soltas
cv2.imwrite(sys.argv[2],o); print(o.shape)
