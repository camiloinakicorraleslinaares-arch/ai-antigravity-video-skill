#!/bin/bash
# Crea un nuevo proyecto de video a partir de uno de los 5 estilos del repositorio.
#   bash scripts/new_video.sh <estilo> <nombre-corto> [--dir <carpeta-padre>]  → <repo>/videos/<nombre-corto>/
#   bash scripts/new_video.sh --list                                            lista los 5 estilos
set -eu
SKILL="$(cd "$(dirname "$0")/.." && pwd)"
if [ "${1:-}" = "--list" ]; then for d in "$SKILL"/styles/*/; do echo "$(basename "$d")"; done; exit 0; fi
USAGE="usage: new_video.sh <estilo> <nombre-corto> [--dir <padre>]   (estilos: $(ls "$SKILL/styles" | tr '\n' ' '))"
STYLE="${1:?$USAGE}"; NAME="${2:?$USAGE}"; shift 2
PARENT="$SKILL/videos"
while [ $# -gt 0 ]; do case "$1" in --dir) PARENT="${2:?}"; shift 2 ;; *) echo "unknown option $1" >&2; exit 2 ;; esac; done
SRC="$SKILL/styles/$STYLE/example"
[ -d "$SRC" ] || { echo "no style '$STYLE' ($USAGE)" >&2; exit 2; }
DST="$PARENT/$NAME"
[ -e "$DST" ] && { echo "$DST already exists: pick another name" >&2; exit 2; }
mkdir -p "$PARENT"; cp -R "$SRC" "$DST"; mkdir -p "$DST/renders" "$DST/review"
rm -f "$DST/data/narration.wav" "$DST/data/mix.wav"
"$SKILL/scripts/py" -c "import json; from pathlib import Path; p=Path(r'$DST/script.json'); d=json.loads(p.read_text(encoding='utf-8')); d['style']='$STYLE'; p.write_text(json.dumps(d, indent=2, ensure_ascii=False)+'\n', encoding='utf-8')"
echo "$DST"
echo "estilo: $STYLE. Lee $SKILL/styles/$STYLE/STYLE.md y adapta script.json + src/shots.js"
