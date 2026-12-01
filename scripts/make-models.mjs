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
import { TessellateModifier } from 'three/addons/modifiers/TessellateModifier.js'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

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

// Flat cap with metal lugs on both sides and a rubber carry strap that hangs
// down across the front of the cap
function strapCap(capRadius, capHeight, y) {
  const lugY = y + capHeight * 0.6
  return [
    mesh('Cap', capShape(capRadius, capHeight, y), rubberMaterial()),
    ...[-1, 1].map((side) =>
      mesh('CapLug', new THREE.CylinderGeometry(0.0048, 0.0048, 0.0095, 24), metalMaterial(), {
        position: [side * (capRadius + 0.003), lugY, 0],
        rotation: [0, 0, Math.PI / 2],
      }),
    ),
    hangingStrap(capRadius, lugY, y),
  ]
}

// A flat rubber band that runs from one lug, down across the front of the
// cap to its lower edge, and up to the other lug, lying just outside the
// cap's surface the way a real strap hangs when it's folded down.
function hangingStrap(capRadius, lugY, capBottom) {
  const width = 0.011
  const thickness = 0.003
  const inner = capRadius + 0.0025 // just clear of the cap's side
  const lowest = capBottom + width / 2 + 0.001 // front of the strap, at the cap's lower edge
  const dip = lugY - lowest
  const steps = 64

  // Sample the strap's centre line around the front half of the cap
  // (angle -90° at the left lug, 0° at the front, 90° at the right lug).
  // At each point, the band's edges sit across the line within the cap's
  // surface, so the band keeps its width even where it climbs to the lugs.
  const positions = []
  for (let i = 0; i <= steps; i++) {
    const angle = -Math.PI / 2 + (i / steps) * Math.PI
    const centreY = lugY - dip * Math.cos(angle)
    const alongArc = inner
    const alongY = dip * Math.sin(angle)
    const length = Math.hypot(alongArc, alongY)
    const acrossAngle = (-alongY / length) * (width / 2) / inner
    const acrossY = (alongArc / length) * (width / 2)
    // Four corners of the band's cross-section: inner/outer, top/bottom edge
    for (const [radius, edge] of [[inner, 1], [inner + thickness, 1], [inner + thickness, -1], [inner, -1]]) {
      const a = angle + edge * acrossAngle
      positions.push(radius * Math.sin(a), centreY + edge * acrossY, radius * Math.cos(a))
    }
  }
  const indices = []
  for (let i = 0; i < steps; i++) {
    for (let k = 0; k < 4; k++) {
      const a = i * 4 + k
      const b = i * 4 + ((k + 1) % 4)
      const c = (i + 1) * 4 + ((k + 1) % 4)
      const d = (i + 1) * 4 + k
      indices.push(a, b, c, a, c, d)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()

  const material = rubberMaterial()
  material.side = THREE.DoubleSide // the band is open at its ends, behind the lugs
  return mesh('Strap', geometry, material)
}

// Kids cap: a low domed cap with a small finger loop on the side for carrying
function kidsCap(capRadius, capHeight, y) {
  const top = y + capHeight
  return [
    mesh('Cap', capShape(capRadius, capHeight, y), rubberMaterial()),
    mesh('CapDome', lathe([...quarter(capRadius * 0.82, top - 0.001, 0, top + 0.006)]), rubberMaterial()),
    mesh('CapLoop', new THREE.TorusGeometry(0.0065, 0.0025, 12, 32), rubberMaterial(), {
      position: [capRadius + 0.005, y + capHeight * 0.5, 0],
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
//
// Built centred on the origin, then stood on y = 0. The back of the case
// (the print side) faces +Z; the phone's screen faces -Z.

const glassMaterial = (name, color, roughness = 0.08) =>
  new THREE.MeshStandardMaterial({ name, color, roughness, metalness: 0.3 })
const plainMaterial = (name, color, roughness = 0.5, metalness = 0) =>
  new THREE.MeshStandardMaterial({ name, color, roughness, metalness })

// A rounded rectangle, as a Shape (for solids) or a Path (for holes)
function roundedRect(width, height, radius, { x = 0, y = 0, asHole = false } = {}) {
  const path = asHole ? new THREE.Path() : new THREE.Shape()
  const left = x - width / 2
  const bottom = y - height / 2
  path.moveTo(left + radius, bottom)
  path.lineTo(left + width - radius, bottom)
  path.quadraticCurveTo(left + width, bottom, left + width, bottom + radius)
  path.lineTo(left + width, bottom + height - radius)
  path.quadraticCurveTo(left + width, bottom + height, left + width - radius, bottom + height)
  path.lineTo(left + radius, bottom + height)
  path.quadraticCurveTo(left, bottom + height, left, bottom + height - radius)
  path.lineTo(left, bottom + radius)
  path.quadraticCurveTo(left, bottom, left + radius, bottom)
  return path
}

// Extrude a shape into a solid `thickness` thick, centred on z = 0, with
// softly rounded (bevelled) edges. `bevel` is how round the edges are.
// `detail` sets how many points curves get: lower for small parts, to keep
// the file small on phones.
function softSlab(shape, thickness, bevel, detail = 12) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: thickness - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: detail > 8 ? 3 : 2,
    curveSegments: detail,
  })
  geometry.translate(0, 0, -(thickness - bevel * 2) / 2)
  return geometry
}

function phoneCase() {
  const width = 0.075
  const height = 0.1505
  const depth = 0.0105
  const corner = 0.011
  const edge = 0.0018 // roundness of the case's edges
  const back = depth / 2

  // Camera opening, top left of the back (seen from behind)
  const camera = { x: -width / 2 + 0.0225, y: height / 2 - 0.0225, size: 0.034, radius: 0.008 }

  const group = new THREE.Group()
  const add = (...meshes) => meshes.forEach((m) => group.add(m))

  // The case: one solid with rounded corners and edges. The bevel grows the
  // outline outwards, so the shape is drawn that much smaller.
  add(mesh('Case', softSlab(roundedRect(width - edge * 2, height - edge * 2, corner - edge), depth, edge), bodyMaterial()))

  // Print area: the flat back, inside the rounded edge, with the camera
  // opening left out so a design never covers the lenses
  const panel = roundedRect(width - 0.008, height - 0.008, corner - 0.003)
  panel.holes.push(roundedRect(camera.size + 0.006, camera.size + 0.006, camera.radius + 0.002, { ...camera, asHole: true }))
  add(mesh('BackPanel', new THREE.ShapeGeometry(panel, 16), bodyMaterial(), { position: [0, 0, back + 0.0002] }))

  // Raised lip around the camera opening (same colour as the case)
  const lip = roundedRect(camera.size + 0.006, camera.size + 0.006, camera.radius + 0.002, camera)
  lip.holes.push(roundedRect(camera.size, camera.size, camera.radius, { ...camera, asHole: true }))
  add(mesh('CaseCameraLip', softSlab(lip, 0.0016, 0.0004, 5), bodyMaterial(), { position: [0, 0, back + 0.0008] }))

  // The phone's camera island, seen through the opening: frosted glass
  // with three lenses and a flash
  add(
    mesh('PhoneCameraIsland', softSlab(roundedRect(camera.size - 0.002, camera.size - 0.002, camera.radius - 0.001, camera), 0.0012, 0.0003, 5),
      glassMaterial('FrostedGlass', '#3a3d44', 0.35), { position: [0, 0, back + 0.0004] }),
  )
  const lensSpots = [[-0.0078, 0.0078], [-0.0078, -0.0078], [0.0078, 0]]
  for (const [i, [dx, dy]] of lensSpots.entries()) {
    const x = camera.x + dx
    const y = camera.y + dy
    add(
      mesh(`LensRing${i + 1}`, new THREE.CylinderGeometry(0.0062, 0.0062, 0.0022, 32), plainMaterial('LensRing', '#8e939a', 0.25, 1), {
        position: [x, y, back + 0.0018], rotation: [Math.PI / 2, 0, 0],
      }),
      mesh(`Lens${i + 1}`, new THREE.CylinderGeometry(0.0048, 0.0048, 0.0024, 32), glassMaterial('LensGlass', '#07090d', 0.04), {
        position: [x, y, back + 0.0019], rotation: [Math.PI / 2, 0, 0],
      }),
      mesh(`LensCore${i + 1}`, new THREE.CylinderGeometry(0.0022, 0.0022, 0.0025, 32), glassMaterial('LensCore', '#1b2130', 0.02), {
        position: [x, y, back + 0.0019], rotation: [Math.PI / 2, 0, 0],
      }),
    )
  }
  add(
    mesh('Flash', new THREE.CylinderGeometry(0.0022, 0.0022, 0.0014, 32), plainMaterial('Flash', '#efe8d4', 0.3), {
      position: [camera.x + 0.0082, camera.y + 0.0105, back + 0.0012], rotation: [Math.PI / 2, 0, 0],
    }),
    mesh('Mic', new THREE.CylinderGeometry(0.0007, 0.0007, 0.0014, 16), plainMaterial('Mic', '#0c0c0c'), {
      position: [camera.x + 0.0082, camera.y - 0.0105, back + 0.0012], rotation: [Math.PI / 2, 0, 0],
    }),
  )

  // The phone's screen, seen from the front inside the case's lip
  const screen = mesh('PhoneScreen', new THREE.ShapeGeometry(roundedRect(width - 0.006, height - 0.006, corner - 0.003), 16),
    glassMaterial('Screen', '#050608', 0.05), { position: [0, 0, -back - 0.0002], rotation: [0, Math.PI, 0] })
  add(screen)

  // Raised button covers on the sides (same colour as the case)
  const button = (name, side, y, length) =>
    mesh(name, new RoundedBoxGeometry(0.0022, length, 0.0045, 1, 0.0009), bodyMaterial(), {
      position: [side * (width / 2 + 0.0003), y, 0],
    })
  add(
    button('CaseButtonPower', 1, 0.03, 0.02),
    button('CaseButtonAction', -1, 0.052, 0.008),
    button('CaseButtonVolumeUp', -1, 0.036, 0.013),
    button('CaseButtonVolumeDown', -1, 0.019, 0.013),
  )

  // Bottom: charging port opening and speaker holes
  const dark = () => plainMaterial('Opening', '#0d0d0d', 0.8)
  add(
    mesh('Port', new RoundedBoxGeometry(0.012, 0.002, 0.0042, 1, 0.0012), dark(), { position: [0, -height / 2 + 0.0007, 0] }),
  )
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      add(
        mesh('SpeakerHole', new THREE.CylinderGeometry(0.0007, 0.0007, 0.002, 12), dark(), {
          position: [side * (0.0105 + i * 0.0026), -height / 2 + 0.0007, 0],
        }),
      )
    }
  }

  group.position.y = height / 2 // stand it on y = 0
  const wrapper = new THREE.Group()
  wrapper.add(group)
  return wrapper
}

// ---------------------------------------------------------------------------
// Jersey: a short-sleeve round-neck sports jersey with soft volume, like
// fabric filled out by a body, with drape folds, raised seams and stitching.
// The front is the print area. The hem stands on y = 0, the front faces +Z.

// The right half of the outline, from the middle of the hem round to the
// middle of the neckline. The left half is its mirror image.
function jerseyRightHalf() {
  const path = new THREE.Path()
  path.moveTo(0, 0.006)
  path.quadraticCurveTo(0.15, -0.004, 0.236, 0.004) // hem, curving up at the sides
  path.quadraticCurveTo(0.25, 0.006, 0.25, 0.02)
  path.quadraticCurveTo(0.244, 0.24, 0.262, 0.44) // side seam, tapering in at the waist
  path.quadraticCurveTo(0.265, 0.47, 0.29, 0.462) // armpit
  path.lineTo(0.38, 0.424) // underside of the sleeve
  path.lineTo(0.422, 0.552) // sleeve cuff
  path.lineTo(0.215, 0.69) // top of the sleeve
  path.quadraticCurveTo(0.2, 0.7, 0.18, 0.705)
  path.lineTo(0.09, 0.73) // shoulder
  path.quadraticCurveTo(0.072, 0.672, 0, 0.665) // round neckline
  return path.getPoints(10)
}

function jerseyOutline() {
  const right = jerseyRightHalf()
  // Mirror for the left half, going back down, skipping the two points that
  // sit on the centre line (they're already in the right half)
  const left = right.slice(1, -1).reverse().map((p) => new THREE.Vector2(-p.x, p.y))
  return [...right, ...left]
}

function distanceToOutline(point, polygon) {
  let best = Infinity
  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i]
    const b = polygon[(i + 1) % polygon.length]
    const ab = new THREE.Vector2().subVectors(b, a)
    const t = THREE.MathUtils.clamp(new THREE.Vector2().subVectors(point, a).dot(ab) / ab.lengthSq(), 0, 1)
    best = Math.min(best, point.distanceTo(new THREE.Vector2().copy(a).addScaledVector(ab, t)))
  }
  return best
}

const smoothstep = (edge0, edge1, x) => {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

function jersey() {
  const outline = jerseyOutline()
  const edgeThickness = 0.006
  const puff = 0.05 // how far the fabric bulges out at its fullest
  const puffDistance = 0.1 // how far in from the edge it reaches full bulge

  // How far the fabric sits out from the middle at (x, y), on one side.
  // A rounded puff that meets the side wall at the edge, plus soft folds:
  // drape running from each armpit towards the waist, and light creases
  // across the waist. Folds fade out near the edge so it stays clean.
  const heightAt = (x, y, depth) => {
    const p = new THREE.Vector2(x, y)
    const d = Math.min(distanceToOutline(p, outline) / puffDistance, 1)
    const rounded = Math.sqrt(1 - (1 - d) ** 2)
    let folds = 0
    for (const side of [-1, 1]) {
      // Diagonal drape from the armpit
      const dx = x - side * 0.24
      const dy = y - 0.44
      const near = Math.exp(-(dx * dx + dy * dy) / (2 * 0.09 ** 2))
      folds += 0.006 * near * Math.sin((dx * side * 0.6 - dy * 0.8) * 55)
    }
    folds += 0.0035 * (1 - smoothstep(0.08, 0.26, y)) * Math.sin(y * 70 + x * 9) // waist creases
    return edgeThickness / 2 + (puff * rounded + folds * d) * depth
  }

  // Fill the outline with triangles, then split them evenly into small,
  // well-shaped ones so the surface can curve smoothly
  const flat = new THREE.ShapeGeometry(new THREE.Shape(outline))
  flat.deleteAttribute('normal')
  flat.deleteAttribute('uv')
  const fine = mergeVertices(new TessellateModifier(0.026, 12).modify(flat))

  const surface = (name, side, depth) => {
    const geometry = fine.clone()
    const position = geometry.attributes.position
    const uvs = []
    for (let i = 0; i < position.count; i++) {
      position.setZ(i, side * heightAt(position.getX(i), position.getY(i), depth))
      uvs.push(position.getX(i) / 0.86 + 0.5, position.getY(i) / 0.74)
    }
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
    // The back faces the other way, so its triangles wind the other way
    if (side < 0) {
      const index = geometry.index.array
      for (let i = 0; i < index.length; i += 3) [index[i + 1], index[i + 2]] = [index[i + 2], index[i + 1]]
    }
    geometry.computeVertexNormals()
    return mesh(name, geometry, fabricMaterial())
  }

  // The side wall joining front and back all round the outline
  const edgePositions = []
  const edgeIndex = []
  outline.forEach((p) => edgePositions.push(p.x, p.y, edgeThickness / 2, p.x, p.y, -edgeThickness / 2))
  for (let i = 0; i < outline.length; i++) {
    const a = i * 2
    const b = ((i + 1) % outline.length) * 2
    edgeIndex.push(a, a + 1, b + 1, a, b + 1, b)
  }
  const edgeGeometry = new THREE.BufferGeometry()
  edgeGeometry.setAttribute('position', new THREE.Float32BufferAttribute(edgePositions, 3))
  edgeGeometry.setIndex(edgeIndex)
  edgeGeometry.computeVertexNormals()
  const edgeMaterial = fabricMaterial()
  edgeMaterial.side = THREE.DoubleSide

  // A line lying on the fabric surface (front or back), for seams and
  // stitching. `points` are (x, y) pairs; the line follows the surface's
  // curve and sits just proud of it.
  const onSurface = (points, side, depth, lift) =>
    new THREE.CatmullRomCurve3(
      points.map(([x, y]) => new THREE.Vector3(x, y, side * (heightAt(x, y, depth) + lift))),
    )
  // Longer lines get more segments, so they still follow the folds
  const line = (name, points, side, depth, radius, material) =>
    mesh(
      name,
      new THREE.TubeGeometry(onSurface(points, side, depth, radius * 0.5), Math.max(12, points.length * 2), radius, 5),
      material,
    )

  // Straight run of points between two (x, y) positions
  const run = (from, to, steps = 16) =>
    Array.from({ length: steps + 1 }, (_, i) => [
      from[0] + ((to[0] - from[0]) * i) / steps,
      from[1] + ((to[1] - from[1]) * i) / steps,
    ])

  // Raglan seams curve from beside the collar down to each armpit
  const raglan = (s) => [[s * 0.078, 0.708], [s * 0.13, 0.62], [s * 0.2, 0.53], [s * 0.255, 0.468]]
  // The cuff edge runs from (0.38, 0.424) to (0.422, 0.552); stitching sits
  // a little way in from it, towards the shoulder
  const cuffStitch = (s, inset) => run([s * (0.38 - inset), 0.424 + inset * 0.33], [s * (0.422 - inset), 0.552 + inset * 0.33])

  const details = []
  for (const [side, depth, name] of [[1, 1, 'Front'], [-1, 0.8, 'Back']]) {
    for (const s of [-1, 1]) {
      details.push(line(`BodySeamRaglan${name}`, raglan(s), side, depth, 0.0014, fabricMaterial()))
      details.push(line(`BodyStitchCuff${name}`, cuffStitch(s, 0.016), side, depth, 0.0007, fabricMaterial()))
      details.push(line(`BodyStitchCuff${name}`, cuffStitch(s, 0.021), side, depth, 0.0007, fabricMaterial()))
    }
    // Double-stitched hem
    for (const y of [0.022, 0.029]) {
      details.push(line(`BodyStitchHem${name}`, run([-0.235, y], [0.235, y], 40), side, depth, 0.0007, fabricMaterial()))
    }
  }

  // Ribbed collar: a rounded rib on the edge of the neckline, plus a band
  // just below it on the front and back
  const neckRight = jerseyRightHalf().slice(-11) // shoulder (0.09, 0.73) to centre (0, 0.665)
  const neckline = [
    ...neckRight.map((p) => [-p.x, p.y]), // left shoulder to centre
    ...neckRight.slice(0, -1).reverse().map((p) => [p.x, p.y]), // centre to right shoulder
  ]
  const collarEdge = new THREE.CatmullRomCurve3(neckline.map(([x, y]) => new THREE.Vector3(x, y, 0)))
  details.push(mesh('Collar', new THREE.TubeGeometry(collarEdge, 64, 0.0055, 12), trimMaterial()))
  const collarBand = neckline.map(([x, y]) => {
    // Push each point a little away from the neck opening (down and out)
    const away = new THREE.Vector2(x, y - 0.75).normalize().multiplyScalar(-0.012)
    return [x - away.x * 0.4, y + away.y]
  })
  for (const [side, depth] of [[1, 1], [-1, 0.8]]) {
    details.push(line('CollarBand', collarBand, side, depth, 0.0035, trimMaterial()))
  }

  // Ribbed cuffs on the sleeve ends
  for (const s of [-1, 1]) {
    const cuff = new THREE.CatmullRomCurve3([new THREE.Vector3(s * 0.38, 0.424, 0), new THREE.Vector3(s * 0.401, 0.488, 0), new THREE.Vector3(s * 0.422, 0.552, 0)])
    details.push(mesh('Cuff', new THREE.TubeGeometry(cuff, 16, 0.005, 10), trimMaterial()))
  }

  const group = new THREE.Group()
  group.add(
    surface('Front', 1, 1),
    surface('BodyBack', -1, 0.8),
    mesh('BodyEdge', edgeGeometry, edgeMaterial),
    ...details,
  )
  return group
}

// Sports fabric: matte with a soft sheen at glancing angles
const fabricMaterial = () =>
  new THREE.MeshPhysicalMaterial({
    name: 'Fabric', color: '#e8e4dc', roughness: 0.85, sheen: 0.6, sheenRoughness: 0.5, sheenColor: '#ffffff',
  })
const trimMaterial = () =>
  new THREE.MeshPhysicalMaterial({ name: 'Trim', color: '#f2f2ee', roughness: 0.9, sheen: 0.4, sheenColor: '#ffffff' })

// ---------------------------------------------------------------------------

const models = {
  // Sizes follow common insulated bottle sizes (7, 14, 18 and 32 oz)
  'tumbler-mini-200.glb': bottle({
    radius: 0.04, wallHeight: 0.085, neckRadius: 0.036, shoulderHeight: 0.01,
    capRadius: 0.038, capHeight: 0.03, cap: strapCap, label: [0.15, 0.85],
  }),
  'tumbler-kids-410.glb': bottle({
    radius: 0.037, wallHeight: 0.13, neckRadius: 0.034, shoulderHeight: 0.01,
    capRadius: 0.036, capHeight: 0.024, cap: kidsCap, label: [0.15, 0.85],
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
  'jersey-round-neck.glb': jersey(),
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
