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
// Jersey, built like a "ghost mannequin" product photo: a hollow shell of
// fabric that holds the shape of an invisible body, open at the neck, the hem
// and both sleeve cuffs. The fabric has thickness: an outer surface, a
// slightly shaded inner surface, and a rim joining them at every opening.
// The hem stands on y = 0, the front faces +Z. The front of the torso is the
// print area ("Front").

const smoothstep = (edge0, edge1, x) => {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

// A point on a rounded-rectangle ("superellipse") cross-section. angle 0 is
// the front (+Z), PI/2 the right side (+X).
const superellipse = (angle, halfWidth, halfDepth, roundness = 2.6) => {
  const s = Math.sin(angle)
  const c = Math.cos(angle)
  return [
    halfWidth * Math.sign(s) * Math.abs(s) ** (2 / roundness),
    halfDepth * Math.sign(c) * Math.abs(c) ** (2 / roundness),
  ]
}

const FABRIC = 0.0025 // fabric thickness

// The torso surface. t runs from the hem (0) to the neck (1):
// - up to ARMPIT_T it's the body, rising straight from the hem to the
//   armpits, a little wider at the chest and narrower at the waist
// - above that is the yoke: from the armpits it rises, turns over the
//   shoulders with a rounded corner, and slopes in to the neck opening
const ARMPIT_Y = 0.46
const ARMPIT_T = 0.55

function torsoPoint(angle, t) {
  const s = Math.sin(angle)
  const c = Math.cos(angle)

  if (t <= ARMPIT_T) {
    const level = (t / ARMPIT_T) * ARMPIT_Y
    const halfWidth = 0.236 + 0.012 * (1 - smoothstep(0, 0.25, level)) + 0.022 * smoothstep(0.25, 0.44, level)
    const halfDepth = 0.11 + 0.004 * (1 - smoothstep(0, 0.2, level)) + 0.012 * smoothstep(0.25, 0.44, level)
    const [x, z] = superellipse(angle, halfWidth, halfDepth)
    // Curved hem: a little higher at the sides and a little longer at the
    // back, fading out going up
    const hem = (0.006 * s * s - 0.014 * Math.max(0, -c) ** 2) * (1 - smoothstep(0, 0.2, level))
    // How the fabric moves in and out:
    // - gathers: soft horizontal folds just above the hem
    // - drape: long vertical folds falling from the chest to the hem
    // - wrinkles: small creases at the sides under the arms
    const gathers = 0.003 * Math.sin(level * 55 + 2 * s) * (1 - smoothstep(0.05, 0.3, level))
    const drape = 0.0035 * Math.sin(angle * 7 + 1.3) * (1 - smoothstep(0.08, 0.38, level))
    const wrinkles = 0.003 * Math.sin(level * 90 + s * 4) * smoothstep(0.3, 0.44, level) * s ** 4
    const fold = gathers + drape + wrinkles
    const out = Math.hypot(x, z) || 1
    return new THREE.Vector3(x + (x / out) * fold, level + hem, z + (z / out) * fold)
  }

  const u = (t - ARMPIT_T) / (1 - ARMPIT_T) // 0 at the armpits, 1 at the neck
  const armpit = torsoPoint(angle, ARMPIT_T)
  // Neck opening: round, set slightly back, lower at the front
  const [nx, nz] = superellipse(angle, 0.083, 0.068, 2)
  const neckY = 0.725 - (c > 0 ? 0.07 : 0.013) * c * c
  // A squarish quarter curve: up from the armpit, round over the shoulder,
  // then in towards the neck
  const phi = (u * Math.PI) / 2
  const inward = 1 - Math.cos(phi) ** 0.5
  const upward = Math.sin(phi) ** 0.5
  // The sides narrow from the armpit up to the shoulder point (the armhole),
  // so the shoulders aren't as wide as the chest
  const narrowing = 1 - 0.15 * upward * s * s
  // Shoulders slope down from the neck to the shoulder point
  const slope = 0.06 * (1 - inward) * upward ** 4
  return new THREE.Vector3(
    THREE.MathUtils.lerp(armpit.x * narrowing, nx, inward),
    ARMPIT_Y + upward * (neckY - ARMPIT_Y) - slope,
    THREE.MathUtils.lerp(armpit.z, nz - 0.01, inward),
  )
}

// Which way the torso surface faces at a point (outwards), found by
// looking at how it changes in each direction
function torsoNormal(angle, t) {
  const e = 1e-3
  const up = torsoPoint(angle, Math.min(1, t + e)).sub(torsoPoint(angle, Math.max(0, t - e)))
  const round = torsoPoint(angle + e, t).sub(torsoPoint(angle - e, t))
  return new THREE.Vector3().crossVectors(round, up).normalize()
}

// A short sleeve: a tube angled out and down from the shoulder, starting
// inside the torso (so it joins it like a sewn-in sleeve) and open at the
// cuff. t runs from the shoulder (0) to the cuff (1); angle 0 is the top of
// the arm, PI the underside.
// Starts well inside the narrowed shoulder, so its inner end stays hidden
const SLEEVE_START = (side) => new THREE.Vector3(side * 0.13, 0.56, -0.005)
const SLEEVE_END = (side) => new THREE.Vector3(side * 0.358, 0.43, -0.005)

function sleeveCentre(side, t) {
  return new THREE.Vector3().lerpVectors(SLEEVE_START(side), SLEEVE_END(side), t)
}

function sleevePoint(side, angle, t) {
  const axis = new THREE.Vector3().subVectors(SLEEVE_END(side), SLEEVE_START(side)).normalize()
  const across = new THREE.Vector3(-axis.y, axis.x, 0).multiplyScalar(side) // in the front plane
  // Creases where the fabric bunches under the arm, fading towards the cuff
  const underside = (1 - Math.cos(angle)) / 2
  const crease = 0.003 * Math.sin(angle * 4 + t * 10) * (1 - t) * underside
  const radius = THREE.MathUtils.lerp(0.085, 0.064, t) + crease
  return sleeveCentre(side, t)
    .addScaledVector(across, radius * Math.cos(angle))
    .addScaledVector(new THREE.Vector3(0, 0, 1), radius * 0.85 * Math.sin(angle))
}

// A tube-shaped grid surface from a point function f(i, j): `rows` rings of
// `cols` points, open at both ends. The last column repeats the first, so the
// texture can run all the way round without squeezing into one column; the
// shading along that join is then made to match on both sides.
function tubeSurface(rows, cols, f, uv) {
  const stride = cols + 1
  const positions = []
  const uvs = []
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < stride; j++) {
      positions.push(...f(i, j % cols).toArray())
      uvs.push(...uv(i, j))
    }
  }
  const index = []
  for (let i = 0; i < rows - 1; i++) {
    for (let j = 0; j < cols; j++) {
      const a = i * stride + j
      const b = i * stride + j + 1
      const c = (i + 1) * stride + j + 1
      const d = (i + 1) * stride + j
      index.push(a, b, c, a, c, d)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(index)
  geometry.userData = { rows, cols }
  smoothNormals(geometry)
  return geometry
}

// Compute normals, then average them across the join where the last
// column repeats the first, so there's no visible crease there
function smoothNormals(geometry) {
  geometry.computeVertexNormals()
  const { rows, cols } = geometry.userData
  const normal = geometry.attributes.normal
  for (let i = 0; i < rows; i++) {
    const first = i * (cols + 1)
    const last = first + cols
    const average = new THREE.Vector3()
      .fromBufferAttribute(normal, first)
      .add(new THREE.Vector3().fromBufferAttribute(normal, last))
      .normalize()
    normal.setXYZ(first, average.x, average.y, average.z)
    normal.setXYZ(last, average.x, average.y, average.z)
  }
}

// The inside of the fabric: the same surface moved in by the fabric's
// thickness, facing inwards, and darkened (as if in its own shadow) with
// vertex colours, which multiply with whatever colour is picked
function innerSurface(outer) {
  const geometry = outer.clone()
  const position = geometry.attributes.position
  const normal = geometry.attributes.normal
  const colors = []
  for (let i = 0; i < position.count; i++) {
    position.setXYZ(
      i,
      position.getX(i) - normal.getX(i) * FABRIC,
      position.getY(i) - normal.getY(i) * FABRIC,
      position.getZ(i) - normal.getZ(i) * FABRIC,
    )
    colors.push(0.45, 0.45, 0.45)
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.deleteAttribute('uv') // no knit texture needed on the inside
  const index = geometry.index.array
  for (let i = 0; i < index.length; i += 3) [index[i + 1], index[i + 2]] = [index[i + 2], index[i + 1]]
  smoothNormals(geometry)
  return geometry
}

// The cut edge of the fabric at an opening: joins one row of the outer
// surface to the same row of the inner surface
function rim(outer, inner, row) {
  const { cols } = outer.userData
  const positions = []
  for (let j = 0; j < cols; j++) {
    const k = row * (cols + 1) + j
    positions.push(...new THREE.Vector3().fromBufferAttribute(outer.attributes.position, k).toArray())
    positions.push(...new THREE.Vector3().fromBufferAttribute(inner.attributes.position, k).toArray())
  }
  const index = []
  for (let j = 0; j < cols; j++) {
    const a = j * 2
    const b = ((j + 1) % cols) * 2
    index.push(a, a + 1, b + 1, a, b + 1, b)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

// Split a surface in two by its triangles, keeping the shading identical
// along the cut (both halves copy the same normals)
function splitFaces(geometry, keep) {
  const parts = [[], []]
  const index = geometry.index.array
  const position = geometry.attributes.position
  for (let i = 0; i < index.length; i += 3) {
    const centre = new THREE.Vector3()
    for (let k = 0; k < 3; k++) centre.add(new THREE.Vector3().fromBufferAttribute(position, index[i + k]))
    centre.divideScalar(3)
    parts[keep(centre) ? 0 : 1].push(index[i], index[i + 1], index[i + 2])
  }
  return parts.map((faces) => {
    const remap = new Map()
    const attrs = { position: [], normal: [], uv: [] }
    const newIndex = faces.map((v) => {
      if (!remap.has(v)) {
        remap.set(v, remap.size)
        attrs.position.push(position.getX(v), position.getY(v), position.getZ(v))
        attrs.normal.push(geometry.attributes.normal.getX(v), geometry.attributes.normal.getY(v), geometry.attributes.normal.getZ(v))
        attrs.uv.push(geometry.attributes.uv.getX(v), geometry.attributes.uv.getY(v))
      }
      return remap.get(v)
    })
    const part = new THREE.BufferGeometry()
    part.setAttribute('position', new THREE.Float32BufferAttribute(attrs.position, 3))
    part.setAttribute('normal', new THREE.Float32BufferAttribute(attrs.normal, 3))
    part.setAttribute('uv', new THREE.Float32BufferAttribute(attrs.uv, 2))
    part.setIndex(newIndex)
    return part
  })
}

function jersey() {
  const group = new THREE.Group()
  const insideMaterial = () => {
    const material = fabricMaterial()
    material.vertexColors = true
    material.side = THREE.FrontSide
    return material
  }

  // Torso
  const rows = 44
  const cols = 72
  // Start at the back (PI), so the join where the grid meets itself is at
  // the centre back, not the front
  const angleAt = (j) => Math.PI + (j / cols) * Math.PI * 2
  const torso = tubeSurface(
    rows,
    cols,
    (i, j) => torsoPoint(angleAt(j), i / (rows - 1)),
    // About 1.2 m round and 0.74 m tall, scaled to match the knit texture
    (i, j) => [(j / cols) * 1.4, (i / (rows - 1)) * 1.0],
  )
  // The front panel (facing forwards, below the neck) is the print area
  const [front, rest] = splitFaces(torso, (c) => c.z > 0 && Math.abs(c.x) < 0.24 && c.y < 0.66)
  const torsoInside = innerSurface(torso)
  group.add(
    mesh('Front', front, fabricMaterial()),
    mesh('BodyTorso', rest, fabricMaterial()),
    mesh('BodyInside', torsoInside, insideMaterial()),
    mesh('BodyRimHem', rim(torso, torsoInside, 0), fabricMaterial()),
    mesh('BodyRimNeck', rim(torso, torsoInside, rows - 1), fabricMaterial()),
  )

  // Sleeves
  const sleeveRows = 18
  const sleeveCols = 48
  for (const side of [-1, 1]) {
    const sleeve = tubeSurface(
      sleeveRows,
      sleeveCols,
      // Start underneath (PI), so the join runs along the underside of the arm
      (i, j) => sleevePoint(side, (Math.PI + (j / sleeveCols) * Math.PI * 2) * side, i / (sleeveRows - 1)),
      (i, j) => [(j / sleeveCols) * 0.6, (i / (sleeveRows - 1)) * 0.3],
    )
    const sleeveInside = innerSurface(sleeve)
    group.add(
      mesh('BodySleeve', sleeve, fabricMaterial()),
      mesh('BodySleeveInside', sleeveInside, insideMaterial()),
      mesh('BodyRimCuff', rim(sleeve, sleeveInside, sleeveRows - 1), fabricMaterial()),
    )
  }

  // Seams, stitching, collar and cuffs: lines lying just on the surface
  const lift = (p, amount) => {
    const out = new THREE.Vector3(p.x, 0, p.z).normalize()
    return p.clone().addScaledVector(out, amount)
  }
  // Thin lines (stitching) don't need as many sides as thicker ones
  const tube = (name, points, radius, material, closed = false) =>
    mesh(name, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, closed), Math.max(16, points.length * 2), radius, radius < 0.002 ? 4 : 6, closed), material)
  const torsoRing = (t, liftBy) => Array.from({ length: 40 }, (_, j) => lift(torsoPoint((j / 40) * Math.PI * 2, t), liftBy))
  const tAtY = (y) => (y / ARMPIT_Y) * ARMPIT_T
  // Fine vertical ribs, like the knit of a collar or cuff: the surface
  // pushed out a little in a wave, `ribs` times around
  const rib = (angle, ribs) => 0.0005 * (0.5 + 0.5 * Math.cos(angle * ribs))

  for (const side of [-1, 1]) {
    // Side seam, hem to armpit, and shoulder seam, over the top to the neck
    const angle = side * (Math.PI / 2)
    // Seams sit almost flush with the fabric: just a slight ridge
    group.add(tube('BodySeamSide', Array.from({ length: 24 }, (_, i) => lift(torsoPoint(angle, tAtY(0.03) + (i / 23) * (ARMPIT_T - tAtY(0.03))), 0.0003)), 0.0009, fabricMaterial()))
    group.add(tube('BodySeamShoulder', Array.from({ length: 16 }, (_, i) => {
      // Stops short of the neck, so it ends under the collar band
      const t = ARMPIT_T + (0.55 + (i / 15) * 0.36) * (1 - ARMPIT_T)
      return torsoPoint(angle, t).addScaledVector(torsoNormal(angle, t), 0.0003)
    }), 0.0009, fabricMaterial()))

    // A ring around the sleeve at `t`, pushed out from the arm by `out`
    const sleeveRing = (t, out, count = 24) => Array.from({ length: count }, (_, j) => {
      const a = (j / count) * Math.PI * 2
      const p = sleevePoint(side, a, t)
      return p.addScaledVector(p.clone().sub(sleeveCentre(side, t)).normalize(), out)
    })
    // Armhole seam, where the sleeve is sewn to the body
    group.add(tube('BodySeamArmhole', sleeveRing(0.3, 0.0004), 0.001, fabricMaterial(), true))
    // Ribbed cuff band at the sleeve's end, with a rolled edge, and stitching above it
    const cuffBand = tubeSurface(
      4,
      112,
      (i, j) => {
        const a = (j / 112) * Math.PI * 2
        const t = 0.93 + (i / 3) * 0.07
        const p = sleevePoint(side, a, t)
        return p.addScaledVector(p.clone().sub(sleeveCentre(side, t)).normalize(), 0.0016 + rib(a, 56))
      },
      (i, j) => [j / 112, i / 3],
    )
    group.add(mesh('Cuff', cuffBand, trimMaterial()))
    group.add(tube('CuffEdge', sleeveRing(1, 0.0016, 32), 0.0028, trimMaterial(), true))
    group.add(tube('BodyStitchCuff', sleeveRing(0.9, 0.0012), 0.0007, fabricMaterial(), true))
  }

  // Double-stitched hem
  for (const y of [0.022, 0.03]) group.add(tube('BodyStitchHem', torsoRing(tAtY(y), 0.0012), 0.0007, fabricMaterial(), true))

  // Ribbed collar band round the neck (about 1.5 cm wide), with a rolled edge
  const collarBand = tubeSurface(
    4,
    200,
    (i, j) => {
      const a = (j / 200) * Math.PI * 2
      const t = 1 - (i / 3) * 0.035
      return torsoPoint(a, t).addScaledVector(torsoNormal(a, t), 0.0016 + rib(a, 100))
    },
    (i, j) => [j / 200, i / 3],
  )
  group.add(mesh('Collar', collarBand, trimMaterial()))
  group.add(
    tube('CollarEdge', Array.from({ length: 48 }, (_, j) => {
      const a = (j / 48) * Math.PI * 2
      return torsoPoint(a, 1).addScaledVector(torsoNormal(a, 1), 0.0016)
    }), 0.0035, trimMaterial(), true),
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
