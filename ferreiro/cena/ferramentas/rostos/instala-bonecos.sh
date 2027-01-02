D=/home/user/cria-da-base/ferreiro/arte; cp b2/*.webp $D/; rm -f $D/t1.webp $D/t2.webp
python3 -c "
import json;J=json.load(open('b2/bonecos.json'));J={k:v for k,v in J.items() if k not in('t1','t2')};open('$D/medidas.js','w').write('/* feito por cena/ferramentas/rostos/bonecos.py */\nBONECOS.carrega('+json.dumps(J,separators=(',',':'))+');\n');print(len(J))"
