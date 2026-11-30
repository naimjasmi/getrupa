# getrupa — 3D Product Mockup Generator

## What this is
Rupa ("appearance" in Malay) is a browser-based 3D mockup tool for small online sellers
(Shopee / TikTok Shop sellers, home businesses, merch printers in Malaysia).
A seller picks a product, uploads their logo or design, customises it in 3D, and exports
a realistic image or short video for their product listing.

Brand name on the site: **Rupa**. Repo / Vercel project / domain: **getrupa**.
Tagline idea: "See your product before it's made."

This is also a portfolio project, so code quality, structure and readable commits matter.

## Core rules
- **No database.** Everything runs in the browser. Uploaded images never leave the user's
  device (use `URL.createObjectURL`). No user accounts.
- **3D models are `.glb` files** in `public/models/`, never generated in code. Products are
  defined in a config file so assets can be swapped without touching 3D code.
- Each model's printable part must be a **separate mesh with a fixed name**
  (e.g. `Label`, `BackPanel`). The app finds the print area by that name.
- Must run smoothly on mid-range Android phones. Keep models small and compressed.

## Tech stack
- Next.js (App Router) + **TypeScript** (`strict: false` for now; developer is moving from JS)
- @react-three/fiber + @react-three/drei
- Zustand for editor state
- Tailwind CSS + shadcn/ui
- Later: ffmpeg.wasm (video export), Lemon Squeezy (licence keys)
- Hosted on Vercel

## Products (v1)
1. **Tumbler**: logo is placed and moved on the body (`printType: 'wrap'`)
2. **Phone case**: full back-panel print (`printType: 'full'`), start with 2–3 popular phone models

Product config shape:
```ts
// lib/products.ts
export const products = {
  tumbler: {
    name: 'Tumbler 900ml',
    model: '/models/tumbler.glb',
    printArea: 'Label',
    printType: 'wrap',
    camera: [0, 0.5, 3],
  },
  phoneCase: {
    name: 'Phone Case',
    model: '/models/phonecase.glb',
    printArea: 'BackPanel',
    printType: 'full',
    camera: [0, 0, 2.5],
  },
}
```

## Folder structure
```
app/
  page.tsx               landing page
  editor/page.tsx        editor
  pricing/page.tsx       (v2)
  activate/page.tsx      licence key entry (v2)
  api/license/route.ts   validates licence key with Lemon Squeezy (v2, only backend code)
components/
  scene/                 Canvas, lights, product model, decal
  sidebar/               upload, colour picker, sliders, presets
lib/
  store.ts               Zustand editor state
  products.ts            product config
  export.ts              PNG (and later video) export
public/models/           .glb files
```

## Roadmap
**v1 (current):** tumbler + phone case, logo upload, move/resize logo, product colour,
3 lighting presets (via drei `<Environment>`), background (solid / gradient / transparent),
PNG export with watermark, landing page + editor page.

**v2:** video export (canvas.captureStream + MediaRecorder → MP4 via ffmpeg.wasm, loaded
only on demand), licence key to remove watermark (Lemon Squeezy, unlock stored in
localStorage), preset camera angles, more products.

**v3:** batch export of angles, mobile-friendly editor, social sizes (1:1, 9:16, 4:5),
BM/English toggle.

## Technical notes
- PNG export: Canvas needs `gl={{ preserveDrawingBuffer: true }}`. For high-res, temporarily
  raise pixel ratio (2–4x), render, `toDataURL`, then restore.
- Transparent background: `gl={{ alpha: true }}` and no scene background.
- Watermark: draw onto a 2D canvas over the exported image when not Pro.
- Realism comes from materials + lighting: use `<Environment>` HDRI presets and
  `<ContactShadows>`; tune roughness/metalness per finish (matte ~0.6, glossy ~0.1).

## Design
- Simple enough for a non-technical seller to use without instructions.
- Avoid generic "AI-looking" UI: no purple gradients, glows, gradient text, emoji labels.
  Use the `unslop` skill when polishing UI.
- Designs are drafted in Figma first.

## Working style
- Explain changes briefly; developer is learning React Three Fiber and TypeScript.
- Prefer small, working steps over large rewrites.
- Ask before adding new dependencies.
