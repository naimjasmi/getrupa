'use client'

import { Environment, Lightformer } from '@react-three/drei'
import { lightingPresets, type LightingId } from '@/lib/scene-options'

// Lights the product with an HDR photo of a real place (most of the realism)
// plus soft "fill" panels, like a photographer's reflectors. HDR photos have
// dark areas, and without the fill the product's edges reflect them and turn
// almost black. The panels are drawn into the lighting itself, so they also
// show up as soft highlights.
export function Lighting({ preset }: { preset: LightingId }) {
  return (
    <Environment files={lightingPresets[preset].file} resolution={512}>
      {/* Left, right and above. Each one faces the product (the default target). */}
      <Lightformer form="rect" intensity={1.2} position={[-4, 1, 2]} scale={[3, 6, 1]} />
      <Lightformer form="rect" intensity={0.8} position={[4, 1, 2]} scale={[3, 6, 1]} />
      <Lightformer form="rect" intensity={0.6} position={[0, 5, 1]} scale={[6, 3, 1]} />
    </Environment>
  )
}
