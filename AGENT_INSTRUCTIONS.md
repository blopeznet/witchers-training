# Instrucciones para el Agente — Witchers Training (Nivel 1)

## Objetivo
Montar la base jugable en Vue 3 + Vite para el Nivel 1 ("Bosque de las Hadas") usando los sprites y fondos ya preparados en `public/assets/`.

## Mapa de assets esperados
- `public/assets/sprites_characters.png` -> Hellen, Dawn y conejo mágico (cuadrícula 4x4).
- `public/assets/sprites_tiles.png` -> Bloques de torre, setas, props y portales.
- `public/assets/bg_forest.png` -> Fondo del bosque.
- `public/assets/ui_pack.png` -> Corazones, retratos, botones arcade, pergamino y barra de progreso.
- `public/assets/sprites_effects.png` -> Humo de fallo, chispas, proyectiles y poses extra (mareo/sueño/tristeza).

## Tareas
1. Configurar `GameCanvas.vue` con `image-rendering: pixelated` para renderizar el fondo y la torre creciente (objetivo: 8 o 10 pisos).
2. Recortar/mapear `sprites_characters.png` y `sprites_effects.png` según el estado del juego (`idle`, `casting`, `cheering`, `hurt`, `smoke`, `sparkle`).
3. Usar `ui_pack.png` para el HUD (vidas, puntos, temporizador, pergamino de pregunta y 4 botones de respuesta).
4. Mantener el bucle de multiplicaciones del Nivel 1 (tablas del 0, 1, 2 y 10) con combo y repetición espaciada de fallos.
5. Si alguna hoja tiene fondo blanco/sólido en vez de alfa real, añadir un paso previo de limpieza de fondo o soporte de recorte antes de empaquetar el atlas.