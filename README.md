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

## Pegatinas, perfiles y fotos

32 pegatinas (8 sombreros, 8 varitas, 8 conejos y 8 hadas) que se ganan jugando, hasta 6 perfiles con su nombre y progreso, y un editor para hacerse una foto, pintar y ponerle pegatinas. Todo se guarda en el dispositivo; la foto solo sale si se comparte.

<p align="center">
  <img src="docs/album.jpg" width="200" alt="Álbum de pegatinas">
  <img src="docs/perfil.jpg" width="200" alt="Perfil">
  <img src="docs/foto.jpg" width="200" alt="Editor de foto">
</p>

## Características

- 5 niveles de dificultad creciente en cada juego.
- Preguntas y reinos al azar en cada partida: se puede rejugar todo lo que se quiera.
- Estrellas, rachas y una imagen vertical para compartir el resultado.
- Efectos de sonido sintetizados, que se apagan en Ajustes.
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
| `witches/src/game/stickers.js` | Pegatinas y reglas para ganarlas |
| `witches/src/game/profiles.js` | Perfiles locales |
| `witches/src/components/` | Pantallas, modos, actividades y lienzo del juego |
| `witches/public/assets/` | Imágenes |

Hecho con Vue 3 y Vite.
