"""Locução PT-BR nativa com Piper TTS (voz "cadu", dataset CC0) + tempos exatos de cada palavra.

Uso: python3 tools/locucao.py <pasta_modelos_piper> [voz] [length_scale]
Saídas:
  public/assets/audio/voiceover/locucao.wav
  data/timestamps.json   (cenas, trechos e palavras com início/fim em segundos)

Cada cena é sintetizada como texto corrido, com a pontuação original, para que a entonação
(pergunta, exclamação, vírgulas) siga a copy. Os tempos das palavras vêm do alinhamento
fonema→áudio do próprio modelo (não são estimados).
"""
import json
import sys

import numpy as np
import soundfile as sf
from piper import PiperVoice
from piper.config import SynthesisConfig

MOD = sys.argv[1]
VOZ = sys.argv[2] if len(sys.argv) > 2 else "cadu"
LS = float(sys.argv[3]) if len(sys.argv) > 3 else 0.95
OUT_WAV = "public/assets/audio/voiceover/locucao.wav"
OUT_JSON = "data/timestamps.json"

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

# Ajustes de pronúncia (apenas no áudio; legendas usam o texto original). Mantêm a contagem de palavras.
TROCA_TEXTO = [("Direct", "Dairéct"), ("WhatsApp", "Uatsápi")]

PAUSA_CENA = 0.38
INICIO = 0.2

voice = PiperVoice.load(f"{MOD}/pt_BR-{VOZ}-medium.onnx", include_alignments=True)
SR = voice.config.sample_rate
CFG = SynthesisConfig(length_scale=LS, noise_scale=0.5, noise_w_scale=0.5)


def sintetiza(texto):
    """Retorna (áudio float32, lista de (início, fim) em amostras para cada palavra falada)."""
    for a, b in TROCA_TEXTO:
        texto = texto.replace(a, b)
    partes, palavras, pos = [], [], 0
    for ch in voice.synthesize(texto, syn_config=CFG, include_alignments=True):
        aud = ch.audio_float_array.astype(np.float32)
        al = ch.phoneme_alignments or []
        cur = None
        p = pos
        for a in al:
            n = int(a.num_samples)
            ph = a.phoneme
            if ph in ("^", "$", "_"):
                if cur is not None:
                    palavras.append(cur)
                    cur = None
            elif ph == " ":
                if cur is not None:
                    palavras.append(cur)
                    cur = None
            elif ph in ",.?!:;":
                if cur is not None:
                    cur[1] = p
            else:
                if cur is None:
                    cur = [p, p + n]
                else:
                    cur[1] = p + n
            p += n
        if cur is not None:
            palavras.append(cur)
        partes.append(aud)
        pos += len(aud)
    return np.concatenate(partes), palavras


audio = [np.zeros(int(INICIO * SR), dtype=np.float32)]
t = INICIO
saida = {"motor": "Piper TTS", "voz": f"pt_BR-{VOZ}-medium", "length_scale": LS, "cenas": []}
for ci, (cid, trechos) in enumerate(CENAS):
    texto = " ".join(trechos)
    s, pw = sintetiza(texto)
    # remove silêncio inicial/final do bloco
    idx = np.where(np.abs(s) > 0.01)[0]
    a0, a1 = max(0, idx[0] - int(0.03 * SR)), min(len(s), idx[-1] + int(0.12 * SR))
    s = s[a0:a1]
    palavras_txt = texto.split()
    if len(pw) != len(palavras_txt):
        raise SystemExit(f"{cid}: {len(pw)} palavras faladas x {len(palavras_txt)} no texto — revisar TROCA_TEXTO")
    cena = {"id": cid, "inicio": round(t, 3), "trechos": []}
    k = 0
    for tr in trechos:
        lista = []
        for w in tr.split():
            ws, we = pw[k]
            lista.append({"w": w, "s": round(t + (ws - a0) / SR, 3), "e": round(t + (we - a0) / SR, 3)})
            k += 1
        cena["trechos"].append({"texto": tr, "s": lista[0]["s"], "e": lista[-1]["e"], "palavras": lista})
    audio.append(s)
    t += len(s) / SR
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
