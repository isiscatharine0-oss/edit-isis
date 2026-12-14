"""Trilha instrumental e efeitos sonoros ORIGINAIS, sintetizados (numpy) — sem samples de terceiros,
livres para uso comercial nas redes sociais.

Uso: python3 tools/sons.py [duracao_segundos]
Saídas: public/audio/trilha.wav  e  /tmp/claude-0/s/544254083241/scratchpad/sfx-desc/*.wav
"""
import sys

import numpy as np
import soundfile as sf

SR = 48000
DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 222.5
BPM = 110
BEAT = 60 / BPM
BAR = 4 * BEAT
rng = np.random.default_rng(11)
MUS = "public/audio"
SFX = "/tmp/claude-0/s/544254083241/scratchpad/sfx-desc"


def T(d):
    return np.arange(int(d * SR)) / SR


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def filt(x, lo=None, hi=None, order=4):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    g = np.ones_like(f)
    if hi:
        g *= 1 / np.sqrt(1 + (f / hi) ** order)
    if lo:
        g *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** order)
    return np.fft.irfft(X * g, len(x))


def norm(x, peak=0.9):
    return x / (np.max(np.abs(x)) + 1e-9) * peak


# ------------------------------------------------------------------ TRILHA
N = int(DUR * SR)
L = np.zeros(N)
R = np.zeros(N)
SIDE = np.ones(N)  # envelope de sidechain (bombeamento suave no kick)


def put(sig, t0, g=1.0, pan=0.0, side=False):
    i = int(t0 * SR)
    if i >= N or i + len(sig) <= 0:
        return
    s = sig[: N - i]
    gl, gr = g * np.cos((pan + 1) * np.pi / 4), g * np.sin((pan + 1) * np.pi / 4)
    if side:
        s = s * SIDE[i:i + len(s)]
    L[i:i + len(s)] += s * gl
    R[i:i + len(s)] += s * gr


# Seções (s): intro curiosa / desenvolvimento / groove / ápice / final
INTRO_END = 4.6
BUILD_END = 14.0
LIFT = 229.56 - 14.5
END = DUR - 2.4

# Progressão em Ré maior, alegre e acolhedora: Dadd9 – A6 – Bm7 – Gmaj9 (2 compassos cada)
CH = [[38, 54, 57, 62, 64, 66], [33, 52, 57, 61, 64, 66], [35, 50, 54, 57, 62, 66], [31, 50, 54, 57, 59, 62]]
CH_LEN = 2 * BAR


def chord_at(t):
    return CH[int(t // CH_LEN) % 4]


# sidechain primeiro (kick em todos os tempos depois do intro)
kicks = []
b = 0
while b * BEAT < END:
    t0 = b * BEAT
    if t0 >= INTRO_END:
        kicks.append(t0)
    b += 1
for k in kicks:
    i = int(k * SR)
    n = int(0.28 * SR)
    env = 1 - 0.55 * np.exp(-np.arange(n) / (0.07 * SR))
    SIDE[i:i + n] = np.minimum(SIDE[i:i + n], env[: len(SIDE[i:i + n])])

# Pad (supersaw suave filtrado)
k = 0
while k * CH_LEN < DUR:
    st = k * CH_LEN
    d = CH_LEN + 0.8
    t = T(d)
    env = np.minimum(1, t / 1.2) * np.minimum(1, np.maximum(0, (d - t) / 0.9))
    sig = np.zeros_like(t)
    for n in chord_at(st)[1:]:
        for det in (-0.11, 0.0, 0.11):
            f = midi(n + det)
            ph = rng.uniform(0, 2 * np.pi)
            saw = sum(np.sin(2 * np.pi * f * h * t + ph * h) / h for h in range(1, 6))
            sig += saw
    cutoff = 900 if st < INTRO_END else (1500 if st < BUILD_END else 2300)
    if st >= LIFT:
        cutoff = 3000
    sig = filt(sig * env, hi=cutoff) * 0.012
    put(sig, st, 1.0, -0.3, side=True)
    put(sig, st + 0.013, 1.0, 0.3, side=True)
    k += 1

# Sino/arpejo de "descoberta" (intro e pontuações)
for e in range(int(DUR / (BEAT / 2))):
    st = e * BEAT / 2
    if st > END:
        break
    if st < INTRO_END:
        if e % 2:
            continue
    ch = chord_at(st)
    pat = [1, 3, 5, 2, 4, 3, 5, 4]
    n = ch[pat[e % 8]] + 12
    t = T(0.6)
    f = midi(n)
    env = np.exp(-t * 7) * np.minimum(1, t / 0.003)
    sig = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 25)) * env
    g = 0.032 if st < INTRO_END else 0.026
    if st >= LIFT:
        g = 0.032
    put(sig, st, g, 0.4 if e % 2 else -0.4)

# Baixo (sub + leve harmônico) em colcheias sincopadas após o intro
for e in range(int(DUR / (BEAT / 2))):
    st = e * BEAT / 2
    if st < INTRO_END or st > END:
        continue
    if e % 8 in (1, 5):
        continue
    root = chord_at(st)[0]
    d = BEAT * 0.45
    t = T(d)
    f = midi(root)
    env = np.minimum(1, t / 0.006) * np.exp(-t * 4) * np.minimum(1, (d - t) / 0.03)
    sig = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t)
    put(filt(sig * env, hi=600) * 0.2, st, 1.0, 0, side=True)

# Bateria eletrônica suave
for kt in kicks:
    if kt > END:
        continue
    t = T(0.35)
    f = 45 + 95 * np.exp(-t * 30)
    sig = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 10)
    put(sig * 0.33, kt)
b = 0
while b * BEAT < END:
    st = b * BEAT
    if st >= BUILD_END and b % 4 in (1, 3):
        t = T(0.22)
        nz = filt(rng.standard_normal(len(t)), lo=900, hi=6000)
        put(nz * np.exp(-t * 20) * 0.05, st, 1.0, 0.05)
    if st >= INTRO_END:
        t = T(0.05)
        hh = filt(rng.standard_normal(len(t)), lo=7500) * np.exp(-t * 80)
        put(hh * 0.028, st + BEAT / 2, 1.0, 0.25)
        if st >= BUILD_END:
            put(hh * 0.014, st + BEAT / 4 * 3, 1.0, -0.25)
    b += 1

# Riser antes do ápice e acorde final
t = T(3.0)
nz = rng.standard_normal(len(t))
riser = filt(nz, lo=300, hi=6000) * (t / 3.0) ** 2
put(riser * 0.05, LIFT - 3.0)
t = T(2.6)
fin = np.zeros_like(t)
for n in [50, 57, 62, 66, 69, 74]:
    fin += np.sin(2 * np.pi * midi(n) * t) * np.exp(-t * 1.3)
put(filt(fin, hi=3000) * 0.06, END)

mix = np.stack([L, R], 1)
fi = int(0.4 * SR)
fo = int(1.6 * SR)
mix[:fi] *= np.linspace(0, 1, fi)[:, None]
mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
mix = norm(mix, 0.85)
sf.write(f"{MUS}/trilha.wav", mix.astype(np.float32), SR)

# ------------------------------------------------------------------ EFEITOS


def save(name, sig, peak=0.8):
    sf.write(f"{SFX}/{name}.wav", norm(sig, peak).astype(np.float32), SR)


def whoosh(d, lo, hi, peak_at=0.6):
    t = T(d)
    nz = rng.standard_normal(len(t))
    env = np.where(t < d * peak_at, (t / (d * peak_at)) ** 2, np.exp(-(t - d * peak_at) / (d * 0.12)))
    # varredura do filtro
    out = np.zeros_like(t)
    seg = 8
    for i in range(seg):
        a, b2 = i * len(t) // seg, (i + 1) * len(t) // seg
        fc = lo + (hi - lo) * (i / seg)
        out[a:b2] = filt(nz, lo=fc * 0.4, hi=fc)[a:b2]
    return out * env


save("whoosh-curto", whoosh(0.45, 600, 5000), 0.6)
save("whoosh-longo", whoosh(1.1, 300, 6000, 0.75), 0.6)
t = T(1.2)
save("impacto-suave", np.sin(2 * np.pi * np.cumsum(55 + 70 * np.exp(-t * 18)) / SR) * np.exp(-t * 4)
     + filt(rng.standard_normal(len(t)), hi=1200) * np.exp(-t * 14) * 0.25, 0.75)
t = T(1.8)
save("bass-hit", np.sin(2 * np.pi * np.cumsum(38 + 50 * np.exp(-t * 9)) / SR) * np.exp(-t * 2.2)
     + np.sin(2 * np.pi * 76 * t) * np.exp(-t * 3) * 0.3, 0.85)
t = T(0.04)
save("clique", filt(rng.standard_normal(len(t)), lo=2000, hi=9000) * np.exp(-t * 160)
     + np.sin(2 * np.pi * 3200 * t) * np.exp(-t * 120) * 0.5, 0.5)
t = T(0.1)
save("toque", np.sin(2 * np.pi * (700 + 500 * np.exp(-t * 70)) * t) * np.exp(-t * 50), 0.55)
t = T(0.18)
save("pop", np.sin(2 * np.pi * np.cumsum(420 + 700 * np.exp(-t * 40)) / SR) * np.exp(-t * 26), 0.6)
t = T(1.6)
nz = rng.standard_normal(len(t))
save("riser", filt(nz, lo=400, hi=7000) * (t / 1.6) ** 2.2
     + np.sin(2 * np.pi * np.cumsum(200 + 600 * (t / 1.6) ** 2) / SR) * (t / 1.6) ** 2 * 0.3, 0.55)
t = T(0.035)
save("tick", np.sin(2 * np.pi * 2600 * t) * np.exp(-t * 180), 0.35)
t = T(0.9)
conf = sum(np.sin(2 * np.pi * midi(n) * t) * np.exp(-t * 5) * (t > dl) for n, dl in ((76, 0), (83, 0.09)))
save("confirmacao", conf, 0.45)
# papel / documentos: rajadas de ruído filtrado
t = T(0.5)
doc = np.zeros_like(t)
for dl in (0.0, 0.07, 0.16):
    m = (t >= dl)
    doc += filt(rng.standard_normal(len(t)), lo=1500, hi=7000) * m * np.exp(-np.maximum(0, t - dl) * 30)
save("documento", doc, 0.4)
# calendário (virada de folha)
t = T(0.25)
save("calendario", filt(rng.standard_normal(len(t)), lo=900, hi=5000) * np.sin(np.pi * t / 0.25) ** 2
     + np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 90) * 0.3, 0.4)
# preenchimento de barra (glide ascendente)
t = T(1.1)
save("preenchimento", np.sin(2 * np.pi * np.cumsum(330 + 500 * t / 1.1) / SR) * np.minimum(1, t / 0.05) * np.exp(-np.maximum(0, t - 0.9) * 20) * 0.6
     + np.sin(2 * np.pi * np.cumsum(660 + 1000 * t / 1.1) / SR) * 0.15 * np.minimum(1, t / 0.05) * np.exp(-np.maximum(0, t - 0.9) * 20), 0.35)
# sorteio: tiques acelerando
t = T(1.2)
sorteio = np.zeros_like(t)
tt = 0.0
gap = 0.11
while tt < 1.1:
    i = int(tt * SR)
    n = int(0.03 * SR)
    sorteio[i:i + n] += np.sin(2 * np.pi * 2200 * np.arange(n) / SR) * np.exp(-np.arange(n) / SR * 160)
    tt += gap
    gap = max(0.04, gap * 0.86)
save("sorteio", sorteio, 0.35)
# notificação discreta
t = T(0.7)
save("notificacao", sum(np.sin(2 * np.pi * midi(n) * t) * np.exp(-t * 6) * (t > dl) for n, dl in ((81, 0), (88, 0.08))), 0.35)
# assinatura sonora da marca
t = T(2.4)
sig = sum(np.sin(2 * np.pi * midi(n) * t) * np.exp(-t * 1.6) * (t > dl) for n, dl in ((62, 0), (69, 0.06), (74, 0.12), (78, 0.18)))
sig += np.sin(2 * np.pi * np.cumsum(40 + 40 * np.exp(-t * 8)) / SR) * np.exp(-t * 2.5) * 1.2
save("assinatura", sig, 0.7)
# comemoração: arpejo brilhante ascendente + "sparkle"
t = T(1.4)
com = sum(np.sin(2 * np.pi * midi(n) * t) * np.exp(-np.maximum(0, t - dl) * 4) * (t > dl) for n, dl in ((74, 0), (78, 0.07), (81, 0.14), (86, 0.21), (90, 0.28)))
com += filt(rng.standard_normal(len(t)), lo=6000) * np.exp(-t * 6) * 0.15
save("comemoracao", com, 0.5)
# relógio: tique-taque suave
t = T(0.9)
rel = np.zeros_like(t)
for k2, dl in enumerate((0.0, 0.3, 0.6)):
    i = int(dl * SR)
    n = int(0.04 * SR)
    f = 3000 if k2 % 2 == 0 else 2400
    rel[i:i + n] += np.sin(2 * np.pi * f * np.arange(n) / SR) * np.exp(-np.arange(n) / SR * 140)
save("relogio", rel, 0.4)
print("ok", DUR)
