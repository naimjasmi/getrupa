import { create } from 'zustand'
import type { ProductId } from './products'

// Where the logo sits on the print area. All values are relative, so the same
// settings work on any product size.
export type LogoTransform = {
  x: number // -1 to 1. Wrap: around the product (-180° to 180°). Full: left to right.
  y: number // -1 to 1, bottom to top
  scale: number // 1 = default size
  rotation: number // degrees, turning the logo in place
}

export const DEFAULT_LOGO_TRANSFORM: LogoTransform = { x: 0, y: 0, scale: 1, rotation: 0 }

type EditorState = {
  productId: ProductId
  productColor: string
  // A blob: URL pointing at the uploaded file. The image itself never
  // leaves the user's device.
  logoUrl: string | null
  logoTransform: LogoTransform
  // Colour behind the product, in the editor and in exported images.
  // (Background options come later; for now it's fixed.)
  background: string
  // How far the product is turned on its turntable, in degrees
  productTurn: number
  // Changing this number resets the camera to the product's starting view
  viewResetCount: number

  setProductId: (id: ProductId) => void
  setProductColor: (color: string) => void
  setLogo: (file: File | null) => void
  setLogoTransform: (changes: Partial<LogoTransform>) => void
  resetLogoTransform: () => void
  turnProduct: (degrees: number) => void
  resetView: () => void
}

export const useEditorStore = create<EditorState>()((set, get) => ({
  productId: 'tumbler',
  productColor: '#e8e4dc',
  logoUrl: null,
  logoTransform: DEFAULT_LOGO_TRANSFORM,
  background: '#dde3ea', // same as the `sweep` brand colour
  productTurn: 0,
  viewResetCount: 0,

  setProductId: (productId) => set({ productId, productTurn: 0 }),
  setProductColor: (productColor) => set({ productColor }),
  setLogo: (file) => {
    // Free the memory held by the previous upload
    const old = get().logoUrl
    if (old) URL.revokeObjectURL(old)
    set({ logoUrl: file ? URL.createObjectURL(file) : null })
  },
  setLogoTransform: (changes) => set((s) => ({ logoTransform: { ...s.logoTransform, ...changes } })),
  resetLogoTransform: () => set({ logoTransform: DEFAULT_LOGO_TRANSFORM }),
  turnProduct: (degrees) => set((s) => ({ productTurn: s.productTurn + degrees })),
  resetView: () => set((s) => ({ productTurn: 0, viewResetCount: s.viewResetCount + 1 })),
}))
