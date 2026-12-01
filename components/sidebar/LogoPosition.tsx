'use client'

import { Slider } from '@/components/ui/slider'
import { Button } from '@/components/ui/button'
import { useActiveProduct } from '@/lib/active-product'
import type { PrintType } from '@/lib/products'
import { useEditorStore, type LogoTransform } from '@/lib/store'

type Control = {
  key: keyof LogoTransform
  label: string
  min: number
  max: number
  step: number
}

// Labels match what the slider does on each kind of product
const WRAP_CONTROLS: Control[] = [
  { key: 'x', label: 'Around', min: -1, max: 1, step: 0.01 },
  { key: 'y', label: 'Up and down', min: -1, max: 1, step: 0.01 },
  { key: 'scale', label: 'Size', min: 0.3, max: 2, step: 0.01 },
  { key: 'rotation', label: 'Rotate', min: -180, max: 180, step: 1 },
]

const FULL_CONTROLS: Control[] = [
  { key: 'x', label: 'Left and right', min: -1, max: 1, step: 0.01 },
  { key: 'y', label: 'Up and down', min: -1, max: 1, step: 0.01 },
  { key: 'scale', label: 'Zoom', min: 0.5, max: 3, step: 0.01 },
  { key: 'rotation', label: 'Rotate', min: -180, max: 180, step: 1 },
]

const PLACE_CONTROLS: Control[] = [
  { key: 'x', label: 'Left and right', min: -1, max: 1, step: 0.01 },
  { key: 'y', label: 'Up and down', min: -1, max: 1, step: 0.01 },
  { key: 'scale', label: 'Size', min: 0.3, max: 3, step: 0.01 },
  { key: 'rotation', label: 'Rotate', min: -180, max: 180, step: 1 },
]

const CONTROLS = { wrap: WRAP_CONTROLS, full: FULL_CONTROLS, place: PLACE_CONTROLS }

type Props = {
  // Used to tell this print's sliders apart from another's
  id: string
  transform: LogoTransform
  onChange: (changes: Partial<LogoTransform>) => void
  onReset: () => void
  // Text uses its own print type on some products (see textPrintType)
  printType?: PrintType
}

// Position sliders for a print on the product: the logo, or the text
export function PrintPosition({ id, transform, onChange, onReset, printType }: Props) {
  const product = useActiveProduct()
  if (!product) return null
  const controls = CONTROLS[printType ?? product.printType]

  return (
    <div className="flex flex-col gap-4">
      {controls.map((control) => (
        <div key={control.key} className="flex flex-col gap-2">
          <span id={`${id}-${control.key}`} className="text-sm text-neutral-700">
            {control.label}
          </span>
          <Slider
            aria-labelledby={`${id}-${control.key}`}
            min={control.min}
            max={control.max}
            step={control.step}
            // Pass an array: a single number makes this slider draw two handles
            value={[transform[control.key]]}
            onValueChange={(value) => onChange({ [control.key]: Array.isArray(value) ? value[0] : value })}
          />
        </div>
      ))}
      <Button variant="outline" size="sm" className="self-start" onClick={onReset}>
        Reset position
      </Button>
    </div>
  )
}

export function LogoPosition() {
  const transform = useEditorStore((s) => s.logoTransform)
  const onChange = useEditorStore((s) => s.setLogoTransform)
  const onReset = useEditorStore((s) => s.resetLogoTransform)
  return <PrintPosition id="logo" transform={transform} onChange={onChange} onReset={onReset} />
}
