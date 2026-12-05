"""Desfoca os nomes dos clientes nas capturas dos depoimentos (privacidade).
Rodar depois de tools/captura-3-paginas.js, a partir da pasta public/site:
    cd public/site && python3 ../../tools/desfoque-nomes.py"""
import json
from PIL import Image, ImageFilter

m = json.load(open('home.json'))
S = 3  # deviceScaleFactor das capturas
for n in m['names']:
    for c in m['chunks']:
        if c['y'] <= n['y'] < c['y'] + c['h']:
            arq = c['src'].replace('site/', '')
            im = Image.open(arq)
            x0 = int((n['x'] - 4) * S)
            y0 = int((n['y'] - c['y'] - 3) * S)
            x1 = int((n['x'] + n['w'] + 6) * S)
            y1 = int((n['y'] - c['y'] + n['h'] + 3) * S)
            im.paste(im.crop((x0, y0, x1, y1)).filter(ImageFilter.GaussianBlur(14)), (x0, y0))
            im.save(arq, quality=92)
            print('desfocado', arq, (x0, y0, x1, y1))
