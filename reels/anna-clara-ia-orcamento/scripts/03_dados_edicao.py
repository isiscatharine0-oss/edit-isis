"""Gera data/edit.json: trechos mantidos, trilha de rosto suavizada e legendas revisadas."""
import json, os
D = os.path.join(os.path.dirname(__file__), '..', 'data')
keep = json.load(open(f'{D}/keep.json'))
faces = json.load(open(f'{D}/faces.json'))
words = [w for s in json.load(open(f'{D}/transcricao/editado_whisper.json')) for w in s['words']]

# Revisão ortográfica/fiel à fala (índice -> texto)
fix = {4:'pra', 8:'líder', 10:'provasse', 18:'com a', 19:'IA,', 25:'pra', 41:'pra', 69:'poderiam', 72:'feitas',
       104:'está', 127:'o', 128:'empresário', 148:'está', 154:'o seu', 155:'orçamento',
       159:'colocar a', 160:'Inteligência', 161:'Artificial', 172:'níveis:'}
hi = {2,10,19,26,33,34,44,45,52,60,77,82,88,94,108,111,119,122,143,144,155,157,160,161,164,174,176,179}
chunks = [(0,2),(3,8),(9,13),(14,19),(20,21),(22,28),(29,34),(35,37),(38,41),(42,45),(46,52),(53,56),
          (57,60),(61,66),(67,72),(73,77),(78,82),(83,85),(86,88),(89,92),(93,97),(98,103),(104,108),
          (109,111),(112,114),(115,117),(118,122),(123,128),(129,134),(135,140),(141,144),(145,151),
          (152,157),(158,161),(162,164),(165,167),(168,172),(173,174),(175,179)]
W = [{'t': fix.get(i, w['w'].strip()), 's': round(w['s'], 3), 'e': round(w['e'], 3), 'hi': i in hi}
     for i, w in enumerate(words)]
caps = []
for k, (a, b) in enumerate(chunks):
    end = W[chunks[k+1][0]]['s'] if k + 1 < len(chunks) else W[b]['e'] + 0.6
    caps.append({'start': max(0, W[a]['s'] - 0.05), 'end': end - 0.02, 'words': W[a:b+1]})

# Segmentos na linha do tempo editada
segs, t = [], 0.0
for s, e in keep:
    segs.append({'src': s, 'srcEnd': e, 'start': t}); t += e - s
speechEnd = t
segs[-1]['srcEnd'] += 0.85  # segura a imagem de Anna ~0,85 s depois da última palavra (encerramento)

# Rosto: média móvel centrada (2 s em x, 1,2 s em y)
def smooth(key, win):
    out = []
    for f in faces:
        v = [g[key] for g in faces if abs(g['t'] - f['t']) <= win / 2]
        out.append(sum(v) / len(v))
    return out
cx, cy, h = smooth('cx', 2.0), smooth('cy', 1.2), smooth('h', 2.0)
face = [{'t': f['t'], 'cx': round(a, 4), 'cy': round(b, 4), 'h': round(c, 4)} for f, a, b, c in zip(faces, cx, cy, h)]

json.dump({'fps': 30, 'speechEnd': speechEnd, 'duration': speechEnd + 0.85 + 0.0,
           'segments': segs, 'face': face, 'captions': caps}, open(f'{D}/edit.json', 'w'), ensure_ascii=False, indent=1)
print('duração', round(speechEnd + 0.85, 2), 's |', len(caps), 'legendas |', len(segs), 'trechos')
print('\n'.join(' '.join(('*' + w['t'] + '*') if w['hi'] else w['t'] for w in c['words']) for c in caps))
