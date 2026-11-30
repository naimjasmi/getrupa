'use client'

import { useEffect } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import { setExportTarget } from '@/lib/export'

// Renders nothing. Gives lib/export.ts access to the renderer, scene and camera.
export function ExportHandle() {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera)

  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return
    setExportTarget({ gl, scene, camera })
    return () => setExportTarget(null)
  }, [gl, scene, camera])

  return null
}
