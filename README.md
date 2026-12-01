# Rupa

**See your product before it's made.**

Rupa ("appearance" in Malay) is a browser-based 3D mockup tool for small online sellers:
Shopee and TikTok Shop sellers, home businesses and merch printers. Pick a product, upload
your logo, turn it around in 3D, and download a realistic photo for your product listing.

<p>
  <img src="public/showcase/large-navy.jpg" width="24%" alt="Navy 950ml tumbler with a logo" />
  <img src="public/showcase/slim-sage.jpg" width="24%" alt="Sage 530ml tumbler with a logo" />
  <img src="public/showcase/mini-sand.jpg" width="24%" alt="Sand 200ml tumbler with a logo" />
  <img src="public/showcase/phone-case.jpg" width="24%" alt="Phone case with a full-back print" />
</p>

## Features

- **Products:** insulated tumblers in four sizes (200, 410, 530, 950 ml) and a phone case
- **Your own model:** upload any `.glb` and choose which part the design goes on
- **Design:** upload a logo, drag it on the product, resize and rotate it, add a line of text
- **Look:** product colour, lighting presets, solid, transparent or photo backgrounds
- **Camera:** preset angles (front, three-quarter, side, back, top) or free orbit
- **Export:** PNG in listing sizes (1:1 Shopee, 4:5 Instagram, 9:16 TikTok), or four angles at once
- **Bahasa Melayu / English** switch
- **Private by design:** no accounts, no database. Uploaded files never leave the device
  (they are read with `URL.createObjectURL`)

## Tech stack

- [Next.js](https://nextjs.org) (App Router) + TypeScript
- [React Three Fiber](https://r3f.docs.pmnd.rs) + [drei](https://drei.docs.pmnd.rs) for the 3D scene
- [Zustand](https://zustand.docs.pmnd.rs) for editor state
- Tailwind CSS + shadcn/ui
- Hosted on Vercel

## How products work

Products are data, not code. Each one is an entry in [`lib/products.ts`](lib/products.ts)
that points at a `.glb` file in `public/models/`:

```ts
tumbler: {
  name: 'Tumbler',
  printArea: 'Label',          // mesh the design is printed on
  printType: 'wrap',           // wrap | full | place
  colorParts: ['Body', 'Label'], // meshes that take the picked colour
  camera: [0, 0.5, 3],
  variants: {
    'large-950': { name: 'Large 950ml', shortName: '950ml', model: '/models/tumbler-large-950.glb' },
  },
}
```

The app finds the print area by **mesh name**, so a model can be swapped for a better one
without touching any 3D code, as long as it keeps the same names. Model conventions:

- Real-world size in metres, standing on `y = 0`, upright along `+Y`
- The front (where a logo goes) faces `+Z`
- The printable part is its own mesh (`Label` for tumblers, `BackPanel` for cases)

The current models are simple stand-ins built by [`scripts/make-models.mjs`](scripts/make-models.mjs)
(`npm run models`).

## Project structure

```
app/
  page.tsx             landing page
  editor/page.tsx      editor
components/
  landing/             hero and landing sections
  scene/               canvas, lights, product model, printed design
  sidebar/             upload, colour, text, lighting, background, export
lib/
  products.ts          product config
  store.ts             Zustand editor state
  export.ts            PNG export
  views.ts             camera presets and export sizes
  i18n.ts              English and Malay text
public/
  models/              .glb product models
  hdri/                lighting environments
scripts/
  make-models.mjs      builds the stand-in models
```

## Running locally

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Roadmap

- Licence key to remove the export watermark
- Short video export (turntable)
- More products (mugs, tote bags, t-shirts)
