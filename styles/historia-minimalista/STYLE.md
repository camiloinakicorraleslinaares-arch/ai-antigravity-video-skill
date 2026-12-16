# Historia Minimalista Animada (`historia-minimalista`) — 1080×1920 (9:16)

Personajes vectoriales sencillos con alto contraste, ojos muy expresivos y escenarios limpios de día/noche. Ideal para **dilemas morales, supervivencia paso a paso y experimentos sociales**.

## 1. Reglas visuales
- **Alto contraste:** personajes en tinta negra pura con ojos blancos expresivos que reaccionan primero al ritmo del guion. En escenas nocturnas llevan halo cálido (`glow: true`).
- **Tarjetas de pasos y decisiones:** tarjetas doradas (`K.stepCard`), pantallas divididas para dilemas (`K.splitDilemma`) y multitudes expresivas (`K.crowd`) para experimentos sociales.
- **Código de color claro:** dorado = pasos/decisiones clave, rojo = peligro/error, verde = elección segura/acierto.
- **Corte ágil:** 1 imagen por cláusula (cada 1.5–3 s), con cambios claros de postura, mirada y expresión.
- **Subtítulos:** barra oscura redondeada en la parte inferior (`y=1690`), texto blanco con una palabra clave en dorado.

## 2. Formato y narración
- **1080×1920 (9:16), 30 fps, 25–30 s.**
- **Voz:** ElevenLabs `eleven_multilingual_v2`, voz `brian` o `liam` (`speed: 1.08`).
- **Música:** `"bed"` para supervivencia/experimentos o `"tension"` para dilemas críticos.

## 3. Kit (`example/src/core/kit.js`, `import * as K`)
- Personajes: `K.person(...)`, `K.bigHead(...)`, `K.crowd(count, y, opts)`
- Escenarios: `K.livingRoom`, `K.kitchen`, `K.hallway`
- Objetos: `phone`, `bottle`, `can`, `flashlight`, `backpack`
- Gráficos: `stepCard`, `splitDilemma(leftTxt, rightTxt, p, highlight)`, `check`, `cross`, `counterPill`, `thought`, `cinemaBars`, `captionBar`
