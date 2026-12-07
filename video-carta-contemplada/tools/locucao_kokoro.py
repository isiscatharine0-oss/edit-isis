"""Gera a locução completa (copy aprovada, sem alterações) + timestamps de trechos e palavras.

Uso: python3 tools/locucao.py <pasta_modelos_kokoro> [voz] [velocidade]
Saídas:
  public/assets/audio/voiceover/locucao.wav
  data/timestamps.json   (cenas, trechos e palavras com início/fim em segundos)

Motor: Kokoro TTS (kokoro-onnx, Apache-2.0), voz PT-BR, offline.
Os trechos são sintetizados separadamente (pausas naturais em vírgulas e frases):
o tempo de cada trecho é exato; o das palavras dentro do trecho é proporcional
ao número de fonemas de cada palavra.
"""
import json
import re
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

MOD = sys.argv[1]
VOZ = sys.argv[2] if len(sys.argv) > 2 else "pm_alex"
VEL = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
OUT_WAV = "public/assets/audio/voiceover/locucao.wav"
OUT_JSON = "data/timestamps.json"

# Copy aprovada, dividida em trechos de fala (texto idêntico ao aprovado).
CENAS = [
    ("hook", ["Como comprar seu carro, sua moto ou até mesmo um imóvel",
              "sem precisar financiar nem esperar ser sorteado em um consórcio?"]),
    ("intro", ["A resposta pode estar em uma alternativa que você provavelmente já ouviu falar,",
               "mas talvez ainda não saiba como funciona:",
               "a carta contemplada."]),
    ("exemplo", ["Imagine que você quer comprar um carro de oitenta mil reais",
                 "e já tem uma parte desse dinheiro disponível."]),
    ("tradicional", ["Em um consórcio tradicional, você começa a pagar parcelas mensais",
                     "e precisa aguardar ser sorteado",
                     "ou oferecer um lance vencedor para ter acesso ao crédito."]),
    ("comparacao", ["Com a carta contemplada, você pula essa etapa de espera,",
                    "porque está adquirindo uma cota que já foi contemplada."]),
    ("aquisicao", ["Na prática, você paga um valor inicial pela aquisição da cota,",
                   "assume as parcelas restantes",
                   "e, após a aprovação da administradora e o cumprimento das condições do contrato,",
                   "pode utilizar o crédito para comprar seu bem."]),
    ("site", ["Olha só!",
              "Aqui no site da Cápua, você encontra diversas opções de cartas contempladas,",
              "com diferentes valores de crédito, entradas e parcelas."]),
    ("cartas", ["Você pode comparar as opções",
                "e encontrar aquela que melhor se encaixa no seu orçamento e nos seus planos."]),
    ("cta", ["Quer conhecer as oportunidades disponíveis?",
             "Acesse o site da Cápua pelo link da bio",
             "ou fale com nossa equipe pelo Direct ou WhatsApp!"]),
]

# Ajustes de pronúncia (apenas no áudio; legendas usam o texto original)
FONEMAS = [("sˈɔɾəsj", "sˈɔɾsj"), ("wˈatz ˈap", "wˈatsap")]
TROCA_TEXTO = [("Direct", "Dairéct")]

PAUSA = {",": 0.16, ":": 0.32, "?": 0.42, "!": 0.40, ".": 0.40}
PAUSA_CENA = 0.42
INICIO = 0.15
SR = 24000

k = Kokoro(f"{MOD}/kokoro-v1.0.onnx", f"{MOD}/voices-v1.0.bin")


def fonemizar(txt):
    for a, b in TROCA_TEXTO:
        txt = txt.replace(a, b)
    ph = k.tokenizer.phonemize(txt, "pt-br")
    for a, b in FONEMAS:
        ph = ph.replace(a, b)
    return ph


def peso(palavra):
    p = re.sub(r"[^\wÀ-ÿ]", "", palavra)
    if not p:
        return 0.1
    return max(1, len(fonemizar(p).replace(" ", "")))


audio = [np.zeros(int(INICIO * SR), dtype=np.float32)]
t = INICIO
saida = {"voz": VOZ, "velocidade": VEL, "cenas": []}
for ci, (cid, trechos) in enumerate(CENAS):
    cena = {"id": cid, "inicio": round(t, 3), "trechos": []}
    for tr in trechos:
        s, sr = k.create(fonemizar(tr), voice=VOZ, speed=VEL, lang="pt-br", is_phonemes=True)
        assert sr == SR
        idx = np.where(np.abs(s) > 0.008)[0]
        s = s[max(0, idx[0] - int(0.02 * SR)): idx[-1] + int(0.06 * SR)].astype(np.float32)
        d = len(s) / SR
        palavras = tr.split()
        pesos = [peso(p) for p in palavras]
        tot = sum(pesos)
        acc = t
        lista = []
        for p, w in zip(palavras, pesos):
            dur = d * w / tot
            lista.append({"w": p, "s": round(acc, 3), "e": round(acc + dur, 3)})
            acc += dur
        cena["trechos"].append({"texto": tr, "s": round(t, 3), "e": round(t + d, 3), "palavras": lista})
        audio.append(s)
        t += d
        pausa = PAUSA.get(tr.strip()[-1], 0.12)
        audio.append(np.zeros(int(pausa * SR), dtype=np.float32))
        t += pausa
    if ci < len(CENAS) - 1:
        audio.append(np.zeros(int(PAUSA_CENA * SR), dtype=np.float32))
        t += PAUSA_CENA
    cena["fim"] = round(t, 3)
    saida["cenas"].append(cena)
    print(cid, cena["inicio"], cena["fim"])

wav = np.concatenate(audio)
wav = wav / (np.max(np.abs(wav)) + 1e-9) * 0.89
sf.write(OUT_WAV, wav, SR, subtype="PCM_16")
saida["duracao"] = round(len(wav) / SR, 3)
json.dump(saida, open(OUT_JSON, "w"), ensure_ascii=False, indent=1)
print("duração total", saida["duracao"])
