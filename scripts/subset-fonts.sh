#!/usr/bin/env bash
# Rebuild the self-hosted woff2 files in assets/fonts/ as Latin subsets.
#
# Sources: the official upstream releases, checked against their sha256.
#   Inter 4.1            https://github.com/rsms/inter/releases/download/v4.1/Inter-4.1.zip
#                        web/Inter-Regular.woff2, web/Inter-Medium.woff2, web/Inter-SemiBold.woff2, LICENSE.txt
#   JetBrains Mono 2.304 https://github.com/JetBrains/JetBrainsMono/releases/download/v2.304/JetBrainsMono-2.304.zip
#                        fonts/webfonts/JetBrainsMono-Medium.woff2, OFL.txt
# Both are SIL Open Font License 1.1 with no Reserved Font Name, so subsetting
# (a Modified Version) keeps the name and ships with the same license files.
#
# Needs fonttools with brotli for woff2: pip install 'fonttools==4.62.1' 'brotli==1.1.0'
# Usage, from anywhere: scripts/subset-fonts.sh
#
# UNICODES: Basic Latin and Latin-1 Supplement, the extras Google Fonts puts in its
# "latin" subset, General Punctuation, then the symbols the site uses (arrows, minus,
# the deny sign, the box-drawing lines code diagrams use (corners, tees, cross), the triangles and circles, the check mark and the
# cross). The test in test/build-cache-fonts.test.mjs fails if content/**, assets/**
# or scripts/** gain a non-ASCII character outside this list: add it here and rerun.
# A code point a font has no glyph for is skipped (Inter has no box drawing).
set -euo pipefail

UNICODES="U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2190-2193,U+2197,U+2212,U+2215,U+2283,U+2298,U+2500,U+2502,U+250C,U+2510,U+2514,U+2518,U+251C,U+2524,U+252C,U+2534,U+253C,U+25BA,U+25BC,U+25C4,U+25CB,U+25CF,U+2713,U+2715,U+2726,U+FEFF,U+FFFD,U+2019"

INTER_URL="https://github.com/rsms/inter/releases/download/v4.1/Inter-4.1.zip"
INTER_SHA256="9883fdd4a49d4fb66bd8177ba6625ef9a64aa45899767dde3d36aa425756b11e"
MONO_URL="https://github.com/JetBrains/JetBrainsMono/releases/download/v2.304/JetBrainsMono-2.304.zip"
MONO_SHA256="6f6376c6ed2960ea8a963cd7387ec9d76e3f629125bc33d1fdcd7eb7012f7bbf"

out="$(cd "$(dirname "$0")/.." && pwd)/assets/fonts"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

command -v pyftsubset >/dev/null || { echo "pyftsubset not found: pip install 'fonttools==4.62.1' 'brotli==1.1.0'" >&2; exit 1; }

fetch() { # url sha256 name
  curl -fsSL -o "$work/$3.zip" "$1"
  echo "$2  $work/$3.zip" | shasum -a 256 -c - >/dev/null || { echo "checksum mismatch for $1" >&2; exit 1; }
  mkdir "$work/$3" && unzip -q "$work/$3.zip" -d "$work/$3"
}
fetch "$INTER_URL" "$INTER_SHA256" inter
fetch "$MONO_URL" "$MONO_SHA256" mono

subset() { # source output
  pyftsubset "$1" --output-file="$out/$2" --flavor=woff2 --layout-features='*' --unicodes="$UNICODES"
  echo "$2 $(wc -c < "$out/$2" | tr -d ' ') bytes"
}
subset "$work/inter/web/Inter-Regular.woff2" Inter-Regular.woff2
subset "$work/inter/web/Inter-Medium.woff2" Inter-Medium.woff2
subset "$work/inter/web/Inter-SemiBold.woff2" Inter-SemiBold.woff2
subset "$work/mono/fonts/webfonts/JetBrainsMono-Medium.woff2" JetBrainsMono-Medium.woff2
cp "$work/inter/LICENSE.txt" "$out/Inter-LICENSE.txt"
cp "$work/mono/OFL.txt" "$out/JetBrainsMono-OFL.txt"
