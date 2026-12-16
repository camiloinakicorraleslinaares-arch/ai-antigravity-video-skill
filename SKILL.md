---
name: ai-antigravity-video-skill
description: Produce YouTube Shorts / TikToks / Reels 100% en español (guion, voz humana con ElevenLabs Python SDK, subtítulos sincronizados con Whisper en español, 5 estilos visuales propios 1080x1920, miniatura.png automática y youtube_info.txt). Soporta el comando rápido "Haz el tema #X" leyendo temas.md, eligiendo automáticamente el mejor estilo visual y respaldando en GitHub.
---

# Producción Automatizada de YouTube Shorts en Español

Este repositorio automatiza de principio a fin la creación de videos verticales **1080×1920 (9:16)** **100% en español** (guion, voz humana natural con **ElevenLabs** en Python, subtítulos dinámicos sincronizados con **Whisper `language="es"`**, efectos y música procedural, `miniatura.png` y `youtube_info.txt`).

- **Idioma obligatorio:** todo el contenido (guion, narración, subtítulos, etiquetas en pantalla, miniatura y metadatos) se genera **100% en español**.
- **Motor de voz (Python):** `scripts/voice.py` usa el SDK oficial de Python de **ElevenLabs** (`elevenlabs` + `python-dotenv`, leyendo `ELEVENLABS_API_KEY` desde `.env` en la raíz) con el modelo `eleven_multilingual_v2` y la voz masculina natural y dinámica **`brian`** (`nPczCjzI2devNBz1zQrb`) fija por defecto (también disponibles: `adam`, `george`, `liam`, `charlie`, `daniel`, `eric`).
- **Reconocimiento de voz:** `scripts/words.py` usa `faster-whisper` (`small` multilingüe) con `language="es"` y normalización Unicode para tildes y `ñ`.
- **Carpeta de salida:** cada proyecto y sus entregables (`video.mp4`, `miniatura.png`, `youtube_info.txt`) se guardan localmente dentro de `videos/<nombre-del-video>/`. Los archivos entregables (`video.mp4`, `miniatura.png`, `youtube_info.txt`) están excluidos en `.gitignore` para **no entrar al commit normal de git** y se publican exclusivamente como adjuntos de un **GitHub Release** (`tema-X`).
- **Seguridad:** `.env` está protegido en `.gitignore`. **Nunca** imprimas, expongas ni subas `.env` a GitHub.

---

## Los 5 estilos visuales propios (1080×1920)

Elige siempre el estilo que mejor potencie la retención y claridad del tema:

| # | Estilo | Carpeta (`styles/<id>`) | Estética y visuales | Ideal para |
|---|---|---|---|---|
| 1 | **Simulación Científica 3D** | `simulacion-cientifica` | Visuales anatómicos, físicos o microscópicos limpios en 3D sobre fondo oscuro de laboratorio, rayos X cian, órganos y cámaras de partículas | Cuerpo humano, biología, medicina, neurociencia, química y física |
| 2 | **Misterio y Suspenso Oscuro** | `misterio-oscuro` | Estética cinematográfica oscura 3D con iluminación tenue de una sola fuente, sombras marcadas, grano de película, espacio profundo y ritmo tenso | Casos inexplicables, espacio profundo, enigmas y psicología oscura |
| 3 | **Historia Minimalista Animada** | `historia-minimalista` | Personajes vectoriales sencillos con alto contraste, ojos expresivos, dilemas divididos y tarjetas doradas de pasos | Dilemas morales, supervivencia paso a paso y experimentos sociales |
| 4 | **Futurismo y Tecnología** | `futurismo-tech` | Estética minimalista oscura (`#050912`) con acentos en blanco, azul eléctrico y cian técnico, redes neuronales, chips y gráficos digitales | Inteligencia artificial, computación cuántica, ingeniería, robótica y futuro |
| 5 | **Atlas y Datos Visuales** | `atlas-datos` | Mapas animados, rutas trazadas, líneas de tiempo y comparativas visuales de escala y magnitud | Historia oculta, geografía, economía y récords extremos |

Cada estilo tiene su guía detallada en `styles/<estilo>/STYLE.md` y un proyecto base funcional en `styles/<estilo>/example/`. **Lee siempre el `STYLE.md` del estilo elegido antes de escribir `src/shots.js`.**

---

## Comando rápido inteligente: `"Haz el tema #X"`

Cuando el usuario escriba `"Haz el tema #X"` (por ejemplo, `"Haz el tema #4"`), ejecuta este flujo completo de principio a fin sin pedir pasos manuales intermedios:

1. **Leer y marcar el tema en `temas.md`:**
   - Localiza la línea número `X` en `temas.md`.
   - Marca la casilla como completada cambiando `[ ]` por `[x]`.
2. **Analizar el tema y elegir automáticamente el mejor estilo de los 5:**
   - Evalúa la categoría principal del tema usando la tabla de arriba y define una justificación clara (`style_reason`) de por qué encaja mejor ese estilo.
3. **Crear la carpeta del proyecto dentro del repositorio:**
   - Ejecuta `bash scripts/new_video.sh <estilo> tema-XX-<slug>` (crea `videos/tema-XX-<slug>/`).
4. **Escribir el guion en español de 25–30 segundos (`script.json`):**
   - ~65–85 palabras habladas en español natural y conversacional (oraciones fluidas con conectores, gancho en los primeros 2 segundos, escalada de datos reales verificados y cierre memorable).
   - Escribe los números tal como se pronuncian en `text` (ej. `"sesenta"`, `"setenta y dos"`), mientras que en `caps` puedes usar dígitos cortos (ej. `"*60 segundos"`).
   - Incluye en `script.json`: `"language": "es"`, `"style": "<estilo>"`, `"style_reason": "..."`, `"voice": "brian"` (o `"george"` en misterio/atlas si encaja mejor), `"speed": 1.06`, `"thumbnail_text": "MÁX 3 PALABRAS"`, `"sources": [...]`, y el bloque `"youtube": { "title", "emoji", "description", "hashtags", "tags", "category" }`.
5. **Generar voz humana y tiempos palabra por palabra (Python):**
   - `./scripts/py scripts/voice.py videos/tema-XX-<slug>` (ElevenLabs `eleven_multilingual_v2` → `data/narration.wav` + `data/lines.json`).
   - `./scripts/py scripts/words.py videos/tema-XX-<slug>` (Whisper `small`, `language="es"` → `data/words.json`).
   - Verifica que la duración total quede entre **25 y 30 segundos**.
6. **Construir las escenas visuales (`src/shots.js`) y la mezcla de audio:**
   - Lee `styles/<estilo>/STYLE.md` y programa las tomas sincronizadas con `cut(i)` y `Wd('palabra', linea)` + efectos (`cues`).
   - Dentro de `videos/tema-XX-<slug>/`:
     - Valida con `node tools/capture.mjs check` (debe imprimir `CHECK OK`).
     - Genera pistas de efectos y mezcla final: `node tools/capture.mjs cues && ../../scripts/py tools/mix.py .`
7. **Control de calidad visual obligatorio (QA):**
   - Genera la hoja de contacto: `node tools/capture.mjs sheet review/all.jpg 1 8` (para estilos 3D sin GPU añade `SOFTWARE_GL=1 QS='&res=0.55&aa=0&shadow=1024&dof=0'`).
   - Abre y revisa `review/all.jpg`: comprueba ortografía en español, sincronización, ausencia de colisiones entre etiquetas/rostros/subtítulos y coherencia del estilo. Corrige cualquier detalle antes de renderizar el MP4 final.
8. **Exportar los 3 entregables finales en `videos/tema-XX-<slug>/`:**
   - Exporta `video.mp4` (1080×1920):
     - En estilos 2D (`historia-minimalista`, `futurismo-tech`, `atlas-datos`): `node tools/capture.mjs video video.mp4`
     - En estilos 3D (`simulacion-cientifica`, `misterio-oscuro`) sin GPU: `SOFTWARE_GL=1 QS='&res=0.55&aa=0&shadow=1024&dof=0' FPS=24 node tools/capture.mjs video video.mp4` (si excede el tiempo por comando, renderizar por bloques de ~8–9 s y concatenar con `ffmpeg -f concat` + `data/mix.wav`).
   - Genera automáticamente en la misma carpeta (`videos/tema-XX-<slug>/`) si aún no se ejecutó el hook automático:
     - `../../scripts/py ../../scripts/export_short.py . --video video.mp4`
   - Esto garantiza los 3 archivos exactos en `videos/tema-XX-<slug>/`:
     1. **`video.mp4`** (1080×1920, audio mezclado y `+faststart`)
     2. **`miniatura.png`** (1080×1920, fotograma más llamativo + máximo 3 palabras grandes con borde negro)
     3. **`youtube_info.txt`** (ficha completa lista para copiar y pegar con estilo elegido, título ≤50 chars + 1 emoji + `#Shorts`, descripción de 2 líneas + llamado a suscribirse + 4 hashtags, 10 etiquetas y configuración de YouTube).
9. **Respaldo en GitHub + Release `tema-X` (sin meter los entregables al commit normal):**
   - Verifica que `.env`, `video.mp4`, `miniatura.png` y `youtube_info.txt` **NO** aparezcan en `git status` (están ignorados en `.gitignore`).
   - Sube el código fuente del proyecto y `temas.md` (marcado `[x]`):
     ```bash
     git add . && git commit -m "Video tema #X" && git push
     ```
   - Crea un **GitHub Release** llamado `tema-X` adjuntando los 3 entregables directamente para descarga inmediata (como comando separado):
     ```bash
     gh release create "tema-X" \
       videos/tema-XX-<slug>/video.mp4 \
       videos/tema-XX-<slug>/miniatura.png \
       videos/tema-XX-<slug>/youtube_info.txt \
       --title "tema-X" \
       --notes-file videos/tema-XX-<slug>/youtube_info.txt
     ```
   - Entrega al usuario el enlace directo al Release de GitHub, las rutas locales y el resumen del estilo elegido.

---

## Scripts de Python del repositorio

| Script | Función |
|---|---|
| `scripts/setup.sh` | Verifica dependencias, instala paquetes en `~/.faceless-shorts/venv` (`elevenlabs`, `python-dotenv`, `pillow`, `faster-whisper`, `numpy`, `scipy`) y comprueba `.env` + Whisper `small` |
| `scripts/voice.py` | Genera narración humana con ElevenLabs SDK (`eleven_multilingual_v2`, voz default `brian`) |
| `scripts/words.py` | Sincroniza palabras exactas con Whisper `small` en español (`language="es"`) |
| `scripts/thumbnail.py` | Extrae el fotograma más llamativo del MP4 y genera `miniatura.png` (1080×1920) con texto de impacto (≤3 palabras con borde negro) |
| `scripts/youtube_info.py` | Genera `youtube_info.txt` listo para copiar y pegar en YouTube Shorts |
| `scripts/export_short.py` | Ejecuta `thumbnail.py` + `youtube_info.py` en un solo comando sobre la carpeta de salida del video |
| `scripts/new_video.sh` | Crea un nuevo proyecto en `videos/<nombre>` a partir de uno de los 5 estilos |
| `scripts/estimate.py` | Genera tiempos estimados sin gastar créditos de ElevenLabs (útil para pruebas o `selftest.sh --no-voice`) |

---

## Reglas permanentes
- Nunca subas, imprimas ni expongas `ELEVENLABS_API_KEY` ni el archivo `.env`.
- Nunca uses plantillas ni menciones a estilos de terceros; utiliza únicamente los 5 estilos propios del repositorio.
- Verifica cada dato científico o histórico contra fuentes confiables y regístralas en `script.json` (`"sources"`).
- Nunca entregues un video sin revisar antes su hoja de contacto visual (`review/all.jpg`).
