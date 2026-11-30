'use client'

import { RoundedBox } from '@react-three/drei'
import type { ProductId } from '@/lib/products'

// Simple stand-in shapes until the real .glb files exist.
// Like the real models, each one has a printable mesh with a fixed name
// ("Label" / "BackPanel"), so code that looks up the print area works on both.
// Both shapes are 1.6 units tall, centred on the origin (bottom at y = -0.8).

type Props = { productId: ProductId; color: string }

export function PlaceholderModel({ productId, color }: Props) {
  return productId === 'tumbler' ? <Tumbler color={color} /> : <PhoneCase color={color} />
}

// The tumbler body tapers from radius 0.30 at the base (y = -0.85) to 0.36 at
// the top (y = 0.45). This gives the radius at any height, so the body's three
// sections line up exactly with no visible seams.
const BODY_BOTTOM = -0.85
const BODY_TOP = 0.45
const bodyRadius = (y: number) => 0.3 + ((y - BODY_BOTTOM) / (BODY_TOP - BODY_BOTTOM)) * 0.06

// One section of the body, from height y0 up to y1. Sections are open tubes:
// a closed end at a joint would show as a thin line.
function BodySection({ name, y0, y1, color }: {
  name: string
  y0: number
  y1: number
  color: string
}) {
  return (
    <mesh name={name} position={[0, (y0 + y1) / 2, 0]} castShadow>
      <cylinderGeometry args={[bodyRadius(y1), bodyRadius(y0), y1 - y0, 64, 1, true]} />
      <meshStandardMaterial color={color} roughness={0.6} />
    </mesh>
  )
}

function Tumbler({ color }: { color: string }) {
  return (
    <group position={[0, 0.05, 0]}>
      {/* Body in three stacked sections; the middle one is the print area */}
      <BodySection name="BodyLower" y0={BODY_BOTTOM} y1={-0.5} color={color} />
      <BodySection name="Label" y0={-0.5} y1={0.1} color={color} />
      <BodySection name="BodyUpper" y0={0.1} y1={BODY_TOP} color={color} />
      {/* Base (the top is covered by the lid) */}
      <mesh name="Base" position={[0, BODY_BOTTOM, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[bodyRadius(BODY_BOTTOM), 64]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>

      {/* Lid */}
      <mesh name="Lid" position={[0, 0.51, 0]} castShadow>
        <cylinderGeometry args={[0.37, 0.37, 0.12, 64]} />
        <meshStandardMaterial color="#2b2b2b" roughness={0.4} />
      </mesh>
      <mesh name="LidTop" position={[0, 0.63, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.14, 0.12, 32]} />
        <meshStandardMaterial color="#2b2b2b" roughness={0.4} />
      </mesh>
    </group>
  )
}

function PhoneCase({ color }: { color: string }) {
  return (
    <group>
      <RoundedBox name="Case" args={[0.78, 1.6, 0.1]} radius={0.06} smoothness={4} castShadow>
        <meshStandardMaterial color={color} roughness={0.5} />
      </RoundedBox>

      {/* Print area: a flat panel just in front of the back of the case */}
      <mesh name="BackPanel" position={[0, 0, 0.051]}>
        <planeGeometry args={[0.7, 1.52]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>

      {/* Camera bump */}
      <RoundedBox name="CameraBump" args={[0.26, 0.26, 0.03]} radius={0.05} position={[-0.2, 0.58, 0.066]}>
        <meshStandardMaterial color="#1f1f1f" roughness={0.3} />
      </RoundedBox>
    </group>
  )
}
