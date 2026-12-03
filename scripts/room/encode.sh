#!/bin/sh
# Usage: scripts/room/encode.sh path/to/hero-room.png
# Trims empty margins, writes 2x + 1x AVIF and WebP into src/assets/.
set -e
out="$(dirname "$0")/../../src/assets"
tmp="$(mktemp -d)"
magick "$1" -trim +repage "$tmp/2x.png"
magick "$tmp/2x.png" -resize 50% "$tmp/1x.png"
for s in 1x 2x; do
  cwebp -quiet -q 82 -alpha_q 90 "$tmp/$s.png" -o "$out/hero-room@$s.webp"
  avifenc -q 60 -s 4 "$tmp/$s.png" "$out/hero-room@$s.avif" >/dev/null
done
rm -r "$tmp"
ls -l "$out"/hero-room@*
