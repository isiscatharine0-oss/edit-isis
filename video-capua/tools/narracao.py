"""Gera a narração PT-BR (uma faixa WAV por cena) com Kokoro TTS (kokoro-onnx, Apache-2.0).
Uso: python3 tools/narracao.py <dir_modelos> public/audio
Modelos: kokoro-v1.0.onnx e voices-v1.0.bin (github.com/thewh1teagle/kokoro-onnx/releases)."""
import sys, json, soundfile as sf, numpy as np
from kokoro_onnx import Kokoro

CENAS = {
  "c1": "Sabia que você pode dar o primeiro passo para conquistar seu carro, sua moto ou sua casa, sem sair de casa?",
  "c2": "É só acessar, Cápua Consórcios ponto com ponto bê érre, pelo seu celular.",
  "c3": "No menu Consórcios, você encontra opções para moto, carro e imóvel, de acordo com o que deseja conquistar.",
  "c4": "Quer conhecer as cartas contempladas? Confira as opções disponíveis, com crédito, entrada e parcelas, e veja a lista completa.",
  "c5": "Você também pode conhecer histórias de clientes que já realizaram suas conquistas com a Cápua.",
  "c6": "Quer saber qual opção combina com seus planos? Digite quanto você tem de entrada e preencha o formulário para receber o atendimento da nossa equipe.",
  "c7": "E, se tiver alguma dúvida, você também pode falar diretamente com a nossa equipe pelo WhatsApp.",
  "c8": "Acesse o site da Cápua Consórcios e dê o primeiro passo para realizar sua próxima conquista.",
}
FIX = [("sˈɔɾəsj", "sˈɔɾsj"), ("wˈatz ˈap", "wˈatsap")]
VOZ, VEL = "pf_dora", float(sys.argv[3]) if len(sys.argv) > 3 else 1.08

k = Kokoro(f"{sys.argv[1]}/kokoro-v1.0.onnx", f"{sys.argv[1]}/voices-v1.0.bin")
dur = {}
for cid, txt in CENAS.items():
    ph = k.tokenizer.phonemize(txt, "pt-br")
    for a, b in FIX: ph = ph.replace(a, b)
    s, sr = k.create(ph, voice=VOZ, speed=VEL, is_phonemes=True)
    # apara silêncio nas pontas
    idx = np.where(np.abs(s) > 0.01)[0]
    s = s[max(0, idx[0]-int(.03*sr)): idx[-1]+int(.12*sr)]
    sf.write(f"{sys.argv[2]}/{cid}.wav", s, sr)
    dur[cid] = round(len(s)/sr, 3)
    print(cid, dur[cid], ph)
json.dump(dur, open(f"{sys.argv[2]}/duracoes.json", "w"), indent=1)
print("total", sum(dur.values()))
