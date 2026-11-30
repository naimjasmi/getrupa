'use client'

import { useGLTF } from '@react-three/drei'
import { products, type ProductId } from '@/lib/products'
import { PlaceholderModel } from './PlaceholderModel'

type Props = { productId: ProductId; color: string }

// Draws the product's .glb, or a placeholder if the config has no model yet.
export function ProductModel({ productId, color }: Props) {
  const { model } = products[productId]
  if (!model) return <PlaceholderModel productId={productId} color={color} />
  return <GltfModel url={model} />
}

function GltfModel({ url }: { url: string }) {
  const { scene } = useGLTF(url)
  return <primitive object={scene} />
}
