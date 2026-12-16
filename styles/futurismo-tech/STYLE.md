# Futurismo y Tecnología (`futurismo-tech`) — 1080×1920 (9:16)

Estética minimalista oscura (`#050912`) con acentos en **blanco puro (`#F8FAFC`), azul eléctrico (`#3B82F6`) y cian técnico (`#22D3EE`)**, gráficos vectoriales de precisión, redes neuronales, telemetría y simulaciones digitales. Ideal para **inteligencia artificial, computación cuántica, ingeniería extrema, robótica y el futuro**.

## 1. Reglas visuales
- **Minimalismo técnico de alto contraste:** fondo obsidiana `#050912` / `#0A1222` con cuadrícula de ingeniería sutil (`K.techBg`) y líneas finas luminosas.
- **Paleta estricta:** fondo `#050912`, panel `#0D172A`, blanco `#F8FAFC`, azul `#3B82F6`, cian `#22D3EE`, gris técnico `#64748B`, y alerta roja `#FF4D5A` solo para fallos críticos o advertencias.
- **Cámara siempre en movimiento:** zoom sutil y transiciones rápidas con destello frío.
- **Subtítulos:** Inter Black centrado en `y=1480`, blanco puro con contorno oscuro y **una palabra clave en cian (`#22D3EE`)**.
- **Sin saturar:** un diagrama protagonista por toma (entre `y=340` y `y=1240`) + un dato o etiqueta HUD arriba (`y=200–310`).

## 2. Formato y narración
- **1080×1920 (9:16), 30 fps, 25–30 s.**
- **Voz:** ElevenLabs `eleven_multilingual_v2`, voz `brian` o `adam` (`speed: 1.08`).
- **Música:** `"tension"` para IA/futuro inquietante o `"bed"` para ingeniería/innovación.

## 3. Kit (`example/src/core/kit.js`, `import * as K`)
- Fondo y marco: `K.techBg(t)`, `K.hudFrame(title, status, t)`
- Simulaciones digitales: `K.neuralNet(x, y, s, t, pulse)` (red neuronal animada con pulsos), `K.chipCore(x, y, s, t, load)` (procesador/núcleo cuántico), `K.waveGraph(x, y, w, h, t, label, freq)`, `K.orbitSim(x, y, r, t, rings)`, `K.globeGrid(x, y, r, t)`
- Datos y UI técnica: `K.dataBars(items, x, y, w, h, p)`, `K.terminalBox(lines, x, y, w, p)`, `K.techPill(text, x, y, sc, accent)`, `K.techCallout(text, x, y, tx, ty, sc)`, `K.alertBadge(text, x, y, sc)`
