'use client'

import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react'
import * as THREE from 'three'
import { useGLTF } from '@react-three/drei'
import { guessCustomSetup } from '@/lib/active-product'
import type { ActiveProduct } from '@/lib/products'
import { useEditorStore } from '@/lib/store'
import { FINISH_STRENGTH, finishTexture, type Finish } from './surfaceFinish'
import { PrintDesign } from './PrintDesign'

type Props = {
  product: ActiveProduct
  color: string
  // Shown when the user hasn't uploaded a logo yet (used on the landing page)
  sampleLogoUrl?: string
}

// Every model is scaled so its height (or its width, if it's wider than tall,
// like a jersey) is STAGE_HEIGHT, and stood on the floor at FLOOR_Y, whatever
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

  return (
    <group ref={groupRef}>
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
          <PrintDesign
            mesh={printMesh}
            imageUrl={logoUrl}
            printType={product.printType}
            printSide={product.printSide}
            transform={logoTransform}
          />
        </Suspense>
      )}
    </group>
  )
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
      // Surface texture (powder-coat grain, jersey knit) on the coloured body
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
