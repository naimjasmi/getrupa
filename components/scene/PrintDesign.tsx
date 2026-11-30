'use client'

import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { createPortal } from '@react-three/fiber'
import { Decal, useTexture } from '@react-three/drei'
import type { PrintType } from '@/lib/products'

type Props = { mesh: THREE.Mesh; imageUrl: string; printType: PrintType }

// Projects the user's image onto the product's print-area mesh as a decal
// (like a sticker that follows the surface).
export function PrintDesign({ mesh, imageUrl, printType }: Props) {
  const texture = useTexture(imageUrl)
  const placement = useMemo(
    () => getPlacement(mesh, texture, printType),
    [mesh, texture, printType],
  )

  // Free the cropped copy of the texture when it's replaced
  useEffect(() => {
    return () => {
      if (placement.texture !== texture) placement.texture.dispose()
    }
  }, [placement, texture])

  // createPortal puts the decal *inside* the print mesh, so it uses that
  // mesh's position and shape. Works the same for placeholders and .glb files.
  return createPortal(
    <Decal position={placement.position} rotation={[0, 0, 0]} scale={placement.scale}>
      <meshStandardMaterial
        map={placement.texture}
        transparent
        polygonOffset
        polygonOffsetFactor={-10}
        roughness={0.5}
      />
    </Decal>,
    mesh,
  )
}

type Placement = {
  position: [number, number, number]
  scale: [number, number, number]
  texture: THREE.Texture
}

// Works out where the decal goes, using the print mesh's bounding box.
// Convention for models: the print area faces +Z (towards the camera).
function getPlacement(mesh: THREE.Mesh, texture: THREE.Texture, printType: PrintType): Placement {
  mesh.geometry.computeBoundingBox()
  const box = mesh.geometry.boundingBox
  const size = box.getSize(new THREE.Vector3())
  const center = box.getCenter(new THREE.Vector3())
  const image = texture.image as { width: number; height: number }
  const imageAspect = image.width / image.height
  const front: [number, number, number] = [center.x, center.y, box.max.z]

  if (printType === 'full') {
    // Fill the whole panel, cropping the image like CSS `object-fit: cover`
    const panelAspect = size.x / size.y
    const cropped = texture.clone()
    if (imageAspect > panelAspect) {
      cropped.repeat.set(panelAspect / imageAspect, 1)
    } else {
      cropped.repeat.set(1, imageAspect / panelAspect)
    }
    cropped.offset.set((1 - cropped.repeat.x) / 2, (1 - cropped.repeat.y) / 2)
    return { position: front, scale: [size.x, size.y, 0.1], texture: cropped }
  }

  // 'wrap': a logo on the front, at most 45% of the width and 70% of the height
  let width = size.x * 0.45
  let height = width / imageAspect
  if (height > size.y * 0.7) {
    height = size.y * 0.7
    width = height * imageAspect
  }
  return { position: front, scale: [width, height, size.z * 0.5], texture }
}
