// Catálogo de pegatinas y reglas para ganarlas. Los nombres y pistas están en i18n.js.
import { progress, unlockSticker } from './progress'
import { pick } from './questions'

const sticker = (id, category, ...box) => ({ id, category, sprite: { sheet: 'stickers', box } })

// La misma lámina con el tono girado (grados); el borde blanco no cambia.
const tint = (id, from, hue) => ({ id, category: from.category, sprite: { ...from.sprite, hue } })

const DRAWN = [
  sticker('hatPink', 'hats', 37, 41, 202, 163),
  sticker('hatNight', 'hats', 278, 41, 207, 158),
  sticker('hatFlowers', 'hats', 532, 41, 207, 169),
  sticker('hatMint', 'hats', 780, 43, 207, 157),
  sticker('hatStripes', 'hats', 44, 826, 196, 157),
  sticker('hatEars', 'hats', 303, 846, 165, 132),
  sticker('wandStar', 'wands', 202, 191, 112, 159),
  sticker('wandHeart', 'wands', 459, 200, 119, 151),
  sticker('wandMoon', 'wands', 201, 460, 111, 152),
  sticker('wandFlower', 'wands', 462, 461, 116, 150),
  sticker('wandGalaxy', 'wands', 714, 466, 113, 144),
  sticker('bunnyGold', 'bunnies', 327, 540, 115, 205),
  sticker('bunnyCrown', 'bunnies', 45, 302, 158, 181),
  sticker('bunnyRose', 'bunnies', 325, 274, 114, 204),
  sticker('bunnyScarf', 'bunnies', 579, 273, 123, 210),
  sticker('bunnySnow', 'bunnies', 572, 541, 128, 206),
  sticker('bunnyViolet', 'bunnies', 73, 539, 123, 208),
  sticker('bunnySleepy', 'bunnies', 836, 597, 144, 128),
  sticker('fairyPink', 'fairies', 695, 206, 138, 143),
  sticker('fairyTeal', 'fairies', 205, 728, 136, 161),
  sticker('fairyViolet', 'fairies', 454, 739, 120, 130),
]

const drawn = (id) => DRAWN.find((s) => s.id === id)

// 8 por tipo: las que faltan son versiones teñidas.
export const STICKERS = [
  ...DRAWN,
  tint('hatRuby', drawn('hatMint'), 200),
  tint('hatSun', drawn('hatNight'), 160),
  tint('wandMint', drawn('wandHeart'), 160),
  tint('wandSun', drawn('wandMoon'), 100),
  tint('wandRose', drawn('wandGalaxy'), 110),
  tint('bunnyLime', drawn('bunnyRose'), 100),
  tint('fairyMint', drawn('fairyPink'), 140),
  tint('fairyGold', drawn('fairyPink'), 60),
  tint('fairySky', drawn('fairyViolet'), 300),
  tint('fairyCoral', drawn('fairyViolet'), 100),
  tint('fairyRose', drawn('fairyTeal'), 160),
]

export const findSticker = (id) => STICKERS.find((s) => s.id === id)

// Pegatina temática de cada reino.
const REALM = {
  forest: 'fairyTeal',
  candy: 'hatPink',
  sea: 'wandHeart',
  crystal: 'bunnySnow',
  clouds: 'fairyViolet',
  swamp: 'hatMint',
  desert: 'wandStar',
  library: 'hatNight',
  volcano: 'bunnyCrown',
  clocks: 'wandMoon',
  rainbow: 'fairyPink',
}

// Entrega una al azar de las que falten (de una categoría, o de todas).
function surprise(category) {
  const left = STICKERS.filter(
    (s) => !progress.stickers.includes(s.id) && (!category || s.category === category),
  )
  if (!left.length) return null
  const { id } = pick(left)
  unlockSticker(id)
  return id
}

// Se llama al superar un nivel, antes de guardar la marca. Devuelve las pegatinas nuevas.
export function rewards(mode, level, result) {
  const won = []
  const perfect = result.stars === 3
  const firstTime = !progress.modes[mode].records[level.number - 1]
  const today = new Date().toLocaleDateString('en-CA')

  if (mode === 'towers') {
    if (perfect) won.push(surprise('hats'))
    if (result.bestCombo >= 5 && unlockSticker('bunnyGold')) won.push('bunnyGold')
  } else if (mode === 'bridge') {
    if (perfect) won.push(surprise('fairies'))
  } else if (mode === 'cauldron') {
    if (perfect) won.push(surprise('wands'))
  } else if (mode === 'chest') {
    // Nivel nuevo, o primer cofre del día.
    if (firstTime || progress.chestDay !== today) won.push(surprise())
    progress.chestDay = today
  } else {
    won.push(surprise())
  }

  if (perfect && !progress.realms.includes(level.id)) {
    progress.realms.push(level.id)
    const themed = REALM[level.id]
    won.push(unlockSticker(themed) ? themed : surprise())
  }
  return won.filter(Boolean)
}
