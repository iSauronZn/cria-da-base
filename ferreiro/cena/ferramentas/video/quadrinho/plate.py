import cv2,numpy as np,onnxruntime as o
S=o.InferenceSession('lama.onnx');print([(i.name,i.shape) for i in S.get_inputs()]);D=o.InferenceSession('dep.onnx')
for n in('fica','foge'):
    I=cv2.imread(n+'.png');H,W=I.shape[:2];m=cv2.imread(n+'-m.png',0);m=(cv2.dilate((m>40).astype('uint8'),np.ones((25,25)))*255)
    if n=='foge': cv2.rectangle(m,(825,1170),(1015,1285),255,-1)
    P=I.copy()
    for p in range(2):
        i=cv2.resize(P if p else I,(512,512),interpolation=cv2.INTER_AREA);k=cv2.resize(m,(512,512),interpolation=cv2.INTER_NEAREST)
        r=S.run(None,{S.get_inputs()[0].name:(i[...,::-1]/255.).transpose(2,0,1)[None].astype('float32'),S.get_inputs()[1].name:(k>0)[None,None].astype('float32')})[0][0].transpose(1,2,0)[...,::-1]
        r=cv2.resize((r if r.max()>2 else r*255).astype('float32'),(W,H),interpolation=cv2.INTER_CUBIC);a=cv2.GaussianBlur(m,(0,0),4)[...,None]/255.;P=(I*(1-a)+r*a).clip(0,255).astype('uint8');break
    cv2.imwrite(n+'-p.png',P);c=cv2.resize(P[...,::-1],(700,1050),interpolation=cv2.INTER_AREA)/255.;c=(c-[.485,.456,.406])/[.229,.224,.225];d=D.run(None,{D.get_inputs()[0].name:c.transpose(2,0,1)[None].astype('float32')})[0].squeeze();d=(d-d.min())/(d.max()-d.min());cv2.imwrite(n+'-pd.png',(cv2.resize(d,(W,H)).clip(0,1)*255).astype('uint8'))
cv2.imwrite('../ver.png',cv2.resize(np.hstack([cv2.imread(n+e) for n in('fica','foge') for e in('-p.png','-pd.png')]),None,fx=.45,fy=.45))
