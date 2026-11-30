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

function Tumbler({ color }: { color: string }) {
  return (
    <group position={[0, 0.05, 0]}>
      {/* Body: slightly tapered cylinder, radius 0.30 at the base, 0.36 at the top */}
      <mesh name="Body" position={[0, -0.2, 0]} castShadow>
        <cylinderGeometry args={[0.36, 0.3, 1.3, 64]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>

      {/* Print area: an open sleeve sitting just outside the body */}
      <mesh name="Label" position={[0, -0.25, 0]}>
        <cylinderGeometry args={[0.3435, 0.3158, 0.6, 64, 1, true]} />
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
