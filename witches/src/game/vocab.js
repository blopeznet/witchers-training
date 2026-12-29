// Contenido del Mundo del Inglés. Cada entrada: [inglés, español, dibujo].
const words = (text) =>
  text.split('|').map((entry) => {
    const [en, es, icon] = entry.split(',')
    return { en, es, icon }
  })

export const FOOD = words(
  'tea,té,🫖|milk,leche,🥛|cake,tarta,🍰|biscuit,galleta,🍪|apple,manzana,🍎|banana,plátano,🍌|bread,pan,🍞|cheese,queso,🧀|egg,huevo,🥚|honey,miel,🍯|lemon,limón,🍋|strawberry,fresa,🍓|juice,zumo,🧃|sandwich,sándwich,🥪|carrot,zanahoria,🥕|cup,taza,☕|spoon,cuchara,🥄|candle,vela,🕯️',
)

export const NUMBERS = ['one', 'two', 'three']

export const PLACES = [
  ['park', 'parque', '🌳', 'You can play on the swings here.'],
  ['library', 'biblioteca', '📚', 'You can borrow books here.'],
  ['bakery', 'panadería', '🥐', 'You can buy bread here.'],
  ['school', 'colegio', '🏫', 'Children learn with a teacher here.'],
  ['hospital', 'hospital', '🏥', 'Doctors work here.'],
  ['zoo', 'zoo', '🦁', 'You can see a lion here.'],
  ['beach', 'playa', '🏖️', 'You can swim in the sea here.'],
  ['cinema', 'cine', '🎬', 'You can watch a film here.'],
  ['farm', 'granja', '🐄', 'Cows and sheep live here.'],
  ['castle', 'castillo', '🏰', 'A king or a queen lives here.'],
  ['station', 'estación', '🚉', 'You can catch a train here.'],
  ['shop', 'tienda', '🛍️', 'You can buy toys here.'],
].map(([en, es, icon, clue]) => ({ en, es, icon, clue }))

export const DECKS = [
  words('cat,gato,🐱|dog,perro,🐶|frog,rana,🐸|owl,búho,🦉|fish,pez,🐟|horse,caballo,🐴|pig,cerdo,🐷|duck,pato,🦆|mouse,ratón,🐭|bear,oso,🐻'),
  words('sun,sol,☀️|moon,luna,🌙|star,estrella,⭐|tree,árbol,🌳|flower,flor,🌸|rain,lluvia,🌧️|snow,nieve,❄️|fire,fuego,🔥|leaf,hoja,🍃|rainbow,arcoíris,🌈'),
  words('book,libro,📕|pencil,lápiz,✏️|chair,silla,🪑|bed,cama,🛏️|door,puerta,🚪|clock,reloj,🕰️|key,llave,🔑|bag,mochila,🎒|scissors,tijeras,✂️|lamp,lámpara,💡'),
  words('car,coche,🚗|bus,autobús,🚌|train,tren,🚆|boat,barco,⛵|plane,avión,✈️|bike,bicicleta,🚲|rocket,cohete,🚀|tractor,tractor,🚜'),
  words('eye,ojo,👁️|ear,oreja,👂|nose,nariz,👃|mouth,boca,👄|hand,mano,✋|foot,pie,🦶|tooth,diente,🦷|leg,pierna,🦵'),
  FOOD,
]

export const WEATHER = {
  sunny: { es: 'soleado', icon: '☀️', wear: ['sunglasses', 'cap'] },
  rainy: { es: 'lluvioso', icon: '🌧️', wear: ['umbrella', 'raincoat', 'boots'] },
  cold: { es: 'frío', icon: '🥶', wear: ['coat', 'scarf', 'gloves', 'jumper'] },
  hot: { es: 'calor', icon: '🥵', wear: ['shorts', 't-shirt', 'sandals', 'swimsuit'] },
}

// Tiempos que pueden darse a la vez.
export const MIXES = [['cold', 'rainy'], ['cold', 'sunny'], ['hot', 'sunny'], ['rainy', 'hot']]

export const CLOTHES = words(
  'sunglasses,gafas de sol,🕶️|cap,gorra,🧢|umbrella,paraguas,☂️|raincoat,chubasquero,🧥|boots,botas,🥾|coat,abrigo,🧥|scarf,bufanda,🧣|gloves,guantes,🧤|jumper,jersey,👕|shorts,pantalón corto,🩳|t-shirt,camiseta,👕|sandals,sandalias,👡|swimsuit,bañador,🩱',
)

// Frases con hueco (___): nivel|frase|respuesta|palabras falsas, que nunca encajan|traducción.
export const SENTENCES = `
1|A ___ says meow.|cat|dog cow duck frog pig|Un gato dice miau.
1|A ___ says woof.|dog|cat cow duck frog pig|Un perro dice guau.
1|The sun is ___.|yellow|blue green pink black purple|El sol es amarillo.
1|Grass is ___.|green|blue pink red purple white|La hierba es verde.
1|Snow is ___.|white|black red green pink blue|La nieve es blanca.
1|A fish can ___.|swim|read sing run fly write|Un pez sabe nadar.
1|A bird can ___.|fly|read write cook paint drive|Un pájaro sabe volar.
1|I sleep in my ___.|bed|book spoon hat ball door|Duermo en mi cama.
2|I ___ eight years old.|am|is are be has|Tengo ocho años.
2|She ___ my sister.|is|am are be have|Ella es mi hermana.
2|They ___ happy today.|are|am is be has|Hoy están contentas.
2|A rug is ___ my feet.|under|at of from to|Hay una alfombra debajo de mis pies.
2|I wear a ___ on my head.|hat|shoe sock glove boot|Llevo un sombrero en la cabeza.
2|At night I ___ in bed.|sleep|swim drive cook fly|Por la noche duermo en la cama.
2|You can ___ a book.|read|drink swim sleep fly|Puedes leer un libro.
2|The clock is ___ the wall.|on|at of to from|El reloj está en la pared.
3|Dawn ___ chocolate cake.|likes|like liking to do|A Dawn le gusta la tarta de chocolate.
3|The bunny ___ long ears.|has|have is are do|El conejo tiene las orejas largas.
3|Hellen ___ to school by bus.|goes|go going gone are|Hellen va al cole en autobús.
3|I brush my teeth ___ a toothbrush.|with|on at under of|Me lavo los dientes con un cepillo.
3|We ___ going to the park.|are|is am be has|Vamos al parque.
3|My birthday is ___ May.|in|on at of to|Mi cumpleaños es en mayo.
3|Frogs can ___ very high.|jump|read sing write cook|Las ranas saltan muy alto.
3|I ___ breakfast at eight.|have|has having am is|Desayuno a las ocho.
`
  .trim()
  .split('\n')
  .map((row) => {
    const [tier, text, answer, wrong, es] = row.split('|')
    return { tier: Number(tier), text, answer, wrong: wrong.split(' '), es }
  })

export const PHONICS = {
  sh: words('ship,barco,🚢|fish,pez,🐟|sheep,oveja,🐑|shoe,zapato,👟|shell,concha,🐚|shark,tiburón,🦈'),
  ch: words('cheese,queso,🧀|chair,silla,🪑|chick,pollito,🐤|cherry,cereza,🍒|church,iglesia,⛪|peach,melocotón,🍑'),
  th: words('three,tres,3️⃣|tooth,diente,🦷|bath,bañera,🛁|thumb,pulgar,👍|mouth,boca,👄|path,camino,🛤️'),
  ee: words('bee,abeja,🐝|tree,árbol,🌳|sheep,oveja,🐑|feet,pies,🦶|queen,reina,👸|three,tres,3️⃣'),
  oo: words('moon,luna,🌙|book,libro,📕|spoon,cuchara,🥄|boot,bota,🥾|zoo,zoo,🦁|broom,escoba,🧹'),
  ai: words('rain,lluvia,🌧️|train,tren,🚆|snail,caracol,🐌|tail,cola,🐕|nail,clavo,📌|mail,correo,📬'),
}

// g: m | f · age: cuanto mayor, más alto en la torre.
export const FAMILY = [
  ['grandma', 'abuela', '👵', "My mum's mum is my ___."],
  ['grandpa', 'abuelo', '👴', "My dad's dad is my ___."],
  ['mum', 'mamá', '👩', "My dad's wife is my ___."],
  ['dad', 'papá', '👨', "My mum's husband is my ___."],
  ['sister', 'hermana', '👧', "My mum's daughter is my ___."],
  ['brother', 'hermano', '👦', "My dad's son is my ___."],
  ['aunt', 'tía', '👱‍♀️', "My mum's sister is my ___."],
  ['uncle', 'tío', '🧔', "My dad's brother is my ___."],
  ['cousin', 'prima o primo', '🧒', "My aunt's child is my ___."],
  ['baby', 'bebé', '👶', 'The smallest one in the family is the ___.'],
].map(([en, es, icon, clue]) => ({ en, es, icon, clue }))

export const NAMES = ['Lily', 'Tom', 'Rose', 'Ben', 'Amy', 'Jack', 'Ruby', 'Leo', 'Poppy', 'Max']

export const COLOURS = [
  ['red', 'rojo', '#c0392b'],
  ['blue', 'azul', '#2867b2'],
  ['green', 'verde', '#2e7d46'],
  ['yellow', 'amarillo', '#c99700'],
  ['pink', 'rosa', '#d6568f'],
  ['purple', 'morado', '#7546a8'],
].map(([en, es, hex]) => ({ en, es, hex, icon: '●' }))

export const ACTIONS = words(
  'jump,salta,🤸|clap,da palmas,👏|sleep,duerme,😴|run,corre,🏃|dance,baila,💃|sing,canta,🎤|wave,saluda,👋|read,lee,📖',
)
