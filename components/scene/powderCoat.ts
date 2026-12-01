import * as THREE from 'three'

// A fine random grain, used as a bump map on the product's body so it looks
// like the powder-coated finish of real drinkware instead of smooth plastic.
// Made once in the browser and shared by every model.
let texture: THREE.CanvasTexture | null = null

export function powderCoatTexture() {
  if (texture) return texture

  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  const image = ctx.createImageData(size, size)
  for (let i = 0; i < image.data.length; i += 4) {
    const value = 128 + (Math.random() - 0.5) * 100
    image.data[i] = value
    image.data[i + 1] = value
    image.data[i + 2] = value
    image.data[i + 3] = 255
  }
  ctx.putImageData(image, 0, 0)

  texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(3, 3)
  return texture
}
