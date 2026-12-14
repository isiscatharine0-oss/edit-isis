"""Narração do Capi (PT-BR, Piper TTS) + tempos exatos de cada palavra + envelope de energia da voz.

Uso: python3 tools/locucao.py <pasta_modelos_piper> [voz] [length_scale]
Entradas: data/roteiro.json (texto idêntico ao briefing, validado por tools/valida.py)
Saídas:
  public/assets/audio/voiceover/narracao.wav
  data/timestamps.json   (cenas → trechos (com tag) → palavras, em segundos)
  data/energia.json      (energia da voz por quadro, 30 fps — usada no movimento de fala do Capi)

Cada cena é falada como texto corrido, com a pontuação original. A pronúncia de nomes e números é
ajustada só no áudio (FALA); legendas e tela usam o texto original.
"""
import json
import re
import sys

import numpy as np
import soundfile as sf
from piper import PiperVoice
from piper.config import SynthesisConfig

MOD = sys.argv[1]
VOZ = sys.argv[2] if len(sys.argv) > 2 else "jeff"
LS = float(sys.argv[3]) if len(sys.argv) > 3 else 0.95
OUT_WAV = "public/assets/audio/voiceover/narracao.wav"

# palavra do texto (sem pontuação, minúsculas) → como deve ser falada
FALA = {
    "16": "dezesseis",
    "5": "cinco",
    "2": "dois",
    "42": "quarenta e duas",
    "capi": "Cápi",
    "thierry": "Tiérri",
    "thaylane": "Tailâni",
    "adrielly": "Adriéli",
    "graciara": "Graciára",
    "claudia": "Cláudia",
    "vinicius": "Vinícius",
}
PAUSA_CENA = 0.5
SEGURA_COLAB = 0.9  # respiro extra depois de cada colaborador, para leitura da tela
INICIO = 0.6
FPS = 30

R = json.load(open("data/roteiro.json"))
voice = PiperVoice.load(f"{MOD}/pt_BR-{VOZ}-medium.onnx", include_alignments=True)
SR = voice.config.sample_rate
CFG = SynthesisConfig(length_scale=LS, noise_scale=0.6, noise_w_scale=0.7)


def falada(w):
    m = re.match(r"^(.*?)([,.!?:;]*)$", w)
    base, pont = m.group(1), m.group(2)
    rep = FALA.get(base.lower())
    return (rep if rep else base) + pont


def n_palavras_faladas(w):
    """Quantas 'palavras fonéticas' o Piper gera para esta palavra (ex.: '42' → 3, 'meio-dia' → ?)."""
    ph = voice.phonemize(falada(w))
    s = "".join("".join(p) for p in ph)
    s = re.sub(r"[,.!?:;]", "", s).strip()
    return len([x for x in s.split(" ") if x])


def sintetiza(texto):
    partes, palavras, pos = [], [], 0
    for ch in voice.synthesize(texto, syn_config=CFG, include_alignments=True):
        aud = ch.audio_float_array.astype(np.float32)
        cur = None
        p = pos
        for a in ch.phoneme_alignments or []:
            n = int(a.num_samples)
            ph = a.phoneme
            if ph in ("^", "$", "_", " "):
                if cur is not None:
                    palavras.append(cur)
                    cur = None
            elif ph in ",.?!:;":
                pass
            else:
                cur = [p, p + n] if cur is None else [cur[0], p + n]
            p += n
        if cur is not None:
            palavras.append(cur)
        partes.append(aud)
        pos += len(aud)
    return np.concatenate(partes), palavras


audio = [np.zeros(int(INICIO * SR), dtype=np.float32)]
t = INICIO
saida = {"motor": "Piper TTS", "voz": f"pt_BR-{VOZ}-medium", "length_scale": LS, "cenas": []}
for ci, c in enumerate(R["cenas"]):
    palavras_txt = [w for tr in c["trechos"] for w in tr["texto"].split()]
    texto_falado = " ".join(falada(w) for w in palavras_txt)
    s, pw = sintetiza(texto_falado)
    idx = np.where(np.abs(s) > 0.01)[0]
    a0, a1 = max(0, idx[0] - int(0.03 * SR)), min(len(s), idx[-1] + int(0.12 * SR))
    s = s[a0:a1]
    contagem = [n_palavras_faladas(w) for w in palavras_txt]
    if sum(contagem) != len(pw):
        raise SystemExit(f"{c['id']}: alinhamento com {len(pw)} palavras, esperado {sum(contagem)}: {contagem}")
    cena = {"id": c["id"], "inicio": round(t, 3), "trechos": []}
    k = 0
    for tr in c["trechos"]:
        lista = []
        for w in tr["texto"].split():
            n = n_palavras_faladas(w)
            ws, we = pw[k][0], pw[k + n - 1][1]
            k += n
            lista.append({"w": w, "s": round(t + (ws - a0) / SR, 3), "e": round(t + (we - a0) / SR, 3)})
        cena["trechos"].append({"tag": tr["tag"], "texto": tr["texto"], "s": lista[0]["s"], "e": lista[-1]["e"], "palavras": lista})
    audio.append(s)
    t += len(s) / SR
    pausa = PAUSA_CENA + (SEGURA_COLAB if c["tipo"] == "colaborador" else 0)
    if ci < len(R["cenas"]) - 1:
        audio.append(np.zeros(int(pausa * SR), dtype=np.float32))
        t += pausa
    cena["fim"] = round(t, 3)
    saida["cenas"].append(cena)
    print(f"{c['id']:12s} {cena['inicio']:7.2f} → {cena['fim']:7.2f}")

wav = np.concatenate(audio)
wav = wav / (np.max(np.abs(wav)) + 1e-9) * 0.89
sf.write(OUT_WAV, wav, SR, subtype="PCM_16")
saida["duracao"] = round(len(wav) / SR, 3)
json.dump(saida, open("data/timestamps.json", "w"), ensure_ascii=False, indent=1)

# energia por quadro (0..1), suavizada
hop = SR // FPS
n = len(wav) // hop + 1
rms = np.array([np.sqrt(np.mean(wav[i * hop:(i + 1) * hop] ** 2)) if i * hop < len(wav) else 0 for i in range(n)])
rms = np.convolve(rms, np.ones(3) / 3, mode="same")
rms = np.clip(rms / (np.percentile(rms, 95) + 1e-9), 0, 1)
json.dump([round(float(x), 3) for x in rms], open("data/energia.json", "w"))
print("duração total", saida["duracao"])
