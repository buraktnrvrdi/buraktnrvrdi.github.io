// One looping 3D scene per project. Every animation is a function of the loop
// phase p (0..1) built from periodic terms, so frame 0 and the last frame join seamlessly.
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const TAU = Math.PI * 2
const wave = (p, k = 1, offset = 0) => Math.sin(TAU * (p * k + offset))
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
const frac = x => x - Math.floor(x)
// Cyclic bump centred on c with half-width w.
const pulse = (p, c, w) => { const d = Math.abs(frac(p - c + 0.5) - 0.5); return smooth(w, 0, d) }
function random(seed) {
  return () => { seed |= 0; seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
}

function materials(THREE) {
  return {
    glass: (color, extra = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.08, metalness: 0, transmission: 0.85, thickness: 0.8, ior: 1.45, clearcoat: 1, clearcoatRoughness: 0.05, ...extra }),
    metal: (color, roughness = 0.3) => new THREE.MeshStandardMaterial({ color, metalness: 1, roughness }),
    matte: (color, roughness = 0.55) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.05 }),
    glow: (color, intensity = 1.6) => new THREE.MeshStandardMaterial({ color: '#000', emissive: color, emissiveIntensity: intensity }),
  }
}

function canvasTexture(THREE, w, h, paint) {
  const canvas = document.createElement('canvas')
  canvas.width = w; canvas.height = h
  paint(canvas.getContext('2d'), w, h)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

function sparkles(THREE, count, spread, color, seed = 7, size = 0.05) {
  const rnd = random(seed)
  const positions = new Float32Array(count * 3)
  const base = []
  for (let i = 0; i < count; i++) base.push([(rnd() - .5) * spread[0], (rnd() - .5) * spread[1], (rnd() - .5) * spread[2], rnd()])
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  const points = new THREE.Points(geometry, new THREE.PointsMaterial({ color, size, transparent: true, opacity: 0.75, depthWrite: false }))
  points.userData.update = p => {
    base.forEach(([x, y, z, o], i) => {
      positions[i * 3] = x
      positions[i * 3 + 1] = (frac(o + p) - .5) * spread[1]
      positions[i * 3 + 2] = z
    })
    geometry.attributes.position.needsUpdate = true
  }
  return points
}

export const scenes = {
  'slice-slide': {
    portrait: true,
    background: ['#cdb8ee', '#2b2144'],
    camera: [0, -0.1, 15], fov: 34, rim: '#9ef0e0', exposure: 0.95, envIntensity: 0.6,
    build({ THREE, scene }) {
      const m = materials(THREE)
      const geometry = new THREE.IcosahedronGeometry(1.25, 0)
      geometry.scale(1, 1.15, 0.8)
      const theta = -0.38
      const n = new THREE.Vector3(Math.cos(theta), Math.sin(theta), 0)
      const crystal = new THREE.Group()
      crystal.position.y = 0.9
      const halves = [1, -1].map(sign => {
        const plane = new THREE.Plane(n.clone().multiplyScalar(sign), 0)
        const material = new THREE.MeshPhysicalMaterial({ color: '#e48cc8', roughness: 0.18, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.08, iridescence: 1, iridescenceIOR: 1.7, sheen: 0.6, sheenColor: '#aef3ff', flatShading: true, clippingPlanes: [plane], side: THREE.DoubleSide })
        const mesh = new THREE.Mesh(geometry, material)
        crystal.add(mesh)
        return { sign, plane, mesh }
      })
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.11, 32, 16), m.metal('#2a2350', 0.2))
      core.position.set(0.35, 0.3, 0.75)
      crystal.add(core)
      scene.add(crystal)

      const slash = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.035), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true }))
      slash.rotation.z = theta + Math.PI / 2
      slash.position.set(0, 0.9, 0.8)
      scene.add(slash)

      const rings = [-1.25, 0, 1.25].map((x, i) => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.03, 16, 96), m.glow('#ffffff', 1.2))
        ring.position.set(x, -2.6, 0)
        scene.add(ring)
        return ring
      })
      const dust = sparkles(THREE, 70, [5, 9, 3], '#ffffff', 11, 0.045)
      scene.add(dust)

      return p => {
        const open = smooth(0.38, 0.5, p) * (1 - smooth(0.78, 0.95, p))
        const s = open * 0.42
        for (const half of halves) {
          half.mesh.position.copy(n).multiplyScalar(s * half.sign)
          half.plane.constant = -s
          half.mesh.rotation.z = half.sign * open * 0.12
        }
        crystal.rotation.set(0.15 * wave(p, 1, .25), 0.5 * wave(p), 0)
        crystal.position.y = 0.9 + 0.12 * wave(p, 2)
        slash.material.opacity = pulse(p, 0.38, 0.05)
        slash.scale.x = 0.2 + smooth(0.33, 0.4, p)
        rings.forEach((ring, i) => {
          ring.material.emissiveIntensity = 0.5 + 1.6 * open * (0.7 + 0.3 * wave(p, 3, i / 3))
          ring.rotation.x = 0.35 * wave(p, 1, i / 3)
        })
        dust.userData.update(p)
      }
    },
  },

  klipster: {
    background: ['#6a2c3a', '#130a0e'],
    camera: [0, 0.2, 8.4], target: [0, 0.1, 0], fov: 34, rim: '#ff8a7a',
    build({ THREE, scene }) {
      const m = materials(THREE)
      const hues = ['#ff6b5e', '#ffb36b', '#ff5e8a', '#8a7bff', '#5ed1ff', '#ffd25e', '#ff8a5e', '#c25eff', '#5effb3']
      const strip = new THREE.Group()
      strip.position.set(0, -1.75, -1.5)
      strip.rotation.set(-0.45, 0, 0.04)
      scene.add(strip)
      const spacing = 1.85
      const frames = hues.map((hue, i) => {
        const frame = new THREE.Group()
        frame.add(new THREE.Mesh(new RoundedBoxGeometry(1.7, 1.0, 0.06, 3, 0.05), m.metal('#1a1416', 0.4)))
        const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.84), m.glow(hue, 0.55))
        screen.position.z = 0.035
        frame.add(screen)
        strip.add(frame)
        return frame
      })
      for (const y of [-0.62, 0.62]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(spacing * hues.length, 0.14, 0.04), m.metal('#24191c', 0.5))
        rail.position.y = y
        strip.add(rail)
      }

      const cardTexture = (a, b) => canvasTexture(THREE, 256, 456, (g, w, h) => {
        const gradient = g.createLinearGradient(0, 0, w, h)
        gradient.addColorStop(0, a); gradient.addColorStop(1, b)
        g.fillStyle = gradient; g.fillRect(0, 0, w, h)
        g.fillStyle = '#ffffff22'
        for (let i = 0; i < 6; i++) g.fillRect(0, h * (i / 6), w, 2)
      })
      const cards = [[-1.85, '#ff6b5e', '#4a1020'], [0, '#ffb36b', '#5a1e2c'], [1.85, '#8a7bff', '#20154a']].map(([x, a, b], i) => {
        const card = new THREE.Group()
        card.add(new THREE.Mesh(new RoundedBoxGeometry(1.08, 1.92, 0.08, 4, 0.08), m.metal('#121012', 0.35)))
        const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 1.82), new THREE.MeshStandardMaterial({ map: cardTexture(a, b), emissiveMap: cardTexture(a, b), emissive: '#ffffff', emissiveIntensity: 0.75, roughness: 0.4 }))
        screen.position.z = 0.045
        card.add(screen)
        const captionA = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.09, 0.02), m.glow('#ffffff', 1.4))
        captionA.position.set(0, -0.55, 0.06)
        const captionB = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.09, 0.02), m.glow('#ffe14d', 1.6))
        captionB.position.set(0, -0.7, 0.06)
        const play = new THREE.Mesh(new THREE.CircleGeometry(0.17, 3), m.glow('#ffffff', 1.8))
        play.position.set(0.02, 0.15, 0.06)
        card.add(captionA, captionB, play)
        card.position.set(x, 0.75, i === 1 ? 0.7 : 0)
        card.rotation.y = -x * 0.18
        card.scale.setScalar(i === 1 ? 1.12 : 1)
        scene.add(card)
        return { card, captionB, x, i }
      })

      return p => {
        const length = spacing * hues.length
        frames.forEach((frame, i) => {
          const x = frac((i * spacing - p * length + length / 2) / length) * length - length / 2
          frame.position.x = x
        })
        cards.forEach(({ card, captionB, x, i }) => {
          card.position.y = 0.75 + 0.12 * wave(p, 1, i / 3)
          card.rotation.y = -x * 0.18 + 0.1 * wave(p, 1, i / 3 + .25)
          captionB.scale.x = 0.35 + 0.65 * frac(p * 2 + i / 3)
        })
      }
    },
  },

  'randevu-botu': {
    background: ['#7a3e18', '#120a06'],
    camera: [0, 0, 8.8], fov: 34, rim: '#ffa25a',
    build({ THREE, scene }) {
      const m = materials(THREE)
      const chat = new THREE.Group()
      chat.position.set(-1.2, 0, 0)
      chat.rotation.set(-0.05, 0.38, 0)
      scene.add(chat)
      const N = 8, gap = 0.82
      const widths = [2.3, 1.4, 2.0, 1.1, 2.4, 1.6, 1.9, 1.2]
      const bubbles = widths.map((w, i) => {
        const mine = i % 2 === 1
        const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, 0.52, 0.14, 4, 0.2), mine ? m.glass('#ff7a2f', { transmission: 0.25, roughness: 0.15 }) : m.matte('#2c2e31', 0.35))
        const line = new THREE.Mesh(new THREE.BoxGeometry(w * 0.62, 0.07, 0.02), mine ? m.glow('#fff1e6', 0.9) : m.glow('#9aa0a6', 0.5))
        line.position.z = 0.08
        mesh.add(line)
        chat.add(mesh)
        return { mesh, mine, w, i }
      })

      const calendar = new THREE.Group()
      calendar.position.set(2.45, -0.1, -0.4)
      calendar.rotation.set(-0.12, -0.55, 0)
      scene.add(calendar)
      calendar.add(new THREE.Mesh(new RoundedBoxGeometry(2.6, 2.4, 0.12, 4, 0.1), m.metal('#1b1714', 0.45)))
      const header = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.22, 0.03), m.glow('#ff7a2f', 1.1))
      header.position.set(0, 0.92, 0.07)
      calendar.add(header)
      const tiles = []
      for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
        const tile = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.32, 0.05, 2, 0.04), new THREE.MeshStandardMaterial({ color: '#34302c', emissive: '#ff7a2f', emissiveIntensity: 0, roughness: 0.5 }))
        tile.position.set(-0.92 + c * 0.46, 0.5 - r * 0.42, 0.08)
        calendar.add(tile)
        tiles.push(tile)
      }
      const booked = [[6, 0.2], [13, 0.53], [17, 0.86]]

      return p => {
        bubbles.forEach(({ mesh, mine, w, i }) => {
          const y = frac((i * gap + p * N * gap) / (N * gap)) * N * gap - (N * gap) / 2
          mesh.position.set(mine ? 0.9 - w / 2 + 0.6 : -0.9 + w / 2 - 0.6, y, 0)
          const edge = smooth(N * gap / 2, N * gap / 2 - 0.9, Math.abs(y))
          mesh.scale.setScalar(0.6 + 0.4 * edge)
          mesh.visible = edge > 0.02
        })
        tiles.forEach(tile => { tile.material.emissiveIntensity = 0 })
        for (const [index, at] of booked) tiles[index].material.emissiveIntensity = 0.2 + 1.6 * pulse(p, at, 0.14)
        calendar.position.y = -0.1 + 0.1 * wave(p)
      }
    },
  },

  'ai-ops-demos': {
    background: ['#2d4b78', '#0a0f18'],
    camera: [0, 0.7, 8.2], target: [0, 0, 0], fov: 34, rim: '#7fb2ff',
    build({ THREE, scene }) {
      const m = materials(THREE)
      const lines = canvasTexture(THREE, 256, 340, (g, w, h) => {
        g.fillStyle = '#eef2f8'; g.fillRect(0, 0, w, h)
        g.fillStyle = '#1d2a44'; g.fillRect(24, 26, 120, 16)
        g.fillStyle = '#9aa7bd'
        for (let i = 0; i < 9; i++) g.fillRect(24, 70 + i * 26, i % 3 === 2 ? 130 : 205, 9)
        g.fillStyle = '#2f6bff'; g.fillRect(150, 290, 80, 22)
      })
      const N = 6, spacing = 2.1, length = N * spacing
      const docs = Array.from({ length: N }, (_, i) => {
        const doc = new THREE.Group()
        const paper = new THREE.Mesh(new RoundedBoxGeometry(1.0, 1.34, 0.03, 2, 0.02), new THREE.MeshStandardMaterial({ map: lines, roughness: 0.6 }))
        doc.add(paper)
        const badge = new THREE.Mesh(new THREE.SphereGeometry(0.13, 32, 16), new THREE.MeshStandardMaterial({ color: '#6b7280', emissive: '#000000', roughness: 0.3 }))
        badge.position.set(0.48, 0.64, 0.08)
        doc.add(badge)
        scene.add(doc)
        return { doc, badge, flagged: i % 3 === 2, i }
      })
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.05, 24, 128), m.glow('#5aa0ff', 2.2))
      ring.rotation.y = Math.PI / 2 - 0.25
      scene.add(ring)
      const disc = new THREE.Mesh(new THREE.CircleGeometry(1.12, 96), new THREE.MeshBasicMaterial({ color: '#5aa0ff', transparent: true, opacity: 0.08, side: THREE.DoubleSide }))
      disc.rotation.copy(ring.rotation)
      scene.add(disc)
      const green = new THREE.Color('#38d27a'), amber = new THREE.Color('#ffb020'), grey = new THREE.Color('#6b7280')

      return p => {
        docs.forEach(({ doc, badge, flagged, i }) => {
          const x = frac((i * spacing + p * length + length / 2) / length) * length - length / 2
          doc.position.set(x, 0.1 * wave(p, 2, i / N), 0)
          doc.rotation.set(-0.08, -0.45 + 0.08 * wave(p, 1, i / N), 0.04 * wave(p, 1, i / 5))
          const scanned = smooth(-0.1, 0.35, x)
          const color = grey.clone().lerp(flagged ? amber : green, scanned)
          badge.material.color.copy(color)
          badge.material.emissive.copy(color).multiplyScalar(0.8 * scanned)
          const near = smooth(1.2, 0, Math.abs(x))
          doc.scale.setScalar(0.85 + 0.15 * smooth(length / 2, length / 2 - 1.5, Math.abs(x)))
          doc.userData.near = near
        })
        const near = Math.max(...docs.map(d => d.doc.userData.near))
        ring.material.emissiveIntensity = 1.4 + 2.2 * near
        disc.material.opacity = 0.05 + 0.18 * near
      }
    },
  },

  'bilgi-islem-app': {
    background: ['#33486a', '#0a0e17'],
    camera: [0, 2.2, 8.4], target: [0, 0.2, -0.6], fov: 34, rim: '#8fb0ff',
    build({ THREE, scene }) {
      const m = materials(THREE)
      const room = new THREE.Group()
      room.rotation.y = -0.32
      scene.add(room)
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), m.matte('#05080e', 1))
      floor.rotation.x = -Math.PI / 2
      floor.position.y = -1.0
      room.add(floor)
      const screens = []
      for (const [row, z] of [[0, 0.4], [1, -1.6]]) for (const x of [-1.9, 0, 1.9]) {
        const desk = new THREE.Group()
        desk.position.set(x, -1.0, z)
        const monitor = new THREE.Mesh(new RoundedBoxGeometry(1.4, 0.88, 0.07, 3, 0.04), m.metal('#1a2232', 0.35))
        monitor.position.y = 1.05
        const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.28, 0.76), new THREE.MeshStandardMaterial({ color: '#0b1220', emissive: '#4f86ff', emissiveIntensity: 0.25 }))
        screen.position.set(0, 1.05, 0.04)
        const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.55, 16), m.metal('#2a3448', 0.3))
        stand.position.y = 0.35
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.05, 32), m.metal('#2a3448', 0.3))
        base.position.y = 0.06
        desk.add(monitor, screen, stand, base)
        room.add(desk)
        screens.push({ screen, x, row })
      }
      const rnd = random(42)
      const qr = canvasTexture(THREE, 210, 210, (g, w) => {
        const cells = 21, s = w / cells
        g.fillStyle = '#f3f6fc'; g.fillRect(0, 0, w, w)
        g.fillStyle = '#0f172b'
        for (let y = 0; y < cells; y++) for (let x = 0; x < cells; x++) if (rnd() > 0.52) g.fillRect(x * s, y * s, s, s)
        for (const [fx, fy] of [[0, 0], [14, 0], [0, 14]]) {
          g.fillStyle = '#0f172b'; g.fillRect(fx * s, fy * s, 7 * s, 7 * s)
          g.fillStyle = '#f3f6fc'; g.fillRect((fx + 1) * s, (fy + 1) * s, 5 * s, 5 * s)
          g.fillStyle = '#0f172b'; g.fillRect((fx + 2) * s, (fy + 2) * s, 3 * s, 3 * s)
        }
      })
      qr.magFilter = THREE.NearestFilter
      const card = new THREE.Mesh(new RoundedBoxGeometry(1.25, 1.25, 0.04, 2, 0.05), [m.metal('#dfe6f2', .3), m.metal('#dfe6f2', .3), m.metal('#dfe6f2', .3), m.metal('#dfe6f2', .3), new THREE.MeshStandardMaterial({ map: qr, roughness: 0.4 }), new THREE.MeshStandardMaterial({ map: qr, roughness: 0.4 })])
      card.position.set(0, 1.75, 0.6)
      card.scale.setScalar(1.35)
      scene.add(card)
      const beam = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 2.6), new THREE.MeshBasicMaterial({ color: '#7fb2ff', transparent: true, opacity: 0.85 }))
      const beamGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 2.6), new THREE.MeshBasicMaterial({ color: '#7fb2ff', transparent: true, opacity: 0.12, depthWrite: false }))
      beam.add(beamGlow)
      beam.position.set(0, 0.2, 0.9)
      room.add(beam)

      return p => {
        const bx = 2.8 * wave(p)
        beam.position.x = bx
        screens.forEach(({ screen, x }) => { screen.material.emissiveIntensity = 0.22 + 1.5 * smooth(0.9, 0, Math.abs(x - bx)) })
        card.rotation.set(0.15 * wave(p, 1, .25), TAU * p, 0)
        card.position.y = 1.75 + 0.1 * wave(p, 2)
      }
    },
  },

  btsoftdepo: {
    background: ['#3f4d2c', '#0c1109'],
    camera: [0, 1.0, 9], target: [0, 0.1, 0], fov: 34, rim: '#c8e68a',
    build({ THREE, scene }) {
      const m = materials(THREE)
      const rack = new THREE.Group()
      rack.position.set(-1.45, -0.2, 0)
      rack.rotation.y = 0.48
      scene.add(rack)
      const frameMat = m.metal('#2c3624', 0.4)
      for (const y of [-1.35, -0.35, 0.65, 1.65]) {
        const shelf = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.06, 0.9), frameMat)
        shelf.position.y = y
        rack.add(shelf)
      }
      for (const x of [-1.7, 1.7]) for (const z of [-0.42, 0.42]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 3.1, 0.06), frameMat)
        post.position.set(x, 0.15, z)
        rack.add(post)
      }
      const tape = new THREE.MeshStandardMaterial({ color: '#c9a46c', roughness: 0.7 })
      const label = m.glow('#d9f28f', 0.9)
      const boxes = []
      const slots = []
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) slots.push([-1.24 + c * 0.83, -1.32 + r * 1.0])
      slots.forEach(([x, y], i) => {
        const box = new THREE.Group()
        const body = new THREE.Mesh(new RoundedBoxGeometry(0.66, 0.6, 0.62, 2, 0.03), tape)
        const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.12), label)
        tag.position.set(0, 0.05, 0.315)
        box.add(body, tag)
        rack.add(box)
        boxes.push({ box, x, y, offset: ((i * 5) % 12) / 12 })
      })
      const chart = new THREE.Group()
      chart.position.set(2.3, -1.4, 0.2)
      chart.rotation.y = -0.45
      scene.add(chart)
      const bars = Array.from({ length: 6 }, (_, i) => {
        const bar = new THREE.Mesh(new RoundedBoxGeometry(0.32, 1, 0.32, 2, 0.04), i < 4 ? m.metal('#56653f', 0.35) : m.glass('#d9f28f', { transmission: 0.6 }))
        bar.position.x = i * 0.45 - 1.1
        chart.add(bar)
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.07, 24, 12), m.glow('#d9f28f', 1.8))
        chart.add(cap)
        return { bar, cap, i }
      })

      return p => {
        boxes.forEach(({ box, x, y, offset }) => {
          const q = frac(p - offset)
          const drop = 1 - smooth(0, 0.1, q)
          const out = smooth(0.82, 0.92, q)
          box.position.set(x, y + 0.33 + drop * 2.2, out * 1.6)
          box.scale.setScalar(Math.max(0.001, (1 - out) * (1 - drop * 0.3)))
          box.visible = q < 0.92
        })
        bars.forEach(({ bar, cap, i }) => {
          const h = 0.7 + 0.35 * i + 0.35 * wave(p, 1, i * 0.13)
          bar.scale.y = h
          bar.position.y = h / 2
          cap.position.set(bar.position.x, h + 0.12, 0)
        })
      }
    },
  },

  'alsancak-yedek-parca': {
    background: ['#5e3020', '#110907'],
    camera: [0, 0.3, 10], fov: 34, rim: '#ff6a4a', exposure: 1.1,
    build({ THREE, scene }) {
      const m = materials(THREE)
      const assembly = new THREE.Group()
      assembly.rotation.set(0.15, -0.55, 0)
      assembly.position.x = 0.7
      scene.add(assembly)
      const disc = new THREE.Group()
      assembly.add(disc)
      const rotor = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.16, 128), m.metal('#c4c7cb', 0.22))
      rotor.rotation.x = Math.PI / 2
      disc.add(rotor)
      const holeMat = m.matte('#151313', 0.8)
      for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 18; i++) {
        const a = (i / 18) * TAU + ring * 0.17
        const r = 1.25 + ring * 0.35
        const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.18, 16), holeMat)
        hole.rotation.x = Math.PI / 2
        hole.position.set(Math.cos(a) * r, Math.sin(a) * r, 0)
        disc.add(hole)
      }
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.4, 64), m.metal('#3a3c40', 0.35))
      hub.rotation.x = Math.PI / 2
      disc.add(hub)
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU
        const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.55, 6), m.metal('#d7d9dc', 0.2))
        bolt.rotation.x = Math.PI / 2
        bolt.position.set(Math.cos(a) * 0.52, Math.sin(a) * 0.52, 0.05)
        disc.add(bolt)
      }
      const caliper = new THREE.Mesh(new RoundedBoxGeometry(1.15, 0.55, 0.62, 4, 0.12), new THREE.MeshPhysicalMaterial({ color: '#c8262b', roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 }))
      caliper.position.set(1.15, 1.35, 0)
      caliper.rotation.z = -0.75
      assembly.add(caliper)

      const shape = new THREE.Shape()
      const teeth = 16
      for (let i = 0; i <= teeth * 4; i++) {
        const a = (i / (teeth * 4)) * TAU
        const r = [1.05, 1.25, 1.25, 1.05][i % 4]
        const x = Math.cos(a) * r, y = Math.sin(a) * r
        if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y)
      }
      const hole = new THREE.Path()
      hole.absarc(0, 0, 0.35, 0, TAU, true)
      shape.holes.push(hole)
      const gear = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.28, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }), m.metal('#6e6560', 0.35))
      gear.position.set(-2.6, -0.9, -1.4)
      gear.rotation.y = 0.5
      scene.add(gear)

      return p => {
        disc.rotation.z = -TAU * p * 2
        gear.rotation.z = TAU * p
        assembly.rotation.y = -0.55 + 0.12 * wave(p)
        assembly.position.y = 0.08 * wave(p, 2)
      }
    },
  },

  'duble-musteri-bulucu': {
    background: ['#5c3a24', '#110b07'],
    camera: [0, 4.6, 8.4], target: [0, -0.4, 0], fov: 34, rim: '#ff9a5a',
    build({ THREE, scene }) {
      const m = materials(THREE)
      const rnd = random(5)
      const map = canvasTexture(THREE, 1024, 768, (g, w, h) => {
        g.fillStyle = '#17130f'; g.fillRect(0, 0, w, h)
        g.strokeStyle = '#ffffff10'; g.lineWidth = 1
        for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke() }
        for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke() }
        g.strokeStyle = '#ffffff2e'; g.lineWidth = 6
        for (let i = 0; i < 9; i++) {
          g.beginPath(); g.moveTo(rnd() * w, 0)
          g.bezierCurveTo(rnd() * w, h * .3, rnd() * w, h * .7, rnd() * w, h); g.stroke()
        }
        g.lineWidth = 3
        for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(0, rnd() * h); g.lineTo(w, rnd() * h); g.stroke() }
        g.fillStyle = '#2f4a5c55'
        g.beginPath(); g.ellipse(w * .82, h * .2, 160, 90, .3, 0, TAU); g.fill()
      })
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(10, 7.5), new THREE.MeshStandardMaterial({ map, roughness: 0.85 }))
      ground.rotation.x = -Math.PI / 2
      ground.position.y = -1
      scene.add(ground)
      const N = 9
      const pins = Array.from({ length: N }, (_, i) => {
        const pin = new THREE.Group()
        const found = i % 3 !== 1
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 16), found ? new THREE.MeshPhysicalMaterial({ color: '#ff7a2f', emissive: '#ff5a10', emissiveIntensity: 0.5, roughness: 0.2, clearcoat: 1 }) : m.metal('#d6d0c8', 0.25))
        head.position.y = 0.72
        const stem = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.6, 16), m.metal('#cfc8be', 0.3))
        stem.rotation.x = Math.PI
        stem.position.y = 0.32
        pin.add(head, stem)
        pin.position.set((rnd() - 0.5) * 7, -1, (rnd() - 0.5) * 4.2)
        scene.add(pin)
        const ring = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.26, 48), new THREE.MeshBasicMaterial({ color: '#ff8a3d', transparent: true, side: THREE.DoubleSide, depthWrite: false }))
        ring.rotation.x = -Math.PI / 2
        ring.position.set(pin.position.x, -0.99, pin.position.z)
        scene.add(ring)
        return { pin, ring, offset: i / N }
      })

      return p => {
        pins.forEach(({ pin, ring, offset }) => {
          const q = frac(p - offset)
          const fall = smooth(0, 0.12, q)
          const bounce = Math.sin(clamp((q - 0.12) / 0.1) * Math.PI) * 0.18
          const leave = smooth(0.78, 0.9, q)
          pin.position.y = -1 + (1 - fall) * 3 + bounce + leave * 0.6
          pin.scale.setScalar(Math.max(0.001, 1 - leave))
          pin.visible = q < 0.9
          const spread = clamp((q - 0.12) / 0.35)
          ring.scale.setScalar(1 + spread * 5)
          ring.material.opacity = q > 0.12 ? 0.8 * (1 - spread) : 0
        })
      }
    },
  },

  'pektas-yapi': {
    background: ['#423656', '#0d0a13'],
    camera: [0, 1.4, 10.5], target: [0, 0.1, 0], fov: 34, rim: '#c9b0ff',
    build({ THREE, scene }) {
      const m = materials(THREE)
      const building = new THREE.Group()
      building.position.x = -0.7
      scene.add(building)
      const wood = new THREE.MeshStandardMaterial({ color: '#c49a6c', roughness: 0.55 })
      const stone = new THREE.MeshStandardMaterial({ color: '#dcd6cc', roughness: 0.75 })
      const floors = Array.from({ length: 6 }, (_, i) => {
        const floor = new THREE.Group()
        const slab = new THREE.Mesh(new RoundedBoxGeometry(2.6, 0.22, 1.8, 2, 0.03), i % 2 ? wood : stone)
        const glass = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.26, 1.6), m.glass('#bfd6ff', { transmission: 0.9, roughness: 0.05 }))
        glass.position.y = 0.24
        floor.add(slab, glass)
        floor.position.y = -1.6 + i * 0.52
        building.add(floor)
        return { floor, i }
      })
      const tag = new THREE.Group()
      tag.position.set(2.35, 0.6, 0.5)
      tag.rotation.y = -0.4
      tag.add(new THREE.Mesh(new RoundedBoxGeometry(1.7, 1.05, 0.08, 4, 0.08), m.metal('#1f1a28', 0.35)))
      const amount = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.16, 0.02), m.glow('#ffffff', 1.4))
      amount.position.set(-0.15, 0.18, 0.05)
      const meter = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.1, 0.02), m.glow('#b48cff', 1.8))
      meter.position.set(0, -0.2, 0.05)
      tag.add(amount, meter)
      scene.add(tag)
      const tiles = Array.from({ length: 5 }, (_, i) => {
        const tile = new THREE.Mesh(new RoundedBoxGeometry(0.55, 0.06, 0.55, 2, 0.02), i % 2 ? wood : stone)
        tile.position.set(2.2 + (i - 2) * 0.35, -1.4, 0.8)
        scene.add(tile)
        return { tile, i }
      })

      return p => {
        floors.forEach(({ floor, i }) => {
          floor.position.x = 0.32 * Math.max(0, wave(p, 1, i / 6)) ** 2
          floor.rotation.y = 0.05 * wave(p, 1, i / 6 + 0.25)
        })
        building.rotation.y = 0.55 + 0.22 * wave(p)
        meter.scale.x = 0.25 + 0.75 * (0.5 + 0.5 * wave(p, 1, -0.25))
        meter.position.x = -0.65 * (1 - meter.scale.x)
        tag.position.y = 0.6 + 0.12 * wave(p, 1, 0.3)
        tiles.forEach(({ tile, i }) => {
          tile.position.y = -1.4 + 0.15 * i + 0.1 * wave(p, 1, i / 5)
          tile.rotation.y = TAU * p + i
        })
      }
    },
  },

  'lojistik-demo': {
    background: ['#24505e', '#071116'],
    camera: [0, 0.6, 10], fov: 34, rim: '#7fe0ff',
    build({ THREE, scene }) {
      const m = materials(THREE)
      const globe = new THREE.Group()
      globe.rotation.z = 0.35
      scene.add(globe)
      const R = 2.1
      globe.add(new THREE.Mesh(new THREE.SphereGeometry(R, 96, 48), m.metal('#0f2630', 0.45)))
      const grid = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.SphereGeometry(R * 1.003, 36, 18)), new THREE.LineBasicMaterial({ color: '#5fd4ff', transparent: true, opacity: 0.12 }))
      globe.add(grid)
      const rnd = random(3)
      const point = () => {
        const u = rnd() * TAU, v = Math.acos(2 * (0.2 + rnd() * 0.6) - 1)
        return new THREE.Vector3(Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u)).multiplyScalar(R)
      }
      const cities = Array.from({ length: 10 }, point)
      cities.forEach(c => {
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 8), m.glow('#bff3ff', 2))
        dot.position.copy(c)
        globe.add(dot)
      })
      const routes = [[0, 3], [1, 5], [2, 7], [4, 8], [6, 9], [3, 6]].map(([a, b], i) => {
        const start = cities[a], end = cities[b]
        const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(R * (1.35 + 0.1 * (i % 2)))
        const curve = new THREE.QuadraticBezierCurve3(start, mid, end)
        globe.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.012, 8), m.glow(i % 2 ? '#7fe0ff' : '#ffd27a', 1.4)))
        const mover = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 8), m.glow('#ffffff', 2.6))
        globe.add(mover)
        return { curve, mover, offset: i / 6 }
      })
      const stars = sparkles(THREE, 90, [14, 9, 4], '#9fe6ff', 21, 0.035)
      stars.position.z = -4
      scene.add(stars)

      return p => {
        globe.rotation.y = TAU * p
        routes.forEach(({ curve, mover, offset }) => mover.position.copy(curve.getPoint(frac(p * 2 + offset))))
        stars.userData.update(p)
      }
    },
  },

  dublestudio: {
    background: ['#2a120a', '#050404'],
    camera: [0, 0.4, 9], target: [0, 0, 0], fov: 34, rim: '#ff6a1f', exposure: 1.05, envIntensity: 1.1,
    build({ THREE, scene }) {
      const m = materials(THREE)
      const chrome = new THREE.MeshPhysicalMaterial({ color: '#a29d99', metalness: 1, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.1 })
      const halves = [1, -1].map(side => {
        const half = new THREE.Mesh(new RoundedBoxGeometry(1.25, 2.5, 2.5, 6, 0.16), chrome)
        const edge = new THREE.Mesh(new RoundedBoxGeometry(1.2, 0.1, 2.45, 3, 0.04), m.glow('#ff5a14', 3))
        edge.position.y = -1.22
        half.add(edge)
        scene.add(half)
        return { half, side }
      })
      const glowMap = canvasTexture(THREE, 256, 256, (g, w) => {
        const gradient = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2)
        gradient.addColorStop(0, '#ff5a14ff'); gradient.addColorStop(0.35, '#ff4d0d88'); gradient.addColorStop(1, '#ff4d0d00')
        g.fillStyle = gradient; g.fillRect(0, 0, w, w)
      })
      const halo = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ map: glowMap, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }))
      halo.rotation.x = -Math.PI / 2
      halo.position.y = -1.6
      scene.add(halo)
      const light = new THREE.PointLight('#ff5a14', 30, 8, 2)
      scene.add(light)
      const dot = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.34, 0.34, 3, 0.04), m.glow('#ff6a1f', 2.2))
      scene.add(dot)
      const rnd = random(9)
      const dashes = Array.from({ length: 26 }, (_, i) => {
        const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.25 + rnd() * 0.5, 0.025), new THREE.MeshBasicMaterial({ color: i % 6 === 0 ? '#ff6a1f' : '#ffffff', transparent: true, opacity: 0.25 + rnd() * 0.35 }))
        dash.position.set((rnd() - 0.5) * 12, (rnd() - 0.5) * 7, -2 - rnd() * 3)
        scene.add(dash)
        return { dash, x: dash.position.x, speed: 1 + Math.floor(rnd() * 2) }
      })

      return p => {
        const split = smooth(0.3, 0.45, p) * (1 - smooth(0.7, 0.85, p))
        const spin = TAU * p * 0.5 - 0.6
        const lift = 0.15 * wave(p, 2)
        halves.forEach(({ half, side }) => {
          const offset = side * (0.625 + split * 0.55)
          half.position.set(Math.cos(spin) * offset, lift + side * split * 0.12, -Math.sin(spin) * offset)
          half.rotation.set(0.32 + side * split * 0.1, spin, side * split * 0.08)
        })
        light.position.set(0, lift - 1.9, 0.6)
        light.intensity = 25 + 25 * split
        halo.material.opacity = 0.4 + 0.35 * split
        dot.position.set(2.6, -1.25 + 0.1 * wave(p, 1, 0.3), 0.6)
        dot.rotation.set(TAU * p, TAU * p, 0)
        dashes.forEach(({ dash, x, speed }) => { dash.position.x = frac((x + 6) / 12 - p * speed) * 12 - 6 })
      }
    },
  },

  nemere: {
    background: ['#1b3b58', '#04080e'],
    camera: [0, 2.4, 8.6], target: [0, 0, 0], fov: 34, rim: '#7fe0ff', exposure: 1.05,
    build({ THREE, scene }) {
      const m = materials(THREE)
      const ice = new THREE.MeshPhysicalMaterial({ color: '#9fdcff', roughness: 0.12, metalness: 0, transmission: 0.55, thickness: 1.2, ior: 1.31, clearcoat: 1, iridescence: 0.4, flatShading: true })
      const core = new THREE.Group()
      core.scale.setScalar(1.4)
      scene.add(core)
      const shard = (h, r, x, z, tilt) => {
        const g = new THREE.OctahedronGeometry(r, 0)
        g.scale(0.55, h, 0.55)
        const mesh = new THREE.Mesh(g, ice)
        mesh.position.set(x, 0, z)
        mesh.rotation.z = tilt
        core.add(mesh)
      }
      shard(2.0, 0.55, -0.42, 0, 0.12)
      shard(1.6, 0.5, 0.42, 0.05, -0.12)
      shard(1.5, 0.45, 0, 0.1, 0.75)
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.6, 0.04), m.glow('#ffb54d', 2.4))
      seam.position.set(0.5, 0.35, 0.3)
      seam.rotation.z = -0.6
      core.add(seam)
      const coreGlow = new THREE.PointLight('#5fd4ff', 8, 6, 2)
      scene.add(coreGlow)

      const ringMat = new THREE.MeshBasicMaterial({ color: '#7fd8ff', transparent: true, opacity: 0.22 })
      const radii = [1.7, 2.5, 3.3]
      radii.forEach(r => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.008, 8, 192), ringMat)
        ring.rotation.x = Math.PI / 2
        scene.add(ring)
      })
      const agents = [['#5fd4ff', 1.7, 0], ['#ff6b81', 2.5, 1 / 3], ['#8fb2ff', 3.3, 2 / 3]].map(([color, r, offset]) => {
        const node = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.42, 0.42, 3, 0.1), new THREE.MeshPhysicalMaterial({ color: '#0c1a28', metalness: 0.4, roughness: 0.3, clearcoat: 1, emissive: color, emissiveIntensity: 0.35 }))
        const halo = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.015, 8, 64), m.glow(color, 2))
        node.add(halo)
        scene.add(node)
        const packet = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 8), m.glow(color, 3))
        scene.add(packet)
        return { node, halo, packet, r, offset, color }
      })
      const flakes = sparkles(THREE, 120, [12, 7, 6], '#cdeeff', 31, 0.035)
      scene.add(flakes)

      return p => {
        core.rotation.y = TAU * p
        core.position.y = 0.25 + 0.1 * wave(p, 2)
        let hit = 0
        agents.forEach(({ node, halo, packet, r, offset }, i) => {
          const a = TAU * (p * (i % 2 ? -1 : 1) + offset)
          node.position.set(Math.cos(a) * r, 0.15 * wave(p, 2, offset), Math.sin(a) * r)
          node.rotation.set(TAU * p, TAU * p * 2, 0)
          halo.lookAt(0, 8, 0)
          // each agent hands its report to the coordinator once per loop
          const q = frac(p * 2 - offset)
          const t = smooth(0.1, 0.55, q)
          packet.visible = q > 0.1 && q < 0.58
          packet.position.copy(node.position).multiplyScalar(1 - t)
          packet.position.y += Math.sin(t * Math.PI) * 0.6
          hit = Math.max(hit, pulse(q, 0.58, 0.08))
        })
        coreGlow.intensity = 6 + 18 * hit
        ice.emissive = ice.emissive || new THREE.Color()
        ice.emissive.set('#2a8cff').multiplyScalar(0.12 + 0.5 * hit)
        flakes.userData.update(p)
      }
    },
  },
}
