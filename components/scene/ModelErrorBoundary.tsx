'use client'

import { Component, type ReactNode } from 'react'

type Props = { onError: (error: Error) => void; children: ReactNode }

// If a model can't be loaded (say, an uploaded file that isn't a valid .glb),
// show nothing instead of breaking the whole 3D view, and report it.
// Give it a `key` per model so it starts fresh for the next one.
export class ModelErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: Error) {
    this.props.onError(error)
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}
