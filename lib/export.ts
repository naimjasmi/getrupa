import * as THREE from 'three'
import type { Background } from './scene-options'

// The 3D canvas lives inside <Canvas>, but the download buttons are outside
// it. <ExportHandle> (inside the Canvas) registers the renderer here so the
// export functions can reach it from anywhere.

type ExportTarget = {
  gl: THREE.WebGLRenderer
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
}

let target: ExportTarget | null = null

export function setExportTarget(next: ExportTarget | null) {
  target = next
}

// A camera angle to photograph from, round the product at the origin
export type CameraAngle = { azimuth: number; polar: number; distance: number }

type ExportOptions = {
  fileName: string
  background: Background
  watermark: boolean
  width: number
  height: number
  // Photograph from this angle instead of the current view
  angle?: CameraAngle
}

export async function exportPng(options: ExportOptions) {
  download(await renderPng(options), options.fileName)
}

// Several photos from different angles, downloaded one after another.
// Browsers may ask once whether the site can download multiple files.
export async function exportAngles(
  options: Omit<ExportOptions, 'angle' | 'fileName'>,
  shots: { angle: CameraAngle; fileName: string }[],
) {
  for (const shot of shots) {
    download(await renderPng({ ...options, ...shot }), shot.fileName)
    await new Promise((resolve) => setTimeout(resolve, 400))
  }
}

async function renderPng({ background, watermark, width, height, angle }: ExportOptions) {
  if (!target) throw new Error('The 3D view is not ready yet.')
  const { gl, scene, camera } = target

  const out = document.createElement('canvas')
  out.width = width
  out.height = height
  const ctx = out.getContext('2d')
  await fillBackground(ctx, background, width, height, gl.getSize(new THREE.Vector2()))

  // Render one high-res frame, copy it, then put everything back. This all
  // happens before the browser paints, so the user sees no flicker.
  const oldSize = gl.getSize(new THREE.Vector2())
  const oldPixelRatio = gl.getPixelRatio()
  const oldAspect = camera.aspect
  const oldPosition = camera.position.clone()
  const oldQuaternion = camera.quaternion.clone()
  const oldEnvironmentRotation = scene.environmentRotation.clone()
  try {
    gl.setPixelRatio(1)
    gl.setSize(width, height, false) // false = don't change the canvas's CSS size
    camera.aspect = width / height
    if (angle) {
      camera.position.setFromSphericalCoords(angle.distance, angle.polar, angle.azimuth)
      camera.lookAt(0, 0, 0)
    }
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    // The lighting follows the camera (see Lighting.tsx); keep it in step
    scene.environmentRotation.copy(camera.rotation)
    gl.render(scene, camera)
    ctx.drawImage(gl.domElement, 0, 0, width, height)
  } finally {
    gl.setPixelRatio(oldPixelRatio)
    gl.setSize(oldSize.x, oldSize.y, false)
    camera.aspect = oldAspect
    camera.position.copy(oldPosition)
    camera.quaternion.copy(oldQuaternion)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    scene.environmentRotation.copy(oldEnvironmentRotation)
    gl.render(scene, camera)
  }

  if (watermark) drawWatermark(ctx, width, height)

  const blob = await new Promise<Blob | null>((resolve) => out.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('Could not create the image.')
  return blob
}

async function fillBackground(
  ctx: CanvasRenderingContext2D,
  bg: Background,
  width: number,
  height: number,
  view: THREE.Vector2, // size of the 3D view on screen, in CSS pixels
) {
  if (bg.type === 'transparent') return // leave the PNG see-through
  if (bg.type === 'photo') {
    if (bg.url) drawPhoto(ctx, await loadImage(bg.url), width, height, view)
    return
  }
  if (bg.type === 'solid') {
    ctx.fillStyle = bg.color
  } else {
    const gradient = ctx.createLinearGradient(0, 0, 0, height) // top to bottom
    gradient.addColorStop(0, bg.from)
    gradient.addColorStop(1, bg.to)
    ctx.fillStyle = gradient
  }
  ctx.fillRect(0, 0, width, height)
}

function loadImage(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Could not read the background photo.'))
    image.src = url
  })
}

// Draw the part of the photo that's inside the frame guide on screen, so
// the download matches what the user sees. On screen the photo covers the
// whole 3D view (CSS `cover`); the frame is the view's full height, in the
// photo's shape, centred.
function drawPhoto(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  width: number,
  height: number,
  view: THREE.Vector2,
) {
  const scale = Math.max(view.x / image.width, view.y / image.height) // screen px per photo px
  const frameWidth = view.y * (width / height)
  // The frame's area, in photo pixels
  let sw = frameWidth / scale
  let sh = view.y / scale
  // A frame wider than the photo on screen (narrow phones): fall back to
  // covering the download with the photo
  if (sw > image.width) {
    const fit = Math.min(image.width / sw, image.height / sh)
    sw *= fit
    sh *= fit
  }
  const sx = (image.width - sw) / 2
  const sy = (image.height - sh) / 2
  ctx.drawImage(image, sx, sy, sw, sh, 0, 0, width, height)
}

// A small "Made with Rupa" tag in the bottom-right corner.
// TODO (v2): skip this when the user has a Pro licence.
function drawWatermark(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const text = 'Made with Rupa'
  const base = Math.min(width, height)
  const fontSize = Math.round(base * 0.022)
  const padX = fontSize * 0.8
  const padY = fontSize * 0.5
  const margin = base * 0.03

  ctx.font = `600 ${fontSize}px ${getComputedStyle(document.body).fontFamily}`
  const textWidth = ctx.measureText(text).width
  const w = textWidth + padX * 2
  const h = fontSize + padY * 2
  const x = width - margin - w
  const y = height - margin - h

  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)'
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, h / 2)
  ctx.fill()

  ctx.fillStyle = 'rgba(31, 36, 48, 0.8)'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, x + padX, y + h / 2)
}

function download(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  link.remove()
  // Give the browser a moment to start the download before freeing the memory
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
