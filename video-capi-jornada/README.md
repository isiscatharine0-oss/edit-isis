# Capi apresenta a nova jornada de trabalho da Cápua

Vídeo vertical de comunicação interna, feito em Remotion.

- **Arquivo final:** `out/capi-jornada.mp4`
- **Formato:** 1080×1920 (9:16), 30 fps, cerca de 3 min 43 s.
- **Codificação:** H.264 yuv420p com áudio AAC, normalizado em -14 LUFS.
- **Legendas:** `out/legendas.srt`. As legendas também aparecem animadas no próprio vídeo.

## Estrutura

| Pasta / arquivo | Conteúdo |
|---|---|
| `data/roteiro.json` | Narração exata do briefing, dividida em trechos, e os dados de cada colaborador: setor, função, dias, horários, sábado e folgas |
| `data/timestamps.json` | Tempo de cada palavra da narração. Animação, efeitos e legendas são sincronizados por ele. |
| `data/energia.json` | Volume da voz quadro a quadro, que move o Capi enquanto ele "fala" |
| `src/scenes/` | `Abertura`, `Colaborador` (usada nas 13 cenas), `Sabados`, `Encerramento` |
| `src/components/` | `Capi`, `WeekCalendar`, `Icons`, `AnimatedCaptions`, `SoundEffects`, `Motion` |
| `src/Video.tsx` | Linha do tempo, posições do Capi, transições e mixagem (a trilha abaixa sob a voz) |
| `public/assets/brand` | `capi-original.png` (arquivo enviado), `mascote.png` (o mesmo, só com a área transparente recortada) e a logo |
| `public/assets/audio/voiceover/narracao.wav` | Narração |
| `public/assets/audio/music/trilha.wav` | Trilha instrumental |
| `public/assets/audio/sfx/*.wav` | Efeitos sonoros |
| `public/assets/fonts` | Montserrat 400 a 900 |
| `tools/valida.py` | Conferência obrigatória: narração igual ao briefing, nomes, dias, horários, 42 h semanais e ausência de equipes A/B |
| `tools/locucao.py` | Gera a narração e os tempos de cada palavra |
| `tools/sons.py` | Gera a trilha e os efeitos |
| `tools/legendas_srt.py` | Gera o arquivo SRT |
| `tools/finaliza.sh` | Render, conversão para yuv420p e normalização de volume em 2 passadas |

## Como renderizar

```bash
npm install
python3 tools/valida.py       # conferência dos dados
npm run studio                # pré-visualização
./tools/finaliza.sh           # gera out/capi-jornada.mp4
python3 tools/legendas_srt.py # gera out/legendas.srt
```

## Conferência dos horários

`tools/valida.py` confere todas as escalas:

- Segunda a sexta: 5 dias × 8 h 24 = 42 h.
- Terça a sábado: 4 dias × 9 h, mais o sábado de 6 h 15 menos a pausa de 15 min (6 h), = 42 h.

Nenhuma inconsistência foi encontrada. Os horários foram usados exatamente como no briefing.

## Narração

- Voz **Piper TTS**, modelo `pt_BR-jeff-medium`: voz masculina jovem, nativa do português do Brasil, conjunto de dados de licença CC0.
- O ElevenLabs não foi usado porque a chave de API não foi liberada.
- Cada cena é sintetizada como texto contínuo, com pontuação. Só na fala, alguns termos foram escritos por extenso ou foneticamente para soar natural (ex.: "16" → "dezesseis", "Thierry" → "Tiérri"). Na tela e nas legendas fica o texto original do briefing.
- Para trocar a voz, edite `tools/locucao.py` e rode o script de novo; as cenas se ajustam sozinhas aos novos tempos.

## Capi

O mascote é usado a partir do arquivo original, sem nenhuma alteração de desenho, cor, roupa ou proporção. Como é uma imagem única, sem partes separadas, não há como animar boca ou piscadas sem redesenhá-lo. A animação usa só posição, escala uniforme e rotação:

- balanço que acompanha o volume da voz;
- respiração;
- pulos de comemoração;
- gesto de atenção na cena dos sábados;
- deslocamentos entre as posições de cada cena.

## Trilha e efeitos

A trilha e os efeitos são originais, gerados por código (`tools/sons.py`), e podem ser usados livremente.
