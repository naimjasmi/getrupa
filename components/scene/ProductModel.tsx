'use client'

import { Suspense, useCallback, useState } from 'react'
import * as THREE from 'three'
import { useGLTF } from '@react-three/drei'
import { products, type ProductId } from '@/lib/products'
import { useEditorStore } from '@/lib/store'
import { PlaceholderModel } from './PlaceholderModel'
import { PrintDesign } from './PrintDesign'

type Props = {
  productId: ProductId
  color: string
  // Shown when the user hasn't uploaded a logo yet (used on the landing page)
  sampleLogoUrl?: string
}

// Draws the product's .glb (or a placeholder if the config has no model yet)
// and the user's design on its print area.
export function ProductModel({ productId, color, sampleLogoUrl }: Props) {
  const { model, printArea, printType } = products[productId]
  const logoUrl = useEditorStore((s) => s.logoUrl) ?? sampleLogoUrl
  const logoTransform = useEditorStore((s) => s.logoTransform)
  const [printMesh, setPrintMesh] = useState<THREE.Mesh | null>(null)

  // Once the model is in the scene, find its print area mesh by name
  const groupRef = useCallback(
    (group: THREE.Group | null) => {
      const found = group?.getObjectByName(printArea)
      setPrintMesh(found instanceof THREE.Mesh ? found : null)
    },
    [printArea],
  )

  return (
    <group ref={groupRef}>
      {model ? <GltfModel url={model} /> : <PlaceholderModel productId={productId} color={color} />}

      {printMesh && logoUrl && (
        // Own Suspense, so the product stays visible while the image loads
        <Suspense fallback={null}>
          <PrintDesign
            mesh={printMesh}
            imageUrl={logoUrl}
            printType={printType}
            transform={logoTransform}
          />
        </Suspense>
      )}
    </group>
  )
}

function GltfModel({ url }: { url: string }) {
  const { scene } = useGLTF(url)
  return <primitive object={scene} />
}
