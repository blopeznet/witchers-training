# Witchers Training

**▶ Jugar: https://blopeznet.github.io/witchers-training/**

Juego web de matemáticas para niñas y niños de unos 8 años, con forma de libro de cuentos. Un hechizo sale mal y Hellen, Dawn y su conejo mágico tienen que recorrer el mapa mágico para volver a casa.

<p align="center">
  <img src="docs/portada.jpg" width="200" alt="Portada">
  <img src="docs/historia.jpg" width="200" alt="La historia">
  <img src="docs/mapa.jpg" width="200" alt="Mapa mágico">
  <img src="docs/niveles.jpg" width="200" alt="Selección de nivel">
</p>

## Juegos

| Juego | Qué se practica | Cómo se juega |
| --- | --- | --- |
| 🏰 Torres Mágicas | Tablas de multiplicar | Cada acierto añade un piso y cada fallo hace explotar uno. |
| 🫧 Puente de Burbujas | El factor que falta (`6 × ? = 48`) | Cada acierto es un salto hacia la otra orilla. |
| 🧪 Caldero de Pociones | Cálculo mental | Se echan ingredientes al caldero hasta lograr la cifra exacta, con 3 como mucho. |
| 🧰 Cofre del Guardián | Múltiplos | Se tocan todos los múltiplos para romper el sello. |

<p align="center">
  <img src="docs/nivel.jpg" width="200" alt="Torres Mágicas">
  <img src="docs/puente.jpg" width="200" alt="Puente de Burbujas">
  <img src="docs/caldero.jpg" width="200" alt="Caldero de Pociones">
  <img src="docs/cofre.jpg" width="200" alt="Cofre del Guardián">
</p>

## Características

- 5 niveles de dificultad creciente en cada juego.
- Preguntas y reinos al azar en cada partida: se puede rejugar todo lo que se quiera.
- Estrellas, rachas y una imagen vertical para compartir el resultado.
- El progreso (niveles abiertos, estrellas y marcas) se guarda en el navegador.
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
| `witches/src/components/` | Pantallas, modos y lienzo del juego |
| `witches/public/assets/` | Imágenes |

Hecho con Vue 3 y Vite.
