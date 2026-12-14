# Capi apresenta a nova jornada de trabalho — versão animada

Vídeo vertical (1080×1920, 30 fps) com o Capi animado: boca sincronizada com a fala, piscadas, olhar, sobrancelhas, cabeça e braços.

- **Vídeo final:** `out/capi-animado.mp4` (≈3 min 50 s, áudio normalizado em -14 LUFS)
- **Roteiro, falas e painéis:** `data/roteiro.json` (texto exato do briefing; `fala_pronuncia` só ajusta a pronúncia da voz)

## Como funciona

1. **Imagens 3D do Capi** (`../video-capi-jornada/public/assets/cenas/`): as 8 imagens enviadas, usadas sem alteração de aparência.
2. **Rig 2.5D** (`tools/rig.py`, `data/rigs.json`, máscaras em `rig/`): cada imagem é dividida em cabeça, braço, olhos, pálpebras, boca e sobrancelhas, que são animados separadamente.
3. **Voz** (`tools/voz.py`): Piper TTS, voz pt_BR "jeff", local e gratuita. Gera `public/audio/cXX.wav` e o tempo de cada fonema em `data/fala-cXX.json`.
4. **Atuação** (`tools/atuacao.py` → `data/atuacao.json`): olhares, gestos, toques no painel, aceno e piscadela, presos às palavras da fala.
5. **Animação** (`tools/anima.py cXX`): gera `public/planos/cXX-<plano>.mp4`, com a boca seguindo os fonemas (visemas), piscadas e respiração.
6. **Montagem** (Remotion, `src/`): câmera virtual, painéis com nome, dias, horários, sábado e folgas (texto editável em `src/components/PainelColab.tsx`), cortinas de setor, letterings, trilha (`tools/sons.py`) e efeitos.

## Re-renderizar

```bash
python3 tools/voz.py <pasta_modelos_piper> c01 ... c19   # só se mudar a fala
python3 tools/atuacao.py
python3 tools/anima.py c01                               # para cada cena alterada
npx remotion render CapiAnimado out/capi-animado-bruto.mp4 --codec=h264 --crf=16 --audio-codec=aac
# depois: normalização de volume com ffmpeg loudnorm (I=-14, TP=-1.5)
```

Para mudar apenas textos ou horários, edite `data/roteiro.json` e renderize de novo no Remotion. A animação não precisa ser refeita.

## Limitações

- O Capi não caminha nem muda de pose dentro de uma cena: cada pose corresponde a uma das 8 imagens, e a troca acontece por corte.
- As imagens têm 941 px de largura, então os closes ficam um pouco suaves.
- A voz tem sotaque neutro. Sem ElevenLabs, não há sotaque nordestino.
