import cv2,numpy as np,onnxruntime as o
S=o.InferenceSession('seg.onnx');D=o.InferenceSession('dep.onnx');print([(i.name,i.shape) for i in S.get_inputs()],[(i.name,i.shape) for i in D.get_inputs()])
for n,f in (('fica','u11.img'),('foge','u10.img')):
    I=cv2.imread(f);cv2.imwrite(n+'.png',I);H,W=I.shape[:2]
    c=np.zeros((1024,1024,3),'float32');w=round(W*1024/H);x=(1024-w)//2;c[:,x:x+w]=cv2.resize(I[...,::-1],(w,1024),interpolation=cv2.INTER_AREA)/255.
    m=S.run(None,{S.get_inputs()[0].name:c.transpose(2,0,1)[None]})[0][0,0];m=cv2.resize(m[:,x:x+w],(W,H),interpolation=cv2.INTER_CUBIC).clip(0,1);cv2.imwrite(n+'-m.png',m*255)
    c=cv2.resize(I[...,::-1],(700,1050),interpolation=cv2.INTER_AREA)/255.;c=(c-[.485,.456,.406])/[.229,.224,.225]
    d=D.run(None,{D.get_inputs()[0].name:c.transpose(2,0,1)[None].astype('float32')})[0].squeeze();d=(d-d.min())/(d.max()-d.min());cv2.imwrite(n+'-d.png',cv2.resize(d,(W,H),interpolation=cv2.INTER_CUBIC).clip(0,1)*65535 .__int__() if 0 else (cv2.resize(d,(W,H)).clip(0,1)*255))
L=[cv2.imread(n+e+'.png') for n in('fica','foge') for e in('-m','-d')];cv2.imwrite('../ver.png',cv2.resize(np.hstack(L),None,fx=.45,fy=.45))
