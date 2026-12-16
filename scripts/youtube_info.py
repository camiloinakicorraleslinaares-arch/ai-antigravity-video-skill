"""Genera automáticamente youtube_info.txt listo para copiar y pegar en YouTube Shorts.

Uso:
  scripts/py scripts/youtube_info.py <proyecto> [--out <ruta/youtube_info.txt>]

Lee script.json del proyecto y produce:
  - ESTILO SELECCIONADO
  - TÍTULO (máx. 50 caracteres, con 1 emoji + #Shorts)
  - DESCRIPCIÓN (2 líneas de intriga + llamado a suscribirse + 4 hashtags relevantes)
  - ETIQUETAS (10 palabras clave separadas por comas)
  - CONFIGURACIÓN YOUTUBE
"""
import argparse, json, re
from pathlib import Path

STYLES_META = {
    'simulacion-cientifica': (
        'Simulación Científica 3D',
        'permite visualizar procesos anatómicos, biológicos o físicos limpios sobre fondo oscuro con máxima claridad',
        'Ciencia y tecnología',
        '🧠',
        ['#ciencia', '#cuerpohumano', '#datoscuriosos', '#shorts'],
        ['ciencia', 'cuerpo humano', 'biología', 'física', 'simulación 3d', 'datos curiosos', 'neurociencia', 'salud', 'curiosidades', 'youtube shorts'],
    ),
    'misterio-oscuro': (
        'Misterio y Suspenso Oscuro',
        'crea atmósfera cinematográfica tensa con sombras marcadas y grano para relatos inexplicables, espacio profundo o psicología oscura',
        'Entretenimiento',
        '👁️',
        ['#misterio', '#suspenso', '#psicologia', '#shorts'],
        ['misterio', 'suspenso', 'casos inexplicables', 'espacio profundo', 'psicología oscura', 'enigmas', 'curiosidades', 'historias reales', 'datos perturbadores', 'youtube shorts'],
    ),
    'historia-minimalista': (
        'Historia Minimalista Animada',
        'usa personajes vectoriales de alto contraste muy expresivos para explicar dilemas, supervivencia y experimentos sociales al instante',
        'Entretenimiento',
        '⚡',
        ['#supervivencia', '#psicologia', '#dilema', '#shorts'],
        ['supervivencia', 'dilema moral', 'experimento social', 'psicología', 'qué harías', 'consejos', 'historia animada', 'curiosidades', 'comportamiento humano', 'youtube shorts'],
    ),
    'futurismo-tech': (
        'Futurismo y Tecnología',
        'combina estética minimalista oscura en blanco, azul y cian con gráficos técnicos y simulaciones digitales de ingeniería e IA',
        'Ciencia y tecnología',
        '🤖',
        ['#tecnologia', '#inteligenciaartificial', '#futuro', '#shorts'],
        ['tecnología', 'inteligencia artificial', 'futuro', 'ingeniería', 'innovación', 'robótica', 'ciencia', 'simulación digital', 'datos tech', 'youtube shorts'],
    ),
    'atlas-datos': (
        'Atlas y Datos Visuales',
        'muestra mapas animados, líneas de tiempo y comparativas de escala claras para historia, geografía, economía y récords extremos',
        'Ciencia y tecnología',
        '🌍',
        ['#historia', '#geografia', '#datos', '#shorts'],
        ['historia', 'geografía', 'mapas animados', 'datos visuales', 'récords extremos', 'economía', 'comparativa de escala', 'curiosidades', 'cultura general', 'youtube shorts'],
    ),
}

DEFAULT_STYLE = 'simulacion-cientifica'


def clamp_title(raw_title, emoji):
    """Asegura <= 50 caracteres, 1 emoji y sufijo #Shorts, cerrando ¿/¡ si se recorta."""
    t = re.sub(r'#shorts\b', '', raw_title, flags=re.IGNORECASE).strip()
    has_emoji = bool(re.search(r'[\U0001F300-\U0001FAFF\u2600-\u27BF]', t))
    suffix = ' #Shorts' if has_emoji else f' {emoji} #Shorts'
    max_body = 50 - len(suffix)
    if len(t) > max_body:
        needs_q = t.startswith('¿') and not t.endswith('?')
        needs_e = t.startswith('¡') and not t.endswith('!')
        extra = 1 if (needs_q or needs_e or t.startswith(('¿', '¡'))) else 0
        t = t[:max(1, max_body - extra)].rsplit(' ', 1)[0].rstrip('.,:;¿¡- ')
        if t.startswith('¿') and not t.endswith('?'):
            t += '?'
        elif t.startswith('¡') and not t.endswith('!'):
            t += '!'
    result = f'{t}{suffix}'.strip()
    if len(result) > 50:
        result = result[:50].rstrip()
    return result


def build_tags(script_tags, fallback_tags):
    seen, out = set(), []
    for t in (script_tags or []) + fallback_tags:
        clean = str(t).strip().lstrip('#')
        key = clean.lower()
        if clean and key not in seen:
            seen.add(key)
            out.append(clean)
        if len(out) == 10:
            break
    return out


def build_hashtags(script_hashtags, fallback_hashtags):
    seen, out = set(), []
    for h in (script_hashtags or []) + fallback_hashtags:
        clean = str(h).strip()
        if not clean:
            continue
        if not clean.startswith('#'):
            clean = '#' + re.sub(r'\s+', '', clean)
        key = clean.lower()
        if key not in seen:
            seen.add(key)
            out.append(clean)
        if len(out) == 4:
            break
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('project', help='Carpeta del proyecto con script.json')
    ap.add_argument('--out', help='Ruta de salida (default: youtube_info.txt dentro del proyecto)')
    a = ap.parse_args()

    proj = Path(a.project).resolve()
    sf = proj / 'script.json'
    if not sf.exists():
        raise SystemExit(f'No se encontró script.json en {proj}')
    S = json.loads(sf.read_text(encoding='utf-8'))

    style_key = S.get('style', DEFAULT_STYLE)
    if style_key not in STYLES_META:
        style_key = DEFAULT_STYLE
    style_name, default_reason, default_cat, emoji, default_ht, default_tags = STYLES_META[style_key]

    style_reason = S.get('style_reason') or default_reason
    yt = S.get('youtube', {}) if isinstance(S.get('youtube'), dict) else {}

    title_raw = yt.get('title') or S.get('youtube_title') or S.get('title') or proj.name.replace('-', ' ').capitalize()
    title = clamp_title(title_raw, yt.get('emoji', emoji))

    if yt.get('description'):
        desc_body = yt['description'].strip()
    else:
        lines = [ln.get('text', '').strip() for ln in S.get('lines', []) if ln.get('text')]
        hook = lines[0] if lines else f'Descubre la verdad detrás de: {S.get("title", "")}.'
        intrigue = lines[1] if len(lines) > 1 else 'La respuesta te va a sorprender en menos de 30 segundos.'
        intrigue = re.sub(r'[,;:\s]+$', '', intrigue)
        if not intrigue.endswith(('.', '?', '!')):
            intrigue += '.'
        desc_body = f'{hook}\n{intrigue} Suscríbete para descubrir un nuevo dato fascinante cada día.'

    hashtags = build_hashtags(yt.get('hashtags'), default_ht)
    tags = build_tags(yt.get('tags'), default_tags)
    category = yt.get('category') or default_cat

    content = (
        f'ESTILO SELECCIONADO: {style_name} — {style_reason}\n\n'
        f'TÍTULO (máx. 50 caracteres): {title}\n\n'
        f'DESCRIPCIÓN:\n'
        f'{desc_body}\n'
        f'{" ".join(hashtags)}\n\n'
        f'ETIQUETAS:\n'
        f'{", ".join(tags)}\n\n'
        f'CONFIGURACIÓN YOUTUBE:\n'
        f'Audiencia: No es contenido creado para niños | '
        f'Contenido alterado o sintético: Sí (visuales generados por IA) | '
        f'Categoría: {category}\n'
    )

    out_path = Path(a.out).resolve() if a.out else (proj / 'youtube_info.txt')
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(content, encoding='utf-8')
    print(f'{out_path} (título={len(title)} chars, {len(tags)} etiquetas, estilo={style_name})')


if __name__ == '__main__':
    main()
