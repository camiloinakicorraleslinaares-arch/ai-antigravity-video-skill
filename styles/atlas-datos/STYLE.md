# Atlas y Datos Visuales (`atlas-datos`) — 1080×1920 (9:16)

Mapas animados, líneas de tiempo, rutas trazadas y comparativas visuales de escala. Ideal para **historia oculta, geografía, economía y récords extremos**.

## 1. Reglas visuales
- **Cartografía y escala claras:** combina mapas editoriales (`map`, `dashedRoute`, `compass`, `darkAtlas`), líneas de tiempo (`timeline`, `ribbon`) y comparativas proporcionales (`scaleCompare`, `ratioCircles`, `bigStat`).
- **Jerarquía de color:** carmesí `#A8322D` (o cian en modo `darkAtlas`) para la ruta/dato principal, dorado `#C8952F` para fechas, sellos y récords.
- **Orden narrativo:** dónde ocurre (mapa) → cuándo (cinta de fecha / timeline) → magnitud real (comparativa de escala / dato grande) → consecuencia o giro final.
- **Subtítulos:** tipografía `Caladea` serif sobre tira editorial (`y=1640`), 2–4 palabras con palabra clave en carmesí. Mantener mapas, gráficas y líneas de tiempo por encima de `y=1420`.

## 2. Formato y narración
- **1080×1920 (9:16), 30 fps, 25–30 s.**
- **Voz:** ElevenLabs `eleven_multilingual_v2`, voz `george` o `brian` (`speed: 1.05`).
- **Música:** `"tension"` para catástrofes/historia intensa o `"bed"` para geografía/economía/récords.

## 3. Kit (`example/src/core/kit.js`, `import * as K`)
- Fondos: `parchment(seed)`, `darkAtlas(seed)` (cartografía oscura editorial moderna)
- Mapas y rutas: `map`, `landPts`, `dashedRoute`, `compass`, `label`, `hall`, `harbor`, `ship`, `figure`
- Tiempo y datos: `ribbon`, `seal`, `timeline`, `slip`, `bigStat(val, unit, sub, x, y, sc)`, `scaleCompare(items, x, y, w, h, p)`, `ratioCircles(aLabel, aVal, bLabel, bVal, x, y, p)`, `captionStrip`
