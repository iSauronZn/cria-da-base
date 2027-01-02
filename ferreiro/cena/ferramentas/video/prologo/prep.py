import cv2,numpy as np,onnxruntime as o
from seg import seg
L=o.InferenceSession('lama.onnx');D=o.InferenceSession('dep.onnx')
def lama(I,m,box=None):
    a,b,c,d=box or (0,0,I.shape[1],I.shape[0]);J=I[b:d,a:c];k=m[b:d,a:c];H,W=J.shape[:2]
    i=cv2.resize(J,(512,512),interpolation=cv2.INTER_AREA);q=cv2.resize(k,(512,512),interpolation=0)
    r=L.run(None,{L.get_inputs()[0].name:(i[...,::-1]/255.).transpose(2,0,1)[None].astype('float32'),L.get_inputs()[1].name:(q>0)[None,None].astype('float32')})[0][0].transpose(1,2,0)[...,::-1]
    r=cv2.resize((r if r.max()>2 else r*255).astype('float32'),(W,H),interpolation=cv2.INTER_CUBIC);w=cv2.GaussianBlur(k,(0,0),3)[...,None]/255.;O=I.copy();O[b:d,a:c]=(J*(1-w)+r*w).clip(0,255);return O
def quad(m,x0,y0,x1,y1,g):
    v=np.array([x1-x0,y1-y0],float);v/=np.hypot(*v);n=np.array([-v[1],v[0]])*g;cv2.fillPoly(m,[np.int32([(x0,y0)+n,(x1,y1)+n,(x1,y1)-n,(x0,y0)-n])],255)
LAN=[(208,345,388,96,11),(895,430,793,284,15),(765,1410,400,1100,22),(820,960,972,840,13),(560,1098,726,1042,11),(118,826,45,646,13)]
def dep(P):
    c=cv2.resize(P[...,::-1],(700,1050),interpolation=cv2.INTER_AREA)/255.;c=(c-[.485,.456,.406])/[.229,.224,.225];d=D.run(None,{D.get_inputs()[0].name:c.transpose(2,0,1)[None].astype('float32')})[0].squeeze();return (cv2.resize((d-d.min())/(d.max()-d.min()),(1024,1536)).clip(0,1)*255).astype('uint8')
V=[]
for n in 'c1 c2 c5 c6 c7 c8 c11'.split():
    I=cv2.imread(n+'.png');m=cv2.imread(n+'-m.png',0)
    if n in('c1','c2'):
        k=np.zeros((1536,1024),'uint8');cv2.rectangle(k,(856,42),(888,126),255,-1);I=lama(I,k,(600,0,1024,420))
    if n=='c2':
        for q in LAN: quad(m,*q)
    if n=='c6':
        g=cv2.GaussianBlur(I,(0,0),1.2);z=np.zeros_like(m)
        for a,b,c,d in((60,325,185,475),(265,292,375,422),(460,290,552,420),(672,318,784,470),(845,336,980,494)):
            s=((g[b:d,a:c,2]<62)*255).astype('uint8');s=cv2.morphologyEx(s,cv2.MORPH_OPEN,np.ones((3,3)));nn,lb,st,_=cv2.connectedComponentsWithStats(s);j=1+st[1:,4].argmax();s=((lb==j)*255).astype('uint8');cs,_=cv2.findContours(s,0,2);cv2.drawContours(s,cs,-1,255,-1);z[b:d,a:c]=s
        m[:560]=0;m=np.maximum(m,cv2.GaussianBlur(z,(0,0),.8))
    if n=='c8': m[:560]=0
    if n=='c11':
        g=np.full(I.shape[:2],2,'uint8');P=[(410,0),(760,0),(655,240),(640,290),(640,560),(570,570),(605,620),(590,780),(510,795),(400,765),(290,470),(370,260)]
        g[:]=0;cv2.fillPoly(g,[np.int32(P)],3);e=cv2.erode((g>0).astype('uint8'),np.ones((45,45)));g[e>0]=1
        cv2.grabCut(np.clip(255*(I/255.)**.6,0,255).astype('uint8'),g,None,np.zeros((1,65)),np.zeros((1,65)),5,cv2.GC_INIT_WITH_MASK);m=cv2.GaussianBlur((((g==1)|(g==3))*255).astype('uint8'),(0,0),1)
    cv2.imwrite(n+'.png' if n in('c1','c2') else n+'.png',I);cv2.imwrite(n+'-m.png',m)
    P=lama(I,cv2.dilate((m>30).astype('uint8'),np.ones((27,27)))*255);cv2.imwrite(n+'-p.png',P);d=dep(P);cv2.imwrite(n+'-pd.png',d);V+=[P,cv2.cvtColor(m,8)]
for n in('c3','c4'): cv2.imwrite(n+'-pd.png',dep(cv2.imread(n+'.png')))
# folhas
CX={'fA':[(0,385),(395,760),(770,1150),(1180,1536)],'fB':[(0,384),(390,722),(728,1105),(1105,1536)],'fC':[(0,520),(430,1050),(895,1536)],'fD':[(0,292),(292,876),(780,1110),(1115,1536)]}
T=[]
for n,cs in CX.items():
    I=cv2.imread(n+'.png')
    for j,(a,b) in enumerate(cs):
        J=I[:,a:b].copy();gr=np.median(I[:40].reshape(-1,3),0);df=np.abs(J.astype(float)-gr).max(2);m=seg(J)
        if n=='fC' and j==1: q=np.zeros(m.shape,'uint8');cv2.fillPoly(q,[np.int32([(0,0),(430,0),(430,360),(630,360),(630,400),(480,400),(500,560),(565,700),(430,1023),(0,1023)])],1);m*=q; m[:,:10]*=0
        if n=='fC' and j==2: q=np.ones(m.shape,'uint8');cv2.fillPoly(q,[np.int32([(0,0),(90,0),(40,230),(0,420)])],0);q[500:,:25]=0;cv2.fillPoly(q,[np.int32([(0,540),(95,600),(130,720),(0,1023)])],0);m*=q;k=np.zeros(m.shape,'uint8');cv2.fillPoly(k,[np.int32([(20,372),(152,378),(152,392),(20,398)])],255);J=lama(J,k,(0,200,400,600))
        if n=='fD' and j==1: q=np.ones(m.shape,'uint8');m*=q
        if n=='fD' and j==2: q=np.ones(m.shape,'uint8');q[370:430,:95]=0;m*=q
        m=np.maximum(m,np.clip((df-28)/25,0,1)*(cv2.dilate((m>.5).astype('uint8'),np.ones((9,9)))));m[df<9]*=.0
        if n=='fD' and j==3:
            m[780:,:110]=0;m[815:,110:280]=0
        nn,lb,st,_=cv2.connectedComponentsWithStats((m>.3).astype('uint8'));kp=[i for i in range(1,nn) if st[i,4]>900];m*=np.isin(lb,kp)
        cv2.imwrite(f'{n}{j+1}.png',np.dstack([J,(m*255).clip(0,255).astype('uint8')]));w=m[...,None];T.append((J*w+np.array([90,140,60])*(1-w)).astype('uint8'))
cv2.imwrite('../ver.png',np.hstack([cv2.resize(x,(200,300)) for x in V]));cv2.imwrite('../ver2.png',np.hstack([cv2.resize(x,(int(x.shape[1]*.36),368)) for x in T]))
