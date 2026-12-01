'use client'

// A client component so the language switch applies instantly. The server
// still renders it (in English) for the first paint.
import Image from 'next/image'
import Link from 'next/link'
import { HeroControls } from '@/components/landing/HeroControls'
import { HeroStage } from '@/components/landing/HeroStage'
import { PullToRefresh } from '@/components/landing/PullToRefresh'
import { LangToggle } from '@/components/LangToggle'
import { useT } from '@/lib/i18n'

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream'

// Real downloads from the editor, with a sample logo (fictional brand).
// Product names and captions come from the dictionary (lib/i18n.ts).
const showcase = [
  { src: '/showcase/large-offwhite.jpg', variant: 'large-950', detail: 'largeOffwhite' },
  { src: '/showcase/slim-sage.jpg', variant: 'slim-530', detail: 'slimSage' },
  { src: '/showcase/phone-case.jpg', product: 'phoneCase', detail: 'phoneCase' },
  { src: '/showcase/kids-photo.jpg', variant: 'kids-410', detail: 'kidsPhoto' },
  { src: '/showcase/large-navy.jpg', variant: 'large-950', detail: 'largeNavy' },
  { src: '/showcase/mini-sand.jpg', variant: 'mini-200', detail: 'miniSand' },
] as const

export default function Home() {
  const t = useT()
  // A size name for bottles, the product name for the phone case
  const nameOf = (item: (typeof showcase)[number]) =>
    'variant' in item ? t.variants[item.variant] : t.products[item.product]

  return (
    <PullToRefresh>
      <div className="min-h-dvh bg-night text-fog">
        <main>
          {/* Hero: a full-screen studio backdrop, giant type, and the product in
              front of it that visitors can change right here */}
          <section className="relative overflow-hidden md:h-[100svh] md:min-h-[700px]">
            <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-5 md:px-10">
              <Link
                href="/"
                className={`rounded text-xl font-bold tracking-tight font-stretch-semi-expanded ${focusRing}`}
              >
                Rupa
              </Link>
              <div className="flex items-center gap-2">
                <LangToggle tone="dark" />
                <Link
                  href="/editor"
                  className={`rounded-lg border border-fog/15 bg-fog/5 px-3 py-1.5 text-sm font-medium backdrop-blur transition-colors hover:bg-fog/10 ${focusRing}`}
                >
                  {t.openEditor}
                </Link>
              </div>
            </header>

            <div className="relative h-[60svh] min-h-[400px] md:absolute md:inset-0 md:h-auto">
              <HeroStage />
            </div>

            <div className="relative z-10 flex flex-col gap-6 px-5 pb-8 md:absolute md:inset-x-0 md:bottom-0 md:flex-row md:flex-wrap md:items-end md:justify-between md:px-10 md:pb-10">
              <div className="max-w-sm">
                <h1 className="text-3xl leading-tight font-medium tracking-tight text-balance md:text-[2.5rem]">
                  {t.heroTitle}
                </h1>
                <p className="mt-3 leading-relaxed text-fog/70">
                  {t.heroBody}
                </p>
                <Link
                  href="/editor"
                  className={`mt-6 inline-flex rounded-xl bg-cream px-5 py-3 font-semibold text-night transition-colors hover:bg-cream/90 ${focusRing}`}
                >
                  {t.makeMockup}
                </Link>
              </div>

              <HeroControls />
            </div>
          </section>

          <section className="mx-auto max-w-6xl px-5 py-16 md:py-24">
            <h2 className="text-2xl font-bold tracking-tight font-stretch-semi-expanded md:text-3xl">
              {t.madeWithRupa}
            </h2>
            <p className="mt-3 max-w-xl leading-relaxed text-fog/70">
              {t.madeWithRupaBody}
            </p>
            <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6">
              {showcase.map((item) => (
                <li key={item.src}>
                  <figure>
                    <Image
                      src={item.src}
                      alt={`${nameOf(item)} ${t.mockupAlt}: ${t.showcase[item.detail].toLowerCase()}`}
                      width={900}
                      height={900}
                      sizes="(min-width: 768px) 33vw, 50vw"
                      className="aspect-square w-full rounded-2xl object-cover"
                    />
                    <figcaption className="mt-3">
                      <span className="block text-sm font-medium">{nameOf(item)}</span>
                      <span className="block text-sm text-fog/60">{t.showcase[item.detail]}</span>
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </section>

          <section className="mx-auto max-w-6xl px-5 pb-16 md:pb-24">
            <h2 className="text-2xl font-bold tracking-tight font-stretch-semi-expanded md:text-3xl">
              {t.questions}
            </h2>
            <div className="mt-8 max-w-2xl divide-y divide-fog/10 border-y border-fog/10">
              {t.faqs.map((faq) => (
                <details key={faq.q} className="group py-4">
                  <summary
                    className={`flex cursor-pointer list-none items-center justify-between gap-4 rounded font-medium ${focusRing}`}
                  >
                    {faq.q}
                    <span aria-hidden className="text-fog/50 transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-2 max-w-prose leading-relaxed text-fog/70">{faq.a}</p>
                </details>
              ))}
            </div>
          </section>
        </main>

        <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-fog/10 px-5 py-8 text-sm text-fog/60">
          <p>{t.footerMeaning}</p>
          <Link href="/editor" className={`rounded underline-offset-4 hover:underline ${focusRing}`}>
            {t.openTheEditor}
          </Link>
        </footer>
      </div>
    </PullToRefresh>
  )
}
