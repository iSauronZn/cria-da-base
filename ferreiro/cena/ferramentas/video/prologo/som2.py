"""som do video do prologo, todo sintetizado aqui"""
import numpy as np,wave
R=44100;FIM=39.8;N=int(R*FIM);t=np.arange(N)/R;g=np.random.default_rng(3);o=np.zeros((N,2));mus=np.zeros((N,2))
def fil(x,a,b): F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/R);return np.fft.irfft(F*(1/(1+(a/np.maximum(f,1))**4))*(1/(1+(f/b)**4)),len(x))
def poe(s,em,v=1,pan=.5,d=None):
    d=o if d is None else d;i=int(em*R);s=s[:max(0,N-i)];d[i:i+len(s),0]+=s*v*np.sqrt(1-pan)*1.4;d[i:i+len(s),1]+=s*v*np.sqrt(pan)*1.4
tq=lambda d:np.arange(int(R*d))/R
ru=lambda d,a,b:(lambda x:x/(np.abs(x).max()+1e-9))(fil(g.normal(size=int(R*d)),a,b))
env=lambda T,V:np.interp(t,T,V)
# fogo: forte na luta, some no silencio
ef=env([0,.8,10.7,13.4,16,18.3,18.8,20.5,24.8,27,35,38.5,39.8],[0,1,.8,.35,1,1.2,.12,.35,.5,.9,.9,.5,0])
for c in(0,1):
    x=fil(g.normal(size=N),40,420);x/=x.std();o[:,c]+=x*.05*ef*(1+.35*np.sin(t*1.7+c)+.25*np.sin(t*4.1));x=fil(g.normal(size=N),900,5200);x/=x.std();o[:,c]+=x*.006*ef
for _ in range(430):
    e=g.uniform(0,FIM);d=int(R*g.uniform(.002,.02));poe(fil(g.normal(size=d+400),700,7000)*np.exp(-np.arange(d+400)/(d/3)),e,g.uniform(.03,.20)*g.uniform()*float(np.interp(e,t[::4410],ef[::4410])),g.uniform())
def bum(f=52,d=.5): q=tq(d*3);return np.sin(2*np.pi*f*(q+.05*np.exp(-q*18)))*np.exp(-q/d*2.2)
def whoosh(d,a=300,b=3500,p=.6): q=tq(d)/d;return ru(d,a,b)*np.where(q<p,(q/p)**2.5,((1-q)/(1-p))**1.5)
def ferro(f=900,d=1.6): q=tq(d);return sum(np.sin(2*np.pi*f*k*q+k)*np.exp(-q*(2.5+k*1.3))/(i+1)**.7 for i,k in enumerate((1,2.76,5.4,8.93,11.3)))*.5
passo=lambda b=1500,n=900:fil(g.normal(size=5200),150,b)*np.exp(-np.arange(5200)/n)
# tambores da luta
for e in np.arange(.5,6.9,.5): poe(bum(48,.28),e,.42 if round(e*2)%4 else .7);
for e in np.arange(.75,4.4,.5): poe(bum(70,.10),e,.18,.6)
poe(whoosh(.5),3.0,.45,.3);poe(ru(.25,300,2200)*np.exp(-tq(.25)*12),3.05,.3)
for k in range(3): poe(passo(),3.05+k*.17,.5,.35+.1*k)
poe(ferro(1500,.9),3.6,.10);poe(whoosh(.34,500,6000,.7),3.98,.9,.6)
poe(ferro(760),4.45,.34,.6);poe(ferro(1130),4.47,.22,.35);poe(bum(40,1.1),4.45,1.1);poe(ru(1.4,60,1400)*np.exp(-tq(1.4)*4),4.45,.9);poe(ru(.35,500,5000)*np.exp(-tq(.35)*16),4.46,.7)
for k in range(7): poe(ru(.09,800,5000)*np.exp(-tq(.09)*50),4.6+k*.17+g.uniform(0,.1),.22,g.uniform())
poe(whoosh(.4),6.95,.35,.7);poe(bum(58,.3),7.48,.75);poe(passo(900,1800),7.48,.9);poe(ferro(620,.8),7.9,.07)
# respiracao e coracao
for e,d,b in((8.2,.8,900),(9.2,1.0,600),(10.3,.45,1100)): q=tq(d)/d;poe(ru(d,250,b*2)*np.sin(np.pi*q)**2,e,.16)
for k,e in enumerate((8.1,9.1,10.0,11.1,11.9,12.5,12.95,13.25)): poe(bum(50,.17),e,.45+.05*k);poe(bum(45,.17),e+.2,.3+.04*k)
q=tq(2.7);poe(fil(sum(np.sin(2*np.pi*f*q*(1+.05*(q/2.7)**2)) for f in(55,58.3,82.4,87.3)),40,900)*(q/2.7)**1.6,10.8,.16);poe(ru(2.2,200,2600)*(tq(2.2)/2.2)**4,11.2,.35)
# aldeoes e onda
q=tq(2.75);poe(sum(np.sin(2*np.pi*f*q+np.sin(q*5+f)) for f in(41.2,43.6,61.7))*np.minimum(1,q*2),13.45,.10);poe(ru(1.3,150,4000)*(tq(1.3)/1.3)**4,14.85,.75)
poe(bum(32,1.9),16.15,1.4);poe(ru(2.3,40,1200)*np.exp(-tq(2.3)*2),16.15,1.15);poe(ru(.5,400,6000)*np.exp(-tq(.5)*9),16.15,.7)
for k in range(16): poe(passo(1300,600),16.5+g.uniform(0,1.5),.22,g.uniform())
# menina
for k,e in enumerate((27.0,27.55,28.1,28.5)): poe(bum(56,.13),e,.28);poe(bum(50,.13),e+.17,.2)
for e in(27.1,28.15): q=tq(.35)/.35;poe(ru(.35,900,4000)*np.sin(np.pi*q)**2,e,.07)
poe(whoosh(.3,400,3000),30.2,.25);poe(passo(2600,800),31.1+.78,.28);poe(whoosh(.45,300,3500),32.4,.4)
for k in range(10): poe(passo(),32.88+k*.222,.5*(1-k/11.5),.5+.03*k)
poe(bum(38,1.2),35.35,.55);poe(bum(34,1.8),37.85,.8)
# piano e cordas
mid=lambda m:440*2**((m-69)/12)
def nota(f,d=4.5): q=tq(d);return sum(np.sin(2*np.pi*f*k*(1+.0004*k*k)*q)*np.exp(-q*(.8+.55*k))/k**1.5 for k in range(1,8))*np.minimum(1,q/.006)
for em,m,v in [(19.2,57,.13),(20.1,64,.11),(20.9,60,.12),(22.0,53,.14),(22.0,60,.10),(22.8,65,.11),(23.6,64,.11),(24.4,60,.11),(25.0,57,.14),(25.5,64,.12),(26.1,69,.14),(26.9,53,.14),(26.9,67,.12),(27.7,65,.12),(28.9,55,.15),(28.9,64,.13),(29.6,62,.12),(30.3,52,.13),(31.1,59,.12),(32.85,45,.17),(32.85,60,.14),(33.4,64,.13),(33.95,69,.14),(34.5,67,.12),(35.35,41,.17),(35.35,57,.13),(36.1,60,.12),(36.9,64,.13),(37.85,45,.18),(37.85,57,.13),(37.9,69,.11)]:
    for k,(dl,a) in enumerate([(0,1),(.19,.28),(.37,.16),(.61,.09)]): poe(nota(mid(m)),em+dl,v*a,.5+.2*(-1)**k*(k>0),mus)
def corda(ms,a,d,v):
    q=tq(d)
    for m in ms:
        for dt,pn in((-.12,.25),(.1,.75)): f=mid(m+dt*.5);x=fil(sum(np.sin(2*np.pi*f*k*q+.15*np.sin(2*np.pi*5.1*q)*k**.5+m*k)/k for k in range(1,7)),80,1800);poe(x*np.minimum(1,q/.9)*np.minimum(1,(d-q)/.9),a,v,pn,mus)
corda((45,52),0,4.4,.022);corda((40,47,53),8,5.4,.016);corda((45,60),21.9,3.2,.011);corda((41,57,60),24.9,4.1,.015);corda((43,59,62),28.9,4,.017);corda((45,57,64,69),32.8,2.9,.024);corda((41,53,60),35.3,2.8,.018);corda((45,52,57),37.7,2.1,.018)
o=o+mus;o*=env([0,.3,39.0,39.8],[0,1,1,0])[:,None];o=np.tanh(o*1.15)*.86
w=wave.open('som.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((o*32767).astype('<i2').tobytes());w.close();print('pico',np.abs(o).max(),[round(float(o[int(a*R):int((a+2)*R)].std()),3) for a in range(0,38,2)])
