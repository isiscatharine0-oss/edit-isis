"""Voz do Capi (Piper TTS, pt-BR) com o tempo de cada palavra e de cada fonema (para o lip sync).

Uso: python3 tools/voz.py <pasta_modelos_piper> <cena_id> [<cena_id> ...]
Lê data/roteiro.json; para cada cena grava public/audio/<cena>.wav e data/fala-<cena>.json.
"""
import json
import re
import sys

import numpy as np
import soundfile as sf
from piper import PiperVoice
from piper.config import SynthesisConfig

MOD = sys.argv[1]
CENAS = sys.argv[2:]
VOZ, LS = "jeff", 0.97
voice = PiperVoice.load(f"{MOD}/pt_BR-{VOZ}-medium.onnx", include_alignments=True)
SR = voice.config.sample_rate
CFG = SynthesisConfig(length_scale=LS, noise_scale=0.62, noise_w_scale=0.75)
R = {c["id"]: c for c in json.load(open("data/roteiro.json"))["cenas"]}
PAUSA_FRASE = 0.18  # respiro extra entre frases


def sintetiza(texto):
    """Sintetiza frase a frase (o Piper divide por frase); devolve áudio, fonemas e palavras."""
    partes, fon, pal, pos = [], [], [], 0
    for ch in voice.synthesize(texto, syn_config=CFG, include_alignments=True):
        aud = ch.audio_float_array.astype(np.float32)
        p = pos
        cur = None
        for a in ch.phoneme_alignments or []:
            n = int(a.num_samples)
            ph = a.phoneme
            if ph in ("^", "$", "_", " "):
                if cur is not None:
                    pal.append(cur)
                    cur = None
                fon.append(["_", p, p + n])
            elif ph in ",.?!:;":
                fon.append(["_", p, p + n])
            else:
                fon.append([ph, p, p + n])
                cur = [p, p + n] if cur is None else [cur[0], p + n]
            p += n
        if cur is not None:
            pal.append(cur)
        partes.append(aud)
        pos += len(aud)
        pausa = np.zeros(int(PAUSA_FRASE * SR), np.float32)
        partes.append(pausa)
        pos += len(pausa)
    return np.concatenate(partes), fon, pal


for cid in CENAS:
    c = R[cid]
    texto_tela = c["fala"]
    texto_fala = c.get("fala_pronuncia", texto_tela)
    aud, fon, pal = sintetiza(texto_fala)
    # corta silêncio inicial/final
    idx = np.where(np.abs(aud) > 0.01)[0]
    a0, a1 = max(0, idx[0] - int(0.04 * SR)), min(len(aud), idx[-1] + int(0.15 * SR))
    aud = aud[a0:a1]
    aud = aud / (np.max(np.abs(aud)) + 1e-9) * 0.89
    sf.write(f"public/audio/{cid}.wav", aud, SR, subtype="PCM_16")
    t = lambda x: round((x - a0) / SR, 3)
    palavras_tela = texto_tela.split()
    if len(palavras_tela) != len(pal):
        print(f"aviso {cid}: {len(pal)} palavras faladas x {len(palavras_tela)} na tela")
    out = {
        "id": cid,
        "duracao": round(len(aud) / SR, 3),
        "palavras": [{"w": w, "s": t(p[0]), "e": t(p[1])} for w, p in zip(palavras_tela, pal)],
        "fonemas": [{"p": f[0], "s": t(f[1]), "e": t(f[2])} for f in fon if f[2] > a0 and f[1] < a1],
    }
    json.dump(out, open(f"data/fala-{cid}.json", "w"), ensure_ascii=False, indent=1)
    print(cid, out["duracao"], "s", len(out["palavras"]), "palavras")
