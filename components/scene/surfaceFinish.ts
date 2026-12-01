import * as THREE from 'three'

// Bump-map textures that give a product's surface its feel. Each is made
// once in the browser and shared by every model that uses it.
//  - powder: the fine random grain of powder-coated drinkware

export type Finish = 'powder'

const cache: Partial<Record<Finish, THREE.CanvasTexture>> = {}

// How strongly each finish bumps the surface
export const FINISH_STRENGTH: Record<Finish, number> = { powder: 0.6 }

export function finishTexture(finish: Finish) {
  if (!cache[finish]) cache[finish] = makePowder()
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
