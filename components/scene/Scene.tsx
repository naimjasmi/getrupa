'use client'

import { Suspense, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, OrbitControls, PerspectiveCamera } from '@react-three/drei'
import { useActiveProduct } from '@/lib/active-product'
import { useEditorStore } from '@/lib/store'
import { ExportHandle } from './ExportHandle'
import { Lighting, setUpRenderer } from './Lighting'
import { ModelErrorBoundary } from './ModelErrorBoundary'
import { FLOOR_Y, ProductModel } from './ProductModel'

const DEFAULT_CAMERA: [number, number, number] = [0, 0.5, 3]

export function Scene() {
  const product = useActiveProduct()
  const productColor = useEditorStore((s) => s.productColor)
  const viewResetCount = useEditorStore((s) => s.viewResetCount)
  const lighting = useEditorStore((s) => s.lighting)
  const updateCustomModel = useEditorStore((s) => s.updateCustomModel)
  const camera = product?.camera ?? DEFAULT_CAMERA
  // Changing the key remounts the camera and controls, which puts them back
  // at the product's starting position (on product change or "Reset view").
  const viewKey = `${product?.model}-${viewResetCount}`

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      gl={{ preserveDrawingBuffer: true }}
      onCreated={({ gl }) => setUpRenderer(gl)}
    >
      <PerspectiveCamera key={`cam-${viewKey}`} makeDefault position={camera} fov={45} />
      <OrbitControls
        key={`ctl-${viewKey}`}
        makeDefault
        enablePan={false}
        minDistance={1.5}
        maxDistance={5}
        // Tilt from almost straight above (0) to a little below level
        // (PI / 2 is level). Not all the way under, so it can't flip over.
        minPolarAngle={0.15}
        maxPolarAngle={Math.PI * 0.62}
      />

      <Suspense fallback={null}>
        {/* While a new lighting preset downloads, keep showing Studio
            lighting so the product doesn't disappear. */}
        <Suspense fallback={<Lighting preset="studio" />}>
          <Lighting preset={lighting} />
        </Suspense>
        <Turntable>
          {/* `key` gives each model a fresh start (and fresh print-area lookup) */}
          {product && (
            <ModelErrorBoundary
              key={product.model}
              onError={() => {
                if (product.isCustom) {
                  updateCustomModel({
                    error: 'This file couldn’t be opened as a 3D model. Try exporting it as .glb again.',
                  })
                }
              }}
            >
              <ProductModel product={product} color={productColor} />
            </ModelErrorBoundary>
          )}
        </Turntable>
      </Suspense>

      <ContactShadows position={[0, FLOOR_Y, 0]} opacity={0.4} scale={4} blur={2.5} far={1.5} />
      <ExportHandle />
    </Canvas>
  )
}

// Turns the product to `productTurn` degrees, easing smoothly towards it
function Turntable({ children }: { children: ReactNode }) {
  const turn = useEditorStore((s) => s.productTurn)
  const ref = useRef<THREE.Group>(null)

  useFrame((_, delta) => {
    if (!ref.current) return
    const target = THREE.MathUtils.degToRad(turn)
    ref.current.rotation.y = THREE.MathUtils.damp(ref.current.rotation.y, target, 8, delta)
  })

  return <group ref={ref}>{children}</group>
}
