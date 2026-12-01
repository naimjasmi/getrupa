'use client'

import { useState, type ReactNode } from 'react'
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
import { cn } from '@/lib/utils'

// On phones the controls are split into tabs, so nobody has to scroll past
// everything to reach one setting. On desktop every section shows at once.
type Tab = 'product' | 'design' | 'style'

const TABS: { id: Tab; label: string }[] = [
  { id: 'product', label: 'Product' },
  { id: 'design', label: 'Logo & text' },
  { id: 'style', label: 'Look' },
]

// A sidebar section, shown on phones only when its tab (`of`) is open
function Section({ title, of, open, children }: { title: string; of: Tab; open: Tab; children: ReactNode }) {
  return (
    <section className={cn('flex flex-col gap-2', of !== open && 'max-md:hidden')}>
      <h2 className="text-sm font-medium text-neutral-600">{title}</h2>
      {children}
    </section>
  )
}

// Layout: the page itself never scrolls.
// Phone: 3D view on top, tabs and controls underneath in their own panel.
// Desktop: controls in a sidebar on the left, 3D view fills the rest.
export default function EditorPage() {
  const background = useEditorStore((s) => s.background)
  const hasLogo = useEditorStore((s) => s.logoUrl !== null)
  const showingCustomModel = useEditorStore((s) => s.productId === 'custom')
  const [tab, setTab] = useState<Tab>('product')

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
        {/* Phone: tabs */}
        <div role="tablist" aria-label="Editor settings" className="flex border-b md:hidden">
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={cn(
                'flex-1 border-b-2 border-transparent py-2.5 text-sm font-medium text-neutral-500 transition-colors',
                tab === id && 'border-neutral-900 text-neutral-900',
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Controls scroll; the download area below them stays put */}
        <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4">
          {/* Desktop: home link at the top of the sidebar */}
          <Link
            href="/"
            className="hidden self-start text-lg font-bold tracking-tight font-stretch-semi-expanded md:block"
          >
            Rupa
          </Link>

          <Section title="Product" of="product" open={tab}>
            <ProductPicker />
          </Section>
          {showingCustomModel && (
            <Section title="Your model" of="product" open={tab}>
              <CustomModelSetup />
            </Section>
          )}
          <Section title="Colour" of="product" open={tab}>
            <ColorPicker />
          </Section>

          <Section title="Logo" of="design" open={tab}>
            <LogoUpload />
          </Section>
          {hasLogo && (
            <Section title="Logo position" of="design" open={tab}>
              <LogoPosition />
            </Section>
          )}
          <Section title="Text" of="design" open={tab}>
            <TextLayer />
          </Section>

          <Section title="Lighting" of="style" open={tab}>
            <LightingPicker />
          </Section>
          <Section title="Background" of="style" open={tab}>
            <BackgroundPicker />
          </Section>
        </div>

        <div className="border-t p-4">
          <ExportButton />
        </div>
      </aside>
    </main>
  )
}
