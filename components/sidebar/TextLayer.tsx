'use client'

import { Button } from '@/components/ui/button'
import { FONT_NAMES } from '@/components/scene/textTexture'
import { useActiveProduct } from '@/lib/active-product'
import { textPrintType } from '@/lib/products'
import { useEditorStore, type TextFont } from '@/lib/store'
import { PrintPosition } from './LogoPosition'
import { Swatches } from './Swatches'

const TEXT_COLORS = [
  { name: 'Ink', hex: '#1f2430' },
  { name: 'White', hex: '#ffffff' },
  { name: 'Red', hex: '#b83a3a' },
  { name: 'Gold', hex: '#c9a14a' },
  { name: 'Navy', hex: '#2c3e5c' },
].map((c) => ({ id: c.hex, name: c.name, background: c.hex }))

// A line of text printed on the product: what it says, its style, colour
// and position
export function TextLayer() {
  const text = useEditorStore((s) => s.text)
  const setText = useEditorStore((s) => s.setText)
  const setTextTransform = useEditorStore((s) => s.setTextTransform)
  const resetTextTransform = useEditorStore((s) => s.resetTextTransform)
  const product = useActiveProduct()

  return (
    <div className="flex flex-col gap-3">
      <input
        type="text"
        value={text.content}
        onChange={(e) => setText({ content: e.target.value })}
        placeholder="Shop name or tagline"
        maxLength={40}
        aria-label="Text on the product"
        className="h-9 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      />

      {text.content.trim() && (
        <>
          <div role="group" aria-label="Text style" className="flex gap-1">
            {(Object.keys(FONT_NAMES) as TextFont[]).map((font) => (
              <Button
                key={font}
                size="sm"
                variant={text.font === font ? 'default' : 'outline'}
                aria-pressed={text.font === font}
                onClick={() => setText({ font })}
              >
                {FONT_NAMES[font]}
              </Button>
            ))}
          </div>
          <Swatches
            swatches={TEXT_COLORS}
            selectedId={text.color}
            onSelect={(color) => setText({ color })}
            custom={{ color: text.color, onChange: (color) => setText({ color }) }}
          />
          <PrintPosition
            id="text"
            transform={text.transform}
            onChange={setTextTransform}
            onReset={resetTextTransform}
            printType={product ? textPrintType(product.printType) : undefined}
          />
        </>
      )}
    </div>
  )
}
