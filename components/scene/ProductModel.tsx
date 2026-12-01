'use client'

import { Suspense, useCallback, useLayoutEffect, useMemo, useState } from 'react'
import * as THREE from 'three'
import { useGLTF } from '@react-three/drei'
import { getVariant, products, type Product, type ProductId } from '@/lib/products'
import { useEditorStore } from '@/lib/store'
import { FINISH_STRENGTH, finishTexture, type Finish } from './surfaceFinish'
import { PrintDesign } from './PrintDesign'

type Props = {
  productId: ProductId
  variantId: string
  color: string
  // Shown when the user hasn't uploaded a logo yet (used on the landing page)
  sampleLogoUrl?: string
}

// Every model is scaled so its height (or its width, if it's wider than tall,
// like a jersey) is STAGE_HEIGHT, and stood on the floor at FLOOR_Y, whatever
// size it was made at. One product fills the frame the same way,
// and the floor shadow always sits under it.
const STAGE_HEIGHT = 1.6
export const FLOOR_Y = -0.8

// Draws the product's .glb model and the user's design on its print area.
export function ProductModel({ productId, variantId, color, sampleLogoUrl }: Props) {
  const product: Product = products[productId]
  const { model } = getVariant(productId, variantId)
  const logoUrl = useEditorStore((s) => s.logoUrl) ?? sampleLogoUrl
  const logoTransform = useEditorStore((s) => s.logoTransform)
  const [printMesh, setPrintMesh] = useState<THREE.Mesh | null>(null)

  // Once the model is in the scene, find its print area mesh by name
  const groupRef = useCallback(
    (group: THREE.Group | null) => {
      const found = group?.getObjectByName(product.printArea)
      setPrintMesh(found instanceof THREE.Mesh ? found : null)
    },
    [product.printArea],
  )

  return (
    <group ref={groupRef}>
      <GltfModel url={model} color={color} colorParts={product.colorParts} finish={product.finish} />

      {printMesh && logoUrl && (
        // Own Suspense, so the product stays visible while the image loads
        <Suspense fallback={null}>
          <PrintDesign
            mesh={printMesh}
            imageUrl={logoUrl}
            printType={product.printType}
            transform={logoTransform}
          />
        </Suspense>
      )}
    </group>
  )
}

type GltfModelProps = { url: string; color: string; colorParts: string[]; finish: Finish }

function GltfModel({ url, color, colorParts, finish }: GltfModelProps) {
  const { scene } = useGLTF(url)

  // useGLTF shares one loaded model between everyone who asks for it. Work on
  // a copy, so the editor and landing page can each show and colour their own.
  const model = useMemo(() => {
    const copy = scene.clone(true)
    copy.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return
      // Materials are shared too; give each mesh its own so colours don't leak
      child.material = child.material.clone()
      // Surface texture (powder-coat grain, jersey knit) on the coloured body
      if (isColorPart(child, colorParts) && child.material instanceof THREE.MeshStandardMaterial) {
        child.material.bumpMap = finishTexture(finish)
        child.material.bumpScale = FINISH_STRENGTH[finish]
      }
    })
    fitToStage(copy)
    return copy
  }, [scene, colorParts, finish])

  // Recolour the body parts whenever the colour changes
  useLayoutEffect(() => {
    model.traverse((child) => {
      if (
        child instanceof THREE.Mesh &&
        isColorPart(child, colorParts) &&
        child.material instanceof THREE.MeshStandardMaterial
      ) {
        child.material.color.set(color)
      }
    })
  }, [model, color, colorParts])

  return <primitive object={model} />
}

const isColorPart = (mesh: THREE.Object3D, colorParts: string[]) =>
  colorParts.some((part) => mesh.name.startsWith(part))

// Scale the model to fit STAGE_HEIGHT, centre it, and stand it on the floor
function fitToStage(object: THREE.Object3D) {
  const size = new THREE.Box3().setFromObject(object).getSize(new THREE.Vector3())
  object.scale.setScalar(STAGE_HEIGHT / Math.max(size.y, size.x))
  object.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(object)
  const centre = box.getCenter(new THREE.Vector3())
  object.position.set(-centre.x, FLOOR_Y - box.min.y, -centre.z)
}
