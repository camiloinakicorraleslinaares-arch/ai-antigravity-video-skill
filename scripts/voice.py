"""Narración en español con voz humana natural usando el SDK de Python de ElevenLabs (modelo eleven_multilingual_v2).

  scripts/py scripts/voice.py <proyecto>          script.json -> data/narration.wav + data/lines.json
  scripts/py scripts/voice.py --list              voces masculinas disponibles en tu cuenta de ElevenLabs
  scripts/py scripts/voice.py --list --remote     consulta todas las voces reales de tu cuenta vía API
  scripts/py scripts/voice.py --download          verifica el SDK de ElevenLabs y ELEVENLABS_API_KEY en .env

script.json: { "voice": "brian", "speed": 1.05, "lead": 0.3, "outro": 0.8, "gap": 0.22,
               "lines": [ { "text": "¿Qué le pasa realmente a tu cerebro?", "caps": "...", "gap": 0.25 }, ... ] }
Una línea = un CORTE visual, no necesariamente una oración: las líneas se agrupan en oraciones completas para que
ElevenLabs las narre en una sola pasada con entonación natural y sin duplicar consumo de créditos; luego cada corte
interno se ajusta a la pausa más cercana del audio. Después ejecuta scripts/words.py para sincronizar palabra por palabra.
"""
import argparse, json, os, re, subprocess
from pathlib import Path
import numpy as np
from dotenv import load_dotenv
from scipy.io import wavfile

SKILL_ROOT = Path(__file__).resolve().parent.parent
MODEL_ID = 'eleven_multilingual_v2'
DEFAULT_VOICE = 'brian'
DEFAULT_VOICE_ID = 'nPczCjzI2devNBz1zQrb'  # Brian - Deep, Resonant and Comforting (verificada en la cuenta)

# Voces masculinas verificadas en la cuenta de ElevenLabs, compatibles con eleven_multilingual_v2 en español
VOICES = {
    'brian':   ('nPczCjzI2devNBz1zQrb', 'Brian — masculina profunda, natural y dinámica para Shorts (default)'),
    'adam':    ('pNInz6obpgDQGcFmaJgB', 'Adam — masculina firme, dominante e impactante'),
    'george':  ('JBFqnCBsd6RMkjVDRZzb', 'George — masculina cálida de narrador/documental'),
    'liam':    ('TX3LPaxmHKxFdv7VOQHJ', 'Liam — masculina enérgica estilo creador social media'),
    'charlie': ('IKne3meq5aSn9XLyUdCD', 'Charlie — masculina conversacional y dinámica'),
    'daniel':  ('onwK4e9ZLuTAKqWW03F9', 'Daniel — masculina informativa estilo locutor'),
    'eric':    ('cjVigY5qzO86Huf0OWal', 'Eric — masculina suave y confiable'),
}
SR = 24000


def load_env(project_dir=None):
    """Carga ELEVENLABS_API_KEY desde .env en la raíz del repo (y opcionalmente en el proyecto)."""
    load_dotenv(SKILL_ROOT / '.env', override=False)
    if project_dir:
        load_dotenv(Path(project_dir) / '.env', override=False)
    load_dotenv(override=False)
    key = os.getenv('ELEVENLABS_API_KEY', '').strip()
    if not key:
        raise SystemExit(
            'Falta ELEVENLABS_API_KEY. Agrega tu clave en .env en la raíz del repositorio '
            f'({SKILL_ROOT / ".env"}) o como variable de entorno.'
        )
    return key


def resolve_voice(v):
    """Resuelve nombre de preset (brian/adam/george...) o voice_id directo; si es legado, usa DEFAULT_VOICE."""
    if not v:
        return DEFAULT_VOICE, DEFAULT_VOICE_ID
    s = str(v).strip()
    low = s.lower()
    if low in VOICES:
        return low, VOICES[low][0]
    # Permitir coincidencia por prefijo del nombre (ej. "Brian - Deep...")
    for name, (vid, _) in VOICES.items():
        if low.startswith(name):
            return name, vid
    # Si ya parece un voice_id de ElevenLabs (alfanumérico de ~20 chars sin guiones ni espacios)
    if re.fullmatch(r'[A-Za-z0-9]{16,32}', s):
        return s, s
    return DEFAULT_VOICE, DEFAULT_VOICE_ID


def synth_audio(client, text, voice_id, speed=1.0, model_id=MODEL_ID):
    from elevenlabs import VoiceSettings
    spd = max(0.7, min(1.2, float(speed)))
    settings = VoiceSettings(
        stability=0.45,
        similarity_boost=0.78,
        style=0.25,
        use_speaker_boost=True,
        speed=spd,
    )
    stream = client.text_to_speech.convert(
        voice_id=voice_id,
        text=text,
        model_id=model_id,
        output_format='mp3_44100_128',
        voice_settings=settings,
    )
    mp3 = b''.join(chunk for chunk in stream if chunk)
    if not mp3:
        raise RuntimeError(f'ElevenLabs devolvió audio vacío para: {text!r}')
    raw = subprocess.run(
        ['ffmpeg', '-v', 'error', '-f', 'mp3', '-i', 'pipe:0', '-ac', '1', '-ar', str(SR), '-f', 'f32le', 'pipe:1'],
        input=mp3, capture_output=True, check=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


def trim(x, thr=0.008):
    """Recorta silencio inicial y final para que los tiempos de línea sean exactos."""
    idx = np.where(np.abs(x) > thr)[0]
    if not len(idx):
        return x
    a = max(0, idx[0] - int(0.01 * SR))
    b = min(len(x), idx[-1] + int(0.03 * SR))
    return x[a:b]


def silences(x, thr=0.012, min_len=0.06):
    """Detecta pausas internas: [(start_s, end_s)] donde el RMS de 10 ms cae debajo de thr."""
    hop = int(0.01 * SR)
    n = len(x) // hop
    if n <= 0:
        return []
    rms = np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, axis=1))
    quiet = rms < thr * (np.abs(x).max() + 1e-9)
    out, st = [], None
    for f, q in enumerate(quiet):
        if q and st is None:
            st = f
        if (not q or f == n - 1) and st is not None:
            if (f - st) * 0.01 >= min_len:
                out.append((st * 0.01, f * 0.01))
            st = None
    return out


def line_weight(text):
    """Peso aproximado de duración por caracteres hablados y pausas de puntuación (evita llamadas extra a la API)."""
    chars = len(re.sub(r'[\s¡¿"\'()«»—-]+', '', text))
    pauses = text.count(',') * 4 + text.count(';') * 6 + text.count(':') * 5
    return max(3.0, float(chars + pauses))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('project', nargs='?')
    ap.add_argument('--list', action='store_true')
    ap.add_argument('--remote', action='store_true', help='con --list, consulta las voces en vivo desde tu cuenta')
    ap.add_argument('--download', action='store_true', help='verifica SDK y ELEVENLABS_API_KEY sin gastar créditos')
    ap.add_argument('--voice')
    ap.add_argument('--speed', type=float)
    ap.add_argument('--model', default=MODEL_ID)
    a = ap.parse_args()

    if a.list:
        if a.remote:
            from elevenlabs.client import ElevenLabs
            client = ElevenLabs(api_key=load_env())
            for v in client.voices.get_all().voices:
                gender = (v.labels or {}).get('gender', '')
                print(f'{v.voice_id}  {v.name} ({gender})')
        else:
            for k, (vid, desc) in VOICES.items():
                print(f'{k:10s} [{vid}]  {desc}')
        return

    from elevenlabs.client import ElevenLabs
    key = load_env(a.project)
    if a.download:
        print(f'ElevenLabs SDK listo (modelo: {a.model}, voz default: {DEFAULT_VOICE} [{DEFAULT_VOICE_ID}])')
        return
    if not a.project:
        ap.error('project folder missing')

    P = Path(a.project)
    S = json.loads((P / 'script.json').read_text(encoding='utf-8'))
    voice_name, voice_id = resolve_voice(a.voice or S.get('voice', DEFAULT_VOICE))
    speed = float(a.speed or S.get('speed', 1.05))
    model_id = S.get('model', a.model)
    client = ElevenLabs(api_key=key)

    say = lambda text: trim(synth_audio(client, text, voice_id=voice_id, speed=speed, model_id=model_id))

    # Agrupar líneas en oraciones completas para entonación fluida y mínimo consumo de créditos
    groups, cur = [], []
    for i, ln in enumerate(S['lines']):
        cur.append(i)
        if re.search(r'[.?!]["\')»]*$', ln['text'].strip()) or ln.get('break') or i == len(S['lines']) - 1:
            groups.append(cur)
            cur = []

    out = [np.zeros(int(float(S.get('lead', 0.35)) * SR))]
    t = len(out[0]) / SR
    lines = [None] * len(S['lines'])

    for g in groups:
        x = say(' '.join(S['lines'][i]['text'] for i in g))
        cuts = [0.0]
        if len(g) > 1:
            weights = np.array([line_weight(S['lines'][i]['text']) for i in g], dtype=float)
            pauses = silences(x)
            for c in np.cumsum(weights)[:-1] / weights.sum() * len(x) / SR:
                near = [p for p in pauses if abs((p[0] + p[1]) / 2 - c) < 0.45]
                if near:
                    p = min(near, key=lambda p: abs((p[0] + p[1]) / 2 - c))
                    cuts.append((p[0], p[1]))
                else:
                    cuts.append((c, c))
        n = len(x) / SR
        for j, i in enumerate(g):
            a_t = 0.0 if j == 0 else cuts[j][1]
            b_t = n if j == len(g) - 1 else cuts[j + 1][0]
            lines[i] = {'i': i, 'text': S['lines'][i]['text'], 'start': round(t + a_t, 3), 'end': round(t + b_t, 3)}
            print(f'{i:2d} {lines[i]["start"]:6.2f}-{lines[i]["end"]:6.2f}  {S["lines"][i]["text"]}', flush=True)
        gap = np.zeros(int(float(S['lines'][g[-1]].get('gap', S.get('gap', 0.25))) * SR))
        out += [x, gap]
        t += (len(x) + len(gap)) / SR

    outro = np.zeros(int(float(S.get('outro', 0.8)) * SR))
    out.append(outro)
    y = np.concatenate(out)
    y = y / (np.abs(y).max() + 1e-9) * 0.9
    (P / 'data').mkdir(exist_ok=True)
    wavfile.write(P / 'data/narration.wav', SR, (y * 32767).astype(np.int16))
    dur = len(y) / SR
    (P / 'data/lines.json').write_text(
        json.dumps(
            {'duration': round(dur, 3), 'voice': voice_name, 'voice_id': voice_id, 'model': model_id, 'speed': speed, 'lines': lines},
            indent=1, ensure_ascii=False,
        ),
        encoding='utf-8',
    )
    print(f'data/narration.wav ({dur:.2f} s, ElevenLabs {voice_name} [{model_id}] x{speed}) + data/lines.json. Next: words.py')


if __name__ == '__main__':
    main()
