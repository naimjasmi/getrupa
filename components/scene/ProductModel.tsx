'use client'

import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useThree, type ThreeEvent } from '@react-three/fiber'
import { useGLTF, useTexture } from '@react-three/drei'
import { guessCustomSetup } from '@/lib/active-product'
import { textPrintType, type ActiveProduct, type PrintSide, type PrintType } from '@/lib/products'
import { useEditorStore, type LogoTransform } from '@/lib/store'
import { FINISH_STRENGTH, finishTexture, type Finish } from './surfaceFinish'
import { PrintDesign, type DragHandle } from './PrintDesign'
import { useTextTexture } from './textTexture'

type Props = {
  product: ActiveProduct
  color: string
  // Shown when the user hasn't uploaded a logo yet (used on the landing page)
  sampleLogoUrl?: string
}

// Every model is scaled so its height (or its width, if it's wider than tall,
// like a wide uploaded model) is STAGE_HEIGHT, and stood on the floor at FLOOR_Y, whatever
// size it was made at. One product fills the frame the same way,
// and the floor shadow always sits under it.
const STAGE_HEIGHT = 1.6
export const FLOOR_Y = -0.8

// Draws the product's .glb model and the user's design on its print area.
export function ProductModel({ product, color, sampleLogoUrl }: Props) {
  const logoUrl = useEditorStore((s) => s.logoUrl) ?? sampleLogoUrl
  const logoTransform = useEditorStore((s) => s.logoTransform)
  const [printMesh, setPrintMesh] = useState<THREE.Mesh | null>(null)

  // Once the model is in the scene, find its print area mesh by name
  const groupRef = useCallback(
    (group: THREE.Group | null) => {
      const found = product.printArea ? group?.getObjectByName(product.printArea) : null
      setPrintMesh(found instanceof THREE.Mesh ? found : null)
    },
    [product.printArea],
  )

  // The first time a user's own model loads, list its parts and make a
  // first guess at its set-up (print area, which parts take the colour)
  const customMeshesKnown = useEditorStore((s) => s.customModel?.meshes != null)
  const updateCustomModel = useEditorStore((s) => s.updateCustomModel)
  const onMeshes = useCallback(
    (meshes: MeshInfo[]) => {
      if (product.isCustom && !customMeshesKnown) updateCustomModel(guessCustomSetup(meshes))
    },
    [product.isCustom, customMeshesKnown, updateCustomModel],
  )

  // Dragging prints: press on a print (logo or text) and move across the
  // print area. The camera controls pause meanwhile so the view stays put.
  const logoHandle = useRef<DragHandle | null>(null)
  const setLogoHandle = useCallback((handle: DragHandle | null) => {
    logoHandle.current = handle
  }, [])
  const textHandle = useRef<DragHandle | null>(null)
  const setTextHandle = useCallback((handle: DragHandle | null) => {
    textHandle.current = handle
  }, [])
  const dragging = useRef<DragHandle | null>(null)
  const getState = useThree((s) => s.get)
  const pauseControls = (paused: boolean) => {
    const controls = getState().controls as unknown as { enabled: boolean } | null
    if (controls) controls.enabled = !paused
  }
  // The print under the pointer, if any. A print lies exactly on the
  // surface, so it may be listed just after the surface itself: count any
  // print hit at (almost) the same distance as the nearest hit.
  const printUnder = (e: ThreeEvent<PointerEvent>) => {
    const nearest = e.intersections[0]?.distance ?? Infinity
    const close = e.intersections.filter((i) => i.distance - nearest < 0.01).map((i) => i.object)
    // Text is checked first: it's printed on top of the logo
    return (
      [textHandle.current, logoHandle.current].find((handle) => handle?.decal && close.includes(handle.decal)) ??
      null
    )
  }
  const drag = {
    onPointerDown: (e: ThreeEvent<PointerEvent>) => {
      const handle = printUnder(e)
      if (!handle) return // not on a print: let the camera turn
      e.stopPropagation()
      dragging.current = handle
      pauseControls(true)
      ;(e.target as Element).setPointerCapture(e.pointerId)
      document.body.style.cursor = 'grabbing'
    },
    onPointerMove: (e: ThreeEvent<PointerEvent>) => {
      if (!dragging.current) {
        document.body.style.cursor = printUnder(e) ? 'grab' : ''
        return
      }
      const hit = e.intersections.find((i) => i.object === printMesh)
      if (hit) dragging.current.moveTo(printMesh.worldToLocal(hit.point.clone()))
    },
    onPointerUp: (e: ThreeEvent<PointerEvent>) => {
      if (!dragging.current) return
      dragging.current = null
      pauseControls(false)
      ;(e.target as Element).releasePointerCapture(e.pointerId)
      document.body.style.cursor = 'grab'
    },
    onPointerOut: () => {
      if (!dragging.current) document.body.style.cursor = ''
    },
  }

  return (
    <group ref={groupRef} {...drag}>
      <GltfModel
        url={product.model}
        color={color}
        colorParts={product.colorParts}
        finish={product.finish}
        onMeshes={onMeshes}
      />

      {printMesh && logoUrl && (
        // Own Suspense, so the product stays visible while the image loads
        <Suspense fallback={null}>
          <LogoPrint
            onDragHandle={setLogoHandle}
            mesh={printMesh}
            imageUrl={logoUrl}
            printType={product.printType}
            printSide={product.printSide}
            transform={logoTransform}
          />
        </Suspense>
      )}

      {printMesh && (
        <TextPrint
          onDragHandle={setTextHandle}
          mesh={printMesh}
          printType={textPrintType(product.printType)}
          printSide={product.printSide}
        />
      )}
    </group>
  )
}

type TextPrintProps = Omit<LogoPrintProps, 'imageUrl' | 'transform'>

// The user's text, printed on top of the logo; dragging it updates the
// text position sliders
function TextPrint(props: TextPrintProps) {
  const text = useEditorStore((s) => s.text)
  const setTextTransform = useEditorStore((s) => s.setTextTransform)
  const texture = useTextTexture(text.content, text.font, text.color)
  if (!texture) return null
  return <PrintDesign texture={texture} transform={text.transform} onMove={setTextTransform} layer={1} {...props} />
}

type LogoPrintProps = {
  onDragHandle: (handle: DragHandle | null) => void
  mesh: THREE.Mesh
  imageUrl: string
  printType: PrintType
  printSide: PrintSide
  transform: LogoTransform
}

// The user's logo (or the sample design) on the print area; dragging it
// updates the logo position sliders
function LogoPrint({ imageUrl, ...props }: LogoPrintProps) {
  const texture = useTexture(imageUrl)
  const setLogoTransform = useEditorStore((s) => s.setLogoTransform)
  return <PrintDesign texture={texture} onMove={setLogoTransform} {...props} />
}

type MeshInfo = { name: string; area: number }

type GltfModelProps = {
  url: string
  color: string
  colorParts: string[]
  finish: Finish | null
  onMeshes: (meshes: MeshInfo[]) => void
}

function GltfModel({ url, color, colorParts, finish, onMeshes }: GltfModelProps) {
  const { scene } = useGLTF(url)

  // useGLTF shares one loaded model between everyone who asks for it. Work on
  // a copy, so the editor and landing page can each show and colour their own.
  const model = useMemo(() => {
    const copy = scene.clone(true)
    let unnamed = 0
    copy.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return
      // Parts need names to be picked as print area or colour parts.
      // Models from other tools sometimes leave them blank.
      if (!child.name) child.name = `Part ${++unnamed}`
      // Materials are shared too; give each mesh its own so colours don't leak
      child.material = child.material.clone()
      // Surface texture (powder-coat grain) on the coloured body
      if (finish && isColorPart(child, colorParts) && child.material instanceof THREE.MeshStandardMaterial) {
        child.material.bumpMap = finishTexture(finish)
        child.material.bumpScale = FINISH_STRENGTH[finish]
      }
    })
    fitToStage(copy)
    return copy
  }, [scene, colorParts, finish])

  // Tell the parent which parts this model has, with a rough size for each
  useEffect(() => {
    const meshes: MeshInfo[] = []
    model.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return
      const size = new THREE.Box3().setFromObject(child).getSize(new THREE.Vector3())
      const [a, b] = [size.x, size.y, size.z].sort((p, q) => q - p)
      meshes.push({ name: child.name, area: a * b })
    })
    onMeshes(meshes)
  }, [model, onMeshes])

  // Recolour the body parts whenever the colour changes
  useLayoutEffect(() => {
    model.traverse((child) => {
      if (
        child instanceof THREE.Mesh &&
        isColorPart(child, colorParts) &&
        child.material instanceof THREE.MeshStandardMaterial
      ) {
        child.material.color.set(color)
      }
    })
  }, [model, color, colorParts])

  return <primitive object={model} />
}

const isColorPart = (mesh: THREE.Object3D, colorParts: string[]) =>
  colorParts.some((part) => mesh.name.startsWith(part))

// Scale the model to fit STAGE_HEIGHT, centre it, and stand it on the floor
function fitToStage(object: THREE.Object3D) {
  const size = new THREE.Box3().setFromObject(object).getSize(new THREE.Vector3())
  object.scale.setScalar(STAGE_HEIGHT / Math.max(size.y, size.x))
  object.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(object)
  const centre = box.getCenter(new THREE.Vector3())
  object.position.set(-centre.x, FLOOR_Y - box.min.y, -centre.z)
}
