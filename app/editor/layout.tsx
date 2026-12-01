import type { Metadata } from 'next'

// The editor page itself is a client component, so its title lives here
export const metadata: Metadata = {
  title: 'Editor',
  description: 'Put your logo on a tumbler or phone case, turn it in 3D, and download a listing photo.',
}

export default function EditorLayout({ children }: { children: React.ReactNode }) {
  return children
}
