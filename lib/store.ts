import { create } from 'zustand'
import { products, type PrintSide, type PrintType, type ProductId } from './products'
import type { Background, LightingId } from './scene-options'

// Where the logo sits on the print area. All values are relative, so the same
// settings work on any product size.
export type LogoTransform = {
  x: number // -1 to 1. Wrap: around the product (-180° to 180°). Full: left to right.
  y: number // -1 to 1, bottom to top
  scale: number // 1 = default size
  rotation: number // degrees, turning the logo in place
}

export const DEFAULT_LOGO_TRANSFORM: LogoTransform = { x: 0, y: 0, scale: 1, rotation: 0 }

// A 3D model the user uploaded. Like their logo, it's a blob: URL and never
// leaves their device. The mesh list is filled in once it has loaded.
export type CustomModel = {
  url: string
  fileName: string
  meshes: string[] | null
  printArea: string | null
  printType: PrintType
  printSide: PrintSide
  colorParts: string[]
  error: string | null
}

type EditorState = {
  // A built-in product, or 'custom' for the user's own model
  productId: ProductId | 'custom'
  customModel: CustomModel | null
  // Which size or model of the product, a key of its `variants` in products.ts
  variantId: string
  productColor: string
  // A blob: URL pointing at the uploaded file. The image itself never
  // leaves the user's device.
  logoUrl: string | null
  logoTransform: LogoTransform
  // Behind the product, in the editor and in exported images
  background: Background
  lighting: LightingId
  // How far the product is turned on its turntable, in degrees
  productTurn: number
  // Changing this number resets the camera to the product's starting view
  viewResetCount: number

  setProductId: (id: ProductId | 'custom') => void
  setCustomModel: (file: File | null) => void
  updateCustomModel: (changes: Partial<CustomModel>) => void
  setVariantId: (id: string) => void
  setProductColor: (color: string) => void
  setLogo: (file: File | null) => void
  setLogoTransform: (changes: Partial<LogoTransform>) => void
  setBackground: (background: Background) => void
  setLighting: (lighting: LightingId) => void
  resetLogoTransform: () => void
  turnProduct: (degrees: number) => void
  resetView: () => void
}

export const useEditorStore = create<EditorState>()((set, get) => ({
  productId: 'tumbler',
  customModel: null,
  variantId: products.tumbler.defaultVariant,
  productColor: '#e8e4dc',
  logoUrl: null,
  logoTransform: DEFAULT_LOGO_TRANSFORM,
  background: { type: 'solid', color: '#dde3ea' }, // the `sweep` brand colour
  lighting: 'studio',
  productTurn: 0,
  viewResetCount: 0,

  setProductId: (productId) =>
    set(
      productId === 'custom'
        ? { productId, productTurn: 0 }
        : { productId, variantId: products[productId].defaultVariant, productTurn: 0 },
    ),
  setCustomModel: (file) => {
    const old = get().customModel
    if (old) URL.revokeObjectURL(old.url)
    if (!file) {
      // Back to a built-in product if the model being shown is removed
      set((s) => ({
        customModel: null,
        ...(s.productId === 'custom'
          ? { productId: 'tumbler' as const, variantId: products.tumbler.defaultVariant }
          : {}),
      }))
      return
    }
    set({
      productId: 'custom',
      productTurn: 0,
      customModel: {
        url: URL.createObjectURL(file),
        fileName: file.name,
        meshes: null,
        printArea: null,
        printType: 'place',
        printSide: 0,
        colorParts: [],
        error: null,
      },
    })
  },
  updateCustomModel: (changes) =>
    set((s) => (s.customModel ? { customModel: { ...s.customModel, ...changes } } : {})),
  setVariantId: (variantId) => set({ variantId, productTurn: 0 }),
  setProductColor: (productColor) => set({ productColor }),
  setLogo: (file) => {
    // Free the memory held by the previous upload
    const old = get().logoUrl
    if (old) URL.revokeObjectURL(old)
    set({ logoUrl: file ? URL.createObjectURL(file) : null })
  },
  setLogoTransform: (changes) => set((s) => ({ logoTransform: { ...s.logoTransform, ...changes } })),
  resetLogoTransform: () => set({ logoTransform: DEFAULT_LOGO_TRANSFORM }),
  setBackground: (background) => set({ background }),
  setLighting: (lighting) => set({ lighting }),
  turnProduct: (degrees) => set((s) => ({ productTurn: s.productTurn + degrees })),
  resetView: () => set((s) => ({ productTurn: 0, viewResetCount: s.viewResetCount + 1 })),
}))
