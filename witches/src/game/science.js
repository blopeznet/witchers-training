// Mundo de Conocimiento del Medio: contenido y sorteo de rondas. Cada texto va como { es, en }.
import { bag } from '../composables/useQuiz'
import { between, shuffle } from './questions'

const t = (es, en) => ({ es, en })
// Filas «dibujo|español|inglés».
const rows = (text) =>
  text.trim().split('\n').map((row) => {
    const [icon, es, en] = row.trim().split('|')
    return { id: en, icon, es, en }
  })
const some = (list, count) => shuffle([...list]).slice(0, count)
const option = (item, extra) => ({ id: item.id, icon: item.icon, label: t(item.es, item.en), ...extra })

// ---- Formatos de ronda ----
// choose: una correcta · multi: todas las correctas · order: tocar en orden
// sort: repartir en cestos · grid: elegir casilla de un mapa

const choose = (say, right, others, count, scene) => ({
  type: 'choose',
  say,
  scene,
  options: shuffle([right, ...some(others.filter((o) => o.id !== right.id), count - 1)].map((o) => option(o))),
  answer: right.id,
})

const multi = (say, good, bad, count) => {
  const hits = some(good, between(2, Math.min(good.length, count - 2)))
  return {
    type: 'multi',
    say,
    options: shuffle([...hits, ...some(bad, count - hits.length)].map((o) => option(o))),
    answer: hits.map((o) => o.id),
  }
}

// steps ya viene en orden; se eligen `count` sin alterarlo.
const order = (say, steps, count, scene) => {
  const kept = some(steps.map((_, i) => i), count).sort((a, b) => a - b).map((i) => steps[i])
  return { type: 'order', say, scene, options: shuffle(kept.map((o) => option(o))), answer: kept.map((o) => o.id) }
}

// bins: [{ id, icon, label }] · items: [{ ..., bin }]
const sort = (say, bins, items, count) => {
  const chosen = some(bins, Math.min(bins.length, 3))
  const pools = chosen.map((b) => shuffle(items.filter((i) => i.bin === b.id)))
  const first = pools.map((p) => p.pop())
  const rest = some(pools.flat(), Math.max(0, count - first.length))
  return {
    type: 'sort',
    say,
    bins: shuffle(chosen.map((b) => option(b))),
    options: shuffle([...first, ...rest].map((o) => option(o, { bin: o.bin }))),
  }
}

// ---- 1. Ruta del río ----
const STOPS = rows(`
⛰️|el nacimiento|the source
🌊|la cascada|the waterfall
🌉|el puente|the bridge
🛶|el embarcadero|the jetty
🏞️|el embalse|the reservoir
⚙️|el molino|the watermill
🌳|la ribera|the riverbank
🏖️|la desembocadura|the river mouth`)

const STOP_CLUES = {
  'the source': t('Aquí nace el río, casi siempre en la montaña.', 'The river is born here, usually in the mountains.'),
  'the waterfall': t('El agua cae de golpe desde lo alto.', 'The water drops suddenly from a height.'),
  'the bridge': t('Sirve para cruzar sin mojarse.', 'You use it to cross without getting wet.'),
  'the jetty': t('Aquí se amarran las barcas.', 'Boats are tied up here.'),
  'the reservoir': t('Una presa guarda aquí el agua para cuando hace falta.', 'A dam stores water here for when it is needed.'),
  'the watermill': t('La corriente mueve su rueda para moler grano.', 'The current turns its wheel to grind grain.'),
  'the riverbank': t('Es la orilla, llena de chopos y sauces.', 'It is the edge of the river, full of poplars and willows.'),
  'the river mouth': t('Aquí el río termina y entra en el mar.', 'Here the river ends and flows into the sea.'),
}

const RIVER_LIFE = rows(`
🐟|trucha|trout
🐸|rana|frog
🦆|pato|duck
🦦|nutria|otter
🐌|caracol de agua|water snail
🦢|cisne|swan`)
const LAND_LIFE = rows(`
🐪|camello|camel
🦁|león|lion
🐧|pingüino|penguin
🦂|escorpión|scorpion
🦒|jirafa|giraffe
🐘|elefante|elephant`)

const COURSE = rows(`
⛰️|Nacimiento|Source
🪨|Curso alto|Upper course
🌾|Curso medio|Middle course
🏘️|Curso bajo|Lower course
🌊|Desembocadura|River mouth`)

// ---- 2. Mapa de reinos ----
const SYMBOLS = rows(`
🏰|castillo|castle
⛪|iglesia|church
🌲|bosque|forest
⛰️|montaña|mountain
🌉|puente|bridge
🏠|pueblo|village
🚉|estación|station
🏥|hospital|hospital
🏫|colegio|school
🌾|cultivos|crops`)

const DIRECTIONS = [
  [0, t('arriba a la izquierda (noroeste)', 'top left (north-west)')],
  [1, t('al norte', 'to the north')],
  [2, t('arriba a la derecha (noreste)', 'top right (north-east)')],
  [3, t('al oeste', 'to the west')],
  [4, t('en el centro', 'in the centre')],
  [5, t('al este', 'to the east')],
  [6, t('abajo a la izquierda (suroeste)', 'bottom left (south-west)')],
  [7, t('al sur', 'to the south')],
  [8, t('abajo a la derecha (sureste)', 'bottom right (south-east)')],
]

const LAND = rows(`
⛰️|montaña|mountain
🏞️|valle|valley
🏜️|llanura|plain
🏝️|isla|island
🌊|mar|sea
🌋|volcán|volcano`)
const LAND_CLUES = {
  mountain: t('Gran elevación del terreno, con cumbre.', 'A large raised land with a peak.'),
  valley: t('Terreno bajo entre montañas, a menudo con un río.', 'Low land between mountains, often with a river.'),
  plain: t('Terreno amplio y casi plano.', 'Wide, almost flat land.'),
  island: t('Tierra rodeada de agua por todas partes.', 'Land with water all around it.'),
  sea: t('Gran masa de agua salada.', 'A large body of salt water.'),
  volcano: t('Montaña que puede expulsar lava.', 'A mountain that can throw out lava.'),
}

function gridRound(level, kind) {
  const places = some(SYMBOLS, level.size)
  const spots = some(DIRECTIONS, places.length)
  const cells = Array(9).fill(null)
  places.forEach((p, i) => (cells[spots[i][0]] = p.icon))
  const at = between(0, places.length - 1)
  const [cell, where] = spots[at]
  const place = places[at]
  if (kind === 'find') {
    return { type: 'grid', say: t(`Toca lo que está ${where.es}.`, `Tap what is ${where.en}.`), cells, answer: cell }
  }
  // put: colocar un símbolo en una casilla vacía.
  const free = shuffle(DIRECTIONS.filter(([i]) => !cells[i]))[0]
  return {
    type: 'grid',
    say: t(`Coloca ${place.icon} (${place.es}) ${free[1].es}.`, `Put the ${place.icon} (${place.en}) ${free[1].en}.`),
    cells,
    answer: free[0],
  }
}

// ---- 3. Cofre del bosque ----
const bin = (id, icon, es, en) => ({ id, icon, es, en })
// dibujo|es|en|clase|dieta|cría (egg/born)
const FAUNA = `
🐺|lobo|wolf|mammal|carn|born
🐻|oso|bear|mammal|omni|born
🦔|erizo|hedgehog|mammal|omni|born
🐿️|ardilla|squirrel|mammal|omni|born
🐇|conejo|rabbit|mammal|herb|born
🦌|ciervo|deer|mammal|herb|born
🐗|jabalí|boar|mammal|omni|born
🦅|águila|eagle|bird|carn|egg
🦉|búho|owl|bird|carn|egg
🕊️|paloma|dove|bird|herb|egg
🦆|pato|duck|bird|omni|egg
🐍|serpiente|snake|reptile|carn|egg
🐢|tortuga de tierra|tortoise|reptile|herb|egg
🦎|lagartija|lizard|reptile|carn|egg
🐸|rana|frog|amphibian|carn|egg
🐟|trucha|trout|fish|carn|egg
🐝|abeja|bee|insect|herb|egg
🦋|mariposa|butterfly|insect|herb|egg
🐞|mariquita|ladybird|insect|carn|egg
🐌|caracol|snail|mollusc|herb|egg
🐙|pulpo|octopus|mollusc|carn|egg`
  .trim()
  .split('\n')
  .map((row) => {
    const [icon, es, en, group, diet, born] = row.split('|')
    const back = ['mammal', 'bird', 'reptile', 'amphibian', 'fish'].includes(group)
    return { id: en, icon, es, en, group, diet, born, spine: back ? 'yes' : 'no' }
  })

const CRITERIA = {
  group: {
    say: t('Guarda cada animal en su grupo.', 'Put each animal in its group.'),
    bins: [
      bin('mammal', '🍼', 'Mamíferos', 'Mammals'),
      bin('bird', '🪶', 'Aves', 'Birds'),
      bin('reptile', '🦎', 'Reptiles', 'Reptiles'),
      bin('insect', '🐜', 'Insectos', 'Insects'),
    ],
  },
  diet: {
    say: t('¿Qué come cada animal?', 'What does each animal eat?'),
    bins: [
      bin('herb', '🌿', 'Herbívoros', 'Herbivores'),
      bin('carn', '🍖', 'Carnívoros', 'Carnivores'),
      bin('omni', '🍽️', 'Omnívoros', 'Omnivores'),
    ],
  },
  spine: {
    say: t('¿Tiene columna vertebral?', 'Does it have a backbone?'),
    bins: [bin('yes', '🦴', 'Vertebrados', 'Vertebrates'), bin('no', '〰️', 'Invertebrados', 'Invertebrates')],
  },
  born: {
    say: t('¿Cómo nacen sus crías?', 'How are its young born?'),
    bins: [bin('egg', '🥚', 'De huevo', 'From eggs'), bin('born', '🤱', 'De su madre', 'Live birth')],
  },
}

// ---- 4. Herbario vivo ----
// dibujo|es|en|porte|hoja (o -)
const PLANTS = `
🌳|encina|holm oak|tree|ever
🌲|pino|pine|tree|ever
🍎|manzano|apple tree|tree|fall
🌰|castaño|chestnut tree|tree|fall
🫒|olivo|olive tree|tree|ever
🌿|romero|rosemary|bush|ever
🪻|lavanda|lavender|bush|ever
🌹|rosal|rose bush|bush|fall
🌾|trigo|wheat|herb|-
🌻|girasol|sunflower|herb|-
🌺|amapola|poppy|herb|-
🌽|maíz|maize|herb|-`
  .trim()
  .split('\n')
  .map((row) => {
    const [icon, es, en, size, leaf] = row.split('|')
    return { id: en, icon, es, en, size, leaf }
  })

const SIZES = [bin('tree', '🌳', 'Árboles', 'Trees'), bin('bush', '🪴', 'Arbustos', 'Bushes'), bin('herb', '🌱', 'Hierbas', 'Grasses and herbs')]
const LEAVES = [bin('ever', '🌲', 'Hoja perenne', 'Evergreen'), bin('fall', '🍂', 'Hoja caduca', 'Deciduous')]

const CROPS = [
  ['🌾', 'trigo', 'wheat', t('Con su harina se hace el pan.', 'Bread is made from its flour.')],
  ['🍇', 'vid', 'grapevine', t('De ella salen las uvas.', 'Grapes grow on it.')],
  ['🫒', 'olivo', 'olive tree', t('De su fruto se saca aceite.', 'Oil is made from its fruit.')],
  ['🌻', 'girasol', 'sunflower', t('Su flor gira buscando el sol cuando es joven.', 'When young, its flower turns to follow the sun.')],
  ['🥔', 'patata', 'potato', t('La parte que comemos crece bajo tierra.', 'The part we eat grows underground.')],
  ['🌽', 'maíz', 'maize', t('Da mazorcas llenas de granos.', 'It gives cobs full of kernels.')],
  ['🍎', 'manzano', 'apple tree', t('Árbol frutal de la sidra.', 'The fruit tree used for cider.')],
  ['🍅', 'tomatera', 'tomato plant', t('Da frutos rojos para la ensalada.', 'It gives red fruit for salads.')],
].map(([icon, es, en, clue]) => ({ id: en, icon, es, en, clue }))

const PARTS = [
  ['🫚', 'raíz', 'root', t('Sujeta la planta y bebe agua del suelo.', 'It holds the plant and drinks water from the soil.')],
  ['🎋', 'tallo', 'stem', t('Sostiene la planta y lleva la savia.', 'It holds the plant up and carries sap.')],
  ['🍃', 'hoja', 'leaf', t('Fabrica el alimento con la luz del sol.', 'It makes food using sunlight.')],
  ['🌸', 'flor', 'flower', t('De ella nacerá el fruto.', 'The fruit will grow from it.')],
  ['🍎', 'fruto', 'fruit', t('Guarda las semillas.', 'It keeps the seeds.')],
  ['🌰', 'semilla', 'seed', t('De ella puede nacer una planta nueva.', 'A new plant can grow from it.')],
].map(([icon, es, en, clue]) => ({ id: en, icon, es, en, clue }))

// ---- 5. Ciclo del agua ----
const CYCLE = rows(`
☀️|Evaporación|Evaporation
☁️|Condensación|Condensation
🌧️|Precipitación|Precipitation
🏞️|Recogida en ríos y mares|Collection in rivers and seas`)
const SCENARIOS = ['🌊⛵', '⛰️🏔️', '🏘️🌳', '🌾🚜', '🏝️🌴', '🌲🏞️']
const STATES = [bin('solid', '🧊', 'Sólido', 'Solid'), bin('liquid', '💧', 'Líquido', 'Liquid'), bin('gas', '♨️', 'Gas', 'Gas')]
const WATERS = [
  ...rows(`
🧊|hielo|ice
❄️|nieve|snow
⛄|muñeco de nieve|snowman
🌨️|granizo|hail`).map((o) => ({ ...o, bin: 'solid' })),
  ...rows(`
🌧️|lluvia|rain
🌊|mar|sea
🚰|agua del grifo|tap water
💦|rocío|dew`).map((o) => ({ ...o, bin: 'liquid' })),
  ...rows(`
♨️|vapor de la olla|steam from the pot
🫖|vapor de la tetera|kettle steam
👕|agua que se evapora de la ropa|water leaving wet clothes`).map((o) => ({ ...o, bin: 'gas' })),
]
const CHANGES = [
  ['❄️', 'solidificación', 'freezing', t('El agua líquida se convierte en hielo.', 'Liquid water turns into ice.')],
  ['🫠', 'fusión', 'melting', t('El hielo se convierte en agua.', 'Ice turns into water.')],
  ['☀️', 'evaporación', 'evaporation', t('El sol convierte el agua en vapor.', 'The sun turns water into vapour.')],
  ['☁️', 'condensación', 'condensation', t('El vapor se enfría y forma gotitas.', 'Vapour cools and forms droplets.')],
].map(([icon, es, en, clue]) => ({ id: en, icon, es, en, clue }))

// ---- 6. Cadenas del valle ----
const CHAINS = [
  '🌿|hierba|grass,🐇|conejo|rabbit,🦊|zorro|fox',
  '🌾|trigo|wheat,🐭|ratón|mouse,🦉|búho|owl',
  '🍃|hojas|leaves,🐛|oruga|caterpillar,🐦|pájaro|small bird,🦅|águila|eagle',
  '🌱|algas|algae,🐌|caracol de agua|water snail,🐟|pez|fish,🦦|nutria|otter',
  '🌸|flor|flower,🦗|saltamontes|grasshopper,🐸|rana|frog,🐍|serpiente|snake',
  '🌿|pasto|pasture,🐑|oveja|sheep,🐺|lobo|wolf',
].map((chain) => rows(chain.replaceAll(',', '\n')))

const ROLES = [bin('make', '☀️', 'Productores', 'Producers'), bin('eat', '🍽️', 'Consumidores', 'Consumers'), bin('rot', '♻️', 'Descomponedores', 'Decomposers')]
const LIVING = [
  ...rows(`
🌿|hierba|grass
🌳|encina|holm oak
🌾|trigo|wheat
🌻|girasol|sunflower`).map((o) => ({ ...o, bin: 'make' })),
  ...rows(`
🐇|conejo|rabbit
🦊|zorro|fox
🦅|águila|eagle
🐺|lobo|wolf
🐸|rana|frog`).map((o) => ({ ...o, bin: 'eat' })),
  ...rows(`
🍄|setas|mushrooms
🪱|lombriz|earthworm
🦠|bacterias|bacteria`).map((o) => ({ ...o, bin: 'rot' })),
]

// ---- 7. Viajeros del tiempo ----
const EPOCHS = rows(`
🔥|Prehistoria|Prehistory
🏛️|Edad Antigua|Ancient times
🏰|Edad Media|Middle Ages
🧭|Edad Moderna|Early modern age
💻|Hoy|Today`)
const epoch = (id, list) => rows(list).map((o) => ({ ...o, bin: id }))
const TRACES = [
  ...epoch('Prehistory', `
🪨|hacha de piedra|stone axe
🦣|mamut pintado en una cueva|cave painting of a mammoth
🦴|aguja de hueso|bone needle
🗿|dolmen|dolmen`),
  ...epoch('Ancient times', `
🚰|acueducto romano|Roman aqueduct
🪙|moneda romana|Roman coin
🏺|ánfora|amphora
📜|rollo de papiro|papyrus scroll`),
  ...epoch('Middle Ages', `
🏰|castillo con almenas|castle with battlements
🛡️|armadura de caballero|knight's armour
⛪|catedral gótica|Gothic cathedral
🪶|libro copiado a pluma|hand-copied book`),
  ...epoch('Early modern age', `
🖨️|primera imprenta|first printing press
⛵|carabela|caravel
🔭|primer telescopio|first telescope`),
  ...epoch('Today', `
📱|móvil|mobile phone
🚀|cohete espacial|space rocket
💡|bombilla LED|LED bulb
🚄|tren de alta velocidad|high-speed train`),
]

// ---- 8. Estaciones del páramo ----
const SEASONS = rows(`
🌸|primavera|spring
☀️|verano|summer
🍂|otoño|autumn
❄️|invierno|winter`)
const sign = (id, list) => rows(list).map((o) => ({ ...o, bin: id }))
const SIGNS = [
  ...sign('spring', `
🌷|brotan las flores|flowers bloom
🐣|nacen los pollitos|chicks hatch
🐦|vuelven las golondrinas|swallows come back
🌱|salen brotes nuevos|new shoots appear`),
  ...sign('summer', `
🌾|se siega el trigo|wheat is harvested
🩳|llevamos ropa fresca|we wear light clothes
🌞|los días son los más largos|days are the longest
🏊|nos bañamos al aire libre|we swim outdoors`),
  ...sign('autumn', `
🍂|caen las hojas|leaves fall
🍇|es la vendimia|grapes are picked
🌰|recogemos castañas|we gather chestnuts
🍄|salen muchas setas|many mushrooms appear`),
  ...sign('winter', `
⛄|puede nevar|it may snow
🧣|llevamos abrigo y bufanda|we wear coats and scarves
🌙|las noches son las más largas|nights are the longest
🦔|el erizo hiberna|the hedgehog hibernates`),
]

const clueRound = (next, list, options, lead = t('', '')) => {
  const right = next()
  return choose(t(`${lead.es}${right.clue.es}`, `${lead.en}${right.clue.en}`), right, list, options)
}

// Un generador por juego: recibe el nivel y devuelve (tipo de ronda) => ronda, sin repetir hasta agotar.
export const ROUNDS = {
  route(level) {
    const stop = bag(STOPS)
    return (kind) => {
      if (kind === 'life') return multi(t('¿Quién vive en el río? Toca todos.', 'Who lives in the river? Tap them all.'), RIVER_LIFE, LAND_LIFE, level.options + 2)
      if (kind === 'course') return order(t('Baja por el río: ordena el recorrido.', 'Go down the river: put the journey in order.'), COURSE, level.steps)
      const right = stop()
      const scene = some(STOPS.filter((s) => s !== right), 2).map((s) => s.icon).join(' 〰️ ')
      return choose(STOP_CLUES[right.id], right, STOPS, level.options, `🛶 〰️ ${scene} 〰️ ❓`)
    }
  },
  atlas(level) {
    const land = bag(LAND.map((l) => ({ ...l, clue: LAND_CLUES[l.id] })))
    const symbol = bag(SYMBOLS)
    return (kind) => {
      if (kind === 'land') return clueRound(land, LAND, level.options)
      if (kind === 'symbol') {
        const right = symbol()
        const round = choose(t(`¿Qué símbolo marca: ${right.es}?`, `Which symbol marks the ${right.en}?`), right, SYMBOLS, level.options)
        round.options.forEach((o) => (o.label = null))
        return round
      }
      return gridRound(level, kind)
    }
  },
  fauna(level) {
    return (kind) => {
      const { say, bins } = CRITERIA[kind]
      return sort(say, bins, FAUNA.map((a) => ({ ...a, bin: a[kind] })), level.items)
    }
  },
  herbarium(level) {
    const crop = bag(CROPS)
    const part = bag(PARTS)
    return (kind) => {
      if (kind === 'size') return sort(t('Ordena el herbario: árbol, arbusto o hierba.', 'Sort the plants: tree, bush or herb.'), SIZES, PLANTS.map((p) => ({ ...p, bin: p.size })), level.items)
      if (kind === 'leaf') return sort(t('¿Se le caen las hojas en otoño?', 'Does it lose its leaves in autumn?'), LEAVES, PLANTS.filter((p) => p.leaf !== '-').map((p) => ({ ...p, bin: p.leaf })), level.items)
      if (kind === 'part') return clueRound(part, PARTS, level.options, t('Parte de la planta: ', 'Part of the plant: '))
      return clueRound(crop, CROPS, level.options)
    }
  },
  water(level) {
    const change = bag(CHANGES)
    const scenery = bag(SCENARIOS)
    return (kind) => {
      if (kind === 'change') return clueRound(change, CHANGES, level.options)
      if (kind === 'state') return sort(t('¿Sólido, líquido o gas?', 'Solid, liquid or gas?'), STATES, WATERS, level.items)
      // El ciclo no tiene principio: cada vez se empieza por una etapa distinta.
      const from = between(0, CYCLE.length - 1)
      const turned = [...CYCLE.slice(from), ...CYCLE.slice(0, from)]
      return {
        type: 'order',
        say: t(`Ordena el ciclo empezando por: ${turned[0].es}.`, `Order the cycle starting with: ${turned[0].en}.`),
        scene: scenery(),
        options: shuffle(turned.map((o) => option(o))),
        answer: turned.map((o) => o.id),
      }
    }
  },
  chains(level) {
    const chain = bag(CHAINS)
    return (kind) => {
      if (kind === 'role') return sort(t('¿Qué papel tiene cada ser vivo?', 'What role does each living thing play?'), ROLES, LIVING, level.items)
      const links = chain()
      if (kind === 'eats') {
        const at = between(1, links.length - 1)
        const food = links[at - 1]
        // Distractores de otro papel, para que solo uno encaje.
        const role = at === 1 ? 'make' : 'eat'
        const others = LIVING.filter((o) => o.bin !== role && o.id !== 'earthworm' && !links.some((l) => l.id === o.id))
        return choose(
          t(`En esta cadena, ¿qué come ${links[at].icon} (${links[at].es})?`, `In this chain, what does the ${links[at].icon} (${links[at].en}) eat?`),
          food,
          others,
          level.options,
          links.map((l, i) => (i === at - 1 ? '❓' : l.icon)).join(' ➜ '),
        )
      }
      return order(t('Forma la cadena: empieza por quien fabrica su alimento.', 'Build the chain: start with the one that makes its own food.'), links, links.length)
    }
  },
  time(level) {
    const trace = bag(TRACES)
    return (kind) => {
      if (kind === 'line') return order(t('Ordena las épocas, de la más antigua a hoy.', 'Order the ages, from the oldest to today.'), EPOCHS, level.steps)
      if (kind === 'sort') return sort(t('Devuelve cada huella a su época.', 'Return each clue to its age.'), EPOCHS, TRACES, level.items)
      const found = trace()
      const right = EPOCHS.find((e) => e.id === found.bin)
      return choose(t(`¿De qué época es: ${found.es}?`, `Which age is this from: ${found.en}?`), right, EPOCHS, level.options, found.icon)
    }
  },
  seasons(level) {
    const season = bag(SEASONS)
    const clue = bag(SIGNS)
    return (kind) => {
      if (kind === 'sort') return sort(t('Reparte cada cambio en su estación.', 'Put each change in its season.'), SEASONS, SIGNS, level.items)
      if (kind === 'which') {
        const found = clue()
        const right = SEASONS.find((s) => s.id === found.bin)
        return choose(t(`En el páramo ${found.es}. ¿Qué estación es?`, `On the moor ${found.en}. Which season is it?`), right, SEASONS, 4, found.icon)
      }
      const now = season()
      return multi(
        t(`Ha llegado: ${now.es}. Toca todo lo que pasa ahora.`, `It is ${now.en}. Tap everything that happens now.`),
        SIGNS.filter((s) => s.bin === now.id),
        SIGNS.filter((s) => s.bin !== now.id),
        level.options + 2,
      )
    }
  },
}

export const variant = (level, mode) => {
  const next = ROUNDS[mode](level)
  const kind = bag(level.kinds)
  return () => next(kind())
}
