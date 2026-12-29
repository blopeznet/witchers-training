// Ambiente animado de cada mundo, dibujado solo con formas del lienzo.
// Cada escena devuelve { back, front }: detrás y delante de la torre.
const TAU = Math.PI * 2

const rand = (min, max) => min + Math.random() * (max - min)
// Resto siempre positivo, para que lo que sale por un lado vuelva por el otro.
const wrap = (value, size) => ((value % size) + size) % size

// Posiciones relativas (0..1) para que aguanten cualquier tamaño de lienzo.
const scatter = (count) =>
  Array.from({ length: Math.ceil(count / 2) }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: rand(0.4, 1),
    phase: rand(0, TAU),
    speed: rand(0.5, 1.5),
  }))

function disc(ctx, x, y, radius, color, alpha = 1) {
  ctx.globalAlpha = alpha
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, TAU)
  ctx.fill()
  ctx.globalAlpha = 1
}

function oval(ctx, x, y, rx, ry, angle, color, alpha = 1) {
  ctx.globalAlpha = alpha
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, angle, 0, TAU)
  ctx.fill()
  ctx.globalAlpha = 1
}

// Cosas que caen (speed > 0) o suben (speed < 0) meciéndose.
function drift(items, now, w, h, speed, sway, paint) {
  for (const p of items) {
    const y = wrap(p.y * (h + 60) + (now / 1000) * speed * p.speed, h + 60) - 30
    const x = p.x * w + Math.sin((now / 1100) * p.speed + p.phase) * sway
    paint(p, x, y)
  }
}

function fireflies(glow, items, now, w, h, color) {
  for (const f of items) {
    const x = f.x * w + Math.sin((now / 1600) * f.speed + f.phase) * 30
    const y = f.y * h + Math.cos((now / 2100) * f.speed + f.phase) * 22
    glow(x, y, 6 + f.r * 6, color, 0.55 + Math.sin((now / 300) * f.speed + f.phase) * 0.45)
  }
}

function twinkles(ctx, items, now, w, h, color) {
  for (const s of items) {
    const alpha = 0.5 + Math.sin((now / 400) * s.speed + s.phase) * 0.5
    const x = s.x * w
    const y = s.y * h
    const size = 2 + s.r * 5
    ctx.globalAlpha = alpha
    ctx.fillStyle = color
    ctx.fillRect(x - size, y - 1, size * 2, 2)
    ctx.fillRect(x - 1, y - size, 2, size * 2)
  }
  ctx.globalAlpha = 1
}

function shootingStar(ctx, now, w, h, period, offset) {
  const t = wrap(now + offset, period) / 700
  if (t > 1) return
  const x = w * 0.9 - t * w * 0.8 - (offset % 90)
  const y = h * 0.06 + t * h * 0.22 + (offset % 130)
  const tail = ctx.createLinearGradient(x, y, x + 90, y - 26)
  tail.addColorStop(0, '#ffffff')
  tail.addColorStop(1, '#ffffff00')
  ctx.strokeStyle = tail
  ctx.lineWidth = 3
  ctx.globalAlpha = 1 - t * t
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x + 90, y - 26)
  ctx.stroke()
  ctx.globalAlpha = 1
}

// Cortinas onduladas de luz.
function aurora(ctx, now, w, h, colors) {
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  colors.forEach((color, i) => {
    const base = h * (0.06 + i * 0.05)
    // Se desvanece por arriba y por abajo para que no se vean bordes.
    const fade = ctx.createLinearGradient(0, base - 30, 0, base + 135)
    fade.addColorStop(0, `${color}00`)
    fade.addColorStop(0.4, `${color}55`)
    fade.addColorStop(1, `${color}00`)
    ctx.fillStyle = fade
    ctx.beginPath()
    for (let x = 0; x <= w + 12; x += 12) {
      ctx.lineTo(x, base + Math.sin(x / 70 + now / 1300 + i * 2) * 30)
    }
    for (let x = w + 12; x >= 0; x -= 12) {
      ctx.lineTo(x, base + 80 + Math.sin(x / 55 - now / 900 + i) * 40)
    }
    ctx.fill()
  })
  ctx.restore()
}

// Bandas de niebla o nubes que cruzan despacio.
function puffs(ctx, items, now, w, h, color, alpha, speed, top, span) {
  for (const c of items) {
    const x = wrap(c.x * (w + 300) + (now / 1000) * speed * c.speed, w + 300) - 150
    const y = h * (top + c.y * span)
    const size = 22 + c.r * 34
    for (const [dx, dy, s] of [[0, 0, 1], [-1.1, 0.3, 0.7], [1.1, 0.3, 0.75], [0.4, -0.45, 0.65]]) {
      disc(ctx, x + dx * size, y + dy * size, size * s, color, alpha)
    }
  }
}

function rays(ctx, now, w, h, color, count = 4) {
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  const gradient = ctx.createLinearGradient(0, 0, 0, h)
  gradient.addColorStop(0, `${color}40`)
  gradient.addColorStop(1, `${color}00`)
  ctx.fillStyle = gradient
  for (let i = 0; i < count; i++) {
    const top = w * (0.15 + i * (0.7 / (count - 1)))
    const sway = Math.sin(now / 2200 + i * 1.7) * w * 0.12
    ctx.globalAlpha = 0.5 + Math.sin(now / 900 + i * 2) * 0.3
    ctx.beginPath()
    ctx.moveTo(top - 12, 0)
    ctx.lineTo(top + 12, 0)
    ctx.lineTo(top + sway + 70, h)
    ctx.lineTo(top + sway - 70, h)
    ctx.fill()
  }
  ctx.restore()
}

const SCENES = {
  // Rayos de sol, hojas que caen y luciérnagas.
  forest(glow) {
    const leaves = scatter(22)
    const flies = scatter(20)
    return {
      back: (ctx, now, w, h) => rays(ctx, now, w, h, '#fff2b8'),
      front(ctx, now, w, h) {
        drift(leaves, now, w, h, 38, 34, (p, x, y) => {
          oval(ctx, x, y, 4 + p.r * 5, 2 + p.r * 2, now / 500 + p.phase, p.r > 0.7 ? '#d9a62e' : '#4f9a3a', 0.9)
        })
        fireflies(glow, flies, now, w, h, '#e8ff8a')
      },
    }
  },

  // Lluvia de fideos de azúcar y piruletas que giran.
  candy() {
    const sprinkles = scatter(70)
    const colors = ['#ff5d8f', '#ffd23f', '#3ec1d3', '#9b5de5', '#7bd389']
    const lollies = scatter(5)
    return {
      back(ctx, now, w, h) {
        lollies.forEach((l, i) => {
          const x = w * (0.1 + i * 0.2)
          const y = h * (0.12 + l.y * 0.3) + Math.sin(now / 700 + l.phase) * 14
          const radius = 18 + l.r * 14
          disc(ctx, x, y, radius, '#ffffff', 0.85)
          ctx.strokeStyle = colors[i]
          ctx.lineWidth = 5
          ctx.beginPath()
          for (let a = 0; a < TAU * 3; a += 0.3) {
            const d = (a / (TAU * 3)) * radius
            ctx.lineTo(x + Math.cos(a + now / 500) * d, y + Math.sin(a + now / 500) * d)
          }
          ctx.stroke()
        })
      },
      front(ctx, now, w, h) {
        drift(sprinkles, now, w, h, 75, 12, (p, x, y) => {
          ctx.save()
          ctx.translate(x, y)
          ctx.rotate(now / 300 + p.phase)
          ctx.fillStyle = colors[Math.floor(p.phase * 7) % colors.length]
          ctx.fillRect(-6, -2, 12, 4)
          ctx.restore()
        })
      },
    }
  },

  // Luz bajo el agua, bancos de peces y burbujas.
  sea() {
    const bubbles = scatter(34)
    const fish = scatter(12)
    return {
      back(ctx, now, w, h) {
        rays(ctx, now, w, h, '#c8fbff', 5)
        fish.forEach((f, i) => {
          const dir = i % 2 ? 1 : -1
          const x = wrap(f.x * (w + 120) + dir * (now / 1000) * 34 * f.speed, w + 120) - 60
          const y = h * (0.15 + f.y * 0.55) + Math.sin(now / 500 + f.phase) * 8
          const size = 7 + f.r * 9
          const color = ['#ffb347', '#ff7aa2', '#ffe45e'][i % 3]
          oval(ctx, x, y, size, size * 0.55, 0, color, 0.85)
          const wag = Math.sin(now / 120 + f.phase) * 3
          ctx.fillStyle = color
          ctx.beginPath()
          ctx.moveTo(x - dir * size * 0.8, y)
          ctx.lineTo(x - dir * size * 1.7, y - size * 0.6 + wag)
          ctx.lineTo(x - dir * size * 1.7, y + size * 0.6 + wag)
          ctx.fill()
          disc(ctx, x + dir * size * 0.5, y - 2, 1.8, '#1b1b3a')
        })
      },
      front(ctx, now, w, h) {
        drift(bubbles, now, w, h, -55, 14, (p, x, y) => {
          const radius = 3 + p.r * 9
          ctx.strokeStyle = '#e8ffff'
          ctx.lineWidth = 1.5
          ctx.globalAlpha = 0.75
          ctx.beginPath()
          ctx.arc(x, y, radius, 0, TAU)
          ctx.stroke()
          disc(ctx, x - radius * 0.35, y - radius * 0.35, radius * 0.22, '#ffffff', 0.9)
        })
      },
    }
  },

  // Aurora boreal, destellos en los cristales y nieve.
  crystal(glow) {
    const snow = scatter(90)
    const shine = scatter(18)
    return {
      back(ctx, now, w, h) {
        aurora(ctx, now, w, h, ['#5dffb0', '#8a7dff', '#56d8ff'])
        for (const s of shine) {
          const flash = Math.max(0, Math.sin((now / 600) * s.speed + s.phase)) ** 6
          glow(s.x * w, h * (0.35 + s.y * 0.55), 24, '#e6c8ff', flash)
        }
      },
      front(ctx, now, w, h) {
        drift(snow, now, w, h, 45, 22, (p, x, y) => disc(ctx, x, y, 1 + p.r * 3, '#ffffff', 0.85))
      },
    }
  },

  // Nubes que pasan, pájaros y brisa.
  clouds() {
    const far = scatter(6)
    const near = scatter(3)
    const birds = scatter(7)
    const breeze = scatter(9)
    return {
      back(ctx, now, w, h) {
        puffs(ctx, far, now, w, h, '#ffffff', 0.22, 14, 0.08, 0.4)
        ctx.strokeStyle = '#6b4a7a'
        ctx.lineWidth = 2
        for (const b of birds) {
          const x = wrap(b.x * (w + 80) + (now / 1000) * 45 * b.speed, w + 80) - 40
          const y = h * (0.1 + b.y * 0.3) + Math.sin(now / 800 + b.phase) * 12
          const flap = Math.sin(now / 140 + b.phase) * 5
          ctx.beginPath()
          ctx.moveTo(x - 8, y - flap)
          ctx.quadraticCurveTo(x - 4, y - 3, x, y)
          ctx.quadraticCurveTo(x + 4, y - 3, x + 8, y - flap)
          ctx.stroke()
        }
      },
      front(ctx, now, w, h) {
        ctx.strokeStyle = '#ffffff'
        ctx.lineWidth = 2
        for (const b of breeze) {
          const x = wrap(b.x * (w + 200) + (now / 1000) * 110 * b.speed, w + 200) - 100
          const y = b.y * h
          ctx.globalAlpha = 0.45
          ctx.beginPath()
          ctx.moveTo(x, y)
          ctx.bezierCurveTo(x + 25, y - 10, x + 45, y + 10, x + 75, y)
          ctx.stroke()
        }
        ctx.globalAlpha = 1
        puffs(ctx, near, now, w, h, '#ffeef8', 0.18, 30, 0.9, 0.12)
      },
    }
  },

  // Niebla, ondas en el agua y muchas luciérnagas.
  swamp(glow) {
    const fog = scatter(8)
    const flies = scatter(45)
    const ripples = scatter(8)
    return {
      back(ctx, now, w, h) {
        for (const r of ripples) {
          const t = wrap(now / 2600 + r.x * 3, 1)
          ctx.strokeStyle = '#9fe8d0'
          ctx.lineWidth = 1.5
          ctx.globalAlpha = (1 - t) * 0.6
          ctx.beginPath()
          ctx.ellipse(r.x * w, h * (0.78 + r.y * 0.2), 5 + t * 45, 2 + t * 11, 0, 0, TAU)
          ctx.stroke()
        }
        ctx.globalAlpha = 1
      },
      front(ctx, now, w, h) {
        puffs(ctx, fog, now, w, h, '#a8d8d0', 0.07, 16, 0.68, 0.3)
        fireflies(glow, flies, now, w, h, '#b8ff6a')
      },
    }
  },

  // Estrellas, estrellas fugaces y arena al viento.
  desert() {
    const stars = scatter(40)
    const sand = scatter(120)
    return {
      back(ctx, now, w, h) {
        twinkles(ctx, stars, now, w, h * 0.45, '#fff6d8')
        shootingStar(ctx, now, w, h, 3400, 0)
        shootingStar(ctx, now, w, h, 5200, 1900)
      },
      front(ctx, now, w, h) {
        for (const g of sand) {
          const x = wrap(g.x * (w + 40) + (now / 1000) * 170 * g.speed, w + 40) - 20
          const y = h * (0.68 + g.y * 0.32) + Math.sin(x / 60 + g.phase) * 12
          ctx.globalAlpha = 0.35 + g.r * 0.45
          ctx.fillStyle = '#ffe0a3'
          ctx.fillRect(x, y, 3 + g.r * 7, 2)
        }
        ctx.globalAlpha = 1
      },
    }
  },

  // Engranajes, runas, páginas que aletean y polvo dorado.
  library(glow) {
    const pages = scatter(10)
    const dust = scatter(45)
    const runes = scatter(8)
    const gears = [
      { x: 0.12, y: 0.14, radius: 46, turn: 1 },
      { x: 0.86, y: 0.22, radius: 34, turn: -1 },
      { x: 0.72, y: 0.07, radius: 24, turn: 1 },
    ]
    return {
      back(ctx, now, w, h) {
        ctx.strokeStyle = '#ffd27a'
        ctx.lineWidth = 5
        ctx.globalAlpha = 0.55
        for (const g of gears) {
          const x = g.x * w
          const y = g.y * h
          ctx.beginPath()
          ctx.arc(x, y, g.radius, 0, TAU)
          ctx.stroke()
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * TAU + (now / 2400) * g.turn
            ctx.beginPath()
            ctx.moveTo(x, y)
            ctx.lineTo(x + Math.cos(a) * (g.radius + 9), y + Math.sin(a) * (g.radius + 9))
            ctx.stroke()
          }
        }
        ctx.globalAlpha = 1
        ctx.font = '22px Georgia, serif'
        ctx.textAlign = 'center'
        runes.forEach((r, i) => {
          const x = r.x * w
          const y = h * (0.2 + r.y * 0.5) + Math.sin(now / 900 + r.phase) * 16
          const alpha = 0.5 + Math.sin(now / 600 + r.phase) * 0.4
          glow(x, y - 7, 20, '#8fe9ff', alpha * 0.8)
          ctx.globalAlpha = alpha
          ctx.fillStyle = '#e8fcff'
          ctx.fillText('✦☾☼✧⚝♄♃☿'[i], x, y)
        })
        ctx.globalAlpha = 1
      },
      front(ctx, now, w, h) {
        drift(pages, now, w, h, 30, 60, (p, x, y) => {
          const flap = Math.sin(now / 180 + p.phase) * 9
          ctx.fillStyle = '#fbeacb'
          ctx.strokeStyle = '#8a5a24'
          ctx.lineWidth = 1
          for (const side of [-1, 1]) {
            ctx.beginPath()
            ctx.moveTo(x, y)
            ctx.lineTo(x + side * 16, y - flap)
            ctx.lineTo(x + side * 16, y - flap + 14)
            ctx.lineTo(x, y + 14)
            ctx.closePath()
            ctx.fill()
            ctx.stroke()
          }
        })
        drift(dust, now, w, h, -12, 20, (p, x, y) => glow(x, y, 4 + p.r * 4, '#ffdf8a', 0.7))
      },
    }
  },

  // Resplandor de lava, humo y brasas que suben.
  volcano(glow) {
    const embers = scatter(70)
    const smoke = scatter(6)
    const vents = [0.08, 0.3, 0.55, 0.78, 0.96]
    return {
      back(ctx, now, w, h) {
        vents.forEach((x, i) => {
          glow(x * w, h * 0.96, 120 + Math.sin(now / 350 + i * 2) * 25, '#ff5a1f', 0.7)
        })
        puffs(ctx, smoke, now, w, h, '#2a1a22', 0.16, 12, 0.08, 0.3)
      },
      front(ctx, now, w, h) {
        drift(embers, now, w, h, -80, 18, (p, x, y) => {
          glow(x, y, 4 + p.r * 7, p.r > 0.7 ? '#ffd54a' : '#ff6a2a', 0.6 + Math.sin(now / 90 + p.phase) * 0.4)
        })
      },
    }
  },

  // Relojes que giran, constelaciones y estrellas fugaces.
  clocks(glow) {
    const stars = scatter(50)
    const faces = [
      { x: 0.2, y: 0.18, radius: 38, pace: 1 },
      { x: 0.78, y: 0.1, radius: 52, pace: -0.6 },
      { x: 0.62, y: 0.34, radius: 22, pace: 2.2 },
    ]
    return {
      back(ctx, now, w, h) {
        twinkles(ctx, stars, now, w, h * 0.6, '#dbe6ff')
        ctx.strokeStyle = '#a9c4ff'
        ctx.lineWidth = 1
        ctx.globalAlpha = 0.35
        ctx.beginPath()
        for (const s of stars.slice(0, 9)) ctx.lineTo(s.x * w, s.y * h * 0.6)
        ctx.stroke()
        ctx.globalAlpha = 1
        for (const f of faces) {
          const x = f.x * w
          const y = f.y * h + Math.sin(now / 1100 + f.radius) * 9
          glow(x, y, f.radius * 1.7, '#8fb4ff', 0.5)
          ctx.strokeStyle = '#eaf2ff'
          ctx.lineWidth = 3
          ctx.beginPath()
          ctx.arc(x, y, f.radius, 0, TAU)
          for (let i = 0; i < 12; i++) {
            const a = (i / 12) * TAU
            ctx.moveTo(x + Math.cos(a) * f.radius * 0.82, y + Math.sin(a) * f.radius * 0.82)
            ctx.lineTo(x + Math.cos(a) * f.radius, y + Math.sin(a) * f.radius)
          }
          for (const [pace, length] of [[900, 0.75], [5400, 0.5]]) {
            const a = (now / pace) * f.pace
            ctx.moveTo(x, y)
            ctx.lineTo(x + Math.cos(a) * f.radius * length, y + Math.sin(a) * f.radius * length)
          }
          ctx.stroke()
        }
        shootingStar(ctx, now, w, h, 4100, 700)
      },
      front(ctx, now, w, h) {
        fireflies(glow, stars.slice(0, 14), now, w, h, '#b9a6ff')
      },
    }
  },

  // Gran arcoíris que late, confeti de estrellas y chispas de colores.
  rainbow(glow) {
    const colors = ['#ff5d6c', '#ffa53d', '#ffe45e', '#6fe08a', '#56c8ff', '#8a7dff', '#d07bff']
    const confetti = scatter(48)
    const stars = scatter(30)
    return {
      back(ctx, now, w, h) {
        aurora(ctx, now, w, h, ['#ff9ecf', '#9ee8ff'])
        ctx.lineWidth = 13
        colors.forEach((color, i) => {
          ctx.strokeStyle = color
          ctx.globalAlpha = 0.5 + Math.sin(now / 350 - i * 0.7) * 0.2
          ctx.beginPath()
          ctx.arc(w / 2, h * 0.62, w * 0.62 - i * 13, Math.PI, TAU)
          ctx.stroke()
        })
        ctx.globalAlpha = 1
        twinkles(ctx, stars, now, w, h * 0.7, '#ffffff')
      },
      front(ctx, now, w, h) {
        drift(confetti, now, w, h, 55, 30, (p, x, y) => {
          const color = colors[Math.floor(p.phase * 11) % colors.length]
          const size = 4 + p.r * 6
          ctx.save()
          ctx.translate(x, y)
          ctx.rotate(now / 600 + p.phase)
          ctx.fillStyle = color
          ctx.beginPath()
          for (let i = 0; i < 10; i++) {
            const radius = i % 2 ? size * 0.45 : size
            ctx.lineTo(Math.cos((i / 10) * TAU) * radius, Math.sin((i / 10) * TAU) * radius)
          }
          ctx.fill()
          ctx.restore()
        })
        fireflies(glow, stars.slice(0, 16), now, w, h, '#fff6b0')
      },
    }
  },
}

// Los mundos nuevos toman el ambiente de uno parecido.
const ALIAS = {
  redrocks: 'forest', aqueduct: 'desert', canyon: 'desert', river: 'swamp', castle: 'clouds',
  gorge: 'swamp', meadow: 'forest', cliffs: 'desert', oakwood: 'forest', pond: 'swamp', peaks: 'crystal', keep: 'clouds', shore: 'sea',
  village: 'forest', bigben: 'clocks', london: 'rainbow', garden: 'forest', cloudshire: 'clouds',
}

export function createScenery(id, glow) {
  return (SCENES[id] ?? SCENES[ALIAS[id]] ?? SCENES.forest)(glow)
}
