// Luces y partículas del lienzo. Todo se suma con 'lighter' para que brille.
const GOLD = ['#fff6b0', '#ffd54a', '#ff9ecf', '#9ee8ff']
const FIREWORKS = ['#ff6fa5', '#ffd54a', '#7df9a6', '#8fd3ff', '#c99bff']
const TAU = Math.PI * 2

const pick = (list) => list[Math.floor(Math.random() * list.length)]

export function createEffects() {
  const sparks = []
  const glows = {}
  let last = 0
  let nextFirework = 0

  // El halo se pinta una vez por color y se reutiliza: crear degradados en cada fotograma es caro.
  function halo(color) {
    if (!glows[color]) {
      const tile = document.createElement('canvas')
      tile.width = tile.height = 64
      const ctx = tile.getContext('2d')
      const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
      // #abc → #aabbcc: el alfa se añade detrás.
      const hex = color.length === 4 ? color.replace(/[^#]/g, '$&$&') : color
      gradient.addColorStop(0, hex)
      gradient.addColorStop(0.3, `${hex}88`)
      gradient.addColorStop(1, `${hex}00`)
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, 64, 64)
      glows[color] = tile
    }
    return glows[color]
  }

  function glow(ctx, x, y, radius, color, alpha) {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha))
    ctx.drawImage(halo(color), x - radius, y - radius, radius * 2, radius * 2)
    ctx.restore()
  }

  function burst(x, y, { count = 40, colors = GOLD, speed = 260, gravity = 260 } = {}) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * TAU
      const force = speed * (0.3 + Math.random() * 0.7)
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * force,
        vy: Math.sin(angle) * force,
        gravity,
        life: 1,
        fade: 0.8 + Math.random() * 0.8,
        size: 5 + Math.random() * 9,
        color: pick(colors),
      })
    }
  }

  // Chispas y fuegos artificiales, por delante de los personajes.
  function particles(ctx, now, width, height, celebrate) {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now

    if (celebrate && now > nextFirework) {
      nextFirework = now + 350
      burst(width * (0.15 + Math.random() * 0.7), height * (0.1 + Math.random() * 0.4), {
        colors: [pick(FIREWORKS), '#ffffff'],
        speed: 190,
        gravity: 90,
      })
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i]
      p.life -= p.fade * dt
      if (p.life <= 0) {
        sparks.splice(i, 1)
        continue
      }
      p.vy += p.gravity * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      glow(ctx, p.x, p.y, p.size, p.color, p.life)
    }
  }

  return { glow, burst, particles }
}
