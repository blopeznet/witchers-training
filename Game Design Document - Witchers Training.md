# 🧙‍♀️ Witchers Training: Game Design Document (GDD)

## 1. Concepto General
* **Título:** *Witchers Training*
* **Género:** Educativo / Puzzle-Arcade / Construcción de Torres.
* **Estilo Visual:** 2D Pixel Art Kawaii con estética vibrante de recreativa clásica **NeoGeo** (paletas saturadas, animaciones con mucho *squash and stretch*, marcadores estilo arcade, efectos de partículas mágicas).
* **Público Objetivo:** Niños y niñas a partir de 8 años (ideal para reforzar las tablas del 0 al 10).
* **Historia:** Hellen (8 años) y su hermanita Dawn (2 años), junto a su conejo mágico de peluche, se han perdido en un mundo mágico tras un hechizo fallido. Para volver a casa, deben construir torres mágicas en cada reino usando el poder de la multiplicación.

---

## 2. Personajes Principales
* **Hellen (8 años):** La bruja mayor y responsable. Viste un sombrero grande algo torcido, lleva una varita y es quien ejecuta los hechizos cuando el jugador acierta.
* **Dawn (2 años):** La hermana pequeña. Adorable, curiosa, a veces se distrae mirando mariposas o sirenas. Celebra dando saltitos y aplaudiendo cuando la torre sube.
* **Conejo Mágico de Peluche:** El compañero fiel. Flota cerca de ellas, lanza chispas cuando se hace un *Combo* (racha de aciertos) y da ánimos si el jugador se equivoca.

---

## 3. Mecánicas de Juego (Core Loop)
1. **El Reto:** Aparece una multiplicación aleatoria en un pergamino o cristal mágico en pantalla (ej. $7 \times 8 = ?$) con 3 o 4 opciones de respuesta estilo botones de recreativa.
2. **Acción:**
   * **Acierto:** Hellen lanza un hechizo, un nuevo bloque mágico cae/aparece con un efecto brillante y **la torre crece hacia arriba**. El conejo mágico lanza confeti de estrellas.
   * **Fallo:** El hechizo hace "puf" (nube de humo kawaii), el bloque no se construye y Dawn pone cara de sorpresa. No se pierde vida drásticamente para evitar frustración, pero se rompe el combo y se pierde tiempo.
3. **Objetivo de Nivel:** Construir un número determinado de pisos (ej. 10 pisos) para llegar al portal que lleva a la siguiente zona del mundo.

---

## 4. Niveles y Progresión (Dificultad)
Cada zona es un mundo mágico con su propia paleta de colores, música chiptune y dificultad:

| Nivel | Zona del Mundo | Tablas | Dificultad / Mecánica Extra |
| :--- | :--- | :--- | :--- |
| **1** | **Bosque de las Hadas** | 0, 1, 2, 10 | Sin límite de tiempo estricto. Torres de 8 pisos. |
| **2** | **Pradera de los Dulces** | 3 y 5 | Introducción de los *Combos* (aciertos seguidos dan puntos extra). |
| **3** | **Mar de Sirenas** | 4 y 6 | Torres de 10 pisos. Aparecen burbujas distractoras muy kawaii. |
| **4** | **Montañas de Cristal** | 7 y 8 | Modo "Fiebre Mágica": 5 aciertos seguidos construyen un piso doble. |
| **5** | **Castillo de las Nubes** | 9 y Mix (0-10) | Nivel final. Desafío rápido para abrir el portal a casa. |

---

## 5. Estrategia Viral y Retención (Ideas Extra)
Para que el juego se comparta y enganche a otros padres e hijos:
* **Tarjeta de Victoria Compartible (HTML5 Canvas):** Al terminar un nivel o el juego, se genera automáticamente una imagen estilo "Recibo de Recreativa" o "Póster Kawaii" que incluye:
  * Foto del avatar de Hellen, Dawn y el Conejo.
  * Tiempo total (Speedrun).
  * Mayor racha de aciertos (Combo).
  * Botón directo para compartir en WhatsApp / Redes Sociales.
* **Sistema de Vestuario (Skins):** Por cada estrella ganada o récord batido, se desbloquean gorros, varitas y colores de peluche para el conejo.
* **Modo "Desafío de Amigas":** Generar un enlace con una *semilla* (seed) para que dos niños jueguen exactamente las mismas 10 multiplicaciones y comparen sus tiempos.

---

## 6. Arquitectura Técnica (Web Estática)
Ideal para alojar gratis en **GitHub Pages, Vercel o Netlify**.

* **Frontend:** **Vue 3** (Composition API) + **Vite**.
* **Entorno / Tooling:** **Node.js** (solo para desarrollo, compilación y gestión de paquetes).
* **Estilos:** Tailwind CSS (configurado con fuentes pixel art de Google Fonts como `'Press Start 2P'` o `'VT323'`).
* **Motor de Audio:** **Howler.js** (para efectos de sonido arcade limpios y música chiptune en bucle).
* **Generación de Pantallazos:** **html2canvas** (para convertir el resultado final en una imagen descargable/compartible).
* **Persistencia:** `localStorage` del navegador para guardar récords, estrellas y trajes desbloqueados sin necesidad de base de datos ni login.

### Lógica de Generación Aleatoria Inteligente:
Para que sea realmente educativo, el algoritmo en Vue debería:
1. Priorizar el rango de tablas del nivel actual.
2. Guardar en un array las multiplicaciones en las que el niño ha fallado recientemente y volver a sacarlas 3 preguntas después (repetición espaciada).

---

## 7. Prompts para Generar el Arte (Midjourney / DALL-E 3 / Leonardo)
Copia y pega estos textos en tu generador de imágenes favorito:

### 1. Pantalla de Inicio (Splash Screen)
> `16-bit NeoGeo arcade game title screen, pixel art, super kawaii style. Title text "WITCHERS TRAINING" in big glowing golden magical letters at the top. Two cute little witch sisters: an 8-year-old girl with a big witch hat and wand (Hellen), and a tiny adorable 2-year-old toddler girl (Dawn) hugging a floating magical plush bunny. Vibrant pastel magical background with clouds, stars, and a glowing tower. Retro arcade UI "INSERT COIN" or "PRESS START" vibe, ultra colorful, crisp pixel art.`

### 2. Nivel 1: Bosque de las Hadas
> `2D pixel art gameplay screenshot of a NeoGeo arcade puzzle game, super kawaii aesthetic. Enchanted fairy forest background with glowing mushrooms and pastel green trees. In the center, a magical stone tower being built upwards. At the top of the tower, an 8-year-old witch girl, a 2-year-old toddler, and a cute plush rabbit cast spells. Retro arcade HUD showing score, timer, and a floating parchment box displaying "4 x 5 = ?". Vibrant colors, 16-bit style.`

### 3. Nivel 2: Mar de Sirenas
> `2D pixel art gameplay screenshot of a NeoGeo arcade game, kawaii style. Underwater mermaid kingdom background with coral reefs, bubbles, and pastel blue water. Two cute witch sisters (8yo and 2yo) with a magical plush bunny riding on top of a growing glowing pearl tower. Sparkling magic effects. Retro arcade interface with buttons showing math answers. Crisp 16-bit pixel art.`

### 4. Pantalla de Nivel Superado (Level Clear)
> `16-bit NeoGeo arcade "STAGE CLEAR!" victory screen, pixel art, kawaii style. An 8-year-old witch girl, a happy 2-year-old toddler jumping, and a floating plush bunny celebrating with confetti, stars, and sparkles on top of a tall magical tower. Bright golden ribbon with text "LEVEL CLEAR!". Retro arcade stats box showing "TIME: 00:45" and "COMBO x10". Vibrant and joyful.`