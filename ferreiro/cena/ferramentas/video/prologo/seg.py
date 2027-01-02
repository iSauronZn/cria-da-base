import cv2,numpy as np,onnxruntime as o,sys
S=o.InferenceSession('seg.onnx');N=S.get_inputs()[0].name
def seg(I):
    H,W=I.shape[:2];s=1024/max(H,W);h,w=round(H*s),round(W*s);c=np.zeros((1024,1024,3),'float32');y,x=(1024-h)//2,(1024-w)//2
    c[y:y+h,x:x+w]=cv2.resize(I[...,::-1],(w,h),interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC)/255.
    m=S.run(None,{N:c.transpose(2,0,1)[None]})[0][0,0];return cv2.resize(m[y:y+h,x:x+w],(W,H),interpolation=cv2.INTER_CUBIC).clip(0,1)
REC={'c5':[(100,290,970,590),(60,600,960,1480)],'c6':[(30,270,1000,510),(60,600,980,1480)],'c8':[(560,420,900,640),(0,560,1000,1300)],'c1':[(0,420,360,1340),(290,390,750,1060),(660,420,1024,1470)],'c2':[(0,340,360,660),(130,430,920,1100),(740,390,1024,740),(0,860,480,1370),(580,870,1024,1430)]}
if __name__=='__main__':
    V=[]
    for n in 'c1 c2 c5 c6 c7 c8 c11'.split():
        I=cv2.imread(n+'.png');g=np.clip(255*(I/255.)**.55,0,255).astype('uint8');m=seg(g)
        for a,b,c,d in REC.get(n,[]): m[b:d,a:c]=np.maximum(m[b:d,a:c],seg(g[b:d,a:c]))
        cv2.imwrite(n+'-m.png',m*255);v=g*(m[...,None]*.8+.2);V.append(cv2.resize(v,(360,540)))
    cv2.imwrite('../ver.png',np.hstack(V))
