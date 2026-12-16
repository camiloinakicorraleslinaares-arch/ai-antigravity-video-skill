# Simulación Científica 3D (`simulacion-cientifica`) — 1080×1920 (9:16)

Visuales anatómicos, físicos y microscópicos limpios en 3D real (Three.js) sobre **fondo oscuro de laboratorio científico** (`#050B16` → `#0A1628`), con iluminación direccional de alto contraste, anatomía translúcida en cian, cortes internos y cámara siempre en movimiento. Ideal para **cuerpo humano, biología, neurociencia, química y física**.

## 1. Reglas visuales
- **Fondo siempre oscuro y limpio:** sin escenarios caricaturescos ni entornos domésticos claros. Todo ocurre en tres capas científicas:
  1. **Laboratorio oscuro (`darkLab`)**: figura anatómica o modelo 3D sobre rejilla sutil y luz de borde fría.
  2. **Rayos X (`xrayStage`)**: cuerpo translúcido en cristal cian (`#4FD1E8`) con esqueleto, órganos y cerebro 3D iluminados.
  3. **Mundo macro / microscópico (`vessel`, `neuralMacro`, `physicsChamber`)**: viajes de cámara dentro de vasos sanguíneos, redes neuronales o cámaras de partículas físicas.
- **Paleta estricta:** fondo azul-carbón `#050B16`, rayos X cian `#4FD1E8`, rojo biológico `#B8283A`, alerta carmesí `#FF3B3B`, acento técnico amarillo `#FFD43B` / verde `#7CF29A`, texto blanco puro `#FFFFFF`.
- **Cero gore:** el estrés, el peligro o los fallos biológicos se muestran con brillo rojo, partículas de alerta, pulsaciones o avisos geométricos limpios.
- **Cámara continua:** cada toma hace push-in, órbita o desplazamiento suave (`lerpV` entre dos puntos).
- **Subtítulos:** Inter Black, 1–3 palabras, blanco con borde negro grueso y **una palabra destacada en amarillo** (`src/core/captions.js`, y=1480). Etiquetas técnicas con línea guía (`label()`) y pastillas (`pill()`), siempre fuera del rostro y por encima de y=1240 o cerca de y=270–340.

## 2. Formato y narración
- **1080×1920 (9:16), 24 fps, 25–30 s.**
- **Voz:** ElevenLabs `eleven_multilingual_v2`, voz `brian` por defecto (`speed: 1.08`).
- **Música:** `"tension"` para procesos críticos/cuerpo humano o `"bed"` para ciencia/física curiosa.
- **Ritmo:** 1 línea = 1 corte visual (`cut(i)`), cortes cada 1.8–3.2 s, revelaciones sincronizadas con `Wd('palabra', linea)`.

## 3. Mapa del motor (`example/src/`)
| Archivo | Qué ofrece |
|---|---|
| `core/engine.js` | `makeEngine`, `lightRig`, `camera(fov)`, ACES tone mapping, bloom, profundidad de campo (`?dof=0` para render rápido en CPU), viñeta y grano sutil |
| `core/sdf.js` | Esculpido suave orgánico/científico (`sphere, ellipsoid, capsule, rbox, torus, smin, smax, ssub, noise3, mesh`) |
| `core/human.js` | `new Human(look)`: `.group`, `.pose(...)`, `.setBodyMaterial(m)`, `.setAllMaterial(m)` |
| `core/sets.js` | `darkLab(E)`, `xrayStage(E)`, `xrayMaterial(color)`, `insides()` (`heart, lungs, stomach`), `brainOrgan()` (cerebro 3D con corteza prefrontal, amígdala y partículas), `vessel(E)` (vaso sanguíneo macro), `neuralMacro(E)` (red neuronal macro), `physicsChamber(E)` (cámara de partículas/átomos 3D) |
| `core/look2d.js` | `label(text, x, y, tx, ty, sc)`, `pill(text, x, y, sc, col, bg, size)`, `warning(x, y, s)`, `blackout(k)` |
| `src/shots.js` | Lista de tomas y efectos de sonido (`cues`) por video |

## 4. Velocidad de render en CPU (sin GPU)
Usar:
`SOFTWARE_GL=1 QS='&res=0.55&aa=0&shadow=1024&dof=0' FPS=24 node tools/capture.mjs video ...`
Revisar primero la hoja de contacto `sheet review/all.jpg 1 8` antes de exportar el MP4 final.
