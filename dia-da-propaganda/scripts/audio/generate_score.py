"""
Trilha instrumental original + sound design, sintetizados (sem samples de terceiros).
Ancorados nos tempos de src/data/narration.json -> se a narração mudar, rode de novo.
Saída: public/audio/trilha.wav e public/audio/sfx/*.wav (48 kHz, estéreo)
Uso: python3 -I scripts/audio/generate_score.py
"""
import json, os, numpy as np, soundfile as sf
from scipy.signal import lfilter, butter, sosfilt, fftconvolve
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SR = 48000
rng = np.random.default_rng(7)
N = json.load(open(os.path.join(ROOT, 'src/data/narration.json')))
seg = {s['id']: s for s in N['segments']}
TOTAL = N['duration'] + 4.4

def hz(m): return 440 * 2 ** ((m - 69) / 12)
def lp(x, fc, order=2): return sosfilt(butter(order, fc, 'low', fs=SR, output='sos'), x)
def hp(x, fc, order=2): return sosfilt(butter(order, fc, 'high', fs=SR, output='sos'), x)
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def env_adsr(n, a, r):
    e = np.ones(n); na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.sin(np.linspace(0, np.pi / 2, na)) ** 2
    if nr: e[-nr:] *= np.cos(np.linspace(0, np.pi / 2, nr)) ** 2
    return e
def add(buf, x, t, pan=0.0):
    i = int(t * SR)
    if i >= buf.shape[1]: return
    x = x[: buf.shape[1] - i]
    buf[0, i:i + len(x)] += x * np.sqrt((1 - pan) / 2) * 1.414
    buf[1, i:i + len(x)] += x * np.sqrt((1 + pan) / 2) * 1.414
def reverb(st, secs=3.2, wet=0.35, seed=1):
    r = np.random.default_rng(seed); n = int(secs * SR); tt = np.arange(n) / SR
    out = np.zeros_like(st)
    for c in range(2):
        ir = r.standard_normal(n) * np.exp(-tt * 6.5 / secs); ir = lp(ir, 6000); ir /= np.sqrt((ir ** 2).sum())
        out[c] = fftconvolve(st[c], ir)[: st.shape[1]]
    return st * (1 - wet) + out * wet * 1.6

# ---------- instrumentos ----------
def pad(notes, dur, amp=0.05, cutoff=1400, a=2.0, r=2.5):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for m in notes:
        for det in (-0.07, 0.0, 0.07):
            f = hz(m + det); ph = rng.uniform(0, 6.28)
            for h in range(1, 7):
                if f * h > 9000: break
                x += np.sin(2 * np.pi * f * h * t + ph * h) / h ** 1.15
    x = lp(x, cutoff) * env_adsr(n, a, r)
    x *= 1 + 0.08 * np.sin(2 * np.pi * 0.17 * t)
    return x / (len(notes) * 3) * amp * 6
def pluck(m, amp=0.05, dec=0.35, bright=1.0):
    n = int((dec * 5) * SR); t = np.arange(n) / SR; f = hz(m)
    x = (np.sin(2 * np.pi * f * t) + 0.35 * bright * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 8)
         + 0.12 * bright * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 14))
    return x * np.exp(-t / dec) * env_adsr(n, 0.003, 0.05) * amp
def piano(m, amp=0.09, dec=2.2):
    n = int(dec * 3 * SR); t = np.arange(n) / SR; f = hz(m); x = np.zeros(n)
    for k, (g, d) in enumerate([(1, 1), (0.45, 0.6), (0.22, 0.45), (0.12, 0.3), (0.06, 0.22)], 1):
        fk = f * k * (1 + 0.0004 * k * k)
        x += g * np.sin(2 * np.pi * fk * t) * np.exp(-t / (dec * d))
    hammer = lp(rng.standard_normal(n), 2500) * np.exp(-t * 90) * 0.04
    return (x + hammer) * env_adsr(n, 0.004, 0.2) * amp
def tick(amp=0.02):
    n = int(0.06 * SR); t = np.arange(n) / SR
    return hp(rng.standard_normal(n), 5000) * np.exp(-t * 70) * amp
def sub(m, dur, amp=0.06):
    n = int(dur * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * hz(m) * t) * np.exp(-t * 3.2) * env_adsr(n, 0.01, 0.1) * amp

# ---------- TRILHA ----------
mus = np.zeros((2, int(TOTAL * SR) + SR))
D, Bm, G, A, Em, Fsm = [50, 57, 61, 64, 69], [47, 54, 57, 61, 66], [43, 50, 54, 57, 62], [45, 52, 57, 61, 64], [40, 47, 54, 55, 62], [42, 49, 52, 57, 61]
quer = seg['s2_quer']['start']; s3 = seg['s3_mas']['start']; s4 = seg['s4_epoca']['start']
acel = seg['s4_agora']['start'] + 1.6; s5 = seg['s5_automatica']['start']
cut = seg['s5_sentido']['end'] + 1.75; s7 = seg['s7_feito']['start']; end = TOTAL

# A/B — textura eletrônica discreta
add(mus, pad(D, 8.5, 0.045, 1100, a=3.0), 0.2, -0.2)
add(mus, pad(Bm, 8.0, 0.045, 1200), 7.6, 0.2)
add(mus, pad(G, quer - 14.6 + 0.6, 0.05, 1300), 14.6, -0.1)
arp = [74, 78, 81, 76]; beat = 0.625
t = 1.6
while t < quer - 0.3:
    for i, m in enumerate(arp):
        tt = t + i * beat
        if tt < quer - 0.3: add(mus, lp(pluck(m + (12 if (i == 2 and tt > 15) else 0), 0.018, 0.25), 5000), tt, (-0.5, 0.5)[i % 2])
    t += 4 * beat
for k in range(int((quer - 15.2) / beat)):
    add(mus, sub(38, 0.5, 0.035), 15.2 + k * beat)
# pausa de "Quer dizer..." — só um pad grave e suspenso
add(mus, pad([45, 52, 59, 64], s3 - quer + 1.4, 0.04, 800, a=0.6, r=1.2), quer - 0.1)
# C — acervo em movimento
prog = [(G, 4 * beat * 2), (A, 4 * beat * 2), (Bm, 4 * beat * 2), (Fsm, 4 * beat * 2), (G, 4 * beat * 2), (A, 4 * beat * 2)]
t = s3 - 0.3; ci = 0
while t < s5 - 0.4:
    ch, dur = prog[ci % len(prog)]
    add(mus, pad(ch, dur + 1.6, 0.05, 1600, a=0.9, r=1.4), t, 0.15 * (-1) ** ci)
    t += dur; ci += 1
t = s3 + 2.0; i = 0
while t < s5 - 0.6:
    step = beat / 4 if acel - 2.6 < t < seg['s4_explorar']['end'] else beat / 2
    if i % 2 == 0 or step < beat / 2: add(mus, tick(0.016 if step < beat / 2 else 0.012), t, rng.uniform(-0.6, 0.6))
    if i % 4 == 0: add(mus, sub(38 if (int(t / 5) % 2 == 0) else 43, 0.45, 0.04), t)
    if i % 2 == 1: add(mus, lp(pluck([74, 76, 78, 81, 83, 81, 78, 76][(i // 2) % 8], 0.014, 0.22), 4500), t, (-0.4, 0.4)[(i // 2) % 2])
    t += step; i += 1
# D — reflexão
add(mus, pad(G, 5.0, 0.045, 900, a=1.2, r=2.0), s5 - 0.6, -0.1)
add(mus, pad(Em, cut - s5 - 3.0, 0.042, 800, a=2.0, r=2.4), s5 + 3.8, 0.1)
# E — sonoridade orgânica na revelação humana
add(mus, pad(D, 9.0, 0.06, 1900, a=1.4, r=3.0), cut - 0.8)
for k, (m, dt) in enumerate([(62, 0.0), (66, 0.9), (69, 1.8), (73, 3.1), (71, 4.2), (69, 5.6), (66, 6.6)]):
    add(mus, piano(m, 0.08 if k else 0.1), cut + dt, (-0.3, 0.3)[k % 2])
add(mus, piano(38, 0.07, 3.0), cut)
add(mus, piano(43, 0.06, 3.0), cut + 4.2)
# F — assinatura
add(mus, pad([50, 57, 62, 66, 69, 71], end - s7 + 2.5, 0.06, 2200, a=1.5, r=3.0), s7 - 1.6)
for m, dt in [(38, 0), (50, 0.02), (57, 0.04), (62, 0.06), (66, 0.08), (69, 0.1)]:
    add(mus, piano(m, 0.07, 3.0), seg['s7_criado']['start'] + dt)
add(mus, piano(78, 0.045, 2.5), seg['s7_criado']['end'] + 0.55)
mus = reverb(mus, 3.4, 0.42)
fade = int(3.0 * SR); mus[:, int(end * SR) - fade:int(end * SR)] *= np.linspace(1, 0, fade) ** 1.5; mus[:, int(end * SR):] = 0
mus = mus / np.abs(mus).max() * 0.85
os.makedirs(os.path.join(ROOT, 'public/audio/sfx'), exist_ok=True)
sf.write(os.path.join(ROOT, 'public/audio/trilha.wav'), mus.T.astype(np.float32), SR)

# ---------- SOUND DESIGN ----------
def save(name, x, wet=0.3):
    st = np.vstack([x, x]) if x.ndim == 1 else x
    st = reverb(np.pad(st, ((0, 0), (0, int(1.5 * SR)))), 2.0, wet, seed=hash(name) % 99)
    st = st / (np.abs(st).max() + 1e-9) * 0.8
    sf.write(os.path.join(ROOT, f'public/audio/sfx/{name}.wav'), st.T.astype(np.float32), SR)
def sweep_noise(dur, f0, f1, q=0.6, shape=None):
    n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); out = np.zeros(n); blk = 512
    for i in range(0, n, blk):
        f = f0 * (f1 / f0) ** (i / n); lo, hi = f * (1 - q / 2), min(f * (1 + q / 2), SR / 2 - 100)
        out[i:i + blk] = bp(x[max(0, i - 2048):i + blk], lo, hi)[-len(out[i:i + blk]):]
    e = shape(t / dur) if shape else np.sin(np.pi * t / dur) ** 2
    return out * e
def tone(f, dur, dec, amp=1.0):
    t = np.arange(int(dur * SR)) / SR
    return np.sin(2 * np.pi * f * t) * np.exp(-t / dec) * env_adsr(len(t), 0.004, 0.05) * amp

# ativação da esfera: florescer grave + brilho que sobe
n = int(2.2 * SR); t = np.arange(n) / SR
bloom = np.sin(2 * np.pi * (55 + 30 * t / 2.2) * t) * (np.sin(np.pi * np.clip(t / 2.2, 0, 1)) ** 2) * 0.7
save('esfera-ativacao', bloom + sweep_noise(2.2, 400, 6000, 0.5, lambda u: u ** 2 * (1 - u) * 4) * 0.5, 0.4)
# pulso de "Oi!" e "pronto!"
save('esfera-pulso', tone(110, 0.8, 0.18, 0.9) + tone(220, 0.8, 0.1, 0.3) + lp(rng.standard_normal(int(0.8 * SR)), 1200) * np.exp(-np.arange(int(0.8 * SR)) / SR * 18) * 0.3, 0.3)
# respiração das ondas
save('ondas', sweep_noise(1.8, 300, 1400, 0.8) * 0.6, 0.5)
# entrada de lettering
save('lettering', tone(880, 0.4, 0.05, 0.4) + hp(rng.standard_normal(int(0.4 * SR)), 3000) * np.exp(-np.arange(int(0.4 * SR)) / SR * 60) * 0.5 + tone(140, 0.4, 0.06, 0.6), 0.25)
# ícones lineares (traço)
save('traco', sweep_noise(0.5, 2500, 7000, 0.5) * 0.5 + tone(1320, 0.5, 0.06, 0.15), 0.3)
# expansão das linhas
save('linhas-expansao', sweep_noise(1.4, 500, 5000, 0.6, lambda u: u ** 1.5 * (1 - u) * 3.5), 0.35)
# abertura de moldura
save('moldura', tone(660, 0.5, 0.04, 0.35) + sweep_noise(0.5, 1500, 4000, 0.4) * 0.6, 0.3)
# troca de campanha (máscara)
save('troca', sweep_noise(0.7, 900, 3500, 0.7) * 0.8, 0.3)
# recolhimento (movimento inverso)
save('recolhimento', sweep_noise(1.6, 5000, 300, 0.6, lambda u: (1 - u) ** 1.2 * u * 4) + tone(70, 1.6, 0.5, 0.3), 0.4)
# transição para a gravação real: zoom out + ar
z = sweep_noise(2.4, 4000, 200, 0.8, lambda u: np.sin(np.pi * u) ** 1.5) + bp(rng.standard_normal(int(2.4 * SR)), 200, 900) * np.sin(np.pi * np.linspace(0, 1, int(2.4 * SR))) * 0.3
save('transicao-real', z, 0.5)
# assinatura institucional: sino quente
bell = sum(tone(f, 3.0, d, a) for f, d, a in [(587.3, 1.2, 0.5), (880, 0.9, 0.3), (1174.7, 0.6, 0.2), (1760, 0.35, 0.1)])
save('assinatura', bell + tone(73.4, 3.0, 0.8, 0.4), 0.5)
print('ok', round(TOTAL, 2))
