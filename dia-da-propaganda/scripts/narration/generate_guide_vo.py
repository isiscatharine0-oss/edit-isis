"""
Narração-GUIA (voz sintética temporária para timing e aprovação de animatic).
Gera public/audio/narracao-guia.wav e src/data/narration.json (tempos de cada frase).

O texto é o roteiro oficial, sem alterações. Ele foi apenas dividido em frases
para que as pausas e as palavras-chave (ex.: "pronto", "ideia", "sentido") tenham
tempo exato. Quando a narração definitiva for gravada, substitua o WAV e ajuste os
tempos em src/data/narration.json (ver README).

Uso: python3 -I scripts/narration/generate_guide_vo.py <dir_modelo_kokoro>
Modelo: kokoro-v1.0.onnx + voices-v1.0.bin (github.com/thewh1teagle/kokoro-onnx, Apache-2.0)
"""
import json, sys, os, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MD = sys.argv[1]
VOICE, SPEED, SR = 'pf_dora', 1.04, 24000
LEAD_IN = 1.5  # tela preta + nascimento da esfera antes do "Oi!"

# (id, cena, texto exato do roteiro, pausa depois [s])
SEGMENTS = [
  ('s1_oi',        1, 'Oi!', 0.40),
  ('s1_cheguei',   1, 'Eu cheguei por agora e sou aquele tipo de novidade que facilita tudo!', 0.35),
  ('s1_comigo',    1, 'Comigo, todo mundo acha que pode', 0.06),
  ('s1_card',      1, 'criar um card,', 0.14),
  ('s1_texto',     1, 'formular um texto,', 0.14),
  ('s1_video',     1, 'montar um vídeo,', 0.14),
  ('s1_ideias',    1, 'organizar ideias...', 0.95),
  ('s2_comando',   2, 'É só me dar um comando, escolher o prompt certo para criar qualquer propaganda e pronto!', 1.15),
  ('s2_quer',      2, 'Quer dizer...', 0.60),
  ('s2_quase',     2, 'quase pronto…', 1.35),
  ('s3_mas',       3, 'Mas, pensando bem, a propaganda sempre teve seus recursos para transformar ideias em comunicação.', 0.40),
  ('s3_radio',     3, 'Já passou pelo rádio,', 0.30),
  ('s3_jornais',   3, 'ganhou as páginas dos jornais,', 0.30),
  ('s3_tv',        3, 'chegou à televisão,', 0.30),
  ('s3_ruas',      3, 'invadiu as ruas', 0.12),
  ('s3_telas',     3, 'e conquistou as telas.', 1.00),
  ('s4_epoca',     4, 'Cada época trouxe uma novidade', 0.15),
  ('s4_agora',     4, 'e agora eu tô aqui pra te ajudar a acelerar processos', 0.10),
  ('s4_explorar',  4, 'e explorar novas possibilidades.', 1.10),
  ('s5_automatica',5, 'E, por mais automática que eu seja,', 0.25),
  ('s5_ideia',     5, 'ainda preciso de alguém que pense na ideia', 0.75),
  ('s5_sentido',   5, 'e traga sentido pra isso tudo.', 3.60),  # zoom out + match cut
  ('s6_cultura',   6, 'Porque a cultura evolui e a propaganda também.', 2.30),  # cena humana (curta) + fade
  ('s7_feito',     7, 'Feito por IA,', 0.35),
  ('s7_criado',    7, 'criado por humanos.', 0.0),
]
# Correções de pronúncia (fonemas pt-BR) para palavras que o G2P lê "em inglês"
FIX = [('kˈaɾəd', 'kˈaɾdʒi'), ('prˈomptʃ', 'prˈõptʃi'), ('kwˈazy', 'kwˈazi'),
       ('ˌidˈɛɪæs', 'idˈɛjas'), ('tʃj ˌaʒudˈar', 'tʃi aʒudˈaɾ'), ('sˈɛɾətʊ', 'sˈɛɾtʊ'),
       ('ˌoɾəɡænizˈaɾ', 'oɾɡanizˈaɾ')]

def trim(x, thr=0.008):
    idx = np.nonzero(np.abs(x) > thr)[0]
    if len(idx) == 0: return x
    a, b = max(idx[0] - int(0.015 * SR), 0), min(idx[-1] + int(0.04 * SR), len(x))
    return x[a:b]

k = Kokoro(os.path.join(MD, 'kokoro-v1.0.onnx'), os.path.join(MD, 'voices-v1.0.bin'))
out = [np.zeros(int(LEAD_IN * SR), np.float32)]
t = LEAD_IN; meta = []
for sid, scene, text, gap in SEGMENTS:
    ph = k.tokenizer.phonemize(text, 'pt-br')
    for a, b in FIX: ph = ph.replace(a, b)
    audio, sr = k.create(ph, voice=VOICE, speed=SPEED, is_phonemes=True)
    audio = trim(audio.astype(np.float32))
    # fade curto nas bordas para não estalar
    n = int(0.01 * SR); audio[:n] *= np.linspace(0, 1, n); audio[-n:] *= np.linspace(1, 0, n)
    dur = len(audio) / SR
    meta.append({'id': sid, 'scene': scene, 'text': text, 'start': round(t, 3), 'end': round(t + dur, 3)})
    out += [audio, np.zeros(int(gap * SR), np.float32)]
    t += dur + gap
wav = np.concatenate(out)
wav = wav / (np.abs(wav).max() + 1e-9) * 0.89
os.makedirs(os.path.join(ROOT, 'public/audio'), exist_ok=True)
sf.write(os.path.join(ROOT, 'public/audio/narracao-guia.wav'), wav, SR)
json.dump({'source': 'audio/narracao-guia.wav', 'isGuide': True, 'duration': round(t, 3), 'segments': meta},
          open(os.path.join(ROOT, 'src/data/narration.json'), 'w'), ensure_ascii=False, indent=2)
for m in meta: print(f"{m['start']:6.2f}-{m['end']:6.2f}  {m['text']}")
print('total', round(t, 2))
