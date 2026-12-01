'use client'

import { useMemo } from 'react'
import * as THREE from 'three'
import { createPortal } from '@react-three/fiber'
import { Decal, useTexture } from '@react-three/drei'
import type { PrintType } from '@/lib/products'
import type { LogoTransform } from '@/lib/store'

type Props = {
  mesh: THREE.Mesh
  imageUrl: string
  printType: PrintType
  transform: LogoTransform
}

// Projects the user's image onto the product's print-area mesh as a decal
// (like a sticker that follows the surface).
export function PrintDesign({ mesh, imageUrl, printType, transform }: Props) {
  const texture = useTexture(imageUrl)
  const placement = useMemo(
    () => getPlacement(mesh, texture, printType, transform),
    [mesh, texture, printType, transform],
  )

  // createPortal puts the decal *inside* the print mesh, so it uses that
  // mesh's position and shape. Works the same for placeholders and .glb files.
  return createPortal(
    <Decal position={placement.position} rotation={placement.rotation} scale={placement.scale}>
      <meshStandardMaterial
        map={texture}
        transparent
        polygonOffset
        polygonOffsetFactor={-10}
        // Printed ink is fairly matte. Shinier, and the light's glare washes
        // dark designs out to grey, so the colours wouldn't look true.
        roughness={0.85}
      />
    </Decal>,
    mesh,
  )
}

type Vec3 = [number, number, number]
type Placement = { position: Vec3; rotation: Vec3; scale: Vec3 }

const toRadians = (degrees: number) => (degrees * Math.PI) / 180

// Works out where the decal goes, using the print mesh's bounding box.
// Convention for models: the print area faces +Z (towards the camera), and
// 'wrap' products are upright around the Y axis.
function getPlacement(
  mesh: THREE.Mesh,
  texture: THREE.Texture,
  printType: PrintType,
  t: LogoTransform,
): Placement {
  mesh.geometry.computeBoundingBox()
  const box = mesh.geometry.boundingBox
  const size = box.getSize(new THREE.Vector3())
  const center = box.getCenter(new THREE.Vector3())
  const image = texture.image as { width: number; height: number }
  const imageAspect = image.width / image.height
  const spin = toRadians(t.rotation)

  if (printType === 'full') {
    // At scale 1 the image just covers the panel (like CSS `object-fit: cover`).
    // Anything past the panel's edge is clipped, because a decal only draws
    // where the mesh is.
    const panelAspect = size.x / size.y
    let width = imageAspect > panelAspect ? size.y * imageAspect : size.x
    let height = width / imageAspect
    width *= t.scale
    height *= t.scale
    return {
      position: [center.x + (t.x * size.x) / 2, center.y + (t.y * size.y) / 2, box.max.z],
      rotation: [0, 0, spin],
      scale: [width, height, 0.1],
    }
  }

  if (printType === 'place') {
    // A logo on the chest: about a fifth of the print area's width by default,
    // centred left to right and a little above the middle. x and y move it
    // anywhere on the area.
    let width = size.x * 0.22
    let height = width / imageAspect
    if (height > size.y * 0.3) {
      height = size.y * 0.3
      width = height * imageAspect
    }
    width *= t.scale
    height *= t.scale
    return {
      position: [
        center.x + (t.x * size.x) / 2,
        box.min.y + size.y * 0.62 + (t.y * size.y) / 2,
        box.max.z,
      ],
      rotation: [0, 0, spin],
      // Deep enough to reach over the whole curve of the fabric
      scale: [width, height, size.z * 2.5 + 0.05],
    }
  }

  // 'wrap': a logo at most 45% of the width and 70% of the height by default
  let width = size.x * 0.45
  let height = width / imageAspect
  if (height > size.y * 0.7) {
    height = size.y * 0.7
    width = height * imageAspect
  }
  width *= t.scale
  height *= t.scale

  // x moves the logo around the product; y moves it up and down, as far as
  // the print area allows.
  const angle = t.x * Math.PI
  const radius = Math.max(size.x, size.z) / 2
  const room = Math.max(0, (size.y - height) / 2)
  return {
    position: [
      center.x + Math.sin(angle) * radius,
      center.y + t.y * room,
      center.z + Math.cos(angle) * radius,
    ],
    rotation: [0, angle, spin],
    scale: [width, height, size.z * 0.5],
  }
}
