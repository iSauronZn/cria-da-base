"""som do teste, todo sintetizado aqui"""
import numpy as np,wave
R=44100;FIM=18.2;N=int(R*FIM);t=np.arange(N)/R;g=np.random.default_rng(3);o=np.zeros((N,2))
def fil(x,a,b):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/R);return np.fft.irfft(F*(1/(1+(a/np.maximum(f,1))**4))*(1/(1+(f/b)**4)),len(x))
def poe(s,em,v=1,pan=.5):
    i=int(em*R);s=s[:max(0,N-i)];o[i:i+len(s),0]+=s*v*np.sqrt(1-pan)*1.4;o[i:i+len(s),1]+=s*v*np.sqrt(pan)*1.4
n=g.normal(size=N)
for c in(0,1):
    n=g.normal(size=N);x=fil(n,40,420);x/=x.std();o[:,c]+=x*.05*(1+.35*np.sin(t*1.7+c)+.25*np.sin(t*4.1));x=fil(g.normal(size=N),900,5200);x/=x.std();o[:,c]+=x*.006
for _ in range(230):
    d=int(R*g.uniform(.002,.02));poe(fil(g.normal(size=d+400),700,7000)*np.exp(-np.arange(d+400)/(d/3)),g.uniform(0,FIM),g.uniform(.03,.22)*g.uniform(),g.uniform())
def nota(f,d=4.5):
    q=np.arange(int(R*d))/R;return sum(np.sin(2*np.pi*f*k*(1+.0004*k*k)*q)*np.exp(-q*(.8+.55*k))/k**1.5 for k in range(1,8))*np.minimum(1,q/.006)
mid=lambda m:440*2**((m-69)/12)
for em,m,v in [(.5,57,.16),(1.2,64,.13),(1.9,60,.14),(3.1,65,.13),(3.8,64,.12),(4.6,60,.12),(5.5,57,.14),(6.1,62,.13),(6.8,64,.14),(7.6,53,.16),(7.6,65,.13),(8.4,69,.15),(9.2,67,.13),(9.9,64,.13),(13.0,50,.16),(13.0,62,.13),(13.7,65,.13),(14.4,64,.12),(15.8,45,.18),(15.9,60,.13),(16.7,57,.13)]:
    for k,(dl,a) in enumerate([(0,1),(.19,.28),(.37,.16),(.61,.09)]): poe(nota(mid(m)),em+dl,v*a,.5+.2*(-1)**k*(k>0))
dr=sum(np.sin(2*np.pi*f*t+p) for f,p in((55,0),(55.4,1),(82.4,2),(110.3,.5)));o+=(dr*.028*np.clip(t/3,0,1))[:,None]
def bum(f=52,d=.5): q=np.arange(int(R*d*3))/R;return np.sin(2*np.pi*f*(q+.05*np.exp(-q*18)))*np.exp(-q/d*2.2)
for k in range(8):
    em=.6+k*.95
    poe(bum(50,.16),em,.30);poe(bum(46,.16),em+.24,.20)
q=np.arange(int(R*1.1))/R;poe(fil(g.normal(size=len(q)),200,3000)*(q/1.1)**3,9.9,.5);poe(bum(38,1.3),11.0,.8);poe(fil(g.normal(size=int(R*1.5)),60,900)*np.exp(-np.arange(int(R*1.5))/R*4),11.0,.9)
poe(fil(g.normal(size=5000),300,2600)*np.exp(-np.arange(5000)/900),12.12,.35)
for k in range(9): poe(fil(g.normal(size=5200),180,1500)*np.exp(-np.arange(5200)/700),12.95+k*.285,.42*(1-k/11),.5+.02*k)
poe(bum(40,1.2),15.6,.55)
e=np.clip(t/.5,0,1)*np.clip((FIM-t)/1.6,0,1);o*=e[:,None];o=np.tanh(o/np.abs(o).max()*1.7)*.8
w=wave.open('som.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((o*32767).astype('<i2').tobytes());w.close();print('ok',np.abs(o).max(),o.std())
