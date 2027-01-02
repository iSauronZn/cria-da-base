import sys,torch,numpy as np,time
from PIL import Image
from spandrel import ModelLoader
torch.set_num_threads(1); n=sys.argv[1]; m=ModelLoader(device='cpu').load_from_file('m/esr.pth').model.eval()
im=np.asarray(Image.open(n+'.png').convert('RGB'),np.float32)/255; H,W,_=im.shape; T=256; P=12; out=np.zeros((H*2,W*2,3),np.float32); t=time.time()
with torch.inference_mode():
  for y in range(0,H,T):
    for x in range(0,W,T):
      a,b,c,d=max(0,y-P),min(H,y+T+P),max(0,x-P),min(W,x+T+P); o=m(torch.from_numpy(im[a:b,c:d]).permute(2,0,1)[None]); o=torch.nn.functional.avg_pool2d(o,2)[0].permute(1,2,0).numpy(); y2,x2=min(H,y+T),min(W,x+T); out[y*2:y2*2,x*2:x2*2]=o[(y-a)*2:(y2-a)*2,(x-c)*2:(x2-c)*2]
    print(n,y,int(time.time()-t),flush=True)
Image.fromarray((out.clip(0,1)*255).astype('uint8')).save(n+'2.png'); print(n,'ok')
