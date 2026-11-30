import Link from 'next/link'
import { HeroDemo } from '@/components/landing/HeroDemo'

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

const steps = [
  {
    title: 'Pick a product',
    text: 'A 900ml tumbler or a phone case, in the colour you sell.',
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
    <div className="min-h-dvh bg-paper text-ink">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Link
          href="/"
          className={`rounded text-xl font-bold tracking-tight font-stretch-semi-expanded ${focusRing}`}
        >
          Rupa
        </Link>
        <Link
          href="/editor"
          className={`rounded-lg border border-ink/15 px-3 py-1.5 text-sm font-medium hover:bg-white ${focusRing}`}
        >
          Open editor
        </Link>
      </header>

      <main>
        {/* Hero, set on a studio backdrop like a product photo */}
        <section className="mx-3 rounded-3xl bg-sweep md:mx-5">
          <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 pt-10 pb-8 md:grid-cols-[1.25fr_1fr] md:py-16">
            <div>
              <h1 className="text-[2.75rem] leading-[0.95] font-bold tracking-tight text-balance font-stretch-semi-expanded sm:text-6xl lg:text-[4.25rem]">
                See your product before it’s made.
              </h1>
              <p className="mt-5 max-w-md text-lg leading-relaxed text-ink/75">
                Put your logo on a tumbler or phone case, turn it around in 3D, and save a photo
                for your shop listing. It all happens in your browser.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
                <Link
                  href="/editor"
                  className={`rounded-xl bg-brand px-5 py-3 font-semibold text-white hover:bg-brand/90 ${focusRing}`}
                >
                  Make a mockup
                </Link>
                <p className="text-sm text-ink/70">No sign-up. Your images stay on your device.</p>
              </div>
            </div>

            <HeroDemo />
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16 md:py-24">
          <h2 className="text-2xl font-bold tracking-tight font-stretch-semi-expanded md:text-3xl">
            How it works
          </h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-3 md:gap-10">
            {steps.map((step, i) => (
              <li key={step.title} className="border-t border-ink/15 pt-5">
                <span className="text-4xl font-bold text-ink/25 font-stretch-semi-expanded">
                  {i + 1}
                </span>
                <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
                <p className="mt-1 max-w-xs leading-relaxed text-ink/75">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-ink/10 px-5 py-8 text-sm text-ink/70">
        <p>Rupa means “appearance” in Malay.</p>
        <Link href="/editor" className={`rounded underline-offset-4 hover:underline ${focusRing}`}>
          Open the editor
        </Link>
      </footer>
    </div>
  )
}
