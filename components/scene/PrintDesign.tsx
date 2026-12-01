'use client'

import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { createPortal } from '@react-three/fiber'
import { Decal } from '@react-three/drei'
import type { PrintSide, PrintType } from '@/lib/products'
import type { LogoTransform } from '@/lib/store'

// Lets the model that holds this print drag it: the decal mesh (to tell
// whether a press landed on this print) and how to move it to a point
export type DragHandle = {
  decal: THREE.Mesh | null
  moveTo: (pointOnMesh: THREE.Vector3) => void
}

type Props = {
  mesh: THREE.Mesh
  texture: THREE.Texture
  printType: PrintType
  printSide: PrintSide
  transform: LogoTransform
  // Called while the print is dragged across the surface, with its new spot
  onMove: (spot: { x: number; y: number }) => void
  // Hands this print's drag handle to the model holding it (null when gone)
  onDragHandle: (handle: DragHandle | null) => void
  // Prints added later sit on top of earlier ones
  layer?: number
}

// Projects an image (the logo, or text) onto the product's print-area mesh
// as a decal, like a sticker that follows the surface. Dragging is handled
// by ProductModel, through `onDragHandle`, because pointer events don't reach
// objects inside a portal.
export function PrintDesign(props: Props) {
  const { mesh, texture, printType, printSide, transform, onMove, onDragHandle, layer = 0 } = props
  const imageAspect = aspectOf(texture)
  const placement = useMemo(
    () => getPlacement(mesh, imageAspect, printType, printSide, transform),
    [mesh, imageAspect, printType, printSide, transform],
  )

  const decal = useRef<THREE.Mesh>(null)
  useEffect(() => {
    onDragHandle({
      decal: decal.current,
      moveTo: (point) => onMove(spotAt(mesh, point, imageAspect, printType, printSide, transform)),
    })
    return () => onDragHandle(null)
  }, [onDragHandle, onMove, mesh, imageAspect, printType, printSide, transform])

  // createPortal puts the decal *inside* the print mesh, so it uses that
  // mesh's position and shape. Works the same for any .glb model.
  return createPortal(
    <Decal
      ref={decal}
      position={placement.position}
      rotation={placement.rotation}
      scale={placement.scale}
      renderOrder={layer}
    >
      <meshStandardMaterial
        map={texture}
        transparent
        polygonOffset
        polygonOffsetFactor={-10 - layer * 2}
        // Printed ink is fairly matte. Shinier, and the light's glare washes
        // dark designs out to grey, so the colours wouldn't look true.
        roughness={0.85}
      />
    </Decal>,
    mesh,
  )
}

function aspectOf(texture: THREE.Texture) {
  const image = texture.image as { width: number; height: number }
  return image.width / image.height
}

type Vec3 = [number, number, number]
type Placement = { position: Vec3; rotation: Vec3; scale: Vec3 }

const toRadians = (degrees: number) => (degrees * Math.PI) / 180
const clamp = (v: number) => THREE.MathUtils.clamp(v, -1, 1)

// The print area as seen from its print side: its bounding box, which way
// it faces, which way is "right", how wide it looks and how deep it is.
// Built-in models' print areas face +Z (towards the camera); `side` turns
// that for models that face another way. 'wrap' products are upright
// around the Y axis.
function printFrame(mesh: THREE.Mesh, side: PrintSide) {
  mesh.geometry.computeBoundingBox()
  const box = mesh.geometry.boundingBox
  const size = box.getSize(new THREE.Vector3())
  const center = box.getCenter(new THREE.Vector3())
  const turn = toRadians(side)
  const facing = new THREE.Vector3(Math.sin(turn), 0, Math.cos(turn))
  const right = new THREE.Vector3(Math.cos(turn), 0, -Math.sin(turn))
  const across = Math.abs(Math.cos(turn)) * size.x + Math.abs(Math.sin(turn)) * size.z
  const deep = Math.abs(Math.cos(turn)) * size.z + Math.abs(Math.sin(turn)) * size.x
  const surface = center.clone().addScaledVector(facing, deep / 2)
  return { box, size, center, turn, right, across, deep, surface }
}

// How big the print is, before and after the user's size setting
function printSize(printType: PrintType, frame: ReturnType<typeof printFrame>, imageAspect: number, scale: number) {
  const { size, across } = frame
  let width: number
  let height: number
  if (printType === 'full') {
    // At scale 1 the image just covers the panel (like CSS `object-fit: cover`)
    width = imageAspect > across / size.y ? size.y * imageAspect : across
    height = width / imageAspect
  } else {
    // 'place': about a fifth of the area's width. 'wrap': at most 45% of the
    // width. Neither taller than a set share of the height.
    const [widthShare, heightShare] = printType === 'place' ? [0.22, 0.3] : [0.45, 0.7]
    width = across * widthShare
    height = width / imageAspect
    if (height > size.y * heightShare) {
      height = size.y * heightShare
      width = height * imageAspect
    }
  }
  return { width: width * scale, height: height * scale }
}

// Where the middle of the print sits, from bottom to top, at y = 0
const middleY = (printType: PrintType, frame: ReturnType<typeof printFrame>) =>
  printType === 'place' ? frame.box.min.y + frame.size.y * 0.62 : frame.center.y

// How far up and down y = ±1 reaches
function verticalRoom(printType: PrintType, frame: ReturnType<typeof printFrame>, height: number) {
  // 'wrap' only moves as far as the print area allows
  return printType === 'wrap' ? Math.max(1e-6, (frame.size.y - height) / 2) : frame.size.y / 2
}

// Works out where the decal goes, using the print mesh's bounding box
function getPlacement(
  mesh: THREE.Mesh,
  imageAspect: number,
  printType: PrintType,
  side: PrintSide,
  t: LogoTransform,
): Placement {
  const frame = printFrame(mesh, side)
  const { size, center, turn, right, across, deep, surface } = frame
  const { width, height } = printSize(printType, frame, imageAspect, t.scale)
  const spin = toRadians(t.rotation)
  const y = middleY(printType, frame) + t.y * verticalRoom(printType, frame, height)

  if (printType === 'wrap') {
    // x moves the logo around the product
    const angle = t.x * Math.PI + turn
    const radius = Math.max(size.x, size.z) / 2
    return {
      position: [center.x + Math.sin(angle) * radius, y, center.z + Math.cos(angle) * radius],
      rotation: [0, angle, spin],
      scale: [width, height, size.z * 0.5],
    }
  }

  // 'full' and 'place': x moves it left and right across the area. The
  // decal reaches from the surface halfway through the model, so it only
  // prints on the side that faces out.
  const position = surface.clone().addScaledVector(right, (t.x * across) / 2).setY(y)
  return {
    position: position.toArray() as Vec3,
    rotation: [0, turn, spin],
    scale: [width, height, Math.max(deep, across * 0.05)],
  }
}

// The reverse: the x and y that put the print's middle at a point on the
// print area (in the mesh's own coordinates), for dragging
function spotAt(
  mesh: THREE.Mesh,
  local: THREE.Vector3,
  imageAspect: number,
  printType: PrintType,
  side: PrintSide,
  t: LogoTransform,
) {
  const frame = printFrame(mesh, side)
  const { center, turn, right, across } = frame
  const { height } = printSize(printType, frame, imageAspect, t.scale)
  const y = clamp((local.y - middleY(printType, frame)) / verticalRoom(printType, frame, height))

  if (printType === 'wrap') {
    let angle = Math.atan2(local.x - center.x, local.z - center.z) - turn
    angle = Math.atan2(Math.sin(angle), Math.cos(angle)) // back into -PI..PI
    return { x: clamp(angle / Math.PI), y }
  }
  const offset = new THREE.Vector3().subVectors(local, center).dot(right)
  return { x: clamp(offset / (across / 2)), y }
}
