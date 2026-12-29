// Recortes [x, y, ancho, alto] sobre las hojas 1024x1024 de public/assets.
export const SHEETS = {
  main: `${import.meta.env.BASE_URL}assets/sprites/characters_main.png`,
  vfx: `${import.meta.env.BASE_URL}assets/sprites/characters_extra_vfx.png`,
  tiles: `${import.meta.env.BASE_URL}assets/sprites/tiles_and_props.png`,
  ui: `${import.meta.env.BASE_URL}assets/ui/ui_pack.png`,
  hud: `${import.meta.env.BASE_URL}assets/sprites/sprites_activities_hud.png`,
  stickers: `${import.meta.env.BASE_URL}assets/sprites/sprites_stickers.png`,
  nature: `${import.meta.env.BASE_URL}assets/sprites/sprites_stickers_nature.png`,
  english: `${import.meta.env.BASE_URL}assets/sprites/sprites_stickers_english.png`,
  ingredients: `${import.meta.env.BASE_URL}assets/sprites/sprites_ingredients.png`,
  obstacles: `${import.meta.env.BASE_URL}assets/sprites/sprites_obstacles_states.png`,
}

export const BACKGROUND = `${import.meta.env.BASE_URL}assets/backgrounds/bg_level1_forest.jpeg`

const s = (sheet, ...box) => ({ sheet, box })

export const SPRITES = {
  hellen: {
    idle: s('main', 51, 21, 171, 221),
    casting: s('main', 548, 25, 213, 216),
    cheering: s('main', 814, 19, 174, 202),
    hurt: s('vfx', 39, 32, 162, 213),
  },
  dawn: {
    idle: s('main', 53, 310, 153, 189),
    casting: s('main', 53, 310, 153, 189),
    cheering: s('main', 561, 308, 147, 191),
    hurt: s('vfx', 560, 309, 156, 186),
  },
  bunny: {
    idle: s('main', 54, 566, 146, 163),
    casting: s('main', 553, 568, 160, 170),
    cheering: s('main', 829, 569, 143, 171),
    hurt: s('vfx', 318, 574, 133, 160),
  },
  duo: s('main', 781, 806, 239, 210),
  hug: s('main', 542, 803, 187, 213),
  lost: s('vfx', 309, 52, 156, 197),
  smoke: s('vfx', 46, 823, 165, 150),
  sparkle: s('vfx', 548, 808, 59, 65),
  star: s('vfx', 911, 793, 90, 83),
  blocks: [
    s('tiles', 8, 10, 86, 93),
    s('tiles', 111, 9, 86, 94),
    s('tiles', 213, 10, 86, 93),
    s('tiles', 315, 10, 86, 93),
    s('tiles', 418, 10, 85, 93),
  ],
  portal: s('tiles', 10, 849, 84, 150),
  heart: s('ui', 49, 66, 79, 73),
  heartEmpty: s('ui', 141, 66, 80, 73),
  scroll: s('ui', 49, 635, 730, 158),
  skyStar: s('hud', 175, 239, 95, 98),
  confetti: s('hud', 435, 840, 155, 140),
  magnifier: s('hud', 840, 378, 115, 117),
  // Balanza en equilibrio y vencida a cada lado.
  scale: {
    even: s('hud', 52, 50, 178, 152),
    left: s('hud', 274, 51, 177, 151),
    right: s('hud', 495, 50, 177, 152),
  },
  sprout: s('obstacles', 888, 74, 90, 134),
  potions: [
    s('ingredients', 39, 47, 93, 142),
    s('ingredients', 370, 40, 113, 149),
    s('ingredients', 546, 40, 103, 149),
  ],
  // Setas, dulces y cristales que caen en el Caldero Express.
  treats: [
    s('ingredients', 22, 251, 126, 137),
    s('ingredients', 197, 262, 118, 126),
    s('ingredients', 370, 251, 113, 135),
    s('ingredients', 33, 467, 104, 105),
    s('ingredients', 188, 454, 136, 130),
    s('ingredients', 367, 452, 120, 136),
    s('ingredients', 377, 653, 97, 136),
    s('ingredients', 537, 650, 120, 140),
  ],
}

// Estilo CSS que estira el recorte hasta llenar el elemento.
export function spriteStyle({ sheet, box: [x, y, w, h], hue }) {
  return {
    backgroundImage: `url(${SHEETS[sheet]})`,
    backgroundSize: `${(1024 / w) * 100}% ${(1024 / h) * 100}%`,
    backgroundPosition: `${(x / (1024 - w)) * 100}% ${(y / (1024 - h)) * 100}%`,
    backgroundRepeat: 'no-repeat',
    aspectRatio: `${w} / ${h}`,
    '--ratio': w / h,
    // En variable y no en `filter`, para que la silueta del álbum pueda ganarle.
    ...(hue && { '--tint': `hue-rotate(${hue}deg)` }),
  }
}

// Recorte teñido para el lienzo: Safari no tiene ctx.filter. Misma matriz que hue-rotate de CSS.
export function tinted(image, { box: [x, y, w, h], hue }) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  ctx.drawImage(image, x, y, w, h, 0, 0, w, h)
  if (!hue) return canvas
  const cos = Math.cos((hue * Math.PI) / 180)
  const sin = Math.sin((hue * Math.PI) / 180)
  const m = [
    0.213 + cos * 0.787 - sin * 0.213, 0.715 - cos * 0.715 - sin * 0.715, 0.072 - cos * 0.072 + sin * 0.928,
    0.213 - cos * 0.213 + sin * 0.143, 0.715 + cos * 0.285 + sin * 0.14, 0.072 - cos * 0.072 - sin * 0.283,
    0.213 - cos * 0.213 - sin * 0.787, 0.715 - cos * 0.715 + sin * 0.715, 0.072 + cos * 0.928 + sin * 0.072,
  ]
  const pixels = ctx.getImageData(0, 0, w, h)
  const d = pixels.data
  for (let i = 0; i < d.length; i += 4) {
    const [r, g, b] = [d[i], d[i + 1], d[i + 2]]
    for (let c = 0; c < 3; c++) d[i + c] = m[c * 3] * r + m[c * 3 + 1] * g + m[c * 3 + 2] * b
  }
  ctx.putImageData(pixels, 0, 0)
  return canvas
}
