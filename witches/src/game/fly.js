// Copia de un elemento que vuela hasta otro (al caldero, al cofre).
import { calm } from './settings'

export function fly(from, to) {
  if (calm.value || !from || !to) return
  const a = from.getBoundingClientRect()
  const b = to.getBoundingClientRect()
  const ghost = from.cloneNode(true)
  Object.assign(ghost.style, {
    position: 'fixed',
    top: `${a.top}px`,
    left: `${a.left}px`,
    width: `${a.width}px`,
    height: `${a.height}px`,
    margin: '0',
    transform: 'none',
    animation: 'none',
    pointerEvents: 'none',
    zIndex: '20',
  })
  document.body.append(ghost)
  const x = b.left + b.width / 2 - (a.left + a.width / 2)
  const y = b.top + b.height / 2 - (a.top + a.height / 2)
  ghost.animate(
    [
      { transform: 'none' },
      { transform: `translate(${x / 2}px, ${y / 2 - 90}px) rotate(200deg) scale(0.8)`, offset: 0.5 },
      { transform: `translate(${x}px, ${y}px) rotate(400deg) scale(0.15)`, opacity: 0.6 },
    ],
    { duration: 600, easing: 'ease-in' },
  ).onfinish = () => ghost.remove()
}
