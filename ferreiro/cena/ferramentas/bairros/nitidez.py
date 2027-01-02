# RRDBNet 6 blocos (Real-ESRGAN anime 6B, BSD-3), em ladrilhos
import torch,torch.nn as n,torch.nn.functional as F,numpy as np,cv2,sys,time
torch.set_num_threads(4)
class D(n.Module):
    def __init__(s,f=64,g=32):
        super().__init__()
        for i in range(5): setattr(s,f'conv{i+1}',n.Conv2d(f+i*g,g if i<4 else f,3,1,1))
    def forward(s,x):
        L=[x]
        for i in range(4): L.append(F.leaky_relu(getattr(s,f'conv{i+1}')(torch.cat(L,1)),.2))
        return s.conv5(torch.cat(L,1))*.2+x
class R(n.Module):
    def __init__(s): super().__init__(); s.rdb1,s.rdb2,s.rdb3=D(),D(),D()
    def forward(s,x): return s.rdb3(s.rdb2(s.rdb1(x)))*.2+x
class N(n.Module):
    def __init__(s):
        super().__init__(); c=lambda a,b:n.Conv2d(a,b,3,1,1); s.conv_first=c(3,64); s.body=n.Sequential(*[R() for _ in range(6)]); s.conv_body=c(64,64); s.conv_up1=c(64,64); s.conv_up2=c(64,64); s.conv_hr=c(64,64); s.conv_last=c(64,3)
    def forward(s,x):
        l=lambda t:F.leaky_relu(t,.2); f=s.conv_first(x); f=f+s.conv_body(s.body(f)); f=l(s.conv_up1(F.interpolate(f,scale_factor=2))); f=l(s.conv_up2(F.interpolate(f,scale_factor=2))); return s.conv_last(l(s.conv_hr(f)))
m=N(); m.load_state_dict(torch.load(sys.argv[3],map_location='cpu',weights_only=True)['params_ema']); m.eval()
I=cv2.imread(sys.argv[1])[...,::-1].astype('float32')/255; h,w=I.shape[:2]; k=2; O=np.zeros((h*k,w*k,3),'float32'); T=192; b=10; t=time.time(); P=np.pad(I,((b,b),(b,b),(0,0)),'reflect')
with torch.inference_mode():
    for y in range(0,h,T):
        for x in range(0,w,T):
            q=P[y:y+T+2*b,x:x+T+2*b]; r=m(torch.from_numpy(q.copy()).permute(2,0,1)[None])[0].permute(1,2,0).numpy(); r=cv2.resize(r,(q.shape[1]*k,q.shape[0]*k),interpolation=cv2.INTER_AREA); r=r[b*k:-b*k,b*k:-b*k]; O[y*k:y*k+r.shape[0],x*k:x*k+r.shape[1]]=r
        print(y,round(time.time()-t),flush=True)
cv2.imwrite(sys.argv[2],(O.clip(0,1)*255).astype('uint8')[...,::-1])
