// Product config. Swap or add a product's models here without touching any
// 3D code. Model files live in public/models/ (see scripts/make-models.mjs for
// the naming rules every model follows).

// How the design goes on:
// - wrap:  a logo on a round product, movable around it (tumblers)
// - full:  the design covers the whole print area (phone case backs)
// - place: a logo placed on a flat-ish area, movable and resizable (jersey chest)
export type PrintType = 'wrap' | 'full' | 'place'

// Which way the print area faces, in degrees around the model:
// 0 front, 90 right, 180 back, 270 left. Built-in models all face front.
export type PrintSide = 0 | 90 | 180 | 270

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
  // Surface texture on the coloured parts: powder-coat grain or jersey knit
  finish: 'powder' | 'knit'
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
    finish: 'powder',
    camera: [0, 0.5, 3],
    variants: {
      'mini-200': { name: 'Mini 200ml', shortName: '200ml', model: '/models/tumbler-mini-200.glb' },
      'kids-410': { name: 'Kids 410ml', shortName: '410ml', model: '/models/tumbler-kids-410.glb' },
      'slim-530': { name: 'Slim 530ml', shortName: '530ml', model: '/models/tumbler-slim-530.glb' },
      'large-950': { name: 'Large 950ml', shortName: '950ml', model: '/models/tumbler-large-950.glb' },
    },
    defaultVariant: 'large-950',
  },
  phoneCase: {
    name: 'Phone case',
    printArea: 'BackPanel',
    printType: 'full',
    colorParts: ['Case', 'BackPanel'],
    finish: 'powder',
    camera: [0, 0, 2.5],
    variants: {
      standard: { name: 'Standard', shortName: 'Standard', model: '/models/phonecase.glb' },
    },
    defaultVariant: 'standard',
  },
  jersey: {
    name: 'Jersey',
    printArea: 'Front',
    printType: 'place',
    colorParts: ['Front', 'Body'],
    finish: 'knit',
    camera: [0, 0.1, 3],
    variants: {
      'round-neck': { name: 'Round neck', shortName: 'Round neck', model: '/models/jersey-round-neck.glb' },
    },
    defaultVariant: 'round-neck',
  },
} satisfies Record<string, Product>

export type ProductId = keyof typeof products

// Everything the 3D scene needs to show one product: a built-in product's
// chosen size, or the user's own uploaded model (see lib/active-product.ts)
export type ActiveProduct = {
  isCustom: boolean
  name: string
  model: string
  printArea: string | null // null until the user picks one for their model
  printType: PrintType
  printSide: PrintSide
  colorParts: string[]
  finish: Product['finish'] | null // null keeps the model's own surface
  camera: [number, number, number]
}

export const productIds = Object.keys(products) as ProductId[]

// The variant to show, falling back to the product's default if the id
// doesn't belong to this product
export function getVariant(productId: ProductId, variantId: string): Variant {
  const product: Product = products[productId]
  return product.variants[variantId] ?? product.variants[product.defaultVariant]
}
