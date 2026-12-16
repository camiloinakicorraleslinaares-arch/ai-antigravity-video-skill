# AI Antigravity Video Skill — Producción Automatizada de YouTube Shorts en Español

Flujo automatizado en Python para producir YouTube Shorts / TikToks / Reels verticales (**1080×1920**, 9:16) **100% en español**: guion, voz humana con **ElevenLabs** (`eleven_multilingual_v2`), subtítulos sincronizados con **Whisper** (`language="es"`), 5 estilos visuales propios, efectos y música procedural, `miniatura.png` automática y ficha `youtube_info.txt`.

## Los 5 estilos visuales propios
1. **Simulación Científica 3D (`simulacion-cientifica`)**: visuales anatómicos, físicos o microscópicos limpios sobre fondo oscuro (cuerpo humano, biología, física).
2. **Misterio y Suspenso Oscuro (`misterio-oscuro`)**: estética cinematográfica oscura 3D con sombras marcadas, grano y ritmo tenso (casos inexplicables, espacio profundo, psicología oscura).
3. **Historia Minimalista Animada (`historia-minimalista`)**: personajes vectoriales sencillos con alto contraste y movimientos expresivos (dilemas morales, supervivencia, experimentos sociales).
4. **Futurismo y Tecnología (`futurismo-tech`)**: estética minimalista oscura con acentos en blanco, azul y cian, gráficos técnicos y simulaciones digitales (IA, ingeniería, futuro).
5. **Atlas y Datos Visuales (`atlas-datos`)**: mapas animados, líneas de tiempo y comparativas de escala (historia, geografía, economía, récords extremos).

## Configuración inicial
1. Copia `.env.example` a `.env` y agrega tu `ELEVENLABS_API_KEY` (el archivo `.env` está protegido en `.gitignore`).
2. Ejecuta `bash scripts/setup.sh` hasta ver `All set`.

## Comando rápido
Consulta la lista de 30 ideas en `temas.md` y escribe:
> `"Haz el tema #X"`

El flujo marcará el tema como `[x]`, elegirá automáticamente el mejor estilo visual de los 5, generará el guion de 25–30 s en español, producirá `video.mp4`, `miniatura.png` y `youtube_info.txt` en `videos/tema-XX-<slug>/`, respaldará el código en git (sin binarios pesados) y publicará los 3 archivos como un **GitHub Release (`tema-X`)**.
