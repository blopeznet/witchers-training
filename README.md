# Witchers Training

**▶ Jugar: https://blopeznet.github.io/witchers-training/**

Juego web para aprender las tablas de multiplicar. Hellen, Dawn y su conejo mágico construyen torres para volver a casa: cada acierto añade un piso y cada fallo hace explotar uno.

- 11 reinos, en orden distinto en cada partida. El último es siempre el Camino del Arcoíris.
- En español y en inglés.
- Dificultad creciente: tablas más altas, torres más altas y menos tiempo.
- Se puede instalar como aplicación y jugar sin conexión.

<p align="center">
  <img src="docs/portada.jpg" width="260" alt="Portada">
  <img src="docs/nivel.jpg" width="260" alt="Un nivel en la Pradera de los Dulces">
  <img src="docs/victoria.jpg" width="260" alt="Pantalla de nivel superado">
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
| `witches/src/game/levels.js` | Reinos y curva de dificultad |
| `witches/src/game/scenery.js` | Efectos animados de cada reino |
| `witches/src/game/questions.js` | Preguntas y repetición de fallos |
| `witches/src/components/` | Pantallas y lienzo del juego |
| `witches/public/assets/` | Imágenes |

Hecho con Vue 3 y Vite.
