# Misterio y Suspenso Oscuro (`misterio-oscuro`) — 1080×1920 (9:16)

Estética cinematográfica oscura en 3D con iluminación tenue de una sola fuente, sombras marcadas, grano de película, ritmo tenso y expedientes visuales. Ideal para **casos inexplicables, espacio profundo, fenómenos anómalos y psicología oscura**.

## 1. Reglas visuales
- **Una sola luz dominante por escena:** el resto cae en sombra profunda. Las lámparas proyectan conos de luz volumétricos suaves.
- **Rojo = el sujeto o la anomalía:** el único color vibrante en pantalla es el rojo (`#D62839` / brillo carmesí) para siluetas clave, sellos, círculos de evidencia o señales cósmicas.
- **Atmósfera cinematográfica:** grano de película (`filmLook`), viñeta marcada, cámara lenta (tomas de 2.5–4.5 s con push-ins y paneos tensos).
- **Cero gore ni acusaciones sin pruebas:** hechos verificados de fuentes confiables y respeto total en casos reales.
- **Subtítulos:** máquina de escribir `FreeMono`, crema sobre oscuro con una palabra clave en rojo (`y=1560`). Fechas y ubicaciones en esquina superior izquierda (`K.dateStamp`).

## 2. Formato y narración
- **1080×1920 (9:16), 24 fps, 25–30 s.**
- **Voz:** ElevenLabs `eleven_multilingual_v2`, voz `george` o `brian` (`speed: 0.98–1.02`, tono pausado e intrigante).
- **Música:** `"tension"` (drone grave + pulso lento).

## 3. Mapa del motor (`example/src/`)
| Archivo | Qué ofrece |
|---|---|
| `core/engine.js` | Motor 3D Three.js con ACES, sombras suaves, bloom, grano, viñeta y `?dof=0` para render rápido en CPU |
| `core/sets3d.js` | `corridor()`, `houseNight()`, `caseWall(photoCanvases)`, `planeCabin()`, `deepSpace()` (espacio profundo con estrellas, planeta en eclipse y polvo cósmico); `witnessMat()`, `subjectMat()`, `lightCone()` |
| `core/kit.js` | Insertos 2D: `caseFile`, `polaroid`, `clock`, `cassette`, `marker`, `redacted`, `redCircle`, `dateStamp`, `captionMono`, `filmLook` |
| `core/human.js` | Siluetas 3D sin rostro (`new Human({ face: false })`) con `witnessMat()` o `subjectMat()` |
