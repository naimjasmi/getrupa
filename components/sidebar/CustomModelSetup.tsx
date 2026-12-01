'use client'

import { Button } from '@/components/ui/button'
import type { PrintSide, PrintType } from '@/lib/products'
import { useEditorStore } from '@/lib/store'

const PRINT_TYPES: { type: PrintType; label: string; hint: string }[] = [
  { type: 'place', label: 'Place', hint: 'A logo you can move and resize, like on a shirt' },
  { type: 'wrap', label: 'Around', hint: 'Moves around a round product, like a tumbler' },
  { type: 'full', label: 'Cover', hint: 'Fills the whole print area, like a case back' },
]

const SIDES: { side: PrintSide; label: string }[] = [
  { side: 0, label: 'Front' },
  { side: 90, label: 'Right' },
  { side: 180, label: 'Back' },
  { side: 270, label: 'Left' },
]

// Set-up for the user's own model: which part gets the print, how the print
// goes on, which way it faces, and which parts take the picked colour
export function CustomModelSetup() {
  const model = useEditorStore((s) => s.customModel)
  const update = useEditorStore((s) => s.updateCustomModel)
  const setCustomModel = useEditorStore((s) => s.setCustomModel)
  if (!model) return null

  const fileRow = (
    <div className="flex items-center justify-between gap-2">
      <span className="truncate text-sm text-neutral-700" title={model.fileName}>
        {model.fileName}
      </span>
      <div className="flex shrink-0 gap-1">
        <Button size="sm" variant="outline" onClick={() => document.getElementById('custom-model-input')?.click()}>
          Replace
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setCustomModel(null)}>
          Remove
        </Button>
      </div>
    </div>
  )

  if (model.error) {
    return (
      <div className="flex flex-col gap-2">
        {fileRow}
        <p className="text-xs text-red-700">{model.error}</p>
      </div>
    )
  }

  if (!model.meshes) {
    return (
      <div className="flex flex-col gap-2">
        {fileRow}
        <p className="text-xs text-neutral-500">Opening your model…</p>
      </div>
    )
  }

  const hint = PRINT_TYPES.find((p) => p.type === model.printType)?.hint

  return (
    <div className="flex flex-col gap-4">
      {fileRow}

      <label className="flex flex-col gap-1.5">
        <span className="text-sm text-neutral-700">Print area</span>
        <select
          value={model.printArea ?? ''}
          onChange={(e) => update({ printArea: e.target.value || null })}
          className="h-8 rounded-lg border border-input bg-background px-2 text-sm"
        >
          <option value="">No print</option>
          {model.meshes.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
        <span className="text-xs text-neutral-500">
          The part your logo goes on. Name it “Label” or “Print” in your 3D app and it’s picked
          for you.
        </span>
      </label>

      <div className="flex flex-col gap-1.5">
        <span className="text-sm text-neutral-700">Print style</span>
        <div className="flex gap-1">
          {PRINT_TYPES.map(({ type, label }) => (
            <Button
              key={type}
              size="sm"
              variant={model.printType === type ? 'default' : 'outline'}
              aria-pressed={model.printType === type}
              onClick={() => update({ printType: type })}
            >
              {label}
            </Button>
          ))}
        </div>
        {hint && <span className="text-xs text-neutral-500">{hint}</span>}
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-sm text-neutral-700">Print side</span>
        <div className="flex gap-1">
          {SIDES.map(({ side, label }) => (
            <Button
              key={side}
              size="sm"
              variant={model.printSide === side ? 'default' : 'outline'}
              aria-pressed={model.printSide === side}
              onClick={() => update({ printSide: side })}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1.5 text-sm text-neutral-700">Parts that take the colour</legend>
        <div className="flex max-h-40 flex-col gap-1 overflow-y-auto">
          {model.meshes.map((name) => (
            <label key={name} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={model.colorParts.includes(name)}
                onChange={(e) =>
                  update({
                    colorParts: e.target.checked
                      ? [...model.colorParts, name]
                      : model.colorParts.filter((part) => part !== name),
                  })
                }
              />
              <span className="truncate">{name}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  )
}
