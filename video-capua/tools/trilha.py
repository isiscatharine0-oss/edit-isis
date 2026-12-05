"""Gera a trilha instrumental original (sintetizada) e os efeitos sonoros do vídeo.
Uso: python3 tools/trilha.py public/audio
Sem samples de terceiros: tudo é sintetizado aqui (numpy), livre para uso comercial."""
import sys
import numpy as np
import soundfile as sf

SR = 48000  # gera trilha.wav; converta: ffmpeg -i trilha.wav -b:a 224k trilha.mp3
OUT = sys.argv[1] if len(sys.argv) > 1 else "public/audio"
DUR = 61.0
BPM = 100
BEAT = 60 / BPM
rng = np.random.default_rng(7)


def t_(d):
    return np.arange(int(d * SR)) / SR


def midi(n):
    return 440 * 2 ** ((n - 69) / 12)


def lowpass(x, cutoff):
    # filtro de 1 polo aplicado 2x (suave)
    a = np.exp(-2 * np.pi * cutoff / SR)
    for _ in range(2):
        y = np.empty_like(x)
        acc = 0.0
        for i in range(len(x)):
            acc = (1 - a) * x[i] + a * acc
            y[i] = acc
        x = y
    return x


def lp_fast(x, cutoff):
    # versão vetorizada aproximada via FFT
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / np.sqrt(1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x))


def hp_fast(x, cutoff):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / np.sqrt(1 + (cutoff / np.maximum(f, 1e-3)) ** 4)
    return np.fft.irfft(X, len(x))


N = int(DUR * SR)
L = np.zeros(N)
R = np.zeros(N)


def add(sig, start, gain=1.0, pan=0.0):
    i = int(start * SR)
    if i >= N:
        return
    sig = sig[: N - i]
    gl = gain * np.cos((pan + 1) * np.pi / 4)
    gr = gain * np.sin((pan + 1) * np.pi / 4)
    L[i:i + len(sig)] += sig * gl
    R[i:i + len(sig)] += sig * gr


# Progressão (2 compassos cada = 8 tempos = 4.8 s): Am9 - Fmaj7 - C(add9) - G6
CHORDS = [
    [45, 57, 60, 64, 67, 71],
    [41, 57, 60, 64, 65, 69],
    [48, 55, 60, 62, 64, 67],
    [43, 55, 59, 62, 64, 67],
]
BAR = 4 * BEAT
CH_LEN = 2 * BAR

# Pad
for k in range(int(DUR / CH_LEN) + 1):
    ch = CHORDS[k % 4]
    st = k * CH_LEN
    d = CH_LEN + 0.6
    t = t_(d)
    env = np.minimum(1, t / 0.9) * np.minimum(1, (d - t) / 0.8)
    sig = np.zeros_like(t)
    for n in ch[1:]:
        for det in (-0.08, 0.08):
            f = midi(n + det)
            sig += np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t + 0.3)
    sig = lp_fast(sig * env, 1800) * 0.028
    add(sig, st, 1.0, -0.25)
    add(sig, st + 0.011, 1.0, 0.25)

# Baixo
for b in range(int(DUR / BEAT)):
    st = b * BEAT
    if st < 1.2:
        continue
    ch = CHORDS[int(st // CH_LEN) % 4]
    if b % 2 == 0:
        d = BEAT * 1.8
        t = t_(d)
        f = midi(ch[0] - 12 + 12)
        env = np.exp(-t * 2.2) * np.minimum(1, t / 0.01)
        sig = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)
        add(sig * env * 0.16, st)

# Arpejo pluck em colcheias
for e in range(int(DUR / (BEAT / 2))):
    st = e * BEAT / 2
    if st < 5.2 or st > 58.5:
        continue
    ch = CHORDS[int(st // CH_LEN) % 4]
    pattern = [1, 3, 2, 4, 5, 3, 4, 2]
    n = ch[pattern[e % 8]] + 12
    d = 0.5
    t = t_(d)
    f = midi(n)
    env = np.exp(-t * 9) * np.minimum(1, t / 0.004)
    sig = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 20)) * env
    add(sig * 0.045, st, 1.0, 0.35 if e % 2 else -0.35)

# Bateria leve: kick nos tempos 1 e 3, hat nos contratempos, clap leve no 2 e 4
for b in range(int(DUR / BEAT)):
    st = b * BEAT
    if st < 5.2 or st > 57.6:
        continue
    beat_in_bar = b % 4
    if beat_in_bar in (0, 2):
        t = t_(0.35)
        f = 48 + 90 * np.exp(-t * 28)
        ph = 2 * np.pi * np.cumsum(f) / SR
        add(np.sin(ph) * np.exp(-t * 9) * 0.22, st)
    if beat_in_bar in (1, 3):
        t = t_(0.18)
        nz = hp_fast(rng.standard_normal(len(t)), 1400)
        add(nz * np.exp(-t * 24) * 0.035, st)
    t = t_(0.06)
    hh = hp_fast(rng.standard_normal(len(t)), 7000) * np.exp(-t * 70)
    add(hh * 0.022, st + BEAT / 2, 1.0, 0.2)

mix = np.stack([L, R], 1)
# fade in/out
fi = int(1.0 * SR)
fo = int(3.0 * SR)
mix[:fi] *= np.linspace(0, 1, fi)[:, None]
mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
mix /= np.max(np.abs(mix)) + 1e-9
mix *= 0.8
sf.write(f"{OUT}/trilha.wav", mix.astype(np.float32), SR)

# ---------- Efeitos ----------
def save(name, sig, g=0.8):
    sig = sig / (np.max(np.abs(sig)) + 1e-9) * g
    sf.write(f"{OUT}/{name}.wav", sig.astype(np.float32), SR)


# toque na tela: "pop" curto
t = t_(0.12)
save("toque", np.sin(2 * np.pi * (900 + 600 * np.exp(-t * 60)) * t) * np.exp(-t * 45), 0.6)
# tecla: clique seco
t = t_(0.05)
save("tecla", hp_fast(rng.standard_normal(len(t)), 2500) * np.exp(-t * 140) + 0.3 * np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 90), 0.45)
# whoosh de transição
t = t_(0.7)
nz = rng.standard_normal(len(t))
env = np.sin(np.pi * np.minimum(1, t / 0.7)) ** 2
save("whoosh", lp_fast(nz, 2500) * env, 0.5)
# destaque: brilho suave
t = t_(0.5)
sig = sum(np.sin(2 * np.pi * midi(n) * t) * np.exp(-t * 7) for n in (84, 88, 91))
save("destaque", sig, 0.35)
# impacto final
t = t_(1.6)
f = 40 + 60 * np.exp(-t * 10)
ph = 2 * np.pi * np.cumsum(f) / SR
save("impacto", np.sin(ph) * np.exp(-t * 3) + lp_fast(rng.standard_normal(len(t)), 900) * np.exp(-t * 6) * 0.3, 0.8)
print("ok")
