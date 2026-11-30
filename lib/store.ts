import { create } from 'zustand'
import type { ProductId } from './products'

type EditorState = {
  productId: ProductId
  productColor: string
  setProductId: (id: ProductId) => void
  setProductColor: (color: string) => void
}

export const useEditorStore = create<EditorState>()((set) => ({
  productId: 'tumbler',
  productColor: '#e8e4dc',
  setProductId: (productId) => set({ productId }),
  setProductColor: (productColor) => set({ productColor }),
}))
