import json, sys
sys.path.insert(0, 'tools')
from rig import debug
cfg = json.load(open('data/rigs.json'))
for k in sys.argv[2:]:
    debug(cfg[k], f"{sys.argv[1]}/{k}-debug.png"); print(k)
