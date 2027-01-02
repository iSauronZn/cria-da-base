"""bp-p.png e bp-g.png (FLUX.2, fundo cinza) em grupo/ -> arte/bran-ponte.webp + medidas em arte/bichos.js. uso: python3 bran_ponte.py"""
import os
_f=os.path.join(os.path.dirname(os.path.abspath(__file__)),'grupo.py'); _s=open(_f).read(); __file__=_f; exec(_s[:_s.index("p=R0+'arte/medidas.js'")])
(a,_,_),(b,_,_)=tira('bp-p')[0],tira('bp-g')[0]; a,b=muda(a,300/a.shape[0]),muda(b,300/a.shape[0]); O,X=folha([a,b]); grava('bran-ponte',O)
q=R0+'arte/bichos.js'; s=open(q).read(); j=s.index('{"'); B,g=json.JSONDecoder().raw_decode(s[j:]); B['bran-ponte']={c:[x,0,w.shape[1],w.shape[0]] for c,x,w in zip('pg',X,[a,b])}; open(q,'w').write(s[:j]+json.dumps(B,separators=(',',':'))+s[j+g:]); print(B['bran-ponte'])
