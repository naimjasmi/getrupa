// Product config. Swap a product's assets here without touching any 3D code.

export type PrintType = 'wrap' | 'full'

export type Product = {
  name: string
  // Path to the .glb in public/models/. `null` = no model yet, so a
  // placeholder shape is drawn instead (see components/scene/PlaceholderModel).
  model: string | null
  // Name of the mesh the user's design is printed on.
  printArea: string
  printType: PrintType
  camera: [number, number, number]
}

export const products = {
  tumbler: {
    name: 'Tumbler 900ml',
    model: null, // TODO: '/models/tumbler.glb'
    printArea: 'Label',
    printType: 'wrap',
    camera: [0, 0.5, 3],
  },
  phoneCase: {
    name: 'Phone Case',
    model: null, // TODO: '/models/phonecase.glb'
    printArea: 'BackPanel',
    printType: 'full',
    camera: [0, 0, 2.5],
  },
} satisfies Record<string, Product>

export type ProductId = keyof typeof products
