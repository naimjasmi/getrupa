import * as THREE from 'three'
import type { Background } from './scene-options'

// The 3D canvas lives inside <Canvas>, but the download button is outside it.
// <ExportHandle> (inside the Canvas) registers the renderer here so
// exportPng() can reach it from anywhere.

type ExportTarget = {
  gl: THREE.WebGLRenderer
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
}

let target: ExportTarget | null = null

export function setExportTarget(next: ExportTarget | null) {
  target = next
}

type ExportOptions = {
  fileName: string
  background: Background
  watermark: boolean
  size?: number // output is a square, size x size pixels
}

export async function exportPng({ fileName, background, watermark, size = 2048 }: ExportOptions) {
  if (!target) throw new Error('The 3D view is not ready yet.')
  const { gl, scene, camera } = target

  const out = document.createElement('canvas')
  out.width = size
  out.height = size
  const ctx = out.getContext('2d')

  fillBackground(ctx, background, size)

  // Render one high-res square frame, copy it, then put everything back.
  // This all happens before the browser paints, so the user sees no flicker.
  const oldSize = gl.getSize(new THREE.Vector2())
  const oldPixelRatio = gl.getPixelRatio()
  const oldAspect = camera.aspect
  try {
    gl.setPixelRatio(1)
    gl.setSize(size, size, false) // false = don't change the canvas's CSS size
    camera.aspect = 1
    camera.updateProjectionMatrix()
    gl.render(scene, camera)
    ctx.drawImage(gl.domElement, 0, 0, size, size)
  } finally {
    gl.setPixelRatio(oldPixelRatio)
    gl.setSize(oldSize.x, oldSize.y, false)
    camera.aspect = oldAspect
    camera.updateProjectionMatrix()
    gl.render(scene, camera)
  }

  if (watermark) drawWatermark(ctx, size)

  const blob = await new Promise<Blob | null>((resolve) => out.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('Could not create the image.')
  download(blob, fileName)
}

function fillBackground(ctx: CanvasRenderingContext2D, bg: Background, size: number) {
  if (bg.type === 'transparent') return // leave the PNG see-through
  if (bg.type === 'solid') {
    ctx.fillStyle = bg.color
  } else {
    const gradient = ctx.createLinearGradient(0, 0, 0, size) // top to bottom
    gradient.addColorStop(0, bg.from)
    gradient.addColorStop(1, bg.to)
    ctx.fillStyle = gradient
  }
  ctx.fillRect(0, 0, size, size)
}

// A small "Made with Rupa" tag in the bottom-right corner.
// TODO (v2): skip this when the user has a Pro licence.
function drawWatermark(ctx: CanvasRenderingContext2D, size: number) {
  const text = 'Made with Rupa'
  const fontSize = Math.round(size * 0.022)
  const padX = fontSize * 0.8
  const padY = fontSize * 0.5
  const margin = size * 0.03

  ctx.font = `600 ${fontSize}px ${getComputedStyle(document.body).fontFamily}`
  const textWidth = ctx.measureText(text).width
  const w = textWidth + padX * 2
  const h = fontSize + padY * 2
  const x = size - margin - w
  const y = size - margin - h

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
