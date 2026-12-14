"""Atuação do Capi: gera os planos animados (MP4 sem áudio, 1080×1920) a partir do rig e da fala.

Uso: python3 tools/anima.py <cena_id>
Lê data/rigs.json, data/fala-<cena>.json e data/atuacao.json; grava public/planos/<cena>-<plano>.mp4.

Atuação de cada plano (data/atuacao.json):
  img, t0, t1                — imagem do rig e trecho da fala (s, no tempo da cena)
  olhar   [[t, dx, dy], ...]  — direção do olhar (pupilas, px)
  sobr    [[t, dy], ...]      — sobrancelhas levantadas (px)
  cabeca  [[t, graus], ...]   — inclinação base da cabeça
  braco   [[t, graus], ...]   — rotação base do braço móvel
  aceno   [[t_ini, t_fim], ...] — aceno (oscilação do braço)
Automático: boca pelos fonemas, piscadas, acenos de cabeça nas sílabas tônicas, respiração.
"""
import json
import math
import subprocess
import sys

import numpy as np

sys.path.insert(0, "tools")
from rig import Rig  # noqa: E402

FPS = 30
CID = sys.argv[1]
SO = sys.argv[2:]  # planos específicos (opcional)
RIGS = json.load(open("data/rigs.json"))
FALA = json.load(open(f"data/fala-{CID}.json"))
ATU = json.load(open("data/atuacao.json"))[CID]

# fonema → (abertura, largura)
VIS = {}
for p in "aɐã": VIS[p] = (1.0, 1.0)
for p in "eɛẽ": VIS[p] = (0.72, 1.06)
for p in "iĩjɪ": VIS[p] = (0.5, 1.08)
for p in "oɔõ": VIS[p] = (0.78, 0.82)
for p in "uũwʊ": VIS[p] = (0.55, 0.72)
for p in "mbp": VIS[p] = (0.1, 0.96)
for p in "fv": VIS[p] = (0.26, 1.0)
REPOUSO = (0.28, 1.0)
CONS = (0.42, 1.0)


def alvo(ph):
    if ph == "_":
        return REPOUSO
    for ch in ph:
        if ch in VIS:
            return VIS[ch]
    return CONS


def trilha_boca(n, t0):
    ab = np.full(n, REPOUSO[0])
    lg = np.full(n, REPOUSO[1])
    fon = FALA["fonemas"]
    for i in range(n):
        t = t0 + i / FPS
        # média ponderada dos fonemas na janela do quadro (evita perder fonemas curtos)
        w_tot, a, l = 0, 0, 0
        for f in fon:
            if f["e"] < t - 0.02 or f["s"] > t + 1 / FPS + 0.02:
                continue
            ov = min(f["e"], t + 1 / FPS) - max(f["s"], t)
            w = max(ov, 0.004)
            aa, ll = alvo(f["p"])
            if f["p"] in ("m", "b", "p"):
                w *= 2.2  # fechamentos têm prioridade
            a += aa * w
            l += ll * w
            w_tot += w
        if w_tot:
            ab[i], lg[i] = a / w_tot, l / w_tot
    k = np.array([0.2, 0.6, 1, 0.6, 0.2])
    k /= k.sum()
    ab = np.convolve(np.pad(ab, 2, mode="edge"), k, "valid")
    lg = np.convolve(np.pad(lg, 2, mode="edge"), k, "valid")
    return ab, lg


def tonicas():
    out, fon = [], FALA["fonemas"]
    for i, f in enumerate(fon):
        if "ˈ" in f["p"] and i + 1 < len(fon):
            out.append(fon[i + 1]["s"])
    return out


def interp(keys, t, default=0.0):
    if not keys:
        return default
    ks = sorted(keys, key=lambda k: k[0])
    if t <= ks[0][0]:
        return ks[0][1:] if len(ks[0]) > 2 else ks[0][1]
    for a, b in zip(ks, ks[1:]):
        if a[0] <= t <= b[0]:
            p = (t - a[0]) / max(b[0] - a[0], 1e-6)
            p = p * p * (3 - 2 * p)
            if len(a) > 2:
                return [a[j] + (b[j] - a[j]) * p for j in range(1, len(a))]
            return a[1] + (b[1] - a[1]) * p
    return ks[-1][1:] if len(ks[-1]) > 2 else ks[-1][1]


def piscadas(t0, t1, seed):
    rng = np.random.default_rng(seed)
    ts, t = [], t0 + rng.uniform(0.6, 1.6)
    while t < t1:
        ts.append(t)
        if rng.random() < 0.18:
            ts.append(t + 0.32)  # piscada dupla ocasional
        t += rng.uniform(2.2, 4.2)
    return ts


def palpebra(t, blinks):
    v = 0.0
    for b in blinks:
        d = t - b
        if 0 <= d < 0.07:
            v = max(v, d / 0.07)
        elif 0.07 <= d < 0.19:
            v = max(v, 1 - (d - 0.07) / 0.12)
    return v


def renderiza(nome, pl):
    rig = Rig(RIGS[pl["img"]])
    t0, t1 = pl["t0"], pl["t1"]
    n = int(round((t1 - t0) * FPS))
    ab, lg = trilha_boca(n, t0)
    ton = [x for x in tonicas() if t0 - 0.5 < x < t1]
    blinks = pl.get("piscadas") or piscadas(t0, t1, hash(nome) % 1000)
    H, W = rig.img.shape[:2]
    out = f"public/planos/{CID}-{nome}.mp4"
    ff = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
         "-vf", "scale=1080:1920:flags=lanczos", "-c:v", "libx264", "-preset", "medium", "-crf", "14", "-pix_fmt", "yuv420p", out],
        stdin=subprocess.PIPE,
    )
    for i in range(n):
        t = t0 + i / FPS
        # acenos de cabeça nas tônicas (alternando o lado)
        nod, rot_s, sob_s = 0.0, 0.0, 0.0
        for j, ta in enumerate(ton):
            d = t - ta + 0.06
            if -0.1 < d < 0.5:
                g = math.exp(-((d - 0.08) / 0.12) ** 2)
                nod += 3.2 * g
                rot_s += (1.1 if j % 2 else -1.1) * g
                sob_s += 1.8 * g
        resp = math.sin(2 * math.pi * t / 3.6)
        olhar = interp(pl.get("olhar"), t, [0, 0])
        if isinstance(olhar, (int, float)):
            olhar = [olhar, 0]
        braco = interp(pl.get("braco"), t, 0.0)
        for tq in pl.get("toques", []):
            d = t - tq
            if -0.15 < d < 0.45:
                braco += pl.get("toque_amp", -7) * math.exp(-((d - 0.08) / 0.13) ** 2)
        for a, b in pl.get("aceno", []):
            if a <= t <= b:
                env = min(1, (t - a) / 0.25, (b - t) / 0.25)
                braco += env * 9 * math.sin(2 * math.pi * 2.3 * (t - a))
        st = {
            "abre": float(ab[i]),
            "larg": float(lg[i]),
            "palp": palpebra(t, blinks),
            "palp_dir": palpebra(t, pl.get("piscadela", [])),
            "olhar": (float(olhar[0]), float(olhar[1])),
            "sobr_dy": float(interp(pl.get("sobr"), t, 0.0)) + sob_s,
            "sobr_rot": float(interp(pl.get("sobr_rot"), t, 0.0)),
            "cab_rot": float(interp(pl.get("cabeca"), t, 0.0)) + rot_s + 0.6 * math.sin(2 * math.pi * t / 4.7),
            "cab_dy": nod + 1.5 * resp,
            "cab_dx": 0.0,
            "braco_rot": braco,
        }
        ff.stdin.write(rig.quadro(st).tobytes())
    ff.stdin.close()
    ff.wait()
    print(out, n, "quadros")


for nome, pl in ATU["planos"].items():
    if SO and nome not in SO:
        continue
    renderiza(nome, pl)
