import numpy as np,cv2,onnxruntime as o
s=o.InferenceSession('m/anime.onnx',providers=['CPUExecutionProvider']); L=[]
for n in ['porta','perfil','frentem','frente']:
    im=cv2.imread(n+'.png')[...,::-1]; h,w=im.shape[:2]; x=cv2.resize(im,(1024,1024),interpolation=cv2.INTER_AREA).astype('float32'); x=x/x.max()-np.array([.485,.456,.406],'float32'); a=s.run(None,{s.get_inputs()[0].name:x.transpose(2,0,1)[None].astype('float32')})[0][0,0]; a=(a-a.min())/(a.max()-a.min()); a=cv2.resize(a,(w,h),interpolation=cv2.INTER_CUBIC).clip(0,1); cv2.imwrite(n+'_a.png',(a*255).astype('uint8')); v=im*a[...,None]+np.array([60,170,90])*(1-a[...,None]); L.append(v[...,::-1])
cv2.imwrite('rec.png',cv2.resize(np.hstack(L),None,fx=.45,fy=.45,interpolation=cv2.INTER_AREA))
