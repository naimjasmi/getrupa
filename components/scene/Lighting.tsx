'use client'

import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { lightingPresets, type LightingId } from '@/lib/scene-options'

// Renderer settings for every 3D view (editor and landing page). Call from a
// Canvas's onCreated.
// Neutral tone mapping (Khronos PBR Neutral) is made for product shots: it
// keeps colours close to the real thing, so a navy bottle looks navy. The
// default (ACES) brightens and shifts colours.
export function setUpRenderer(gl: THREE.WebGLRenderer) {
  gl.toneMapping = THREE.NeutralToneMapping
  gl.toneMappingExposure = EXPOSURE
}

const EXPOSURE = 1

// Lights the product. Studio is built from neutral white softboxes, so it
// never tints the product's colour. The other presets are HDR photos of real
// places, with soft fill panels added so their dark areas don't show up as
// dark stripes on the product.
export function Lighting({ preset }: { preset: LightingId }) {
  const { file } = lightingPresets[preset]
  return (
    <>
      {file ? (
        <Environment files={file} resolution={512}>
          {/* Left, right and above. Each one faces the product (the default
              target). Nothing in front: that's where the HDR's main light is. */}
          <Lightformer form="rect" intensity={1.2} position={[-4, 1, 2]} scale={[3, 6, 1]} />
          <Lightformer form="rect" intensity={0.8} position={[4, 1, 2]} scale={[3, 6, 1]} />
          <Lightformer form="rect" intensity={0.6} position={[0, 5, 1]} scale={[6, 3, 1]} />
        </Environment>
      ) : (
        <Environment resolution={512}>
          <StudioSoftboxes />
        </Environment>
      )}
      <LightsFollowCamera />
    </>
  )
}

// A classic product photography setup, in pure white. Positions are relative
// to the camera, which looks along -Z (see LightsFollowCamera).
function StudioSoftboxes() {
  return (
    <>
      {/* Key: large and soft, front left */}
      <Lightformer form="rect" intensity={5} position={[-3, 2, 3]} scale={[4, 5, 1]} />
      {/* Fill: weaker, front right, so the shadow side isn't black */}
      <Lightformer form="rect" intensity={2.6} position={[3.5, 1, 2.5]} scale={[3, 5, 1]} />
      {/* Front: a soft highlight down the middle of round products */}
      <Lightformer form="rect" intensity={2} position={[0, 1, 6]} scale={[2, 6, 1]} />
      {/* Top and rim: separate the product from the background */}
      <Lightformer form="rect" intensity={2.4} position={[0, 6, 0]} scale={[6, 6, 1]} />
      <Lightformer form="rect" intensity={2.4} position={[0, 1.5, -5]} scale={[8, 3, 1]} />
    </>
  )
}

// Turns the lighting with the camera as it orbits and tilts, so the lights
// stay in the same place relative to the viewer (like a photographer's light
// stands moving with the camera). Without this, orbiting moves the camera
// through the light's dark side and dark stripes slide across the product.
function LightsFollowCamera() {
  useFrame(({ camera, scene }) => {
    scene.environmentRotation.copy(camera.rotation)
  })
  return null
}
