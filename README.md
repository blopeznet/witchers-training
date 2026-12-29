# Witchers Training

**▶ Jugar: https://blopeznet.github.io/witchers-training/**

Juego web de matemáticas, inglés y conocimiento del medio para niñas y niños de unos 8 años, con forma de libro de cuentos. Un hechizo sale mal y Hellen, Dawn y su conejo mágico tienen que recorrer el mapa mágico para volver a casa.

<p align="center">
  <img src="docs/portada.jpg" width="200" alt="Portada">
  <img src="docs/historia.jpg" width="200" alt="La historia">
  <img src="docs/mapa.jpg" width="200" alt="Mapa mágico">
  <img src="docs/niveles.jpg" width="200" alt="Selección de nivel">
</p>

## Mundos

Tres mundos de 8 juegos cada uno, con historia, progreso y álbum propios. Se puede entrar y volver a cualquiera cuando se quiera. No hay audio: todas las consignas y pistas son escritas o visuales.

## Matemáticas

| Juego | Qué se practica | Cómo se juega |
| --- | --- | --- |
| 🏰 Torres Mágicas | Tablas de multiplicar | Cada acierto añade un piso y cada fallo hace explotar uno. |
| 🫧 Puente de Burbujas | El factor que falta (`6 × ? = 48`) | Cada acierto es un salto hacia la otra orilla. |
| 🧪 Caldero de Pociones | Cálculo mental | Se echan ingredientes al caldero hasta lograr la cifra exacta, con 3 como mucho. |
| 🧰 Cofre del Guardián | Múltiplos | Se tocan todos los múltiplos para romper el sello. |
| ✨ Constelaciones | Series y tablas | Se unen las estrellas en orden o buscando el resultado. |
| ⚖️ Balanza de Pociones | Equivalencias | Se elige la poción que vale lo mismo (`4 × 6` = `3 × 8`). |
| 📜 Pergamino del Duende | Cazar el error | Se busca la cuenta mal escrita y se corrige. |
| 🍄 Caldero Express | Múltiplos | Se atrapan los múltiplos que van cayendo. |

<p align="center">
  <img src="docs/nivel.jpg" width="200" alt="Torres Mágicas">
  <img src="docs/puente.jpg" width="200" alt="Puente de Burbujas">
  <img src="docs/caldero.jpg" width="200" alt="Caldero de Pociones">
  <img src="docs/cofre.jpg" width="200" alt="Cofre del Guardián">
</p>

<p align="center">
  <img src="docs/constelaciones.jpg" width="200" alt="Constelaciones">
  <img src="docs/balanza.jpg" width="200" alt="Balanza de Pociones">
  <img src="docs/pergamino.jpg" width="200" alt="Pergamino del Duende">
  <img src="docs/express.jpg" width="200" alt="Caldero Express">
</p>

## Inglés

| Juego | Qué se practica |
| --- | --- |
| 🫖 Estante del Té | Comida y cantidades |
| 🚌 Paradas del Autobús | Lugares y posiciones |
| ☁️ Parejas en las Nubes | Vocabulario |
| 🌦️ Hechizo del Clima | Tiempo y ropa |
| 🪶 Pergamino Hueco | Frases |
| 🔤 Caldero de Sonidos | Sonidos y letras |
| 👪 Torre de la Familia | La familia |
| 🪄 Eco de Simón | Colores y acciones |

## Conocimiento del Medio

| Juego | Qué se practica | Variantes que se alternan |
| --- | --- | --- |
| 🛶 Ruta del Río | El río | Adivinar la parada, quién vive en el río, ordenar el curso |
| 🗺️ Mapa de Reinos | Mapas y relieve | Símbolos, puntos cardinales, colocar en el mapa, formas del terreno |
| 🦔 Cofre del Bosque | Animales | Clasificar por grupo, dieta, columna o nacimiento |
| 🌿 Herbario Vivo | Plantas y cultivos | Cultivos, partes de la planta, porte, tipo de hoja |
| 💧 Ciclo del Agua | El agua | Ordenar el ciclo, estados, cambios de estado |
| 🔗 Cadenas del Valle | Ecología | Formar cadenas, qué come, productores y consumidores |
| ⏳ Viajeros del Tiempo | Historia | Época de un objeto, línea del tiempo, clasificar huellas |
| 🍂 Estaciones del Páramo | Clima y estaciones | Adivinar la estación, qué pasa ahora, clasificar cambios |

Cada partida baraja las rondas, las opciones y sus posiciones. Los textos están en `witches/src/game/science.js`.

## Pegatinas, perfiles y fotos

Pegatinas que se ganan jugando, con colección separada para cada mundo, hasta 6 perfiles con su nombre y progreso, y un editor para hacerse una foto, pintar y ponerle pegatinas. Todo se guarda en el dispositivo; la foto solo sale si se comparte.

<p align="center">
  <img src="docs/album.jpg" width="200" alt="Álbum de pegatinas">
  <img src="docs/perfil.jpg" width="200" alt="Perfil">
  <img src="docs/foto.jpg" width="200" alt="Editor de foto">
</p>

## Características

- 5 niveles de dificultad creciente en cada juego, con reintentos sin límite.
- Preguntas y reinos al azar en cada partida: se puede rejugar todo lo que se quiera.
- Estrellas, rachas y una imagen vertical para compartir el resultado.
- Modo Cuento (sin reloj) por defecto en las actividades, con pistas tras un fallo.
- El progreso (niveles abiertos, estrellas, marcas y pegatinas) se guarda en el navegador.
- Funciona en vertical y tumbado.
- Ajustes: idioma, tiempo límite, efectos, historia y borrado de progreso.
- En español y en inglés.
- Se puede instalar como aplicación y jugar sin conexión.

<p align="center">
  <img src="docs/victoria.jpg" width="200" alt="Nivel superado">
  <img src="docs/ajustes.jpg" width="200" alt="Ajustes">
</p>

## Desarrollo

Necesita Node.js 22.12 o posterior.

```sh
cd witches
npm install
npm run dev       # servidor de desarrollo
npm run build     # genera dist/
npm run preview   # sirve dist/
```

## Publicar

Cada push a `main` publica la web en GitHub Pages (`.github/workflows/pages.yml`).

Para instalarla como aplicación:

- **Android (Chrome):** menú ⋮ → *Instalar aplicación*.
- **iPhone (Safari):** Compartir → *Añadir a pantalla de inicio*.

## Estructura

| Ruta | Contenido |
| --- | --- |
| `witches/src/game/levels.js` | Niveles de cada modo y mundos |
| `witches/src/game/scenery.js` | Efectos animados de cada reino |
| `witches/src/game/questions.js` | Generadores de preguntas y retos |
| `witches/src/game/progress.js` | Progreso guardado |
| `witches/src/game/science.js` | Contenido y rondas de Conocimiento del Medio |
| `witches/src/game/stickers.js` | Pegatinas y reglas para ganarlas |
| `witches/src/game/profiles.js` | Perfiles locales |
| `witches/src/components/` | Pantallas, modos, actividades y lienzo del juego |
| `witches/public/assets/` | Imágenes |

Los mundos de Conocimiento del Medio buscan `backgrounds/bg_science_<nombre>.jpeg` (`river`, `meadow`, `cliffs`, `oakwood`, `pond`, `peaks`, `keep`, `shore`). Si falta alguno, usan una lámina existente.

Hecho con Vue 3 y Vite.
