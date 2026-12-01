import Image from 'next/image'
import Link from 'next/link'
import { HeroControls } from '@/components/landing/HeroControls'
import { HeroStage } from '@/components/landing/HeroStage'

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream'

// Real downloads from the editor, with a sample logo (fictional brand)
const showcase = [
  { src: '/showcase/large-offwhite.jpg', product: 'Large 950ml', detail: 'Off-white on studio grey' },
  { src: '/showcase/slim-sage.jpg', product: 'Slim 530ml', detail: 'Sage on a mint gradient' },
  { src: '/showcase/phone-case.jpg', product: 'Phone case', detail: 'Full back print, three-quarter view' },
  { src: '/showcase/kids-photo.jpg', product: 'Kids 410ml', detail: 'Dusty pink on your own photo' },
  { src: '/showcase/large-navy.jpg', product: 'Large 950ml', detail: 'Navy with logo and shop name' },
  { src: '/showcase/mini-sand.jpg', product: 'Mini 200ml', detail: 'Sand on charcoal' },
]

// Answers to what sellers worry about before trying it
const faqs = [
  {
    q: 'Is Rupa free?',
    a: 'Yes. Make as many mockups as you like and download them for free. Free downloads have a small “Made with Rupa” mark in the corner.',
  },
  {
    q: 'Is my logo uploaded anywhere?',
    a: 'No. Your logo, photos and 3D models stay in your browser, on your device. Rupa doesn’t have a server that receives them.',
  },
  {
    q: 'What files can I use?',
    a: 'Logos and photos: PNG, JPG or WebP. A PNG with a transparent background looks best on products. You can also bring your own 3D model as a .glb file.',
  },
  {
    q: 'What size are the photos?',
    a: 'Square (1:1) for Shopee, 4:5 for Instagram, or 9:16 for TikTok, 2048 pixels on the long side. Sharp enough for any listing.',
  },
  {
    q: 'Will my work be saved?',
    a: 'Yes, on this device. Close the tab and come back later, and your product, logo and settings are still there.',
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
                Put your logo on a tumbler or phone case and save a photo for your Shopee or TikTok
                Shop listing. No sign-up, and your images stay on your device.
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
            Made with Rupa
          </h2>
          <p className="mt-3 max-w-xl leading-relaxed text-fog/70">
            Pick a product, add your logo, choose a colour and background, then download. These
            are real downloads from the editor, with a sample logo where yours would go.
          </p>
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6">
            {showcase.map((item) => (
              <li key={item.src}>
                <figure>
                  <Image
                    src={item.src}
                    alt={`${item.product} mockup: ${item.detail.toLowerCase()}`}
                    width={900}
                    height={900}
                    sizes="(min-width: 768px) 33vw, 50vw"
                    className="aspect-square w-full rounded-2xl object-cover"
                  />
                  <figcaption className="mt-3">
                    <span className="block text-sm font-medium">{item.product}</span>
                    <span className="block text-sm text-fog/60">{item.detail}</span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-16 md:pb-24">
          <h2 className="text-2xl font-bold tracking-tight font-stretch-semi-expanded md:text-3xl">
            Questions
          </h2>
          <div className="mt-8 max-w-2xl divide-y divide-fog/10 border-y border-fog/10">
            {faqs.map((faq) => (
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
        <p>Rupa means “appearance” in Malay.</p>
        <Link href="/editor" className={`rounded underline-offset-4 hover:underline ${focusRing}`}>
          Open the editor
        </Link>
      </footer>
    </div>
  )
}
