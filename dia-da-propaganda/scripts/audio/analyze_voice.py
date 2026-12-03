"""Amplitude da narração por frame (30 fps) -> src/data/voice-level.json (0..1).
A esfera reage a este envelope (determinístico no render).
Uso: python3 -I scripts/audio/analyze_voice.py [arquivo.wav]  (padrão: o definido em narration.json)"""
import json, os, sys, subprocess, numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
FPS, SR = 30, 48000
src = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'public', json.load(open(os.path.join(ROOT, 'src/data/narration.json')))['source'])
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.float32)
hop = SR // FPS; n = int(np.ceil(len(x) / hop))
x = np.pad(x, (0, n * hop - len(x)))
rms = np.sqrt((x.reshape(n, hop) ** 2).mean(1) + 1e-12)
db = 20 * np.log10(rms)
lvl = np.clip((db + 48) / 34, 0, 1)
# envelope com ataque rápido e relaxamento suave (comportamento "orgânico")
out, v = [], 0.0
for a in lvl:
    v = v + (a - v) * (0.65 if a > v else 0.16)
    out.append(round(float(v), 3))
json.dump(out, open(os.path.join(ROOT, 'src/data/voice-level.json'), 'w'))
print('frames', len(out), 'mean', np.mean(out).round(3))
