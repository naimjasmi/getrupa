'use client'

import { useT } from '@/lib/i18n'
import { useEditorStore, type Lang } from '@/lib/store'
import { cn } from '@/lib/utils'

const LANGS: { id: Lang; label: string; name: string }[] = [
  { id: 'en', label: 'EN', name: 'English' },
  { id: 'ms', label: 'BM', name: 'Bahasa Melayu' },
]

// EN | BM switch. `tone` matches the surface it sits on.
export function LangToggle({ tone = 'light', className }: { tone?: 'light' | 'dark'; className?: string }) {
  const lang = useEditorStore((s) => s.lang)
  const setLang = useEditorStore((s) => s.setLang)
  const t = useT()

  return (
    <div
      role="group"
      aria-label={t.language}
      className={cn(
        'flex rounded-lg border p-0.5 text-xs font-medium',
        tone === 'dark' ? 'border-fog/15 bg-fog/5' : 'border-black/10 bg-white/85 backdrop-blur',
        className,
      )}
    >
      {LANGS.map(({ id, label, name }) => (
        <button
          key={id}
          type="button"
          lang={id}
          title={name}
          aria-pressed={lang === id}
          onClick={() => setLang(id)}
          className={cn(
            'rounded-md px-2 py-1 transition-colors',
            tone === 'dark' ? 'text-fog/60 hover:text-fog' : 'text-neutral-500 hover:text-neutral-900',
            lang === id && (tone === 'dark' ? 'bg-fog text-night hover:text-night' : 'bg-neutral-900 text-white hover:text-white'),
          )}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
