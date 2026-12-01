'use client'

import Link from 'next/link'
import { FrameGuide } from '@/components/scene/FrameGuide'
import { Scene } from '@/components/scene/Scene'
import { ViewControls } from '@/components/scene/ViewControls'
import { BackgroundPicker } from '@/components/sidebar/BackgroundPicker'
import { ColorPicker } from '@/components/sidebar/ColorPicker'
import { CustomModelSetup } from '@/components/sidebar/CustomModelSetup'
import { ExportButton } from '@/components/sidebar/ExportButton'
import { LogoPosition } from '@/components/sidebar/LogoPosition'
import { LightingPicker } from '@/components/sidebar/LightingPicker'
import { LogoUpload } from '@/components/sidebar/LogoUpload'
import { ProductPicker } from '@/components/sidebar/ProductPicker'
import { TextLayer } from '@/components/sidebar/TextLayer'
import { backgroundStyle } from '@/lib/scene-options'
import { useEditorStore } from '@/lib/store'

// Layout: the page itself never scrolls.
// Phone: 3D view on top, controls underneath in their own scrolling panel.
// Desktop: controls in a sidebar on the left, 3D view fills the rest.
export default function EditorPage() {
  const background = useEditorStore((s) => s.background)
  const hasLogo = useEditorStore((s) => s.logoUrl !== null)
  const showingCustomModel = useEditorStore((s) => s.productId === 'custom')

  return (
    <main className="flex h-dvh flex-col overflow-hidden md:flex-row">
      {/* Same background as the exported image, so what you see is what you get */}
      <section
        className="relative h-[50dvh] shrink-0 md:h-auto md:flex-1"
        style={backgroundStyle(background)}
      >
        <Scene />
        <FrameGuide />
        <ViewControls />
        {/* Phone: home link in the corner of the 3D view */}
        <Link
          href="/"
          className="absolute top-3 left-3 rounded-lg bg-white/85 px-3 py-1.5 text-base font-bold tracking-tight backdrop-blur font-stretch-semi-expanded md:hidden"
        >
          Rupa
        </Link>
      </section>

      <aside className="flex min-h-0 flex-1 flex-col border-t md:order-first md:w-72 md:flex-none md:border-t-0 md:border-r">
        {/* Controls scroll; the download button below them stays put */}
        <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4">
          {/* Desktop: home link at the top of the sidebar */}
          <Link
            href="/"
            className="hidden self-start text-lg font-bold tracking-tight font-stretch-semi-expanded md:block"
          >
            Rupa
          </Link>

          <section className="flex flex-col gap-2">
            <h2 className="text-sm font-medium text-neutral-600">Product</h2>
            <ProductPicker />
          </section>

          {showingCustomModel && (
            <section className="flex flex-col gap-2">
              <h2 className="text-sm font-medium text-neutral-600">Your model</h2>
              <CustomModelSetup />
            </section>
          )}

          <section className="flex flex-col gap-2">
            <h2 className="text-sm font-medium text-neutral-600">Logo</h2>
            <LogoUpload />
          </section>

          {hasLogo && (
            <section className="flex flex-col gap-2">
              <h2 className="text-sm font-medium text-neutral-600">Logo position</h2>
              <LogoPosition />
            </section>
          )}

          <section className="flex flex-col gap-2">
            <h2 className="text-sm font-medium text-neutral-600">Text</h2>
            <TextLayer />
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="text-sm font-medium text-neutral-600">Colour</h2>
            <ColorPicker />
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="text-sm font-medium text-neutral-600">Lighting</h2>
            <LightingPicker />
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="text-sm font-medium text-neutral-600">Background</h2>
            <BackgroundPicker />
          </section>
        </div>

        <div className="border-t p-4">
          <ExportButton />
        </div>
      </aside>
    </main>
  )
}
