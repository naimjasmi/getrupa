import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { loadFile, saveFile } from './file-store'
import { products, type PrintSide, type PrintType, type ProductId } from './products'
import type { Background, LightingId } from './scene-options'
import type { ExportRatio, ViewPreset } from './views'

export type Lang = 'en' | 'ms'

// Where the logo sits on the print area. All values are relative, so the same
// settings work on any product size.
export type LogoTransform = {
  x: number // -1 to 1. Wrap: around the product (-180° to 180°). Full: left to right.
  y: number // -1 to 1, bottom to top
  scale: number // 1 = default size
  rotation: number // degrees, turning the logo in place
}

export const DEFAULT_LOGO_TRANSFORM: LogoTransform = { x: 0, y: 0, scale: 1, rotation: 0 }
// Text starts a little below the middle, under the logo, and wider than a
// logo would be (a line of text needs the width to be readable)
export const DEFAULT_TEXT_TRANSFORM: LogoTransform = { x: 0, y: -0.5, scale: 1.6, rotation: 0 }

export type TextFont = 'bold' | 'serif' | 'typewriter'

// A line of text printed on the product (a shop name, a tagline).
// Empty content means no text.
export type TextLayer = {
  content: string
  font: TextFont
  color: string
  transform: LogoTransform
}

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

// What a fresh design looks like. "Start over" goes back to this.
const FRESH_DESIGN = {
  productId: 'tumbler' as const,
  customModel: null,
  variantId: products.tumbler.defaultVariant,
  productColor: '#e8e4dc',
  logoUrl: null,
  logoTransform: DEFAULT_LOGO_TRANSFORM,
  text: { content: '', font: 'bold' as const, color: '#1f2430', transform: DEFAULT_TEXT_TRANSFORM },
  background: { type: 'solid' as const, color: '#dde3ea' }, // the `sweep` brand colour
  lighting: 'studio' as const,
  productTurn: 0,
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
  text: TextLayer
  // Behind the product, in the editor and in exported images
  background: Background
  lighting: LightingId
  // How far the product is turned on its turntable, in degrees
  productTurn: number
  // The last camera angle asked for; `count` changes on every request, so
  // asking for the same angle again still moves the camera back to it
  viewRequest: { preset: ViewPreset; count: number }
  // Shape of downloaded photos
  exportRatio: ExportRatio
  // Interface language: English or Bahasa Melayu
  lang: Lang

  setProductId: (id: ProductId | 'custom') => void
  setCustomModel: (file: File | null) => void
  updateCustomModel: (changes: Partial<CustomModel>) => void
  setVariantId: (id: string) => void
  setProductColor: (color: string) => void
  setLogo: (file: File | null) => void
  setLogoTransform: (changes: Partial<LogoTransform>) => void
  setBackground: (background: Background) => void
  setBackgroundPhoto: (file: File) => void
  setLighting: (lighting: LightingId) => void
  resetLogoTransform: () => void
  setText: (changes: Partial<Omit<TextLayer, 'transform'>>) => void
  setTextTransform: (changes: Partial<LogoTransform>) => void
  resetTextTransform: () => void
  turnProduct: (degrees: number) => void
  setView: (preset: ViewPreset) => void
  setExportRatio: (ratio: ExportRatio) => void
  setLang: (lang: Lang) => void
  // Clear the design (logo, text, photo, model, settings) and its saved
  // files. Keeps the language and photo size.
  startOver: () => void
}

export const useEditorStore = create<EditorState>()(
  persist(
    (set, get) => ({
      ...FRESH_DESIGN,
      viewRequest: { preset: 'front', count: 0 },
      exportRatio: '1:1',
      lang: 'en',

      setProductId: (productId) =>
        set(
          productId === 'custom'
            ? { productId, productTurn: 0 }
            : { productId, variantId: products[productId].defaultVariant, productTurn: 0 },
        ),
      setCustomModel: (file) => {
        const old = get().customModel
        if (old?.url) URL.revokeObjectURL(old.url)
        saveFile('model', file)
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
        saveFile('logo', file)
      },
      setLogoTransform: (changes) => set((s) => ({ logoTransform: { ...s.logoTransform, ...changes } })),
      resetLogoTransform: () => set({ logoTransform: DEFAULT_LOGO_TRANSFORM }),
      setText: (changes) => set((s) => ({ text: { ...s.text, ...changes } })),
      setTextTransform: (changes) =>
        set((s) => ({ text: { ...s.text, transform: { ...s.text.transform, ...changes } } })),
      resetTextTransform: () => set((s) => ({ text: { ...s.text, transform: DEFAULT_TEXT_TRANSFORM } })),
      setBackground: (background) => {
        // Leaving the photo behind: free it and forget the saved file
        const old = get().background
        if (old.type === 'photo' && background.type !== 'photo') {
          if (old.url) URL.revokeObjectURL(old.url)
          saveFile('backgroundPhoto', null)
        }
        set({ background })
      },
      setBackgroundPhoto: (file) => {
        const old = get().background
        if (old.type === 'photo' && old.url) URL.revokeObjectURL(old.url)
        saveFile('backgroundPhoto', file)
        set({ background: { type: 'photo', url: URL.createObjectURL(file) } })
      },
      setLighting: (lighting) => set({ lighting }),
      turnProduct: (degrees) => set((s) => ({ productTurn: s.productTurn + degrees })),
      setView: (preset) =>
        set((s) => ({ productTurn: 0, viewRequest: { preset, count: s.viewRequest.count + 1 } })),
      setExportRatio: (exportRatio) => set({ exportRatio }),
      setLang: (lang) => set({ lang }),
      startOver: () => {
        const { logoUrl, customModel, background } = get()
        if (logoUrl) URL.revokeObjectURL(logoUrl)
        if (customModel?.url) URL.revokeObjectURL(customModel.url)
        if (background.type === 'photo' && background.url) URL.revokeObjectURL(background.url)
        saveFile('logo', null)
        saveFile('model', null)
        saveFile('backgroundPhoto', null)
        // Also bring the camera back to the front
        set((s) => ({ ...FRESH_DESIGN, viewRequest: { preset: 'front', count: s.viewRequest.count + 1 } }))
      },
    }),
    {
      // Settings are saved in localStorage; files go to IndexedDB (see
      // restoreSession). Loaded after the first render (skipHydration), so
      // the server-rendered page and the browser agree.
      name: 'rupa-editor',
      version: 1,
      skipHydration: true,
      partialize: (s) => ({
        productId: s.productId,
        variantId: s.variantId,
        productColor: s.productColor,
        logoTransform: s.logoTransform,
        text: s.text,
        // A photo's blob: URL only lives as long as the page; the file is in
        // IndexedDB and gets a new URL on restore
        background: s.background.type === 'photo' ? { type: 'photo', url: '' } : s.background,
        lighting: s.lighting,
        exportRatio: s.exportRatio,
        lang: s.lang,
        // The file itself is in IndexedDB; its blob: URL only lives as long
        // as the page, so it's made again on restore
        customModel: s.customModel ? { ...s.customModel, url: '', error: null } : null,
      }),
      // Saved data from an older version may name a product that no longer
      // exists; fall back to the default then
      merge: (saved, current) => {
        const next = { ...current, ...(saved as Partial<EditorState>) }
        if (next.productId !== 'custom' && !(next.productId in products)) {
          next.productId = 'tumbler'
          next.variantId = products.tumbler.defaultVariant
        }
        return next
      },
    },
  ),
)

// Bring back the last session: settings from localStorage, then the logo
// and the user's model from IndexedDB. Called once when the app starts.
export async function restoreSession() {
  await useEditorStore.persist.rehydrate()
  const [logo, model, photo] = await Promise.all([
    loadFile('logo'),
    loadFile('model'),
    loadFile('backgroundPhoto'),
  ])
  const { customModel, productId, background } = useEditorStore.getState()
  useEditorStore.setState({
    ...(background.type === 'photo'
      ? {
          background: photo
            ? { type: 'photo', url: URL.createObjectURL(photo) }
            : { type: 'solid', color: '#dde3ea' },
        }
      : {}),
    logoUrl: logo ? URL.createObjectURL(logo) : null,
    customModel: customModel && model ? { ...customModel, url: URL.createObjectURL(model) } : null,
    // The model file is gone (cleared storage): show a built-in product
    ...(productId === 'custom' && !model
      ? { productId: 'tumbler' as const, variantId: products.tumbler.defaultVariant }
      : {}),
  })
}
