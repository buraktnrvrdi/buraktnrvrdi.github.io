#!/bin/sh
# Encode captured frames into looping H.264 MP4 covers + poster JPGs.
# Usage: tools/covers/encode.sh <framesDir> <outDir>
set -e
frames=$1; out=$2
mkdir -p "$out"
for dir in "$frames"/*/; do
  name=$(basename "$dir")
  ffmpeg -y -loglevel error -framerate 30 -i "$dir%04d.png" -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart -an "$out/cover-$name.mp4"
  ffmpeg -y -loglevel error -i "$dir/0000.png" -q:v 4 "$out/cover-$name.jpg"
  echo "$name: $(du -h "$out/cover-$name.mp4" | cut -f1)"
done
