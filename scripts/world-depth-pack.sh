#!/bin/sh
# Compress the generated depth panels for the browser. Needs ffmpeg.
set -e
for file in "${1:-/tmp/world-depth}"/*.pgm; do
  ffmpeg -v error -y -i "$file" -pix_fmt gray -pred mixed -compression_level 9 -update 1 "public/life/depth/$(basename "$file" .pgm).png"
done
