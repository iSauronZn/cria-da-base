"""cova.png (FLUX.2) -> cena/arte/fundo-cova.webp: parede de pedra com tocha, fora de foco, atrás dos rostos nas cenas de subsolo. uso: python3 cova.py"""
import os
from PIL import Image,ImageFilter,ImageEnhance
A=os.path.dirname(os.path.abspath(__file__)); i=Image.open(A+'/cova.png').convert('RGB').crop((70,70,265,416)).resize((752,1336),Image.LANCZOS).filter(ImageFilter.GaussianBlur(5))
ImageEnhance.Brightness(ImageEnhance.Color(i).enhance(.8)).enhance(.62).save(A+'/../../arte/fundo-cova.webp',quality=82)
