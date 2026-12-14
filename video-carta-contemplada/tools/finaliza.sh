#!/usr/bin/env bash
# Render final: Remotion → MP4 bruto → yuv420p + loudnorm em 2 passadas (-14 LUFS, TP -1.5)
set -euo pipefail
cd "$(dirname "$0")/.."
B=${BROWSER:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
npx remotion render CartaContemplada out/carta-contemplada-bruto.mp4 --codec=h264 --crf=17 --audio-codec=aac --audio-bitrate=256k --pixel-format=yuv420p --browser-executable="$B"
J=$(ffmpeg -hide_banner -i out/carta-contemplada-bruto.mp4 -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
M=$(echo "$J" | python3 -c "import json,sys;d=json.load(sys.stdin);print(f\"measured_I={d['input_i']}:measured_TP={d['input_tp']}:measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:offset={d['target_offset']}\")")
ffmpeg -hide_banner -y -i out/carta-contemplada-bruto.mp4 -vf "scale=in_range=full:out_range=tv,format=yuv420p" -c:v libx264 -preset slow -crf 17 -profile:v high -color_range tv -movflags +faststart -af "loudnorm=I=-14:TP=-1.5:LRA=11:$M:linear=true" -ar 48000 -c:a aac -b:a 256k out/carta-contemplada.mp4
ffprobe -v error -show_entries stream=codec_name,pix_fmt:format=duration -of compact out/carta-contemplada.mp4
ffmpeg -hide_banner -i out/carta-contemplada.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):" | tail -2
