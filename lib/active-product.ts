import { useMemo } from 'react'
import { getVariant, products, type ActiveProduct, type Product } from './products'
import { useEditorStore, type CustomModel } from './store'

const CUSTOM_CAMERA: [number, number, number] = [0, 0.4, 3]

// The product currently on screen, built-in or the user's own model, in one
// shape the 3D scene can use. null while there's nothing to show.
export function useActiveProduct(): ActiveProduct | null {
  const productId = useEditorStore((s) => s.productId)
  const variantId = useEditorStore((s) => s.variantId)
  const customModel = useEditorStore((s) => s.customModel)

  return useMemo(() => {
    if (productId === 'custom') {
      // No model yet, or its file is still being restored
      if (!customModel?.url) return null
      return {
        isCustom: true,
        name: customModel.fileName,
        model: customModel.url,
        printArea: customModel.printArea,
        printType: customModel.printType,
        printSide: customModel.printSide,
        colorParts: customModel.colorParts,
        finish: null,
        camera: CUSTOM_CAMERA,
      }
    }
    const product: Product = products[productId]
    return {
      isCustom: false,
      name: product.name,
      model: getVariant(productId, variantId).model,
      printArea: product.printArea,
      printType: product.printType,
      printSide: 0,
      colorParts: product.colorParts,
      finish: product.finish,
      camera: product.camera,
    }
  }, [productId, variantId, customModel])
}

// First guess at a custom model's set-up, once its meshes are known:
// - print area: a part with a conventional print-area name if there is one,
//   otherwise the biggest part
// - colour: the print area plus any parts named "Body…" (the convention
//   Rupa's own models use), so the whole body changes colour together
export function guessCustomSetup(meshes: { name: string; area: number }[]): Partial<CustomModel> {
  const named = meshes.find((m) => /^(label|backpanel|front|print)/i.test(m.name))
  const biggest = [...meshes].sort((a, b) => b.area - a.area)[0]
  const printArea = (named ?? biggest)?.name ?? null
  const bodyParts = meshes.map((m) => m.name).filter((name) => /^body/i.test(name))
  return {
    meshes: meshes.map((m) => m.name),
    printArea,
    colorParts: [...new Set([...(printArea ? [printArea] : []), ...bodyParts])],
  }
}
