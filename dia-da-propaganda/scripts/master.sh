#!/usr/bin/env bash
# Render final: vídeo + mix de áudio masterizado para Reels (-14 LUFS, pico -1 dBTP).
set -euo pipefail
cd "$(dirname "$0")/.."
npx remotion render src/index.ts DiaDaPropaganda out/mercado-dia-da-propaganda.mp4
npx remotion render src/index.ts DiaDaPropaganda out/mix.wav --codec=wav
ffmpeg -v error -y -i out/mix.wav -af "acompressor=threshold=-24dB:ratio=2.2:attack=8:release=120:makeup=1,volume=11.6dB,alimiter=limit=0.87:attack=4:release=80:level=disabled,aresample=48000" -c:a pcm_s16le out/mix-master.wav
ffmpeg -v error -y -i out/mercado-dia-da-propaganda.mp4 -i out/mix-master.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart -shortest out/Mercado_DiaDaPropaganda_Reels_1080x1920.mp4
ffmpeg -i out/Mercado_DiaDaPropaganda_Reels_1080x1920.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -A14 Summary | grep -E " I:|Peak:"
echo "-> out/Mercado_DiaDaPropaganda_Reels_1080x1920.mp4"
