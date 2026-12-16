"""Genera automáticamente miniatura.png (1080x1920) a partir del fotograma más llamativo de un MP4,
añadiendo un texto corto de impacto (máximo 3 palabras grandes con borde negro grueso).

Uso:
  scripts/py scripts/thumbnail.py <video.mp4> [--project <dir>] [--out <ruta/miniatura.png>] [--text "3 PALABRAS"] [--time <seg>]
"""
import argparse, json, re, subprocess, tempfile
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

SKILL_ROOT = Path(__file__).resolve().parent.parent
W, H = 1080, 1920
STOPWORDS = {
    'que', 'qué', 'le', 'la', 'el', 'los', 'las', 'un', 'una', 'unos', 'unas', 'de', 'del', 'al', 'a', 'en',
    'por', 'para', 'con', 'sin', 'sobre', 'tu', 'tus', 'su', 'sus', 'mi', 'si', 'y', 'o', 'se', 'te', 'me',
    'como', 'cómo', 'cuando', 'cuándo', 'donde', 'dónde', 'realmente', 'pasa', 'pasaría', 'ocurre', 'ocurriría',
    'porqué', 'porque', 'es', 'son', 'fue', 'era', 'más', 'menos', 'este', 'esta', 'esto', 'ese', 'esa',
}


def find_font(project_dir=None):
    candidates = []
    if project_dir:
        candidates += [
            Path(project_dir) / 'fonts/Inter-Black.otf',
            Path(project_dir) / 'fonts/Inter-ExtraBold.otf',
        ]
    candidates += list(SKILL_ROOT.glob('styles/*/example/fonts/Inter-Black.otf'))
    candidates += [
        Path('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'),
        Path('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'),
    ]
    for c in candidates:
        if c.exists():
            return str(c)
    return None


def probe_duration(video_path):
    out = subprocess.run(
        ['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(video_path)],
        capture_output=True, text=True, check=True,
    ).stdout.strip()
    return float(out)


def score_frame(img):
    """Evalúa qué tan llamativo es un fotograma: saturación + contraste + nitidez de bordes + brillo equilibrado."""
    small = img.resize((270, 480), Image.Resampling.BILINEAR)
    arr = np.asarray(small, dtype=np.float32)
    lum = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]
    mean_lum = float(lum.mean())
    if mean_lum < 14 or mean_lum > 240:
        return -1.0
    contrast = float(lum.std())
    # Saturación / viveza de color
    c_max = arr.max(axis=2)
    c_min = arr.min(axis=2)
    sat = float((c_max - c_min).mean())
    # Nitidez (energía de gradientes en la zona central 20%-72%, fuera de subtítulos)
    roi = lum[int(480 * 0.16):int(480 * 0.72), :]
    gx = np.abs(np.diff(roi, axis=1)).mean()
    gy = np.abs(np.diff(roi, axis=0)).mean()
    sharp = float(gx + gy)
    # Penalizar frames casi vacíos o excesivamente oscuros
    lum_bonus = 1.0 - abs(mean_lum - 105.0) / 130.0
    return contrast * 1.1 + sat * 1.35 + sharp * 2.4 + lum_bonus * 22.0


def extract_best_frame(video_path, forced_time=None):
    dur = probe_duration(video_path)
    with tempfile.TemporaryDirectory(prefix='fs-thumb-') as tmp:
        tmp_dir = Path(tmp)
        if forced_time is not None:
            times = [max(0.1, min(dur - 0.1, float(forced_time)))]
        else:
            start = max(0.6, dur * 0.14)
            end = max(start + 0.5, dur * 0.86)
            times = np.linspace(start, end, 14).tolist()

        best_score, best_img, best_t = -1e9, None, times[0]
        for idx, t in enumerate(times):
            out_png = tmp_dir / f'cand_{idx:02d}.png'
            subprocess.run(
                ['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.3f}', '-i', str(video_path), '-frames:v', '1', str(out_png)],
                check=True,
            )
            if not out_png.exists():
                continue
            with Image.open(out_png) as im:
                rgb = im.convert('RGB')
                sc = score_frame(rgb)
                if sc > best_score:
                    best_score = sc
                    best_img = rgb.copy()
                    best_t = t
        if best_img is None:
            raise RuntimeError(f'No se pudo extraer ningún fotograma de {video_path}')
        return best_img, best_t


def derive_impact_text(explicit_text, script_data):
    """Devuelve texto corto de impacto en MAYÚSCULAS con máximo 3 palabras."""
    raw = (explicit_text or '').strip()
    if not raw and script_data:
        raw = str(script_data.get('thumbnail_text') or script_data.get('thumb_text') or '').strip()
    if not raw and script_data:
        title = str(script_data.get('title') or '').strip()
        cleaned = re.sub(r'[¿?¡!.,:;()"\'—–]+', ' ', title)
        tokens = [w for w in cleaned.split() if w]
        keywords = [w for w in tokens if w.lower() not in STOPWORDS]
        chosen = keywords[:3] if len(keywords) >= 2 else tokens[:3]
        raw = ' '.join(chosen)
    if not raw:
        raw = 'DESCUBRE ESTO'
    words = [w for w in raw.split() if w][:3]
    return ' '.join(words).upper()


def fit_and_draw_impact_text(img, text, font_path):
    """Asegura 1080x1920 y dibuja texto de impacto (<=3 palabras grandes con borde negro) en la zona superior."""
    if img.size != (W, H):
        img = img.resize((W, H), Image.Resampling.LANCZOS)

    # Gradiente oscuro superior sutil para legibilidad garantizada sin tapar el sujeto central
    overlay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    odraw = ImageDraw.Draw(overlay)
    for y in range(0, 620):
        alpha = int(175 * (1.0 - y / 620.0) ** 1.35)
        odraw.line([(0, y), (W, y)], fill=(5, 8, 16, alpha))
    img = Image.alpha_composite(img.convert('RGBA'), overlay)

    draw = ImageDraw.Draw(img)
    words = text.split()
    # Dividir en 1 o 2 líneas para que las letras sean realmente grandes y legibles en móvil
    if len(words) == 3 and len(text) > 13:
        lines = [words[0], f'{words[1]} {words[2]}']
    elif len(words) == 2 and len(text) > 11:
        lines = [words[0], words[1]]
    else:
        lines = [text]

    max_w = 940
    size = 188
    font = None
    while size >= 78:
        font = ImageFont.truetype(font_path, size) if font_path else ImageFont.load_default()
        widths = [draw.textbbox((0, 0), ln, font=font, stroke_width=max(10, size // 9))[2] for ln in lines]
        if max(widths) <= max_w:
            break
        size -= 6

    stroke_w = max(12, size // 8)
    line_h = int(size * 1.12)
    total_h = line_h * len(lines)
    y0 = max(72, 165 - total_h // 2)

    for idx, ln in enumerate(lines):
        bbox = draw.textbbox((0, 0), ln, font=font, stroke_width=stroke_w)
        tw = bbox[2] - bbox[0]
        x = (W - tw) // 2 - bbox[0]
        y = y0 + idx * line_h
        # Sombra dura desplazada para máximo contraste en miniatura de Shorts
        draw.text((x, y + 10), ln, font=font, fill=(0, 0, 0, 235), stroke_width=stroke_w + 4, stroke_fill=(0, 0, 0, 245))
        fill_col = (255, 212, 59, 255) if (len(lines) == 1 or idx == len(lines) - 1) else (255, 255, 255, 255)
        draw.text((x, y), ln, font=font, fill=fill_col, stroke_width=stroke_w, stroke_fill=(10, 10, 14, 255))

    return img.convert('RGB')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('video', help='Ruta al archivo MP4 exportado')
    ap.add_argument('--project', help='Carpeta del proyecto (para leer script.json y fuentes)')
    ap.add_argument('--out', help='Ruta de salida (default: miniatura.png junto al MP4)')
    ap.add_argument('--text', help='Texto corto de impacto (máximo 3 palabras)')
    ap.add_argument('--time', type=float, help='Segundo específico del fotograma (opcional)')
    a = ap.parse_args()

    video_path = Path(a.video).resolve()
    if not video_path.exists():
        raise SystemExit(f'No existe el video: {video_path}')

    project_dir = Path(a.project).resolve() if a.project else (
        video_path.parent if (video_path.parent / 'script.json').exists() else video_path.parent.parent
    )
    script_data = None
    sf = project_dir / 'script.json'
    if sf.exists():
        script_data = json.loads(sf.read_text(encoding='utf-8'))

    out_path = Path(a.out).resolve() if a.out else (video_path.parent / 'miniatura.png')
    out_path.parent.mkdir(parents=True, exist_ok=True)

    best_img, best_t = extract_best_frame(video_path, forced_time=a.time)
    impact_text = derive_impact_text(a.text, script_data)
    font_path = find_font(project_dir)
    final_img = fit_and_draw_impact_text(best_img, impact_text, font_path)
    final_img.save(out_path, format='PNG', optimize=True)
    print(f'{out_path} ({W}x{H}, frame t={best_t:.2f}s, texto="{impact_text}")')


if __name__ == '__main__':
    main()
