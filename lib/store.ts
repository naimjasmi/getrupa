import { create } from 'zustand'
import type { ProductId } from './products'

type EditorState = {
  productId: ProductId
  productColor: string
  // A blob: URL pointing at the uploaded file. The image itself never
  // leaves the user's device.
  logoUrl: string | null
  // Colour behind the product, in the editor and in exported images.
  // (Background options come later; for now it's fixed.)
  background: string
  setProductId: (id: ProductId) => void
  setProductColor: (color: string) => void
  setLogo: (file: File | null) => void
}

export const useEditorStore = create<EditorState>()((set, get) => ({
  productId: 'tumbler',
  productColor: '#e8e4dc',
  logoUrl: null,
  background: '#dde3ea', // same as the `sweep` brand colour
  setProductId: (productId) => set({ productId }),
  setProductColor: (productColor) => set({ productColor }),
  setLogo: (file) => {
    // Free the memory held by the previous upload
    const old = get().logoUrl
    if (old) URL.revokeObjectURL(old)
    set({ logoUrl: file ? URL.createObjectURL(file) : null })
  },
}))
