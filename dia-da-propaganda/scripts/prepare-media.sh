#!/usr/bin/env bash
# Prepara os materiais originais (pasta raw/) para a composição:
#  - remove a interface do player das gravações de tela (ícone de mudo / barras pretas)
#  - padroniza 30 fps, H.264 com GOP curto (busca rápida no render), sem áudio nas campanhas
#  - NÃO aplica filtro de cor nas campanhas (identidade original preservada)
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=public/media; mkdir -p "$OUT"
ENC=(-c:v libx264 -preset medium -crf 15 -g 15 -pix_fmt yuv420p -movflags +faststart)
# Ícone de mudo do player (círculo ~80px no canto inferior direito) removido com delogo.
# Skol / Micareta: remove as faixas pretas do letterbox (área útil 720x338)
ffmpeg -y -v error -i raw/campanha-skol-micareta.mp4 \
  -vf "crop=720:338:0:34,fps=30" -an "${ENC[@]}" "$OUT/antiga-skol-micareta.mp4"
ffmpeg -y -v error -i raw/campanha-feira-cinematografica.mp4 \
  -vf "delogo=x=1078:y=541:w=92:h=90,crop=1206:546:0:54,fps=30" -an "${ENC[@]}" "$OUT/antiga-feira-cinematografica.mp4"
ffmpeg -y -v error -i raw/campanha-feira-cidade-trabalho.mp4 \
  -vf "delogo=x=1078:y=525:w=92:h=90,fps=30" -an "${ENC[@]}" "$OUT/recente-feira-cidade-trabalho.mp4"
ffmpeg -y -v error -i raw/campanha-feira-segue-em-frente.mp4 \
  -vf "delogo=x=1078:y=547:w=92:h=90,fps=30" -an "${ENC[@]}" "$OUT/recente-feira-segue-em-frente.mp4"
# Gravação real: 4K vertical -> 1080x1920, mantém o som ambiente (teclado) para uso pontual.
ffmpeg -y -v error -i raw/pessoa-criando.mp4 \
  -vf "scale=1080:1920:flags=lanczos,fps=30" -c:a aac -b:a 192k "${ENC[@]}" "$OUT/pessoa-criando.mp4"
ls -la "$OUT"
