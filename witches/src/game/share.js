// Estampa vertical 9:16 con el resultado, para compartir o descargar.
import { messages } from './i18n'
import { SHEETS, SPRITES } from './sprites'

const W = 1080
const H = 1920

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = src
  })

// lines: textos bajo las estrellas.
export async function shareResult({ background, title, stars, lines }) {
  const [bg, sheet] = await Promise.all([loadImage(background), loadImage(SHEETS.main), document.fonts.ready])
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = false

  const zoom = Math.max(W / bg.width, H / bg.height)
  ctx.drawImage(bg, (W - bg.width * zoom) / 2, (H - bg.height * zoom) / 2, bg.width * zoom, bg.height * zoom)
  ctx.fillStyle = '#170c2899'
  ctx.fillRect(0, 0, W, H)

  ctx.textAlign = 'center'
  const text = (value, y, size, color = '#fff') => {
    ctx.font = `${size}px 'Press Start 2P', monospace`
    ctx.fillStyle = color
    ctx.fillText(value, W / 2, y, W - 80)
  }
  text('Witchers Training', 220, 56, '#ffd84a')
  text(title, 360, 40)
  text('★'.repeat(stars).padEnd(3, '☆'), 560, 140, '#ffd84a')
  lines.forEach((line, i) => text(line, 720 + i * 90, 40))

  ;['hellen', 'dawn', 'bunny'].forEach((who, i) => {
    const [x, y, w, h] = SPRITES[who].cheering.box
    ctx.drawImage(sheet, x, y, w, h, 90 + i * 320, 1660 - h * 1.6, w * 1.6, h * 1.6)
  })

  await shareCanvas(canvas, 'witchers-training.png')
}

// Comparte el lienzo como imagen; si el navegador no puede, la descarga.
export async function shareCanvas(canvas, name) {
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
  const file = new File([blob], name, { type: 'image/png' })
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: messages().shareTitle })
      return
    } catch (error) {
      // Cancelado por el jugador: no se descarga nada.
      if (error.name === 'AbortError') return
    }
  }
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = file.name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
