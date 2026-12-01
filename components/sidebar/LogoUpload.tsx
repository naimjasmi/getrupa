'use client'

import { useRef, useState } from 'react'
import { ImageUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n'
import { useEditorStore } from '@/lib/store'
import { cn } from '@/lib/utils'

const ACCEPTED = ['image/png', 'image/jpeg', 'image/webp']

export function LogoUpload() {
  const logoUrl = useEditorStore((s) => s.logoUrl)
  const setLogo = useEditorStore((s) => s.setLogo)
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const t = useT()

  function handleFile(file: File | undefined) {
    if (!file) return
    if (!ACCEPTED.includes(file.type)) {
      setError(t.logoWrongType)
      return
    }
    setError(null)
    setLogo(file)
  }

  const fileInput = (
    <input
      ref={inputRef}
      type="file"
      accept={ACCEPTED.join(',')}
      className="hidden"
      onChange={(e) => {
        handleFile(e.target.files?.[0])
        e.target.value = '' // lets the same file be picked again
      }}
    />
  )

  if (logoUrl) {
    return (
      <div className="flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
        <img
          src={logoUrl}
          alt={t.yourLogo}
          className="size-14 rounded-md border bg-[repeating-conic-gradient(#eee_0_25%,#fff_0_50%)] bg-[length:12px_12px] object-contain"
        />
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => inputRef.current?.click()}>
            {t.replace}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setLogo(null)}>
            {t.remove}
          </Button>
        </div>
        {fileInput}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          handleFile(e.dataTransfer.files[0])
        }}
        className={cn(
          'flex flex-col items-center gap-1 rounded-md border border-dashed border-neutral-300 px-3 py-5 text-sm text-neutral-700 hover:border-neutral-500',
          dragging && 'border-neutral-900 bg-neutral-50',
        )}
      >
        <ImageUp className="size-5 text-neutral-500" aria-hidden />
        <span className="font-medium">{t.uploadLogo}</span>
        <span className="text-xs text-neutral-500">{t.logoFormats}</span>
      </button>
      {error && <p className="text-xs text-red-700">{error}</p>}
      {fileInput}
    </div>
  )
}
