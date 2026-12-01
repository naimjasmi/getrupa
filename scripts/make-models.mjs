// Builds simple stand-in product models and saves them as .glb files in
// public/models/. Run with: npm run models
//
// The app only ever loads .glb files. This script is an authoring tool, like a
// tiny Blender: it makes clean, correctly named models until designer-made
// ones replace them. To replace one, drop a new .glb with the same mesh names
// into public/models/ and stop generating it here.
//
// Conventions every model follows (the app relies on them):
// - Real-world size in metres, standing on y = 0, upright along +Y
// - The front (where a logo goes) faces +Z
// - The print area is its own mesh: "Label" (tumblers) or "BackPanel" (cases)
// - Meshes whose names start with a product's colour parts (see
//   lib/products.ts) take the colour picked in the editor

import { writeFile, mkdir } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// GLTFExporter uses the browser's FileReader to build the binary file.
// Node doesn't have it, so this is the small part of it the exporter needs.
globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = buffer
      this.onloadend?.()
    })
  }
}

const OUT_DIR = new URL('../public/models/', import.meta.url)

const bodyMaterial = () =>
  new THREE.MeshStandardMaterial({ name: 'Body', color: '#e8e4dc', roughness: 0.6 })
const darkMaterial = (name = 'Lid') =>
  new THREE.MeshStandardMaterial({ name, color: '#2b2b2b', roughness: 0.4 })

function mesh(name, geometry, material, { position = [0, 0, 0], rotation = [0, 0, 0] } = {}) {
  const m = new THREE.Mesh(geometry, material)
  m.name = name
  m.position.set(...position)
  m.rotation.set(...rotation)
  return m
}

// ---------------------------------------------------------------------------
// Tumblers

// A tapered cup body split into three stacked open tubes, so the middle one
// can be the print area. Radii follow one line from base to top, so the
// sections join with no step or seam.
function tumblerBody({ height, baseRadius, topRadius, label: [from, to] }) {
  const radiusAt = (y) => baseRadius + (y / height) * (topRadius - baseRadius)
  const section = (name, y0, y1) =>
    mesh(
      name,
      new THREE.CylinderGeometry(radiusAt(y1), radiusAt(y0), y1 - y0, 64, 1, true),
      bodyMaterial(),
      { position: [0, (y0 + y1) / 2, 0] },
    )
  const labelBottom = height * from
  const labelTop = height * to

  return {
    radiusAt,
    meshes: [
      section('BodyLower', 0, labelBottom),
      section('Label', labelBottom, labelTop),
      section('BodyUpper', labelTop, height),
      mesh('BodyBase', new THREE.CircleGeometry(baseRadius, 64), bodyMaterial(), {
        rotation: [Math.PI / 2, 0, 0], // faces down
      }),
    ],
  }
}

// Classic tumbler: flat lid with a raised cap
function flipLid(height, topRadius) {
  return [
    mesh('Lid', new THREE.CylinderGeometry(topRadius * 1.03, topRadius * 1.03, 0.02, 64), darkMaterial(), {
      position: [0, height + 0.01, 0],
    }),
    mesh('LidCap', new THREE.CylinderGeometry(0.015, 0.017, 0.018, 48), darkMaterial(), {
      position: [0, height + 0.029, 0],
    }),
  ]
}

// Coffee cup: a ring with a domed top and a small sip spout at the back
function sipLid(height, topRadius) {
  return [
    mesh('Lid', new THREE.CylinderGeometry(topRadius * 1.04, topRadius * 1.02, 0.012, 64), darkMaterial(), {
      position: [0, height + 0.006, 0],
    }),
    mesh('LidDome', new THREE.CylinderGeometry(topRadius * 0.72, topRadius * 0.98, 0.012, 64), darkMaterial(), {
      position: [0, height + 0.018, 0],
    }),
    mesh('LidSpout', new RoundedBoxGeometry(0.02, 0.008, 0.012, 2, 0.003), darkMaterial(), {
      position: [0, height + 0.026, -topRadius * 0.62],
    }),
  ]
}

// Slim tumbler: flat lid with a sliding drink opening
function slideLid(height, topRadius) {
  return [
    mesh('Lid', new THREE.CylinderGeometry(topRadius * 1.02, topRadius * 1.02, 0.02, 64), darkMaterial(), {
      position: [0, height + 0.01, 0],
    }),
    mesh('LidSlider', new RoundedBoxGeometry(0.024, 0.006, 0.014, 2, 0.003), darkMaterial(), {
      position: [0, height + 0.023, -topRadius * 0.45],
    }),
  ]
}

// Handle tumbler: lid with a straw
function strawLid(height, topRadius) {
  return [
    mesh('Lid', new THREE.CylinderGeometry(topRadius * 1.04, topRadius * 1.04, 0.018, 64), darkMaterial(), {
      position: [0, height + 0.009, 0],
    }),
    mesh('Straw', new THREE.CylinderGeometry(0.0035, 0.0035, 0.09, 16), darkMaterial('Straw'), {
      position: [topRadius * 0.25, height + 0.045, 0],
      rotation: [0, 0, -0.12],
    }),
  ]
}

// A C-shaped handle on the right side (+X), clear of the logo on the front
function handle(radiusAt, centreY) {
  const size = 0.042
  return mesh(
    'BodyHandle',
    new THREE.TorusGeometry(size, 0.0075, 16, 48, Math.PI),
    bodyMaterial(),
    { position: [radiusAt(centreY) - 0.004, centreY, 0], rotation: [0, 0, -Math.PI / 2] },
  )
}

function tumbler({ height, baseRadius, topRadius, label, lid, withHandle = false }) {
  const group = new THREE.Group()
  const body = tumblerBody({ height, baseRadius, topRadius, label })
  group.add(...body.meshes, ...lid(height, topRadius))
  if (withHandle) group.add(handle(body.radiusAt, height * 0.55))
  return group
}

// ---------------------------------------------------------------------------
// Phone case

function phoneCase() {
  const width = 0.075
  const height = 0.155
  const depth = 0.0095
  const group = new THREE.Group()
  group.add(
    mesh('Case', new RoundedBoxGeometry(width, height, depth, 4, 0.006), bodyMaterial(), {
      position: [0, height / 2, 0],
    }),
    // Print area: a flat panel just in front of the back of the case
    mesh('BackPanel', new THREE.PlaneGeometry(width - 0.007, height - 0.008), bodyMaterial(), {
      position: [0, height / 2, depth / 2 + 0.0002],
    }),
    mesh(
      'CameraBump',
      new RoundedBoxGeometry(0.026, 0.026, 0.003, 2, 0.005),
      darkMaterial('Camera'),
      { position: [-0.019, height / 2 + 0.056, depth / 2 + 0.0016] },
    ),
  )
  return group
}

// ---------------------------------------------------------------------------

const models = {
  'tumbler-coffee-350.glb': tumbler({
    height: 0.12, baseRadius: 0.032, topRadius: 0.041, label: [0.2, 0.75], lid: sipLid,
  }),
  'tumbler-slim-470.glb': tumbler({
    height: 0.19, baseRadius: 0.034, topRadius: 0.037, label: [0.2, 0.8], lid: slideLid,
  }),
  'tumbler-handle-710.glb': tumbler({
    height: 0.2, baseRadius: 0.034, topRadius: 0.047, label: [0.25, 0.7], lid: strawLid, withHandle: true,
  }),
  'tumbler-classic-900.glb': tumbler({
    height: 0.23, baseRadius: 0.036, topRadius: 0.046, label: [0.28, 0.72], lid: flipLid,
  }),
  'phonecase.glb': phoneCase(),
}

await mkdir(OUT_DIR, { recursive: true })
const exporter = new GLTFExporter()
for (const [file, group] of Object.entries(models)) {
  const scene = new THREE.Scene()
  scene.add(group)
  const glb = await exporter.parseAsync(scene, { binary: true })
  await writeFile(new URL(file, OUT_DIR), Buffer.from(glb))
  console.log(`${file}  ${(glb.byteLength / 1024).toFixed(0)} KB`)
}
