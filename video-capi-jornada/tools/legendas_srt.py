"""Gera out/legendas.srt a partir de data/timestamps.json (um bloco por trecho, dividido em partes equilibradas)."""
import json, math
d = json.load(open('data/timestamps.json'))
def ts(x):
    ms = int(round(x * 1000)); return f"{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}"
blocos = []
for c in d['cenas']:
    for t in c['trechos']:
        ws = t['palavras']; txt = ' '.join(w['w'] for w in ws)
        k = max(1, math.ceil(len(txt) / 42)); n = len(ws)
        cortes = [round(i * n / k) for i in range(k + 1)]
        for a, b in zip(cortes, cortes[1:]):
            p = ws[a:b]
            blocos.append([p[0]['s'], p[-1]['e'] + 0.2, ' '.join(w['w'] for w in p)])
for i in range(len(blocos) - 1):
    blocos[i][1] = min(blocos[i][1], blocos[i + 1][0] - 0.02)
open('out/legendas.srt', 'w').write('\n'.join(f"{i+1}\n{ts(s)} --> {ts(e)}\n{x}\n" for i, (s, e, x) in enumerate(blocos)))
print(len(blocos), 'blocos')
