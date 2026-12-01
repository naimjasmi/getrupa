// Product config. Swap or add a product's models here without touching any
// 3D code. Model files live in public/models/ (see scripts/make-models.mjs for
// the naming rules every model follows).

export type PrintType = 'wrap' | 'full'

export type Variant = {
  name: string // shown in the editor, e.g. "Coffee 350ml"
  shortName: string // shown where space is tight, e.g. "350ml"
  model: string // path under public/, e.g. '/models/tumbler-coffee-350.glb'
}

export type Product = {
  name: string
  // Name of the mesh the user's design is printed on
  printArea: string
  printType: PrintType
  // Meshes whose names start with one of these take the colour picked in the
  // editor. Everything else (lids, straws, cameras) keeps its own colour.
  colorParts: string[]
  camera: [number, number, number]
  // Sizes or models of this product, in the order they're listed
  variants: Record<string, Variant>
  defaultVariant: string
}

export const products = {
  tumbler: {
    name: 'Tumbler',
    printArea: 'Label',
    printType: 'wrap',
    colorParts: ['Body', 'Label'],
    camera: [0, 0.5, 3],
    variants: {
      'coffee-350': { name: 'Coffee 350ml', shortName: '350ml', model: '/models/tumbler-coffee-350.glb' },
      'slim-470': { name: 'Slim 470ml', shortName: '470ml', model: '/models/tumbler-slim-470.glb' },
      'handle-710': { name: 'Handle 710ml', shortName: '710ml', model: '/models/tumbler-handle-710.glb' },
      'classic-900': { name: 'Classic 900ml', shortName: '900ml', model: '/models/tumbler-classic-900.glb' },
    },
    defaultVariant: 'classic-900',
  },
  phoneCase: {
    name: 'Phone case',
    printArea: 'BackPanel',
    printType: 'full',
    colorParts: ['Case', 'BackPanel'],
    camera: [0, 0, 2.5],
    variants: {
      standard: { name: 'Standard', shortName: 'Standard', model: '/models/phonecase.glb' },
    },
    defaultVariant: 'standard',
  },
} satisfies Record<string, Product>

export type ProductId = keyof typeof products

export const productIds = Object.keys(products) as ProductId[]

// The variant to show, falling back to the product's default if the id
// doesn't belong to this product
export function getVariant(productId: ProductId, variantId: string): Variant {
  const product: Product = products[productId]
  return product.variants[variantId] ?? product.variants[product.defaultVariant]
}
