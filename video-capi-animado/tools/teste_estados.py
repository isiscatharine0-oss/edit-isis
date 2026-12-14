import json, sys
import numpy as np
from PIL import Image
sys.path.insert(0, 'tools')
from rig import Rig
cfg = json.load(open('data/rigs.json'))
S = sys.argv[1]
for k, box in [('img00', (250, 470, 520, 790)), ('img01', (110, 540, 330, 790))]:
    r = Rig(cfg[k])
    estados = [
        dict(abre=1, larg=1, palp=0, olhar=(0, 0), sobr_dy=0, sobr_rot=0),
        dict(abre=0.12, larg=0.95, palp=0, olhar=(0, 0), sobr_dy=0, sobr_rot=0),
        dict(abre=0.55, larg=0.8, palp=0.5, olhar=(6, 0), sobr_dy=6, sobr_rot=0),
        dict(abre=1.25, larg=1.0, palp=1.0, olhar=(0, 0), sobr_dy=0, sobr_rot=0),
        dict(abre=0.35, larg=1.0, palp=0, olhar=(-5, -3), sobr_dy=-2, sobr_rot=8),
    ]
    tiles = []
    for e in estados:
        f = r.rosto(e['abre'], e['larg'], e['palp'], e['olhar'], e['sobr_dy'], e['sobr_rot'])
        tiles.append(Image.fromarray(f).crop(box))
    w, h = tiles[0].size
    out = Image.new('RGB', (w * len(tiles), h))
    for i, t in enumerate(tiles):
        out.paste(t, (i * w, 0))
    out.save(f'{S}/{k}-estados.png')
    q = r.quadro(dict(abre=0.6, larg=1, palp=0, olhar=(0, 0), sobr_dy=0, sobr_rot=0, cab_rot=4, cab_dy=0, braco_rot=-12))
    Image.fromarray(q).crop((0, 300, 700, 1000)).save(f'{S}/{k}-pose.png')
print('ok')
