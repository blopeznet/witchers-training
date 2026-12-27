// Recortes [x, y, ancho, alto] sobre las hojas 1024x1024 de public/assets.
export const SHEETS = {
  main: `${import.meta.env.BASE_URL}assets/sprites/characters_main.png`,
  vfx: `${import.meta.env.BASE_URL}assets/sprites/characters_extra_vfx.png`,
  tiles: `${import.meta.env.BASE_URL}assets/sprites/tiles_and_props.png`,
  ui: `${import.meta.env.BASE_URL}assets/ui/ui_pack.png`,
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
}

// Estilo CSS que estira el recorte hasta llenar el elemento.
export function spriteStyle({ sheet, box: [x, y, w, h] }) {
  return {
    backgroundImage: `url(${SHEETS[sheet]})`,
    backgroundSize: `${(1024 / w) * 100}% ${(1024 / h) * 100}%`,
    backgroundPosition: `${(x / (1024 - w)) * 100}% ${(y / (1024 - h)) * 100}%`,
    backgroundRepeat: 'no-repeat',
    aspectRatio: `${w} / ${h}`,
  }
}
