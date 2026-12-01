import * as THREE from 'three'

// Bump-map textures that give a product's surface its feel. Each is made
// once in the browser and shared by every model that uses it.
//  - powder: the fine random grain of powder-coated drinkware
//  - knit:   the eyelet mesh of a sports jersey

export type Finish = 'powder' | 'knit'

const cache: Partial<Record<Finish, THREE.CanvasTexture>> = {}

// How strongly each finish bumps the surface
export const FINISH_STRENGTH: Record<Finish, number> = { powder: 0.6, knit: 1.2 }

export function finishTexture(finish: Finish) {
  if (!cache[finish]) cache[finish] = finish === 'knit' ? makeKnit() : makePowder()
  return cache[finish]
}

function canvasTexture(size: number, draw: (ctx: CanvasRenderingContext2D) => void, repeat: [number, number]) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  draw(canvas.getContext('2d'))
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(...repeat)
  return texture
}

function makePowder() {
  const size = 256
  return canvasTexture(
    size,
    (ctx) => {
      const image = ctx.createImageData(size, size)
      for (let i = 0; i < image.data.length; i += 4) {
        const value = 128 + (Math.random() - 0.5) * 100
        image.data[i] = value
        image.data[i + 1] = value
        image.data[i + 2] = value
        image.data[i + 3] = 255
      }
      ctx.putImageData(image, 0, 0)
    },
    [3, 3],
  )
}

// Rows of small round holes, every other row shifted half a step, like the
// breathable mesh knit of football jerseys
function makeKnit() {
  const size = 64
  const cells = 8
  const step = size / cells
  return canvasTexture(
    size,
    (ctx) => {
      ctx.fillStyle = 'rgb(170,170,170)'
      ctx.fillRect(0, 0, size, size)
      ctx.fillStyle = 'rgb(70,70,70)'
      for (let row = 0; row < cells; row++) {
        for (let col = 0; col <= cells; col++) {
          const x = col * step + (row % 2 ? step / 2 : 0)
          ctx.beginPath()
          ctx.arc(x, row * step + step / 2, step * 0.22, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    },
    // The jersey's surface spans about 0.86 x 0.74 m: about 12 tiles across
    // gives holes roughly 9 mm apart
    [12, 10.3],
  )
}
