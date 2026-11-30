'use client'

import { Suspense, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, Environment, OrbitControls } from '@react-three/drei'
import { lightingPresets } from '@/lib/scene-options'
import { useEditorStore } from '@/lib/store'
import { ProductModel } from '@/components/scene/ProductModel'

// A slowly turning tumbler for the landing page. Uses the same store as the
// editor, so a colour picked here is still selected when the editor opens.
export default function HeroScene() {
  const productColor = useEditorStore((s) => s.productColor)
  // Respect the "reduce motion" setting: no auto-rotation, dragging still works
  const [reduceMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0.35, 3.3], fov: 40 }}>
      <OrbitControls
        autoRotate={!reduceMotion}
        autoRotateSpeed={1.2}
        enableZoom={false} // so scrolling the page doesn't zoom the product
        enablePan={false}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={Math.PI / 2}
      />
      <Suspense fallback={null}>
        <Environment files={lightingPresets.studio.file} />
        <ProductModel productId="tumbler" color={productColor} />
      </Suspense>
      <ContactShadows position={[0, -0.8, 0]} opacity={0.35} scale={4} blur={2.5} far={1.5} />
    </Canvas>
  )
}
