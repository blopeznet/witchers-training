// Catálogo de pegatinas y reglas para ganarlas. Los nombres y pistas están en i18n.js.
import { subjectOf } from './levels'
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

const on = (sheet, id, category, ...box) => ({ id, category, sprite: { sheet, box } })

const NATURE = [
  on('nature', 'wolf', 'animals', 34, 122, 123, 152),
  on('nature', 'bear', 'animals', 168, 136, 114, 133),
  on('nature', 'stork', 'animals', 279, 121, 116, 151),
  on('nature', 'hedgehog', 'animals', 406, 156, 110, 112),
  on('nature', 'squirrel', 'animals', 527, 147, 112, 122),
  on('nature', 'owl', 'animals', 652, 136, 97, 137),
  on('nature', 'boar', 'animals', 759, 163, 117, 105),
  on('nature', 'hare', 'animals', 885, 122, 103, 147),
  on('nature', 'eagle', 'critters', 34, 352, 122, 137),
  on('nature', 'swallow', 'critters', 169, 353, 110, 132),
  on('nature', 'frog', 'critters', 284, 387, 115, 96),
  on('nature', 'butterfly', 'critters', 401, 374, 121, 105),
  on('nature', 'bee', 'critters', 529, 367, 107, 114),
  on('nature', 'ladybird', 'critters', 644, 377, 109, 108),
  on('nature', 'trout', 'critters', 763, 363, 106, 124),
  on('nature', 'snail', 'critters', 883, 372, 106, 105),
  on('nature', 'oak', 'plants', 31, 575, 135, 137),
  on('nature', 'pine', 'plants', 172, 567, 109, 145),
  on('nature', 'wheat', 'plants', 290, 568, 103, 146),
  on('nature', 'grapes', 'plants', 405, 580, 111, 132),
  on('nature', 'sunflower', 'plants', 530, 569, 102, 145),
  on('nature', 'poppy', 'plants', 649, 579, 98, 135),
  on('nature', 'lavender', 'plants', 764, 568, 98, 147),
  on('nature', 'toadstool', 'plants', 882, 585, 104, 126),
  on('nature', 'castle', 'places', 35, 790, 123, 135),
  on('nature', 'aqueduct', 'places', 167, 812, 116, 113),
  on('nature', 'cathedral', 'places', 296, 785, 95, 140),
  on('nature', 'stoneBridge', 'places', 404, 836, 116, 89),
  on('nature', 'windmill', 'places', 530, 792, 101, 133),
  on('nature', 'river', 'places', 644, 796, 107, 129),
  on('nature', 'jug', 'places', 770, 799, 85, 126),
  on('nature', 'notebook', 'places', 875, 799, 118, 126),
]

const ENGLISH = [
  on('english', 'teacup', 'teatime', 40, 46, 212, 240),
  on('english', 'teapot', 'teatime', 276, 45, 161, 145),
  on('english', 'lemonTea', 'teatime', 584, 844, 158, 139),
  on('english', 'watch', 'teatime', 47, 382, 231, 229),
  on('english', 'spellbook', 'teatime', 303, 434, 237, 230),
  on('english', 'tartanHat', 'teatime', 552, 348, 257, 198),
  on('english', 'robin', 'teatime', 561, 578, 218, 210),
  on('english', 'bus', 'london', 433, 97, 330, 240),
  on('english', 'umbrella', 'london', 744, 50, 241, 272),
  on('english', 'crown', 'london', 252, 223, 186, 182),
  on('english', 'bigben', 'london', 838, 312, 131, 343),
  on('english', 'satchel', 'london', 46, 663, 276, 317),
  on('english', 'lamppost', 'london', 424, 687, 144, 297),
  on('english', 'guardBunny', 'london', 776, 697, 212, 287),
]

// Medio tiene álbum propio: mismas ilustraciones de la naturaleza, pero se ganan aparte.
const FIELD = { animals: 'fauna', critters: 'wildlife', plants: 'flora', places: 'heritage' }
const SCIENCE = NATURE.map((s) => ({ ...s, id: `sci-${s.id}`, name: s.id, category: FIELD[s.category] }))

export const CATEGORIES = {
  math: ['hats', 'wands', 'bunnies', 'fairies', 'animals', 'critters', 'plants', 'places'],
  english: ['teatime', 'london'],
  science: ['fauna', 'wildlife', 'flora', 'heritage'],
}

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
  ...NATURE,
  ...ENGLISH,
  ...SCIENCE,
]

export const stickersOf = (subject) => STICKERS.filter((s) => CATEGORIES[subject].includes(s.category))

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
  redrocks: 'oak',
  aqueduct: 'aqueduct',
  canyon: 'eagle',
  river: 'trout',
  castle: 'castle',
  village: 'teacup',
  bigben: 'bigben',
  london: 'bus',
  garden: 'robin',
  cloudshire: 'umbrella',
  gorge: 'sci-river',
  meadow: 'sci-windmill',
  cliffs: 'sci-eagle',
  oakwood: 'sci-oak',
  pond: 'sci-frog',
  peaks: 'sci-wolf',
  keep: 'sci-castle',
  shore: 'sci-trout',
}

// Entrega una al azar de las que falten: de una categoría o de una asignatura.
function surprise(from = 'math') {
  const pool = CATEGORIES[from] ? stickersOf(from) : STICKERS.filter((s) => s.category === from)
  const left = pool.filter((s) => !progress.stickers.includes(s.id))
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

  const subject = subjectOf(mode)

  if (subject !== 'math') {
    won.push(surprise(subject))
  } else if (mode === 'towers') {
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
    won.push(unlockSticker(themed) ? themed : surprise(subject))
  }
  return won.filter(Boolean)
}
