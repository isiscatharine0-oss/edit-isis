"""Sintetiza trilha instrumental discreta e efeitos sonoros (sem bancos externos, livre de direitos)."""
import numpy as np, wave, os
SR = 48000
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'audio')
rng = np.random.default_rng(7)

def save(name, x):
    x = np.clip(x, -1, 1)
    if x.ndim == 1: x = np.stack([x, x], 1)
    with wave.open(f'{OUT}/{name}', 'w') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())

def env(n, a, r):
    e = np.ones(n); A = min(int(a * SR), n); R = min(int(r * SR), n - A)
    e[:A] = np.linspace(0, 1, A) if A else 1
    e[-R:] *= np.exp(-np.linspace(0, 6, R)) if R else 1
    return e

def lp(x, cutoff):  # passa-baixa de 1 polo
    a = np.exp(-2 * np.pi * cutoff / SR); y = np.zeros_like(x); p = 0.0
    for i, v in enumerate(x): p = (1 - a) * v + a * p; y[i] = p
    return y

def lp_fast(x, cutoff):
    # filtro via FFT (rápido para sinais longos)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (f / cutoff) ** 4), len(x))

# ---------- TRILHA: 96 BPM, Am9 – Fmaj7 – C(add9) – G6, pads suaves + pulso de baixo + pluck discreto
BPM = 96; beat = 60 / BPM; DUR = 56.0
N = int(DUR * SR); t = np.arange(N) / SR
mus = np.zeros((N, 2))
def hz(m): return 440 * 2 ** ((m - 69) / 12)
prog = [[57, 64, 67, 71, 72], [53, 60, 64, 67, 69], [48, 55, 62, 64, 67], [55, 59, 62, 64, 67]]
bass = [45, 41, 48, 43]
bar = 4 * beat
for k in range(int(DUR / bar) + 1):
    t0 = k * bar; ch = prog[k % 4]
    i0 = int(t0 * SR); n = min(int((bar + 1.2) * SR), N - i0)
    if n <= 0: break
    tt = np.arange(n) / SR
    e = env(n, 0.9, 1.6)
    pad = np.zeros(n)
    for j, m in enumerate(ch):
        f = hz(m)
        pad += (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(2 * np.pi * 2 * f * tt + j) + 0.12 * np.sin(2 * np.pi * 3.01 * f * tt)) / len(ch)
    pad *= e * 0.22
    wob = 1 + 0.004 * np.sin(2 * np.pi * 0.3 * tt)
    mus[i0:i0 + n, 0] += pad * wob; mus[i0:i0 + n, 1] += pad / wob
    # baixo em semínimas suaves
    for b in range(4):
        bi = int((t0 + b * beat) * SR); bn = min(int(beat * SR), N - bi)
        if bn <= 0: continue
        bt = np.arange(bn) / SR; f = hz(bass[k % 4])
        s = (np.sin(2 * np.pi * f * bt) + 0.2 * np.sin(2 * np.pi * 2 * f * bt)) * np.exp(-bt * 5) * (0.30 if b % 2 == 0 else 0.18)
        mus[bi:bi + bn] += s[:, None]
    # pluck (arpejo) em colcheias, bem baixo
    for b in range(8):
        if (b + k) % 3 == 2: continue
        pi_ = int((t0 + b * beat / 2) * SR); pn = min(int(0.6 * SR), N - pi_)
        if pn <= 0: continue
        pt = np.arange(pn) / SR; f = hz(ch[(b * 2 + k) % len(ch)] + 12)
        s = (np.sin(2 * np.pi * f * pt) + 0.3 * np.sin(2 * np.pi * 2 * f * pt)) * np.exp(-pt * 9) * 0.05
        pan = 0.5 + 0.35 * np.sin(b)
        mus[pi_:pi_ + pn, 0] += s * (1 - pan); mus[pi_:pi_ + pn, 1] += s * pan
    # hi-hat muito suave (ruído filtrado) nos contratempos
    for b in range(8):
        if b % 2 == 0: continue
        hi = int((t0 + b * beat / 2) * SR); hn = min(int(0.05 * SR), N - hi)
        if hn <= 0: continue
        nz = rng.standard_normal(hn); nz = nz - lp(nz, 6000)
        mus[hi:hi + hn] += (nz * np.exp(-np.arange(hn) / SR * 80) * 0.025)[:, None]
for c in range(2): mus[:, c] = lp_fast(mus[:, c], 7000)
fade = np.ones(N); fi = int(1.0 * SR); fo = int(3.0 * SR)
fade[:fi] = np.linspace(0, 1, fi); fade[-fo:] = np.linspace(1, 0, fo)
mus *= fade[:, None]; mus /= np.abs(mus).max(); mus *= 0.8
save('trilha.wav', mus)

# ---------- EFEITOS
def whoosh(d=0.55, up=True):
    n = int(d * SR); nz = rng.standard_normal(n); out = np.zeros(n)
    cut = np.linspace(400, 5000, n) if up else np.linspace(5000, 400, n)
    seg = 960; p = 0.0
    for i in range(0, n, seg):
        a = np.exp(-2 * np.pi * cut[i] / SR)
        for j in range(i, min(i + seg, n)): p = (1 - a) * nz[j] + a * p; out[j] = p
    e = np.sin(np.linspace(0, np.pi, n)) ** 2
    return out * e / np.abs(out * e).max() * 0.6
def pop(f=880, d=0.18):
    n = int(d * SR); tt = np.arange(n) / SR
    fr = f * (1 + 0.5 * np.exp(-tt * 60))
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-tt * 28) * 0.55
def tick():
    n = int(0.05 * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * 2400 * tt) * 0.5 + rng.standard_normal(n) * 0.15) * np.exp(-tt * 140) * 0.5
def impact():
    n = int(1.2 * SR); tt = np.arange(n) / SR
    body = np.sin(2 * np.pi * (55 + 60 * np.exp(-tt * 18)) * tt) * np.exp(-tt * 4.5)
    nz = lp(rng.standard_normal(n), 1800) * np.exp(-tt * 14) * 0.8
    x = body + nz; return x / np.abs(x).max() * 0.7
def chime():
    n = int(1.0 * SR); tt = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * tt) * a for f, a in [(1318.5, .5), (1975.5, .3), (2637, .15)]) * np.exp(-tt * 5)
    return x * 0.45
def riser(d=1.0):
    n = int(d * SR); tt = np.arange(n) / SR
    f = 200 + 900 * (tt / d) ** 2
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25 + lp(rng.standard_normal(n), 3000) * 0.4
    return x * (tt / d) ** 2 * 0.5
def printer():
    n = int(0.9 * SR); x = np.zeros(n)
    for k in range(9):
        i = int(k * 0.09 * SR); m = int(0.05 * SR)
        x[i:i + m] += rng.standard_normal(m) * np.exp(-np.arange(m) / SR * 90) * 0.25
    return lp(x, 4000) * 1.6
def coins():
    n = int(1.4 * SR); x = np.zeros(n)
    for k in range(7):
        i = int((0.05 + k * 0.15 + rng.uniform(0, .05)) * SR); m = int(0.25 * SR); tt = np.arange(m) / SR
        f = rng.uniform(2800, 4200)
        x[i:i + m] += (np.sin(2 * np.pi * f * tt) + .5 * np.sin(2 * np.pi * f * 1.48 * tt)) * np.exp(-tt * 22) * 0.18
    return x
save('whoosh.wav', whoosh()); save('whoosh_down.wav', whoosh(up=False)); save('pop.wav', pop())
save('pop_low.wav', pop(560)); save('tick.wav', tick()); save('impact.wav', impact()); save('chime.wav', chime())
save('riser.wav', riser()); save('printer.wav', printer()); save('coins.wav', coins())
print('ok')
