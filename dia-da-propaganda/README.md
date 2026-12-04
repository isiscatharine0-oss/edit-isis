# Mercado Comunicação · Dia da Propaganda
### "FEITO POR IA, CRIADO POR HUMANOS." (Remotion + React)

Peça vertical 1080×1920 · 30 fps · ~71 s · H.264 · legendas em todo o vídeo. A IA é a personagem e a narradora. A interface
autoral da Mercado (fundo preto e esfera líquida) se expande no acervo de campanhas reais da
agência, se recolhe e, por um *match cut*, revela a pessoa que conduz a criação.

---

## Como renderizar

```bash
npm install
# 1) coloque os arquivos originais em raw/ (nomes abaixo) e prepare as mídias
npm run media
# 2) prévia interativa
npm run studio
# 3) render final (MP4 H.264)
npm run render:final      # -> out/Mercado_DiaDaPropaganda_Reels_1080x1920.mp4
                          #    (vídeo + áudio masterizado: -14 LUFS, pico -1 dBTP)
```

Sem acesso ao download do Chrome Headless Shell, aponte um Chromium local:
`REMOTION_BROWSER=/caminho/chrome-headless-shell npm run render`.
A esfera é um shader WebGL. O render usa `--gl=angle` (definido em `remotion.config.ts`).
Em máquina sem GPU, `swangle` também funciona.

### Arquivos originais (`raw/`, fora do git)
| arquivo em `raw/` | conteúdo | uso |
|---|---|---|
| `pessoa-criando.mp4` | gravação real (IMG_1592) | cena 06 |
| `campanha-feira-cinematografica.mp4` | filme Feira de Santana (letterbox) | cena 03, acervo antigo |
| `campanha-skol-micareta.mp4` | filme Skol / Micareta (IMG_1595) | cena 03, "televisão" |
| `campanha-feira-cidade-trabalho.mp4` | filme "Cidade Trabalho" | cena 04, recentes |
| `campanha-feira-segue-em-frente.mp4` | filme "A gente segue em frente" | cena 04, recentes |

`scripts/prepare-media.sh` remove a interface do player das gravações de tela (ícone de mudo,
barras pretas) e padroniza 30 fps, **sem filtro de cor** nas campanhas.

---

## Estrutura

```
src/
  config/
    theme.ts          cores, tipografia, área segura do Reels
    media.ts          caminhos, trechos escolhidos de cada campanha, logomarca
    timeline.ts       tempos das cenas, calculados a partir da narração
    choreography.ts   atuação da esfera: posição, escala, energia, pulsos
    subtitles.ts      legendas geradas da narração: divisão de frases, faixa, estilo
  data/
    narration.json         frases do roteiro com início/fim (s)
    voice-level.json       amplitude da voz por frame (a esfera reage a ela)
    screen-sphere-track.json  rastreamento da esfera real na gravação (match cut)
  components/
    Sphere.tsx        esfera (shader WebGL, ondas internas reativas ao áudio)
    SphereLayer.tsx   personagem persistente das cenas 01–06
    KineticText.tsx   tipografia cinética com máscara
    LineIcons.tsx     card, documento, timeline e ideias em traço fino
    Subtitles.tsx     legendas (texto oficial da narração, sincronizado)
    Wire.tsx          linhas e setas (com modo "onda sonora")
    CampaignFrame.tsx molduras: vídeo em reprodução, trocas por máscara, recolhimento
  scenes/
    Scene01Apresentacao.tsx
    Scene02Promessa.tsx      QUASE / PRONTO atrás da esfera
    Acervo.tsx               cenas 03 (antigas) + 04 (recentes) + recolhimento da 05
    Scene05Criatividade.tsx  PENSE NA IDEIA / TRAGA SENTIDO
    Scene06Revelacao.tsx     zoom out, match cut e gravação real
    Scene07Encerramento.tsx  assinatura e logomarca
  SoundDesign.tsx     narração, trilha com ducking e efeitos sonoros
  Main.tsx            montagem das camadas
scripts/
  prepare-media.sh
  narration/generate_guide_vo.py   narração-guia (ver abaixo)
  audio/analyze_voice.py           amplitude por frame
  audio/generate_score.py          trilha e efeitos originais
  dev/stills.mjs                   quadros de revisão
```

Todas as animações são determinísticas, calculadas a partir do frame.

---

## ⚠ Materiais pendentes

1. **Narração definitiva (voz feminina).** Não foi enviada. O vídeo usa uma **narração-guia
   sintética** (Kokoro TTS, voz `pf_dora`, pt-BR), com o texto do roteiro **sem alterações**.
   Ela serve para timing e aprovação. Para trocar pela gravação final:
   1. salve o WAV em `public/audio/` e aponte `source` em `src/data/narration.json`;
   2. atualize `start`/`end` de cada frase nesse JSON (marcações da edição de áudio);
   3. `python3 -I scripts/audio/analyze_voice.py` (a esfera passa a reagir à voz real);
   4. `python3 -I scripts/audio/generate_score.py` (a trilha se realinha às falas);
   5. opcional: tempos exatos de palavras-chave em `WORD_OVERRIDES` (`src/config/timeline.ts`).
   Cenas, letterings, trocas de campanha e sons se reorganizam sozinhos.
2. **Logomarca oficial.** Não foi enviada e **não foi recriada com fonte**. Coloque o arquivo
   original em `public/brand/` e defina `LOGO.file` em `src/config/media.ts`: a assinatura sobe
   e a marca entra ao final. Sem o arquivo, o vídeo termina na assinatura tipográfica, sem
   placeholder.
3. **Imagem de identidade visual e peça "A COMUNICAÇÃO MUDA...".** Não foram enviadas. A
   paleta usada é a do briefing (`theme.ts`). Se os códigos oficiais forem diferentes, troque ali.
4. **Rádio, jornal e mídia exterior.** Não há peças desses meios no acervo enviado. Nenhuma
   campanha foi inventada:
   - "rádio": as linhas de conexão viram onda sonora guiada pela própria voz;
   - "jornais": régua editorial dupla sobre um retrato do filme cinematográfico;
   - "ruas": trechos de rua das próprias campanhas.
5. **Trilha.** Foi composta e sintetizada para o projeto (`generate_score.py`). Para usar uma
   trilha licenciada, substitua `public/audio/trilha.wav`.

## Decisões de direção

- **Antigas × recentes**: classificação pela linguagem e pelo contexto de cada peça
  (Skol/Micareta, no lugar do filme Democratas a pedido da agência, e o filme letterbox =
  antigas; "Cidade Trabalho" e "A gente segue em frente" = recentes). Nenhuma data ou cliente aparece na tela. Se a agência
  indicar outra ordem, ajuste `media.ts` e `Acervo.tsx`.
- **Match cut**: a gravação abre em close na tela do notebook, onde há uma esfera de
  interface de voz em (531, 1092) px. O zoom out da interface é calculado em torno de um pivô
  que leva a esfera da Mercado exatamente até ela. No cruzamento, a esfera segue o rastreamento
  quadro a quadro (`screen-sphere-track.json`), com uma leve variação de luminosidade.
- **Áudio das campanhas**: silenciado. O som ambiente da gravação real (teclado) entra baixo,
  sob a narração.
- **Gravação real**: os 3 primeiros segundos foram cortados (`HUMAN.in = 3.0` em `media.ts`).
  A entrada ainda pega o close da tela, então o match cut continua sobre a esfera real.
- **Legendas**: em todo o vídeo, geradas do texto oficial da narração (acompanham a voz
  definitiva quando os tempos forem atualizados). Ficam numa faixa entre y ≈ 1385 e 1490,
  acima da interface do Reels; os layouts foram elevados para não colidir com ela. Na cena 07,
  a legenda que repetiria o lettering "Feito por IA, criado por humanos." fica oculta. Para
  exibi-la, use `hideWhereLetteringRepeats: false` em `subtitles.ts`.
- **Área segura do Reels**: conteúdo entre y 250 e 1500 e entre x 90 e 990.
