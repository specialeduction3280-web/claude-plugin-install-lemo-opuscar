#!/bin/sh
# One command: العربية لغتي (International Arabic Language Day) for the student Massa Ahmed Badreddine, 96 s at 30 fps, a Baghdadi Qaida page.
#   sh build.sh              voice (if missing), events, mix, subtitles, picture, master, readcheck, poster
#   VOICE=1 sh build.sh      record the narration again
#   WORKERS=3 sh build.sh    more render workers (default 3)
# Needs the Lemo-Opuscar library with the core, voice and music tiers, and the vsco2ce + vcsl sample libraries.
# The voice is Microsoft's online neural voice (edge-tts): it needs a network connection.
set -e
LIB=${LIB:-/root/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
export LIB
# mux.sh needs ffmpeg 7 or newer: FFMPEG_DIR=<folder with ffmpeg and ffprobe> puts another build first on PATH
[ -n "$FFMPEG_DIR" ] && PATH="$FFMPEG_DIR:$PATH" && export PATH
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
PY="$LIB/.venv/bin/python"
NAME=massa-arabic-day
WORKERS=${WORKERS:-3}
mkdir -p "$HERE/out/vo"

# fonts: Amiri (OFL 1.1) from github.com/google/fonts
GF=https://raw.githubusercontent.com/google/fonts/main/ofl/amiri
for f in Amiri-Regular.ttf Amiri-Bold.ttf OFL.txt; do [ -f "$HERE/fonts/$f" ] || curl -sfL -o "$HERE/fonts/$f" "$GF/$f"; done

# voice: ar-SA-HamedNeural at -8%, one clip per line (tools/tts_ar.py passes the HTTPS proxy, if any, to edge-tts)
if [ "${VOICE:-0}" = "1" ] || [ ! -f "$HERE/out/vo/l10.wav" ]; then
  "$PY" "$HERE/tools/tts_ar.py" "$HERE/lines.json" "$HERE/out/vo" --voice ar-SA-HamedNeural --rate=-8%
fi

cd "$LIB"
"$PY" core/audio/sampler.py --need "$HERE/audio.py"
node core/render/events.mjs "$HERE"
"$PY" "$HERE/audio.py"
node "$HERE/make_srt.mjs" && "$PY" core/render/srt.py "$HERE/out/cues.json" "$HERE/subtitles_ar.srt"
node core/render/video.mjs "$HERE" --fps 30 --workers "$WORKERS" --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/$NAME.mp4" 30 1

node core/render/readcheck.mjs "$HERE" > "$HERE/out/readcheck.txt" && echo "readcheck ok" || { tail -20 "$HERE/out/readcheck.txt"; echo "readcheck: see out/readcheck.txt"; }
ffmpeg -v error -y -ss 90 -i "$HERE/$NAME.mp4" -frames:v 1 -q:v 3 "$HERE/poster.jpg"
echo "done: $HERE/$NAME.mp4"
