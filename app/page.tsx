import Link from 'next/link'
import { HeroControls } from '@/components/landing/HeroControls'
import { HeroStage } from '@/components/landing/HeroStage'

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream'

const steps = [
  {
    title: 'Pick a product',
    text: 'A tumbler in four sizes, a phone case or a jersey, in the colour you sell.',
  },
  {
    title: 'Add your logo',
    text: 'Upload a PNG, JPG or WebP and place it where it will be printed.',
  },
  {
    title: 'Save the photo',
    text: 'Download a sharp image, ready for your Shopee or TikTok Shop listing.',
  },
]

export default function Home() {
  return (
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
            <Link
              href="/editor"
              className={`rounded-lg border border-fog/15 bg-fog/5 px-3 py-1.5 text-sm font-medium backdrop-blur transition-colors hover:bg-fog/10 ${focusRing}`}
            >
              Open editor
            </Link>
          </header>

          <div className="relative h-[60svh] min-h-[400px] md:absolute md:inset-0 md:h-auto">
            <HeroStage />
          </div>

          <div className="relative z-10 flex flex-col gap-6 px-5 pb-8 md:absolute md:inset-x-0 md:bottom-0 md:flex-row md:flex-wrap md:items-end md:justify-between md:px-10 md:pb-10">
            <div className="max-w-sm">
              <h1 className="text-3xl leading-tight font-medium tracking-tight text-balance md:text-[2.5rem]">
                See your product before it’s made
              </h1>
              <p className="mt-3 leading-relaxed text-fog/70">
                Put your logo on a tumbler, phone case or jersey and save a photo for your Shopee or
                TikTok Shop listing. No sign-up, and your images stay on your device.
              </p>
              <Link
                href="/editor"
                className={`mt-6 inline-flex rounded-xl bg-cream px-5 py-3 font-semibold text-night transition-colors hover:bg-cream/90 ${focusRing}`}
              >
                Make a mockup
              </Link>
            </div>

            <HeroControls />
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16 md:py-24">
          <h2 className="text-2xl font-bold tracking-tight font-stretch-semi-expanded md:text-3xl">
            How it works
          </h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-3 md:gap-10">
            {steps.map((step, i) => (
              <li key={step.title} className="border-t border-fog/15 pt-5">
                <span className="text-4xl font-bold text-fog/25 font-stretch-semi-expanded">
                  {i + 1}
                </span>
                <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
                <p className="mt-1 max-w-xs leading-relaxed text-fog/70">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-fog/10 px-5 py-8 text-sm text-fog/60">
        <p>Rupa means “appearance” in Malay.</p>
        <Link href="/editor" className={`rounded underline-offset-4 hover:underline ${focusRing}`}>
          Open the editor
        </Link>
      </footer>
    </div>
  )
}
