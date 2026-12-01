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
// Tumblers: insulated bottles with straight sides, a rounded shoulder and a cap

const rubberMaterial = () =>
  new THREE.MeshStandardMaterial({ name: 'Rubber', color: '#1c1c1c', roughness: 0.75 })
const metalMaterial = () =>
  new THREE.MeshStandardMaterial({ name: 'Metal', color: '#a3a3a3', roughness: 0.3, metalness: 0.9 })
// Polished stainless steel, for the bottle's mouth
const steelMaterial = () =>
  new THREE.MeshStandardMaterial({ name: 'Steel', color: '#c8c8c8', roughness: 0.18, metalness: 1 })

// Points along a quarter ellipse, for rounded edges in lathe profiles.
// Goes from (x0, y0) to (x1, y1), leaving the first point vertically.
function quarter(x0, y0, x1, y1, steps = 12) {
  const points = []
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * (Math.PI / 2)
    points.push(new THREE.Vector2(x1 + (x0 - x1) * Math.cos(a), y0 + (y1 - y0) * Math.sin(a)))
  }
  return points
}

const lathe = (points, segments = 64) => new THREE.LatheGeometry(points, segments)

// The rounded edge where the base meets the wall: a quarter circle from the
// flat base (leaving horizontally) up to the wall (arriving vertically)
function bottomEdge(radius, edge, steps = 8) {
  const points = []
  for (let i = 0; i <= steps; i++) {
    const a = -Math.PI / 2 + (i / steps) * (Math.PI / 2)
    points.push(new THREE.Vector2(radius - edge + edge * Math.cos(a), edge + edge * Math.sin(a)))
  }
  return points
}

// The bottle body, standing on y = 0:
// - BodyBottom: flat base with a rounded edge
// - BodyLower, Label, BodyUpper: the straight wall in three open tubes, so the
//   middle one can be the print area (same radius, so no seams)
// - BodyShoulder: curves in from the wall to the neck
function bottleBody({ radius, wallHeight, neckRadius, shoulderHeight, label: [from, to] }) {
  const edge = 0.006
  const wall = (name, y0, y1) =>
    mesh(name, new THREE.CylinderGeometry(radius, radius, y1 - y0, 64, 1, true), bodyMaterial(), {
      position: [0, (y0 + y1) / 2, 0],
    })
  const labelBottom = edge + (wallHeight - edge) * from
  const labelTop = edge + (wallHeight - edge) * to
  const neckTop = wallHeight + shoulderHeight

  return [
    mesh(
      'BodyBottom',
      lathe([new THREE.Vector2(0, 0), ...bottomEdge(radius, edge)]),
      bodyMaterial(),
    ),
    wall('BodyLower', edge, labelBottom),
    wall('Label', labelBottom, labelTop),
    wall('BodyUpper', labelTop, wallHeight),
    mesh('BodyShoulder', lathe([...quarter(radius, wallHeight, neckRadius, neckTop)]), bodyMaterial()),
    // The bare steel mouth that shows between the shoulder and the cap
    mesh('NeckRim', new THREE.CylinderGeometry(neckRadius, neckRadius, NECK_HEIGHT, 64, 1, true), steelMaterial(), {
      position: [0, neckTop + NECK_HEIGHT / 2, 0],
    }),
  ]
}

const NECK_HEIGHT = 0.005

// A cap with a rounded top edge and fine grip ridges around its side,
// sitting on the neck at `y`
function capShape(capRadius, capHeight, y) {
  const fillet = 0.006
  const geometry = lathe(
    [
      new THREE.Vector2(capRadius - 0.0015, y),
      new THREE.Vector2(capRadius, y + 0.0015),
      ...quarter(capRadius, y + capHeight - fillet, capRadius - fillet, y + capHeight),
      new THREE.Vector2(0, y + capHeight),
    ],
    192, // enough segments around to draw the ridges
  )

  // Push the side in and out in a wave around the cap: 48 shallow ridges
  const ridges = 48
  const depth = 0.0007
  const position = geometry.attributes.position
  for (let i = 0; i < position.count; i++) {
    const vy = position.getY(i)
    if (vy < y + 0.003 || vy > y + capHeight - fillet) continue // side only
    const x = position.getX(i)
    const z = position.getZ(i)
    const angle = Math.atan2(z, x)
    const scale = 1 - (depth / capRadius) * (0.5 + 0.5 * Math.cos(ridges * angle))
    position.setXYZ(i, x * scale, vy, z * scale)
  }
  geometry.computeVertexNormals()
  return geometry
}

// Flat cap with metal lugs on both sides and a rubber carry loop that arcs
// over the top
function strapCap(capRadius, capHeight, y) {
  const lugY = y + capHeight * 0.45
  // Wide enough to clear the cap's sides on the way up
  const strapRadius = capRadius + 0.008
  return [
    mesh('Cap', capShape(capRadius, capHeight, y), rubberMaterial()),
    ...[-1, 1].map((side) =>
      mesh('CapLug', new THREE.CylinderGeometry(0.0048, 0.0048, 0.0095, 24), metalMaterial(), {
        position: [side * (capRadius + 0.003), lugY, 0],
        rotation: [0, 0, Math.PI / 2],
      }),
    ),
    flatStrap(strapRadius, lugY),
  ]
}

// A half ring from lug to lug, over the top, flattened into a band like a
// real rubber strap (thin seen from the front, wide seen from the side)
function flatStrap(radius, y) {
  const strap = mesh('Strap', new THREE.TorusGeometry(radius, 0.0032, 12, 64, Math.PI), rubberMaterial(), {
    position: [0, y, 0],
  })
  strap.scale.set(1, 1, 2.4)
  return strap
}

// Kids cap: a short cap with a fold-up straw spout and a carry loop on top
function strawCap(capRadius, capHeight, y) {
  const top = y + capHeight
  return [
    mesh('Cap', capShape(capRadius, capHeight, y), rubberMaterial()),
    mesh('Spout', new RoundedBoxGeometry(0.016, 0.034, 0.014, 3, 0.006), rubberMaterial(), {
      position: [-capRadius * 0.35, top + 0.013, capRadius * 0.2],
      rotation: [0.45, 0, 0.35],
    }),
    mesh('CapLoop', new THREE.TorusGeometry(0.011, 0.0035, 12, 32, Math.PI), rubberMaterial(), {
      position: [capRadius * 0.35, top, -capRadius * 0.1],
      rotation: [0, Math.PI / 2, 0],
    }),
  ]
}

function bottle({ radius, wallHeight, neckRadius, shoulderHeight, capRadius, capHeight, cap, label }) {
  const group = new THREE.Group()
  group.add(...bottleBody({ radius, wallHeight, neckRadius, shoulderHeight, label }))
  group.add(...cap(capRadius, capHeight, wallHeight + shoulderHeight + NECK_HEIGHT - 0.001))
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
  // Sizes follow common insulated bottle sizes (7, 14, 18 and 32 oz)
  'tumbler-mini-200.glb': bottle({
    radius: 0.04, wallHeight: 0.085, neckRadius: 0.036, shoulderHeight: 0.01,
    capRadius: 0.038, capHeight: 0.03, cap: strapCap, label: [0.15, 0.85],
  }),
  'tumbler-kids-410.glb': bottle({
    radius: 0.037, wallHeight: 0.13, neckRadius: 0.034, shoulderHeight: 0.01,
    capRadius: 0.036, capHeight: 0.024, cap: strawCap, label: [0.15, 0.85],
  }),
  'tumbler-slim-530.glb': bottle({
    radius: 0.037, wallHeight: 0.185, neckRadius: 0.034, shoulderHeight: 0.012,
    capRadius: 0.036, capHeight: 0.034, cap: strapCap, label: [0.15, 0.85],
  }),
  'tumbler-large-950.glb': bottle({
    radius: 0.046, wallHeight: 0.19, neckRadius: 0.031, shoulderHeight: 0.035,
    capRadius: 0.033, capHeight: 0.036, cap: strapCap, label: [0.15, 0.85],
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
