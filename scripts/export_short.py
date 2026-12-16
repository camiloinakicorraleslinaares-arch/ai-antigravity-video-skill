"""Post-procesador en Python para cualquier video exportado: genera miniatura.png (1080x1920)
y youtube_info.txt exactamente en la misma carpeta donde quedó el MP4.

Uso:
  scripts/py scripts/export_short.py <proyecto> [--video <ruta/video.mp4>] [--thumb-text "3 PALABRAS"] [--thumb-time <seg>]
"""
import argparse, subprocess, sys
from pathlib import Path

SCRIPTS = Path(__file__).resolve().parent


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('project', help='Carpeta del proyecto')
    ap.add_argument('--video', help='Ruta al MP4 (default: <proyecto>/video.mp4 o renders/video.mp4)')
    ap.add_argument('--thumb-text', help='Texto corto de impacto para la miniatura (máx. 3 palabras)')
    ap.add_argument('--thumb-time', type=float, help='Segundo exacto del fotograma para la miniatura (opcional)')
    a = ap.parse_args()

    proj = Path(a.project).resolve()
    if a.video:
        vid = Path(a.video).resolve()
    elif (proj / 'video.mp4').exists():
        vid = proj / 'video.mp4'
    else:
        mp4s = sorted((proj / 'renders').glob('*.mp4')) if (proj / 'renders').exists() else []
        if not mp4s:
            raise SystemExit(f'No se encontró ningún MP4 en {proj}')
        vid = mp4s[0]

    out_dir = vid.parent
    thumb_cmd = [sys.executable, str(SCRIPTS / 'thumbnail.py'), str(vid), '--project', str(proj), '--out', str(out_dir / 'miniatura.png')]
    if a.thumb_text:
        thumb_cmd += ['--text', a.thumb_text]
    if a.thumb_time is not None:
        thumb_cmd += ['--time', str(a.thumb_time)]
    subprocess.run(thumb_cmd, check=True)

    info_cmd = [sys.executable, str(SCRIPTS / 'youtube_info.py'), str(proj), '--out', str(out_dir / 'youtube_info.txt')]
    subprocess.run(info_cmd, check=True)


if __name__ == '__main__':
    main()
