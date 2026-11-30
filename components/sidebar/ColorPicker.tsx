'use client'

import { useEditorStore } from '@/lib/store'
import { Swatches } from './Swatches'

// Common product colours sellers actually stock.
const PRODUCT_COLORS = [
  { name: 'Off-white', hex: '#e8e4dc' },
  { name: 'Black', hex: '#1f1f1f' },
  { name: 'Sand', hex: '#d6c3a5' },
  { name: 'Sage', hex: '#9caf88' },
  { name: 'Dusty pink', hex: '#d9a7a0' },
  { name: 'Navy', hex: '#2c3e5c' },
  { name: 'Red', hex: '#b83a3a' },
].map((c) => ({ id: c.hex, name: c.name, background: c.hex }))

export function ColorPicker() {
  const productColor = useEditorStore((s) => s.productColor)
  const setProductColor = useEditorStore((s) => s.setProductColor)

  return (
    <Swatches
      swatches={PRODUCT_COLORS}
      selectedId={productColor}
      onSelect={setProductColor}
      custom={{ color: productColor, onChange: setProductColor }}
    />
  )
}
