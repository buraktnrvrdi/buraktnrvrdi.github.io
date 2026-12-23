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

// ---- UI helpers for the story-style covers: crisp canvas-painted cards, pills and labels.
const FONT = '-apple-system, "SF Pro Text", "Helvetica Neue", Arial, sans-serif'
function write(g, text, x, y, size, color, weight = 500, align = 'left') {
  g.font = `${weight} ${size}px ${FONT}`
  g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'
  g.fillText(text, x, y)
}
function box(g, x, y, w, h, r, fill, stroke, lineWidth = 3) {
  g.beginPath(); g.roundRect(x, y, w, h, r)
  if (fill) { g.fillStyle = fill; g.fill() }
  if (stroke) { g.lineWidth = lineWidth; g.strokeStyle = stroke; g.stroke() }
}
// Depth-writing with alphaTest keeps text in front of its card regardless of draw order.
const ui = (THREE, map) => new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.02, toneMapped: false })
function textWidth(text, size, weight) {
  const g = document.createElement('canvas').getContext('2d')
  g.font = `${weight} ${size}px ${FONT}`
  return g.measureText(text).width
}
function pill(THREE, text, { color = '#ffffff', fill = '#0d1520e6', stroke = null, height = 0.36, weight = 600 } = {}) {
  const h = 96, w = Math.ceil(textWidth(text, 44, weight) + 84)
  const map = canvasTexture(THREE, w, h, g => { box(g, 3, 3, w - 6, h - 6, (h - 6) / 2, fill, stroke, 4); write(g, text, w / 2, h / 2 + 2, 44, color, weight, 'center') })
  return new THREE.Mesh(new THREE.PlaneGeometry(height * w / h, height), ui(THREE, map))
}
function label(THREE, text, { size = 0.3, color = '#ffffff', weight = 600, align = 'center', stroke = null } = {}) {
  const h = 110, w = Math.ceil(textWidth(text, 80, weight) + 24)
  const map = canvasTexture(THREE, w, h, g => {
    g.font = `${weight} 80px ${FONT}`
    if (stroke) { g.lineWidth = 14; g.strokeStyle = stroke; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText(text, w / 2, h / 2 + 4) }
    write(g, text, w / 2, h / 2 + 4, 80, color, weight, 'center')
  })
  const width = size * w / h
  const geometry = new THREE.PlaneGeometry(width, size)
  if (align === 'left') geometry.translate(width / 2, 0, 0)
  const mesh = new THREE.Mesh(geometry, ui(THREE, map))
  mesh.userData.width = width
  return mesh
}
function panel(THREE, w, h, paint, { depth = 0.05, color = '#11161f', bg = '#11161f', px = 300, radius = 0.07 } = {}) {
  const group = new THREE.Group()
  const body = new THREE.Mesh(new RoundedBoxGeometry(w, h, depth, 3, Math.min(radius, depth / 2 - 0.001)), new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, metalness: 0.1, clearcoat: 0.8 }))
  const W = Math.round(w * px), H = Math.round(h * px)
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), ui(THREE, canvasTexture(THREE, W, H, g => { box(g, 0, 0, W, H, radius * px, bg); paint(g, W, H) })))
  face.position.z = depth / 2 + 0.003
  group.add(body, face)
  return group
}
function opacity(object, value) {
  object.visible = value > 0.003
  object.traverse(child => { if (child.material) { child.material.transparent = true; child.material.opacity = value } })
}
// easeOutBack on a clamped 0..1 input: overshoots slightly, then settles.
const pop = x => { const t = clamp(x) - 1; return t === -1 ? 0 : 1 + 2.70158 * t * t * t + 1.70158 * t * t }
const lerp = (a, b, t) => a + (b - a) * t

export const scenes = {

  // Clickward: fake ad clicks bounce off the shield, a real customer passes through its opening.
  clickward: {
    seconds: 7,
    background: ['#ffd23a', '#f0ae00'],
    camera: [0, 0.15, 9], target: [0, 0, 0], fov: 34, rim: '#fff2c0', exposure: 1, envIntensity: 0.75,
    build({ THREE, scene }) {
      scene.background = null
      const back = new THREE.Mesh(new THREE.PlaneGeometry(26, 16), new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTexture(THREE, 1024, 640, (g, w, h) => {
        const gradient = g.createRadialGradient(w / 2, h * 0.45, 0, w / 2, h * 0.5, w * 0.42)
        gradient.addColorStop(0, '#ffd640'); gradient.addColorStop(1, '#f7bb0c')
        g.fillStyle = gradient; g.fillRect(0, 0, w, h)
      }) }))
      back.position.z = -4
      scene.add(back)

      // The logo mark is an open stroke; offset both sides of its centre line to get a solid outline.
      const line = [[80.5, 34], [80.5, 23.5], [50, 14], [19.5, 23.5], [19.5, 48]]
      const bezier = (a, b, c, d) => { for (let i = 1; i <= 24; i++) { const t = i / 24, u = 1 - t; line.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k])) } }
      bezier([19.5, 48], [19.5, 67], [32, 80.5], [50, 87.8])
      bezier([50, 87.8], [62, 83], [71.5, 75.5], [76.6, 65])
      const points = line.map(([x, y]) => new THREE.Vector2((x - 49) / 30, (51 - y) / 30))
      const side = sign => points.map((point, i) => {
        const before = i ? point.clone().sub(points[i - 1]).normalize() : null
        const after = i < points.length - 1 ? points[i + 1].clone().sub(point).normalize() : null
        const n1 = before && new THREE.Vector2(-before.y, before.x), n2 = after && new THREE.Vector2(-after.y, after.x)
        const n = n1 && n2 ? n1.clone().add(n2).normalize() : n1 || n2
        return point.clone().addScaledVector(n, sign * (7 / 30) / Math.max(0.5, n.dot(n1 || n2)))
      })
      const bevel = { bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.03, bevelSegments: 4 }
      const markGeometry = new THREE.ExtrudeGeometry(new THREE.Shape([...side(1), ...side(-1).reverse()]), { depth: 0.36, ...bevel })
      markGeometry.translate(0, 0, -0.18)
      const mark = new THREE.Mesh(markGeometry, new THREE.MeshPhysicalMaterial({ color: '#141517', roughness: 0.55, metalness: 0.1, clearcoat: 0.25, clearcoatRoughness: 0.4 }))
      scene.add(mark)

      const rings = [2.05, 2.75, 3.45].map((r, i) => {
        const ring = new THREE.Mesh(new THREE.RingGeometry(r - 0.012, r + 0.012, 160), new THREE.MeshBasicMaterial({ color: '#8a6500', transparent: true, opacity: 0.5 - i * 0.13, toneMapped: false }))
        ring.position.z = -0.6
        scene.add(ring)
        return ring
      })

      const cursorShape = new THREE.Shape([[0, 0], [30, -12.5], [17.5, -17.5], [12.5, -30]].map(([x, y]) => new THREE.Vector2((x - 13) / 46, (y + 13) / 46)))
      const cursorGeometry = new THREE.ExtrudeGeometry(cursorShape, { depth: 0.12, ...bevel, bevelSize: 0.015, bevelThickness: 0.03 })
      cursorGeometry.translate(0, 0, -0.06)
      const cursor = (color, scale) => {
        const mesh = new THREE.Mesh(cursorGeometry, new THREE.MeshPhysicalMaterial({ color, roughness: 0.6, metalness: 0, clearcoat: 0.2, envMapIntensity: 0.4 }))
        mesh.scale.setScalar(scale)
        scene.add(mesh)
        return mesh
      }
      const aim = (mesh, angle) => { mesh.rotation.z = angle - Math.PI * 0.75 }

      const foes = [[2.75, 0.02, 1.5], [0.72 * Math.PI, 0.2, 1.35], [3.4, 0.38, 1.45]].map(([angle, start, scale]) => {
        const arc = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.05, 12, 48, 0.62), new THREE.MeshBasicMaterial({ color: '#d9112b', toneMapped: false }))
        arc.rotation.z = angle - 0.31
        scene.add(arc)
        return { mesh: cursor('#96000f', scale), arc, angle, start }
      })
      const guest = cursor('#141517', 1.45)
      const blocked = pill(THREE, 'Sahte tıklama engellendi', { fill: '#d9112b', height: 0.46 })
      blocked.position.set(0, -1.85, 0.8)
      const called = pill(THREE, 'Müşteri aradı', { fill: '#0f7a4f', height: 0.46 })
      called.position.set(0, -1.85, 0.8)
      scene.add(blocked, called)
      const show = (object, amount) => { opacity(object, clamp(amount * 1.6)); object.scale.setScalar(0.8 + 0.2 * pop(amount)) }

      return p => {
        mark.rotation.y = 0.32 * wave(p)
        mark.rotation.x = 0.08 * wave(p, 1, 0.25)
        rings.forEach((ring, i) => ring.scale.setScalar(1 + 0.012 * wave(p, 2, i * 0.2)))
        let kick = 0
        foes.forEach(({ mesh, arc, angle, start }) => {
          const t = frac(p - start) / 0.3
          const inward = Math.pow(clamp(t / 0.5), 1.6), out = 1 - Math.pow(1 - clamp((t - 0.5) / 0.5), 2)
          const r = t < 0.5 ? lerp(6.4, 2.45, inward) : lerp(2.45, 4.4, out)
          const drift = angle + (t < 0.5 ? 0 : out * 0.28)
          mesh.position.set(Math.cos(drift) * r, Math.sin(drift) * r, 0.25)
          aim(mesh, angle + Math.PI + (t < 0.5 ? 0 : out * 2.4))
          opacity(mesh, t >= 1 ? 0 : t < 0.5 ? 1 : 1 - smooth(0.35, 1, out))
          const hit = t < 0.48 || t > 1.15 ? 0 : smooth(0.48, 0.53, t) * (1 - smooth(0.75, 1.15, t))
          opacity(arc, hit)
          kick = Math.max(kick, hit)
        })
        mark.scale.setScalar(1 + 0.025 * kick)
        show(blocked, smooth(0.16, 0.2, p) * (1 - smooth(0.6, 0.66, p)))
        const g = clamp((p - 0.6) / 0.17), ease = g * g * (3 - 2 * g)
        guest.position.set(lerp(6.6, 0.12, ease), lerp(-0.9, 0.02, ease), 0.3)
        aim(guest, lerp(Math.PI - 0.14, Math.PI * 0.75, smooth(0.6, 1, g)))
        opacity(guest, p < 0.6 ? 0 : 1 - smooth(0.94, 0.99, p))
        show(called, smooth(0.76, 0.8, p) * (1 - smooth(0.94, 0.99, p)))
      }
    },
  },



  // Operasyon Paneli: an email is read by the AI core, fields are extracted,
  // a reply draft is written and a human approves it.
  'ai-ops-demos': {
    seconds: 7,
    background: ['#2d4b78', '#0a0f18'],
    camera: [0, 0.2, 9], target: [0, 0.1, 0], fov: 34, rim: '#7fb2ff', exposure: 0.95,
    build({ THREE, scene }) {
      const m = materials(THREE)
      const corePos = new THREE.Vector3(-0.8, 0.15, 0)
      const mail = panel(THREE, 1.55, 1.0, (g, w, h) => {
        g.strokeStyle = '#c3cde0'; g.lineWidth = 6; g.beginPath(); g.moveTo(24, 24); g.lineTo(w / 2, h * 0.5); g.lineTo(w - 24, 24); g.stroke()
        write(g, 'Hasarlı palet ve iade', 34, h - 92, 34, '#1d2a44', 700)
        write(g, 'mehmet@baskentgida', 34, h - 44, 26, '#6b7a94')
      }, { bg: '#eef2f8', color: '#d8e0ee' })
      scene.add(mail)
      const coreMaterial = new THREE.MeshPhysicalMaterial({ color: '#3d78d8', roughness: 0.2, metalness: 0.6, clearcoat: 1, flatShading: true, emissive: '#2a6bff', emissiveIntensity: 0.3, iridescence: 0.6 })
      const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 1), coreMaterial)
      core.position.copy(corePos)
      const rings = [1, 1.25].map(s => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95 * s, 0.02, 16, 128), m.glow('#5aa0ff', 2))
        ring.position.copy(corePos)
        scene.add(ring)
        return ring
      })
      const light = new THREE.PointLight('#5aa0ff', 6, 6, 2)
      light.position.copy(corePos).add(new THREE.Vector3(0, 0, 1))
      scene.add(core, light)
      const fields = [['Şikayet', '#8fb8ff', -2.15], ['Acil', '#ff7a7a', -1.05], ['Güven %95', '#4fd18b', 0.15]].map(([text, color, x]) => {
        const tag = pill(THREE, text, { color, stroke: color, fill: '#0b1424e6' })
        tag.position.set(x, 1.6, 0.2)
        scene.add(tag)
        return tag
      })
      const reply = panel(THREE, 2.3, 1.7, (g, w, h) => {
        write(g, 'Yanıt taslağı', 36, 52, 34, '#1d2a44', 700)
        box(g, w - 150, 32, 114, 40, 20, '#e3ebfd'); write(g, 'Taslak', w - 93, 53, 22, '#2f6bff', 600, 'center')
        write(g, 'Sayın Mehmet Kaya,', 36, 122, 28, '#1d2a44', 500)
        ;[0.92, 0.78, 0.86, 0.5].forEach((f, i) => box(g, 36, 160 + i * 42, (w - 72) * f, 16, 8, '#c8d0de'))
        write(g, 'Saygılarımızla,', 36, h - 70, 24, '#6b7a94')
      }, { bg: '#f4f7fc', color: '#dfe6f2' })
      const button = panel(THREE, 0.75, 0.28, (g, w, h) => write(g, 'Onayla', w / 2, h / 2 + 2, 40, '#ffffff', 700, 'center'), { bg: '#1f9d55', color: '#1f9d55', radius: 0.1 })
      button.position.set(0.62, -0.6, 0.05)
      reply.add(button)
      reply.rotation.y = -0.22
      scene.add(reply)
      const waiting = pill(THREE, 'İnsan onayı gerekli', { color: '#ffc14d', stroke: '#ffc14d', fill: '#1d1606e6' })
      const approved = pill(THREE, 'Onaylandı ✓', { color: '#4fd18b', stroke: '#4fd18b', fill: '#06170de6' })
      ;[waiting, approved].forEach(tag => { tag.position.set(2.25, -1.25, 0.3); scene.add(tag) })
      const dust = sparkles(THREE, 60, [12, 7, 4], '#9fc2ff', 3, 0.03)
      scene.add(dust)
      const out = p => 1 - smooth(0.88, 0.97, p)

      return p => {
        const arrive = smooth(0.04, 0.26, p), absorb = smooth(0.25, 0.33, p)
        mail.position.set(lerp(-5, corePos.x - 0.1, arrive), corePos.y + 0.25 * Math.sin(arrive * Math.PI), 0.2)
        mail.rotation.set(0, 0.35 * (1 - arrive), -0.12 * (1 - arrive))
        mail.scale.setScalar(Math.max(0.001, 1 - absorb))
        mail.visible = absorb < 1
        const hit = pulse(p, 0.32, 0.06)
        core.rotation.set(TAU * p, TAU * p * 2, 0)
        core.scale.setScalar(1 + 0.15 * hit)
        coreMaterial.emissiveIntensity = 0.2 + 1.2 * hit + 0.2 * smooth(0.25, 0.5, p) * out(p)
        light.intensity = 5 + 25 * hit
        rings.forEach((ring, i) => { ring.rotation.set(Math.PI / 2 + 0.5 * wave(p, 1, i / 2), TAU * p * (i ? -1 : 1), 0); ring.material.emissiveIntensity = 1.4 + 3 * hit })
        fields.forEach((tag, i) => {
          const e = pop((p - 0.35 - i * 0.04) / 0.09)
          tag.position.x = lerp(corePos.x, [-2.15, -1.05, 0.15][i], clamp(e))
          tag.position.y = lerp(corePos.y, 1.6, clamp(e))
          tag.scale.setScalar(Math.max(0.001, e))
          opacity(tag, clamp(e * 3) * out(p))
        })
        const r = pop((p - 0.46) / 0.12)
        reply.position.set(lerp(corePos.x, 2.25, clamp(r)), lerp(corePos.y, 0.15, clamp(r)), 0)
        reply.scale.setScalar(Math.max(0.001, 0.3 + 0.7 * r))
        opacity(reply, clamp(r * 3) * out(p))
        const press = pulse(p, 0.68, 0.025)
        button.scale.setScalar(1 - 0.15 * press)
        const ok = smooth(0.68, 0.72, p)
        opacity(waiting, smooth(0.56, 0.6, p) * (1 - ok))
        opacity(approved, ok * out(p))
        approved.scale.setScalar(1 + 0.12 * pulse(p, 0.72, 0.03))
        dust.userData.update(p)
      }
    },
  },

  // Klipster: the AI finds the best moment on a long video's timeline and turns
  // it into vertical clips with word-by-word subtitles.
  klipster: {
    seconds: 7,
    background: ['#6a2c3a', '#130a0e'],
    camera: [0, 0.1, 9], target: [0, 0.05, 0], fov: 34, rim: '#ff8a7a', exposure: 0.95,
    build({ THREE, scene }) {
      const studio = (g, w, h, people) => {
        const grad = g.createLinearGradient(0, 0, 0, h); grad.addColorStop(0, '#40202a'); grad.addColorStop(1, '#120a0c')
        g.fillStyle = grad; g.fillRect(0, 0, w, h)
        const glow = g.createRadialGradient(w * 0.7, h * 0.15, 0, w * 0.7, h * 0.15, Math.max(w, h) * 0.6)
        glow.addColorStop(0, '#ff6b6b40'); glow.addColorStop(1, '#ff6b6b00'); g.fillStyle = glow; g.fillRect(0, 0, w, h)
        const s = Math.min(w, h) / 6
        people.forEach(([x, shirt, hair]) => {
          g.fillStyle = shirt; g.beginPath(); g.ellipse(x * w, h * 0.86, s * 1.5, s * 1.55, 0, Math.PI, 0); g.fill()
          g.fillStyle = '#e8c2a4'; g.beginPath(); g.arc(x * w, h * 0.5, s * 0.72, 0, TAU); g.fill()
          g.fillStyle = hair; g.beginPath(); g.arc(x * w, h * 0.45, s * 0.76, Math.PI, 0); g.fill()
          const mx = x * w + (x < 0.5 ? s * 0.9 : -s * 0.9)
          g.fillStyle = '#3a3a3a'; g.fillRect(mx - s * 0.05, h * 0.62, s * 0.1, h * 0.3)
          g.fillStyle = '#9a9a9a'; g.beginPath(); g.ellipse(mx, h * 0.6, s * 0.16, s * 0.24, 0, 0, TAU); g.fill()
        })
        g.fillStyle = '#1b0f12'; g.fillRect(0, h * 0.88, w, h * 0.12)
      }
      const editor = new THREE.Group()
      editor.position.set(-1.65, 0, 0)
      editor.rotation.y = 0.2
      scene.add(editor)
      const video = panel(THREE, 3.2, 1.8, (g, w, h) => {
        studio(g, w, h, [[0.3, '#b8323a', '#2b1a12'], [0.7, '#33465c', '#5a3a22']])
        box(g, 24, 22, 120, 40, 20, '#e5484d'); write(g, '● REC', 84, 43, 22, '#fff', 700, 'center')
        write(g, '1:12:40', w - 30, 43, 26, '#ffffffcc', 600, 'right')
      }, { color: '#1a0e11' })
      video.position.y = 0.45
      editor.add(video)
      const timeline = panel(THREE, 3.2, 0.42, (g, w, h) => {
        const rnd = random(4)
        for (let i = 0; i < 110; i++) { const bar = (0.2 + 0.8 * rnd()) * h * 0.6; g.fillStyle = '#7a525b'; g.fillRect(14 + i * (w - 28) / 110, h / 2 - bar / 2, 4, bar) }
      }, { bg: '#1f1216', color: '#1a0e11' })
      timeline.position.y = -0.95
      editor.add(timeline)
      const highlight = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.42), new THREE.MeshBasicMaterial({ color: '#ff4d5a', transparent: true, opacity: 0.4, depthWrite: false, toneMapped: false }))
      highlight.position.set(0.48, 0, 0.04)
      const edges = [-0.32, 0.32].map(x => { const edge = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 0.5), new THREE.MeshBasicMaterial({ color: '#ff4d5a', toneMapped: false })); edge.position.x = x; highlight.add(edge); return edge })
      timeline.add(highlight)
      const head = new THREE.Mesh(new THREE.PlaneGeometry(0.025, 0.56), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }))
      head.position.z = 0.05
      timeline.add(head)
      const best = pill(THREE, '✦ En iyi an · 0:42', { color: '#ffd1d4', stroke: '#ff4d5a', fill: '#200a0ee6', height: 0.3 })
      best.position.set(0.48, 0.42, 0.06)
      timeline.add(best)
      scene.updateMatrixWorld(true)
      const from = highlight.getWorldPosition(new THREE.Vector3())

      const phone = (people, words) => {
        const group = panel(THREE, 1.05, 1.87, (g, w, h) => {
          studio(g, w, h, people)
          write(g, 'klipster', w / 2, 40, 26, '#ffffffcc', 700, 'center')
        }, { color: '#0d0809', radius: 0.12 })
        if (words) {
          const row = new THREE.Group(); row.position.set(0, -0.5, 0.05); group.add(row)
          const parts = words.map(word => [label(THREE, word, { size: 0.16, weight: 800, stroke: '#000', align: 'left' }), label(THREE, word, { size: 0.16, color: '#ffd84d', weight: 800, stroke: '#000', align: 'left' })])
          const total = parts.reduce((sum, [a]) => sum + a.userData.width, 0) + 0.02 * (parts.length - 1)
          let x = -total / 2
          parts.forEach(pair => { pair.forEach(mesh => { mesh.position.x = x; row.add(mesh) }); x += pair[0].userData.width + 0.02 })
          group.userData.words = parts
        }
        scene.add(group)
        return group
      }
      const main = phone([[0.5, '#b8323a', '#2b1a12']], ['Tek', 'tıkla', 'klip'])
      const side = [[[0.5, '#33465c', '#5a3a22']], [[0.5, '#7a4bb8', '#1c1410']]].map(people => phone(people))
      const ready = pill(THREE, '3 klip hazır ✓', { color: '#ffffff', fill: '#e5484d', height: 0.34 })
      ready.position.set(2.3, -1.35, 0.5)
      scene.add(ready)
      const to = new THREE.Vector3(2.3, 0.1, 0.3)
      const out = p => 1 - smooth(0.88, 0.97, p)

      return p => {
        const u = smooth(0.03, 0.17, p) * 0.75 * (1 - smooth(0.9, 1, p))
        head.position.x = -1.6 + u * 3.2
        const sel = smooth(0.12, 0.22, p) * out(p)
        highlight.scale.x = Math.max(0.001, sel)
        highlight.material.opacity = 0.35 * sel
        edges.forEach(edge => { edge.material.opacity = sel; edge.material.transparent = true })
        opacity(best, smooth(0.2, 0.25, p) * (1 - smooth(0.4, 0.46, p)))
        const fly = smooth(0.27, 0.42, p)
        main.position.lerpVectors(from, to, fly)
        main.position.z += Math.sin(fly * Math.PI) * 1.2
        main.rotation.set(0, lerp(0.2, -0.2, fly), 0)
        main.scale.set(lerp(0.3, 1, fly), lerp(0.12, 1, fly), 1)
        opacity(main, smooth(0.26, 0.29, p) * out(p))
        main.userData.words.forEach(([white, yellow], i) => {
          const on = smooth(0.45 + i * 0.07, 0.47 + i * 0.07, p) * out(p)
          const current = i === 2 ? smooth(0.59, 0.61, p) : smooth(0.45 + i * 0.07, 0.47 + i * 0.07, p) * (1 - smooth(0.52 + i * 0.07, 0.54 + i * 0.07, p))
          opacity(white, on * (1 - current)); opacity(yellow, on * current)
        })
        side.forEach((clip, i) => {
          const e = pop((p - 0.64 - i * 0.04) / 0.1)
          const sign = i ? 1 : -1
          clip.position.set(to.x + sign * lerp(0, 0.85, clamp(e)), to.y + 0.1, to.z - 0.7)
          clip.rotation.set(0, -0.2 + sign * 0.25 * e, sign * 0.06 * e)
          clip.scale.setScalar(Math.max(0.001, 0.9 * e))
          opacity(clip, clamp(e * 2) * out(p))
        })
        const done = pop((p - 0.74) / 0.08)
        ready.scale.setScalar(Math.max(0.001, done))
        opacity(ready, clamp(done * 2) * out(p))
      }
    },
  },

  // Randevu Botu: a customer asks on WhatsApp, the bot confirms and the
  // appointment lands in the salon panel.
  'randevu-botu': {
    seconds: 7,
    background: ['#7a3e18', '#120a06'],
    camera: [0, 0, 9.2], fov: 34, rim: '#ffa25a', exposure: 0.95,
    build({ THREE, scene }) {
      const chat = new THREE.Group()
      chat.position.set(-2.05, 0, 0)
      chat.rotation.y = 0.18
      scene.add(chat)
      const header = pill(THREE, '● WhatsApp · Burak Hair', { color: '#25d366', fill: '#0c1a12e6', stroke: '#25d36655', height: 0.32 })
      header.position.set(-0.25, 1.55, 0)
      chat.add(header)
      const ask = panel(THREE, 2.5, 0.6, (g, w, h) => {
        write(g, 'Yarın 15:00 saç kesimi olur mu?', 30, h / 2 - 6, 38, '#ffffff', 500)
        write(g, '21:04', w - 24, h - 22, 22, '#9a9a9a', 400, 'right')
      }, { bg: '#2b2b30', color: '#2b2b30', radius: 0.12 })
      ask.position.set(-0.1, 0.85, 0)
      const typing = panel(THREE, 0.8, 0.4, () => {}, { bg: '#1e6b45', color: '#1e6b45', radius: 0.15 })
      const dots = [-0.18, 0, 0.18].map(x => { const dot = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 8), new THREE.MeshBasicMaterial({ color: '#d8f5e4' })); dot.position.set(x, 0, 0.06); typing.add(dot); return dot })
      typing.position.set(0.75, 0.15, 0)
      const answer = panel(THREE, 2.55, 0.95, (g, w, h) => {
        write(g, '15:00 uygun ✓', 30, 62, 44, '#ffffff', 700)
        write(g, 'Randevunuz oluşturuldu: Saç kesimi', 30, 132, 32, '#d8f5e4')
        write(g, 'Burak Hair · yarın', 30, 190, 26, '#a9dcbf')
        write(g, '21:04 ✓✓', w - 24, h - 26, 22, '#a9dcbf', 400, 'right')
      }, { bg: '#1e6b45', color: '#1e6b45', radius: 0.12 })
      answer.position.set(0.12, -0.05, 0)
      chat.add(ask, typing, answer)

      const W = 3.3, H = 2.5, px = 300
      const dash = panel(THREE, W, H, (g, w) => {
        write(g, 'Yarınki', 40, 62, 46, '#ffffff', 700)
        g.font = `700 46px ${FONT}`; write(g, 'randevular', 40 + g.measureText('Yarınki ').width, 62, 46, '#ff7a1a', 700)
        write(g, '27 Kasım 2026 Cuma', 40, 112, 26, '#8a8a8f')
        box(g, w - 250, 34, 210, 58, 29, '#ff6a1f'); write(g, '+ Randevu Ekle', w - 145, 64, 24, '#ffffff', 600, 'center')
        const bw = (w - 120) / 3
        ;['RANDEVU', 'BEKLENEN CİRO', 'SIRADAKİ'].forEach((text, i) => {
          box(g, 40 + i * (bw + 20), 150, bw, 170, 18, i === 2 ? '#2a1a10' : '#1e1e22', i === 2 ? '#ff6a1f66' : null, 2)
          write(g, text, 64 + i * (bw + 20), 186, 20, '#8a8a8f', 600)
        })
        write(g, '13:30', 64 + 2 * (bw + 20), 252, 52, '#ffffff', 700)
        write(g, 'Burak T.', 64 + 2 * (bw + 20), 296, 22, '#8a8a8f')
        box(g, 40, 350, w - 80, 150, 18, '#1e1e22')
        write(g, '13:30', 70, 425, 46, '#ff7a1a', 700)
        write(g, 'Burak Tanrıverdi', 250, 400, 30, '#ffffff', 600)
        write(g, 'Sakal tıraşı · 20 dk · 300 ₺', 250, 448, 24, '#8a8a8f')
        box(g, w - 230, 400, 170, 46, 23, '#123322'); write(g, '● Onaylandı', w - 145, 424, 22, '#3ddc84', 600, 'center')
      }, { bg: '#141416', color: '#141416' })
      dash.position.set(1.75, 0, 0)
      dash.rotation.y = -0.22
      scene.add(dash)
      const at = (x, y) => [x / px - W / 2, H / 2 - y / px]
      const bw = (W * px - 120) / 3
      const numbers = [['1', '2', 64], ['600 ₺', '900 ₺', 64 + bw + 20]].map(([a, b, x]) => [a, b].map(text => {
        const mesh = label(THREE, text, { size: 0.26, weight: 700, align: 'left' })
        const [lx, ly] = at(x - 6, 258)
        mesh.position.set(lx, ly, 0.04)
        dash.add(mesh)
        return mesh
      }))
      const row = panel(THREE, W - 0.27, 0.5, (g, w, h) => {
        write(g, '15:00', 30, h / 2, 46, '#ff7a1a', 700)
        write(g, 'Ayşe Yılmaz', 210, h / 2 - 24, 30, '#ffffff', 600)
        write(g, 'Saç kesimi · 30 dk · 300 ₺', 210, h / 2 + 24, 24, '#8a8a8f')
        box(g, w - 210, h / 2 - 23, 170, 46, 23, '#3a2410'); write(g, '● Yeni', w - 125, h / 2 + 1, 22, '#ff9a4a', 600, 'center')
      }, { bg: '#24170f', color: '#24170f', radius: 0.06 })
      const rowY = at(0, 590)[1]
      dash.add(row)
      const packet = new THREE.Mesh(new THREE.SphereGeometry(0.09, 24, 12), new THREE.MeshBasicMaterial({ color: '#ff8a3a' }))
      const trail = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 12), new THREE.MeshBasicMaterial({ color: '#ff8a3a', transparent: true, opacity: 0.25, depthWrite: false }))
      packet.add(trail)
      scene.add(packet)
      const glow = new THREE.PointLight('#ff7a1a', 0, 5, 2)
      scene.add(glow)
      const out = p => 1 - smooth(0.88, 0.97, p)

      return p => {
        const a = pop((p - 0.05) / 0.08)
        ask.scale.setScalar(Math.max(0.001, a)); opacity(ask, clamp(a * 2) * out(p))
        const typingOn = smooth(0.15, 0.17, p) * (1 - smooth(0.29, 0.31, p))
        opacity(typing, typingOn)
        dots.forEach((dot, i) => { dot.position.y = 0.05 * Math.max(0, wave(p, 10, -i * 0.15)) })
        const b = pop((p - 0.3) / 0.08)
        answer.scale.setScalar(Math.max(0.001, b)); opacity(answer, clamp(b * 2) * out(p))
        opacity(header, out(p) * 0.6 + 0.4)
        scene.updateMatrixWorld()
        const start = answer.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(1, 0, 0.2))
        const end = new THREE.Vector3(0, rowY, 0.1).applyMatrix4(dash.matrixWorld)
        const f = smooth(0.4, 0.5, p)
        packet.position.lerpVectors(start, end, f)
        packet.position.y += Math.sin(f * Math.PI) * 0.8
        packet.visible = p > 0.4 && p < 0.5
        const land = pop((p - 0.49) / 0.09)
        row.position.set(lerp(1.2, 0, clamp(land)), rowY, 0.03)
        row.scale.setScalar(Math.max(0.001, 0.9 + 0.1 * land))
        opacity(row, clamp(land * 2) * out(p))
        const swap = smooth(0.5, 0.54, p) * (1 - smooth(0.9, 0.96, p))
        numbers.forEach(([before, after]) => { opacity(before, 1 - swap); opacity(after, swap); after.scale.setScalar(1 + 0.2 * pulse(p, 0.53, 0.03)) })
        glow.position.set(1.6, rowY, 1)
        glow.intensity = 12 * pulse(p, 0.5, 0.05)
      }
    },
  },

  // Bilgi İşlem: a phone scans the QR asset tag on a PC and the device card opens.
  'bilgi-islem-app': {
    seconds: 7,
    background: ['#33486a', '#0a0e17'],
    camera: [0, 0.9, 9.2], target: [0.2, 0, 0], fov: 34, rim: '#8fb0ff', exposure: 0.95,
    build({ THREE, scene }) {
      const dark = new THREE.MeshPhysicalMaterial({ color: '#1a202b', roughness: 0.35, metalness: 0.4, clearcoat: 0.6 })
      const qr = canvasTexture(THREE, 250, 250, g => {
        g.fillStyle = '#fff'; g.fillRect(0, 0, 250, 250)
        const n = 21, s = 10, o = 20, rnd = random(5)
        g.fillStyle = '#111'
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const fx = x < 7 ? x : x - (n - 7), fy = y < 7 ? y : y - (n - 7)
          const finder = (x < 7 || x >= n - 7) && (y < 7 || y >= n - 7) && !(x >= n - 7 && y >= n - 7)
          if (finder) { const d = Math.max(Math.abs(fx - 3), Math.abs(fy - 3)); if (d === 3 || d <= 1) g.fillRect(o + x * s, o + y * s, s, s) }
          else if (rnd() < 0.5) g.fillRect(o + x * s, o + y * s, s, s)
        }
      })
      const monitor = new THREE.Group()
      monitor.position.set(-1.75, 0.45, -0.4)
      monitor.rotation.y = 0.2
      const bezel = new THREE.Mesh(new RoundedBoxGeometry(2.6, 1.6, 0.1, 3, 0.04), dark)
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.45, 1.45), ui(THREE, canvasTexture(THREE, 735, 435, (g, w, h) => {
        const grad = g.createLinearGradient(0, 0, w, h); grad.addColorStop(0, '#2b5cc4'); grad.addColorStop(1, '#0f2350'); g.fillStyle = grad; g.fillRect(0, 0, w, h)
        box(g, 60, 60, 380, 250, 12, '#f2f5fb'); box(g, 60, 60, 380, 36, [12, 12, 0, 0], '#d7deeb')
        ;[0.8, 0.6, 0.7].forEach((f, i) => box(g, 84, 124 + i * 40, 330 * f, 14, 7, '#c3cbd9'))
        box(g, 0, h - 40, w, 40, 0, '#0b1530cc')
      })))
      screen.position.z = 0.055
      const neck = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.7, 0.08), dark)
      neck.position.set(0, -1.1, -0.05)
      const base = new THREE.Mesh(new RoundedBoxGeometry(0.9, 0.05, 0.5, 2, 0.02), dark)
      base.position.set(0, -1.45, 0)
      monitor.add(bezel, screen, neck, base)
      scene.add(monitor)
      const tower = new THREE.Group()
      tower.position.set(0.05, -0.35, 0)
      tower.rotation.y = 0.1
      tower.add(new THREE.Mesh(new RoundedBoxGeometry(0.8, 1.7, 1.3, 3, 0.05), dark))
      const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), new THREE.MeshBasicMaterial({ map: qr, toneMapped: false }))
      tag.position.set(0, 0.25, 0.655)
      const led = new THREE.Mesh(new THREE.CircleGeometry(0.035, 24), new THREE.MeshBasicMaterial({ color: '#4fd18b', toneMapped: false }))
      led.position.set(0, 0.68, 0.655)
      const frame = new THREE.Mesh(new THREE.RingGeometry(0.33, 0.37, 4, 1, Math.PI / 4), new THREE.MeshBasicMaterial({ color: '#4fd18b', transparent: true, toneMapped: false }))
      frame.position.set(0, 0.25, 0.66)
      tower.add(tag, led, frame)
      scene.add(tower)

      const phone = panel(THREE, 0.82, 1.6, (g, w, h) => {
        g.fillStyle = '#0b0f17'; g.fillRect(0, 0, w, h)
        const s = w * 0.62, x = (w - s) / 2, y = h * 0.28
        g.save(); g.globalAlpha = 0.9; g.drawImage(qr.image, x, y, s, s); g.restore()
        g.strokeStyle = '#ffffff'; g.lineWidth = 6
        ;[[x - 14, y - 14, 1, 1], [x + s + 14, y - 14, -1, 1], [x - 14, y + s + 14, 1, -1], [x + s + 14, y + s + 14, -1, -1]].forEach(([cx, cy, dx, dy]) => { g.beginPath(); g.moveTo(cx, cy + dy * 34); g.lineTo(cx, cy); g.lineTo(cx + dx * 34, cy); g.stroke() })
        write(g, 'QR kodu tara', w / 2, h * 0.16, 26, '#ffffff', 600, 'center')
        write(g, 'Cihaz etiketi', w / 2, h * 0.82, 22, '#8a93a6', 500, 'center')
      }, { color: '#0b0f17', radius: 0.1 })
      const scan = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.02), new THREE.MeshBasicMaterial({ color: '#5fd4ff', transparent: true, toneMapped: false }))
      scan.position.z = 0.04
      phone.add(scan)
      scene.add(phone)
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 8), new THREE.MeshBasicMaterial({ color: '#5fd4ff', transparent: true, toneMapped: false }))
      scene.add(beam)
      const info = panel(THREE, 2.15, 1.55, (g, w) => {
        write(g, 'CİHAZ KARTI', 34, 46, 20, '#8a93a6', 700)
        box(g, w - 150, 28, 116, 38, 19, '#123322'); write(g, '● Aktif', w - 92, 48, 20, '#3ddc84', 600, 'center')
        write(g, 'Dell OptiPlex 7090', 34, 104, 36, '#ffffff', 700)
        ;[['Konum', 'Muhasebe · 2. kat'], ['Zimmet', 'A. Yılmaz'], ['Seri no', '7X9K2Q3'], ['Son bakım', '12.10.2026']].forEach(([k, v], i) => {
          write(g, k, 34, 172 + i * 70, 24, '#8a93a6'); write(g, v, 230, 172 + i * 70, 26, '#e8eefa', 600)
          if (i < 3) { g.fillStyle = '#ffffff14'; g.fillRect(34, 206 + i * 70, w - 68, 2) }
        })
      }, { bg: '#121a28', color: '#121a28' })
      info.rotation.y = -0.25
      scene.add(info)
      const count = pill(THREE, 'Envanter · 248 cihaz', { color: '#cfe0ff', stroke: '#5f8fff', fill: '#0b1424e6', height: 0.32 })
      count.position.set(2.85, -0.95, 0.2)
      scene.add(count)
      const home = new THREE.Vector3(1.4, -0.45, 1.6), away = new THREE.Vector3(4.6, -1.6, 2.2)
      scene.updateMatrixWorld(true)
      const target = tag.getWorldPosition(new THREE.Vector3())
      const out = p => 1 - smooth(0.88, 0.97, p)

      return p => {
        const inn = smooth(0.03, 0.2, p) * (1 - smooth(0.82, 0.96, p))
        phone.position.lerpVectors(away, home, inn)
        phone.rotation.set(-0.08, -0.32 + 0.4 * (1 - inn), 0.1 * (1 - inn))
        const s = smooth(0.22, 0.36, p)
        scan.position.y = lerp(0.3, -0.38, frac(s * 2))
        scan.material.opacity = (p > 0.21 && p < 0.37) ? 1 : 0
        scene.updateMatrixWorld()
        const from = phone.getWorldPosition(new THREE.Vector3())
        beam.position.lerpVectors(from, target, 0.5)
        beam.scale.y = from.distanceTo(target)
        beam.lookAt(target); beam.rotateX(Math.PI / 2)
        beam.material.opacity = 0.7 * smooth(0.2, 0.23, p) * (1 - smooth(0.35, 0.38, p))
        const flash = pulse(p, 0.37, 0.04)
        frame.material.opacity = Math.max(flash, 0.0)
        frame.scale.setScalar(1 + 0.15 * flash)
        const c = pop((p - 0.38) / 0.1)
        info.position.set(lerp(target.x, 2.85, clamp(c)), lerp(target.y, 0.55, clamp(c)), lerp(target.z, 0.2, clamp(c)))
        info.scale.setScalar(Math.max(0.001, 0.2 + 0.8 * c))
        opacity(info, clamp(c * 2) * out(p))
        const k = pop((p - 0.48) / 0.08)
        count.scale.setScalar(Math.max(0.001, k)); opacity(count, clamp(k * 2) * out(p))
      }
    },
  },

  // Depo Yönetimi: a box rides the conveyor, gets scanned, is shelved and the
  // stock count goes up.
  btsoftdepo: {
    seconds: 7,
    background: ['#3f4d2c', '#0c1109'],
    camera: [0, 1.5, 9.8], target: [0.2, 0.05, 0], fov: 34, rim: '#c8e68a', exposure: 0.95,
    build({ THREE, scene }) {
      const steel = new THREE.MeshStandardMaterial({ color: '#56605a', metalness: 0.8, roughness: 0.35 })
      const board = new THREE.MeshStandardMaterial({ color: '#7d8a6e', metalness: 0.3, roughness: 0.6 })
      const cardboard = new THREE.MeshStandardMaterial({ color: '#c9a26b', roughness: 0.8 })
      const tape = new THREE.MeshStandardMaterial({ color: '#e6cf9c', roughness: 0.5 })
      const labelMat = new THREE.MeshBasicMaterial({ map: canvasTexture(THREE, 128, 80, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#111'; for (let i = 0; i < 26; i++) g.fillRect(10 + i * 4.2, 10, i % 3 ? 2 : 3, 40); g.fillRect(10, 58, 70, 8) }), toneMapped: false })
      const makeBox = () => {
        const group = new THREE.Group()
        group.add(new THREE.Mesh(new RoundedBoxGeometry(0.7, 0.48, 0.55, 2, 0.03), cardboard))
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.012, 0.12), tape); strip.position.y = 0.241; group.add(strip)
        const tagMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.16), labelMat); tagMesh.position.set(0.12, -0.05, 0.278); group.add(tagMesh)
        return group
      }
      const rack = new THREE.Group()
      rack.position.set(-1.7, 0, 0)
      scene.add(rack)
      const colX = c => (c - 1) * 0.95, boardY = r => -1.0 + r * 0.78
      for (let r = 0; r < 4; r++) { const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.04, 0.72), board); shelf.position.y = boardY(r); rack.add(shelf) }
      ;[-1.45, 1.45].forEach(x => [-0.36, 0.36].forEach(z => { const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.5, 0.06), steel); post.position.set(x, 0.17, z); rack.add(post) }))
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
        if (r === 1 && c === 2) continue
        const item = makeBox(); item.position.set(colX(c), boardY(r) + 0.26, 0); item.rotation.y = (random(r * 3 + c)() - 0.5) * 0.15; rack.add(item)
      }
      const belt = new THREE.Mesh(new RoundedBoxGeometry(3.4, 0.12, 0.75, 2, 0.04), new THREE.MeshStandardMaterial({ color: '#1d221b', roughness: 0.7 }))
      belt.position.set(2.55, -1.15, 0.4)
      scene.add(belt)
      const rollers = Array.from({ length: 9 }, (_, i) => { const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 16), steel); roller.rotation.x = Math.PI / 2; roller.position.set(1.0 + i * 0.39, -1.25, 0.4); scene.add(roller); return roller })
      const arch = new THREE.Group()
      arch.position.set(2.7, -1.1, 0.4)
      ;[-0.45, 0.45].forEach(z => { const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.0, 0.08), steel); post.position.set(0, 0.5, z); arch.add(post) })
      const top = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 1.0), steel); top.position.y = 1.0; arch.add(top)
      const laser = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.9), new THREE.MeshBasicMaterial({ color: '#ff3b3b', transparent: true, toneMapped: false }))
      laser.position.set(0, 0.5, 0.46); arch.add(laser)
      scene.add(arch)
      const sku = pill(THREE, 'SKU-1042 · Ethernet kablosu', { color: '#e8f5d0', stroke: '#9fd45a', fill: '#0f160ae6', height: 0.3 })
      sku.position.set(2.7, 0.25, 0.6)
      scene.add(sku)
      const plus = pill(THREE, '+1 giriş', { color: '#ffffff', fill: '#3f9b37', height: 0.3 })
      plus.position.set(-0.75, 0.75, 0.6)
      scene.add(plus)
      const moving = makeBox()
      scene.add(moving)
      const dash = panel(THREE, 2.2, 1.25, (g, w) => {
        write(g, 'STOK DURUMU', 30, 42, 20, '#9aa892', 700)
        write(g, 'Ethernet kablosu', 30, 80, 24, '#e8f0df', 600)
      }, { bg: '#121a0e', color: '#121a0e' })
      dash.position.set(2.7, 1.35, -0.2)
      dash.rotation.y = -0.18
      scene.add(dash)
      const counts = ['128', '129'].map(text => { const mesh = label(THREE, text, { size: 0.42, weight: 700, align: 'left' }); mesh.position.set(-0.95, -0.05, 0.04); dash.add(mesh); return mesh })
      const bars = [0.35, 0.55, 0.45, 0.7, 0.6, 0.62].map((h, i) => {
        const bar = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 1), new THREE.MeshBasicMaterial({ color: i === 5 ? '#9fd45a' : '#4a5a3a', toneMapped: false }))
        bar.geometry.translate(0, 0.5, 0)
        bar.position.set(0.25 + i * 0.13, -0.5, 0.04)
        bar.scale.y = h * 0.75
        dash.add(bar)
        return { bar, h }
      })
      const slot = new THREE.Vector3(-1.7 + colX(2), boardY(1) + 0.26, 0)
      const out = p => 1 - smooth(0.86, 0.95, p)

      return p => {
        const ride = smooth(0.04, 0.3, p), lift = smooth(0.33, 0.47, p)
        const beltPos = new THREE.Vector3(lerp(4.4, 1.25, ride), -1.09 + 0.24, 0.4)
        moving.position.lerpVectors(beltPos, slot, lift)
        moving.position.y += Math.sin(lift * Math.PI) * 0.9
        moving.rotation.set(0, 0.15 * Math.sin(lift * Math.PI), 0.1 * Math.sin(lift * Math.PI))
        const shown = smooth(0, 0.04, p) * out(p)
        moving.scale.setScalar(Math.max(0.001, shown))
        rollers.forEach(roller => { roller.rotation.y = -TAU * p * 6 })
        const passing = smooth(0.4, 0, Math.abs(beltPos.x - 2.7)) * (1 - lift)
        laser.material.opacity = 0.25 + 0.75 * passing
        laser.scale.x = 1 + 3 * passing
        const s = pop((p - 0.17) / 0.07)
        sku.scale.setScalar(Math.max(0.001, s)); opacity(sku, clamp(s * 2) * (1 - smooth(0.4, 0.46, p)))
        const pl = pop((p - 0.47) / 0.07)
        plus.scale.setScalar(Math.max(0.001, pl)); opacity(plus, clamp(pl * 2) * (1 - smooth(0.75, 0.82, p)))
        const swap = smooth(0.47, 0.5, p) * out(p)
        opacity(counts[0], 1 - swap); opacity(counts[1], swap)
        counts[1].scale.setScalar(1 + 0.15 * pulse(p, 0.49, 0.03))
        const last = bars[5]
        last.bar.scale.y = (last.h + 0.25 * swap) * 0.75
      }
    },
  },

  // Alsancak Yedek Parça: parts turn on a showroom turntable; whichever is in
  // front gets its product card with price and stock.
  'alsancak-yedek-parca': {
    seconds: 9,
    background: ['#4a1a16', '#0b0606'],
    camera: [0, 1.5, 10], target: [0.3, -0.2, 0], fov: 34, rim: '#ff3b30', exposure: 1,
    build({ THREE, scene }) {
      const m = materials(THREE)
      const steel = new THREE.MeshPhysicalMaterial({ color: '#b9bcc2', metalness: 1, roughness: 0.28, clearcoat: 0.5 })
      const darkSteel = m.metal('#55585e', 0.35)
      const hole = new THREE.MeshStandardMaterial({ color: '#141416', roughness: 0.8 })
      const red = new THREE.MeshPhysicalMaterial({ color: '#d0141c', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 })
      const table = new THREE.Group()
      table.position.set(-1.1, -1.35, 0)
      scene.add(table)
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.25, 0.2, 96), new THREE.MeshPhysicalMaterial({ color: '#0c0d10', metalness: 0.2, roughness: 0.6, clearcoat: 0.3 }))
      table.add(plate)
      const rim = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.025, 12, 192), m.glow('#ff2a1f', 2.4))
      rim.rotation.x = Math.PI / 2; rim.position.y = 0.1
      scene.add(rim); rim.position.add(table.position)
      const glowMap = canvasTexture(THREE, 256, 256, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, '#ff2a1f99'); gr.addColorStop(1, '#ff2a1f00'); g.fillStyle = gr; g.fillRect(0, 0, w, w) })
      const halo = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({ map: glowMap, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))
      halo.rotation.x = -Math.PI / 2; halo.position.set(-1.1, -1.46, 0)
      scene.add(halo)

      const disc = new THREE.Group()
      const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.1, 64), steel); rotor.rotation.x = Math.PI / 2; disc.add(rotor)
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.24, 48), darkSteel); hub.rotation.x = Math.PI / 2; disc.add(hub)
      for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, r = 0.42 + (i % 2) * 0.08; const d = new THREE.Mesh(new THREE.CircleGeometry(0.025, 12), hole); d.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.052); disc.add(d) }
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.1, 12), steel); stud.rotation.x = Math.PI / 2; stud.position.set(Math.cos(a) * 0.16, Math.sin(a) * 0.16, 0.14); disc.add(stud) }
      const caliper = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.5, 0.26, 3, 0.06), red); caliper.position.set(0.45, 0.38, 0); caliper.rotation.z = -0.7; disc.add(caliper)
      const gearShape = (() => {
        const s = new THREE.Shape(), teeth = 16, r1 = 0.48, r2 = 0.6
        for (let i = 0; i < teeth * 2; i++) {
          const a0 = i / (teeth * 2) * TAU, a1 = (i + 1) / (teeth * 2) * TAU, r = i % 2 ? r1 : r2
          if (i === 0) s.moveTo(Math.cos(a0) * r, Math.sin(a0) * r); else s.lineTo(Math.cos(a0) * r, Math.sin(a0) * r)
          s.lineTo(Math.cos(a1) * r, Math.sin(a1) * r)
        }
        const h = new THREE.Path(); h.absarc(0, 0, 0.16, 0, TAU, true); s.holes.push(h)
        return s
      })()
      const gearGeometry = new THREE.ExtrudeGeometry(gearShape, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 2, curveSegments: 24 })
      gearGeometry.translate(0, 0, -0.08)
      const gear = new THREE.Mesh(gearGeometry, steel)
      const filter = new THREE.Group()
      const can = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.8, 48), new THREE.MeshPhysicalMaterial({ color: '#d0141c', roughness: 0.3, clearcoat: 1, map: canvasTexture(THREE, 512, 256, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8e8e8'; for (let i = 0; i < 64; i++) g.fillRect(i * 8, 0, 3, h * 0.18); g.fillStyle = '#111'; g.fillRect(0, h * 0.42, w, h * 0.2); g.fillStyle = '#fff'; g.font = `800 40px ${FONT}`; g.textBaseline = 'middle'; g.fillText('OIL FILTER', 60, h * 0.52) }) }))
      can.position.y = 0.1
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.32, 0.1, 48), steel); cap.position.y = -0.33
      filter.add(can, cap)
      const products = [[disc, 0.72], [gear, 0.68], [filter, 0.55]].map(([object, y], i) => {
        const a = i / 3 * TAU
        object.position.set(Math.sin(a) * 1.3, 0.1 + y, Math.cos(a) * 1.3)
        object.rotation.y = a
        table.add(object)
        return { object, a, y }
      })
      const cards = [
        ['Fren diski', 'OEM 0986 479 R82', '₺1.850'],
        ['Şanzıman dişlisi', 'OEM 32 41 7 520 312', '₺940'],
        ['Yağ filtresi', 'OEM 03C 115 561 H', '₺320'],
      ].map(([name, code, price]) => {
        const card = panel(THREE, 2.25, 1.4, (g, w, h) => {
          write(g, 'ALSANCAK YEDEK PARÇA', 30, 40, 18, '#ff5a4f', 800)
          write(g, name, 30, 96, 40, '#ffffff', 700)
          write(g, code, 30, 142, 22, '#9a8f8d')
          write(g, price, 30, 222, 54, '#ff3b30', 800)
          box(g, w - 190, 200, 160, 44, 22, '#13261a'); write(g, '● Stokta', w - 110, 223, 22, '#3ddc84', 600, 'center')
          box(g, 30, h - 104, w - 60, 72, 36, '#d0141c'); write(g, 'Sepete ekle', w / 2, h - 67, 30, '#ffffff', 700, 'center')
        }, { bg: '#151012', color: '#151012' })
        card.position.set(2.75, 0.2, 0.4)
        card.rotation.y = -0.28
        scene.add(card)
        return card
      })
      const brand = pill(THREE, 'ALSANCAK YEDEK PARÇA', { color: '#ffffff', stroke: '#d0141c', fill: '#160a0ae6', weight: 800, height: 0.32 })
      brand.position.set(-2.6, 1.95, 0)
      scene.add(brand)
      const spot = new THREE.SpotLight('#ffffff', 18, 12, 0.5, 0.6, 1.5)
      spot.position.set(-1.1, 4, 3); spot.target.position.set(-1.1, -0.6, 1.3)
      scene.add(spot, spot.target)

      return p => {
        table.rotation.y = -TAU * p
        products.forEach(({ object, a, y }, i) => {
          object.position.y = 0.1 + y + 0.05 * wave(p, 3, i / 3)
          const front = Math.cos(a - TAU * p)
          const show = smooth(0.82, 0.97, front)
          opacity(cards[i], show)
          cards[i].position.y = 0.2 + 0.15 * (1 - show)
          cards[i].scale.setScalar(0.92 + 0.08 * show)
        })
      }
    },
  },

  // duble Müşteri Bulucu: a radar sweep over the city finds businesses and they
  // drop into the lead list with their outreach status.
  'duble-musteri-bulucu': {
    seconds: 7,
    background: ['#5c3a24', '#110b07'],
    camera: [0, 4.4, 8.6], target: [0.3, -0.3, 0], fov: 34, rim: '#ff9a5a', exposure: 0.95,
    build({ THREE, scene, camera }) {
      const origin = new THREE.Vector3(-1.4, -0.5, 0.2)
      const map = canvasTexture(THREE, 1600, 1000, (g, w, h) => {
        g.fillStyle = '#1c130d'; g.fillRect(0, 0, w, h)
        const rnd = random(12)
        g.strokeStyle = '#1b2a35'; g.lineWidth = 60; g.beginPath(); g.moveTo(w * 0.62, 0); g.bezierCurveTo(w * 0.5, h * 0.4, w * 0.8, h * 0.6, w * 0.7, h); g.stroke()
        for (let i = 0; i < 70; i++) {
          const main = i < 10
          g.strokeStyle = main ? '#5a3f2a' : '#33261b'; g.lineWidth = main ? 12 : 4 + rnd() * 4
          g.beginPath()
          if (rnd() < 0.5) { const y = rnd() * h; g.moveTo(0, y); g.lineTo(w, y + (rnd() - 0.5) * 300) }
          else { const x = rnd() * w; g.moveTo(x, 0); g.lineTo(x + (rnd() - 0.5) * 300, h) }
          g.stroke()
        }
        g.fillStyle = '#ffffff10'
        for (let y = 10; y < h; y += 28) for (let x = 10; x < w; x += 28) g.fillRect(x, y, 3, 3)
      })
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(9, 5.6), new THREE.MeshStandardMaterial({ map, roughness: 0.9 }))
      ground.rotation.x = -Math.PI / 2
      ground.position.y = -0.5
      scene.add(ground)
      const ringMat = new THREE.MeshBasicMaterial({ color: '#ff8a3a', transparent: true, side: THREE.DoubleSide, depthWrite: false, toneMapped: false })
      const rings = [0, 1].map(() => { const ring = new THREE.Mesh(new THREE.RingGeometry(0.96, 1, 128), ringMat.clone()); ring.rotation.x = -Math.PI / 2; ring.position.copy(origin).setY(-0.48); scene.add(ring); return ring })
      const fill = new THREE.Mesh(new THREE.CircleGeometry(1, 96), new THREE.MeshBasicMaterial({ color: '#ff6a1f', transparent: true, opacity: 0.06, depthWrite: false, toneMapped: false }))
      fill.rotation.x = -Math.PI / 2; fill.position.copy(origin).setY(-0.49)
      scene.add(fill)
      const center = new THREE.Mesh(new THREE.SphereGeometry(0.16, 32, 16), new THREE.MeshBasicMaterial({ color: '#ffffff' }))
      center.position.copy(origin).setY(-0.3)
      scene.add(center)
      const search = pill(THREE, '⌕  Berber · İstanbul', { color: '#ffffff', fill: '#1a1009e6', stroke: '#ff6a1f', height: 0.34 })
      search.position.copy(origin).add(new THREE.Vector3(0, 0.45, 0))
      search.lookAt(camera.position)
      scene.add(search)
      const rnd = random(8)
      const pinHead = new THREE.SphereGeometry(0.12, 24, 12), pinNeedle = new THREE.ConeGeometry(0.035, 0.32, 12)
      pinNeedle.rotateX(Math.PI); pinNeedle.translate(0, 0.16, 0)
      const pinMat = new THREE.MeshPhysicalMaterial({ color: '#ff6a1f', roughness: 0.25, clearcoat: 1, emissive: '#ff4a00', emissiveIntensity: 0.4 })
      const pins = Array.from({ length: 9 }, () => {
        const a = rnd() * TAU, d = 0.7 + rnd() * 2.4
        const pin = new THREE.Group()
        const headMesh = new THREE.Mesh(pinHead, pinMat); headMesh.position.y = 0.36
        pin.add(new THREE.Mesh(pinNeedle, new THREE.MeshStandardMaterial({ color: '#d8d8d8', metalness: 0.8, roughness: 0.3 })), headMesh)
        pin.position.set(origin.x + Math.cos(a) * d * 1.15, -0.5, origin.z + Math.sin(a) * d * 0.6)
        scene.add(pin)
        return { pin, d: Math.hypot(Math.cos(a) * d * 1.15, Math.sin(a) * d * 0.6) }
      }).sort((a, b) => a.d - b.d)
      const R = 3.4, sweep = 0.45, at = d => 0.04 + sweep * d / R
      const list = panel(THREE, 2.7, 2.55, (g, w) => {
        write(g, 'Bulunan işletmeler', 32, 50, 34, '#ffffff', 700)
        write(g, 'Berber · İstanbul', 32, 94, 24, '#9a8a7c')
        box(g, w - 180, 30, 148, 44, 22, '#ff6a1f'); write(g, 'CSV dışa aktar', w - 106, 53, 18, '#ffffff', 700, 'center')
      }, { bg: '#151009', color: '#151009' })
      list.position.set(2.45, 0.35, 1.6)
      list.lookAt(camera.position)
      scene.add(list)
      const statuses = [['Bomonti Usta Berber', 'Şişli', 'Yeni', '#2fbf71'], ['Ataşehir Keskin Makas', 'Ataşehir', 'Mesaj atıldı', '#4c8dff'], ['Bakırköy Royal Berber', 'Bakırköy', 'Cevap geldi', '#ffb020'], ['Fatih Sakal & Saç', 'Fatih', 'Müşteri oldu', '#ff6a1f']]
      const rows = statuses.map(([name, place, status, color], i) => {
        const row = panel(THREE, 2.45, 0.42, (g, w, h) => {
          write(g, name, 24, h / 2 - 16, 26, '#ffffff', 600)
          write(g, `Berber · ${place}`, 24, h / 2 + 20, 20, '#9a8a7c')
          const bw = textWidth(status, 20, 700) + 44
          box(g, w - bw - 20, h / 2 - 20, bw, 40, 20, color + '33'); write(g, status, w - bw / 2 - 20, h / 2 + 1, 20, color, 700, 'center')
        }, { bg: '#211710', color: '#211710', radius: 0.05, depth: 0.03 })
        row.position.set(0, 0.6 - i * 0.48, 0.03)
        list.add(row)
        return { row, time: at(pins[i * 2].d) + 0.03 }
      })
      const out = p => 1 - smooth(0.88, 0.97, p)

      return p => {
        rings.forEach((ring, i) => {
          const q = clamp((p - 0.04 - i * 0.45) / sweep)
          ring.scale.setScalar(Math.max(0.001, R * q))
          ring.material.opacity = (q > 0 && q < 1) ? 0.9 * (1 - q * 0.6) : 0
        })
        fill.scale.setScalar(Math.max(0.001, R * clamp((p - 0.04) / sweep)))
        fill.material.opacity = 0.07 * out(p)
        center.scale.setScalar(1 + 0.2 * wave(p, 4))
        pins.forEach(({ pin, d }) => {
          const e = pop((p - at(d)) / 0.06) * out(p)
          pin.scale.setScalar(Math.max(0.001, e))
        })
        rows.forEach(({ row, time }) => {
          const e = pop((p - time) / 0.07)
          row.scale.setScalar(Math.max(0.001, 0.9 + 0.1 * e))
          row.position.x = 0.4 * (1 - clamp(e))
          opacity(row, clamp(e * 2) * out(p))
        })
        search.position.y = origin.y + 0.45 + 0.05 * wave(p, 2)
      }
    },
  },

  // Pektaş Yapı: an empty plot becomes a finished room: parquet, walls, window,
  // furniture and the lamp switching on.
  'pektas-yapi': {
    seconds: 8,
    background: ['#423656', '#0d0a13'],
    camera: [0, 3.0, 10.5], target: [0, 0.2, 0], fov: 34, rim: '#c9b0ff', exposure: 0.95,
    build({ THREE, scene }) {
      const room = new THREE.Group()
      room.position.set(0.2, -1.1, 0)
      scene.add(room)
      const oak = ['#c8995f', '#b9884f', '#d2a56c'].map(color => new THREE.MeshStandardMaterial({ color, roughness: 0.55 }))
      const wallMat = new THREE.MeshStandardMaterial({ color: '#efe7dc', roughness: 0.9 })
      const fabric = new THREE.MeshStandardMaterial({ color: '#e3d8c6', roughness: 0.95 })
      const slab = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.12, 3.8), new THREE.MeshStandardMaterial({ color: '#2a2433', roughness: 0.8 }))
      slab.position.y = -0.07
      room.add(slab)
      const planks = Array.from({ length: 9 }, (_, i) => {
        const plank = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.05, 3.6), oak[i % 3])
        plank.position.set(-1.6 + i * 0.4, 0.025, 0)
        room.add(plank)
        return { plank, x: plank.position.x, i }
      })
      const wall = (w) => { const g = new THREE.BoxGeometry(w, 2.5, 0.12); g.translate(0, 1.25, 0); return new THREE.Mesh(g, wallMat) }
      const back = wall(3.72); back.position.set(0, 0, -1.86)
      const left = wall(3.72); left.position.set(-1.86, 0, 0); left.rotation.y = Math.PI / 2
      room.add(back, left)
      const sunset = canvasTexture(THREE, 256, 200, (g, w, h) => {
        const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6b7fd6'); gr.addColorStop(0.55, '#f6b26b'); gr.addColorStop(1, '#f7d79a'); g.fillStyle = gr; g.fillRect(0, 0, w, h)
        g.fillStyle = '#7a8a5a'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * 0.75); g.quadraticCurveTo(w * 0.4, h * 0.6, w, h * 0.78); g.lineTo(w, h); g.fill()
      })
      const windowGroup = new THREE.Group()
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.1), new THREE.MeshBasicMaterial({ map: sunset, transparent: true }))
      windowGroup.add(glass)
      const frameMat = new THREE.MeshStandardMaterial({ color: '#f8f6f2', roughness: 0.6 })
      ;[[0, 0.57, 1.5, 0.06], [0, -0.57, 1.5, 0.06], [-0.72, 0, 0.06, 1.2], [0.72, 0, 0.06, 1.2], [0, 0, 0.04, 1.1]].forEach(([x, y, w, h]) => { const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), frameMat); bar.position.set(x, y, 0.02); windowGroup.add(bar) })
      windowGroup.position.set(0.5, 1.4, -1.79)
      room.add(windowGroup)
      const sun = new THREE.PointLight('#ffb36b', 0, 6, 1.5)
      sun.position.set(0.5, 1.4, -1.2)
      room.add(sun)
      const wardrobe = new THREE.Group()
      wardrobe.add(new THREE.Mesh(new RoundedBoxGeometry(0.62, 2.2, 1.4, 2, 0.02), oak[1]))
      ;[-0.35, 0.35].forEach(z => { const handle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.3, 0.03), new THREE.MeshStandardMaterial({ color: '#8a8a8a', metalness: 0.9, roughness: 0.3 })); handle.position.set(0.32, 0, z * 0.2); wardrobe.add(handle) })
      wardrobe.position.set(-1.48, 1.1, -0.9)
      room.add(wardrobe)
      const sofa = new THREE.Group()
      const seat = new THREE.Mesh(new RoundedBoxGeometry(2.0, 0.36, 0.85, 3, 0.08), fabric); seat.position.y = 0.26
      const backrest = new THREE.Mesh(new RoundedBoxGeometry(2.0, 0.6, 0.24, 3, 0.08), fabric); backrest.position.set(0, 0.55, -0.32)
      const arms = [-1, 1].map(s => { const arm = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.5, 0.85, 3, 0.08), fabric); arm.position.set(s * 0.95, 0.38, 0); return arm })
      sofa.add(seat, backrest, ...arms)
      sofa.position.set(0.45, 0, -1.2)
      room.add(sofa)
      const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.4), new THREE.MeshStandardMaterial({ color: '#d9cdb8', roughness: 1 }))
      rug.rotation.x = -Math.PI / 2; rug.position.set(0.45, 0.056, 0.1)
      room.add(rug)
      const tableTop = new THREE.Group()
      const topMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.05, 48), oak[2]); topMesh.position.y = 0.42
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 0.4, 24), oak[1]); leg.position.y = 0.2
      tableTop.add(topMesh, leg); tableTop.position.set(0.45, 0.05, 0.15)
      room.add(tableTop)
      const lamp = new THREE.Group()
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.2, 8), new THREE.MeshStandardMaterial({ color: '#222' })); cord.position.y = 0.6
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.3, 48, 1, true), new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.5, side: THREE.DoubleSide }))
      const bulbMat = new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ffd39a', emissiveIntensity: 0 })
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 8), bulbMat); bulb.position.y = -0.12
      const lampLight = new THREE.PointLight('#ffc27a', 0, 5, 1.6); lampLight.position.y = -0.3
      lamp.add(cord, shade, bulb, lampLight)
      lamp.position.set(0.45, 2.0, 0.15)
      room.add(lamp)
      const plant = new THREE.Group()
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.34, 24), new THREE.MeshStandardMaterial({ color: '#efe9df', roughness: 0.7 })); pot.position.y = 0.17
      const leaves = new THREE.Mesh(new THREE.IcosahedronGeometry(0.36, 0), new THREE.MeshStandardMaterial({ color: '#5f8a4a', roughness: 0.7, flatShading: true })); leaves.position.y = 0.62; leaves.scale.set(1, 1.3, 1)
      plant.add(pot, leaves); plant.position.set(1.45, 0.05, -1.45)
      room.add(plant)
      const tag = pill(THREE, 'Pektaş Yapı · İç mimari', { color: '#f3e6d4', stroke: '#c8995f', fill: '#1a1420e6', height: 0.32 })
      tag.position.set(-2.9, 2.05, 0)
      scene.add(tag)
      const parquet = pill(THREE, 'Meşe parke', { color: '#ffffff', fill: '#b9884fee', height: 0.28 })
      parquet.position.set(2.5, -0.8, 1.2)
      scene.add(parquet)
      const down = p => 1 - smooth(0.86, 0.97, p)

      return p => {
        room.rotation.y = -0.6 + 0.12 * wave(p)
        planks.forEach(({ plank, i }) => {
          const e = smooth(0.03 + i * 0.022, 0.1 + i * 0.022, p) * (1 - smooth(0.86 + i * 0.008, 0.93 + i * 0.008, p))
          plank.position.z = 4.5 * (1 - e)
          plank.visible = e > 0.002
        })
        const op = (start, end) => smooth(start, end, p) * down(p)
        const w = op(0.26, 0.38)
        back.scale.y = left.scale.y = Math.max(0.001, w)
        back.visible = left.visible = w > 0.002
        const win = op(0.36, 0.42)
        windowGroup.scale.setScalar(Math.max(0.001, win))
        sun.intensity = 6 * win
        const wd = op(0.4, 0.48)
        wardrobe.position.y = 1.1 - 2.4 * (1 - wd); wardrobe.visible = wd > 0.002
        const r = op(0.44, 0.5)
        rug.scale.set(Math.max(0.001, r), Math.max(0.001, r), 1); rug.visible = r > 0.002
        const s = pop((p - 0.48) / 0.07) * down(p)
        sofa.position.y = 2.2 * (1 - clamp(s)); sofa.scale.setScalar(Math.max(0.001, 0.8 + 0.2 * s)); sofa.visible = s > 0.01
        const t = pop((p - 0.53) / 0.06) * down(p)
        tableTop.scale.setScalar(Math.max(0.001, t))
        const l = op(0.57, 0.64)
        lamp.position.y = 2.0 + 1.6 * (1 - l); lamp.visible = l > 0.002
        const on = op(0.64, 0.68)
        bulbMat.emissiveIntensity = 3 * on
        lampLight.intensity = 10 * on
        const pl = pop((p - 0.6) / 0.06) * down(p)
        plant.scale.setScalar(Math.max(0.001, pl))
        const pq = pop((p - 0.2) / 0.06)
        parquet.scale.setScalar(Math.max(0.001, pq)); opacity(parquet, clamp(pq * 2) * (1 - smooth(0.7, 0.78, p)))
      }
    },
  },

  // Lojistik Demo: shipments leave the Istanbul hub along arcs over a dotted
  // world map, with a live tracking card.
  'lojistik-demo': {
    seconds: 8,
    background: ['#24505e', '#071116'],
    camera: [0, 2.2, 9.6], target: [0, 0, 0], fov: 34, rim: '#7fe0ff', exposure: 1,
    build({ THREE, scene }) {
      const board = new THREE.Group()
      board.rotation.x = -0.8
      board.position.set(-0.6, -0.35, 0)
      scene.add(board)
      const MW = 8.4, MH = MW * 686 / 1400
      const mapMaterial = new THREE.MeshBasicMaterial({ color: '#7fe8ff', transparent: true, opacity: 0.75, depthWrite: false, toneMapped: false })
      const mapMesh = new THREE.Mesh(new THREE.PlaneGeometry(MW, MH), mapMaterial)
      board.add(mapMesh)
      const ready = new Promise(resolve => {
        const image = new Image()
        image.onload = () => {
          const canvas = document.createElement('canvas'); canvas.width = image.width; canvas.height = image.height
          const g = canvas.getContext('2d'); g.drawImage(image, 0, 0)
          const data = g.getImageData(0, 0, canvas.width, canvas.height)
          for (let i = 0; i < data.data.length; i += 4) { const lum = (data.data[i] + data.data[i + 1] + data.data[i + 2]) / 765; data.data[i] = data.data[i + 1] = data.data[i + 2] = 255; data.data[i + 3] = Math.max(0, Math.min(255, (0.92 - lum) * 600)) }
          g.putImageData(data, 0, 0)
          const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 8
          mapMaterial.map = texture; mapMaterial.needsUpdate = true
          resolve()
        }
        image.src = '/fragment/logistics-map.jpg'
      })
      // equirectangular-ish placement on the dotted map
      const LAT_TOP = 84, LAT_BOTTOM = -58
      const place = (lon, lat) => new THREE.Vector3((lon + 180) / 360 * MW - MW / 2, MH / 2 - (LAT_TOP - lat) / (LAT_TOP - LAT_BOTTOM) * MH, 0)
      const hub = place(29, 41)
      const cities = [['Berlin', 13.4, 52.5], ['Londra', -0.1, 51.5], ['Dubai', 55.3, 25.2], ['New York', -74, 40.7], ['Şanghay', 121.5, 31.2], ['Lagos', 3.4, 6.5]]
      const hubDot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 24, 12), new THREE.MeshBasicMaterial({ color: '#ffffff' }))
      hubDot.position.copy(hub); board.add(hubDot)
      const hubRing = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 64), new THREE.MeshBasicMaterial({ color: '#7fe0ff', transparent: true, depthWrite: false, toneMapped: false }))
      hubRing.position.copy(hub).setZ(0.01); board.add(hubRing)
      const routes = cities.map(([name, lon, lat], i) => {
        const end = place(lon, lat)
        const mid = hub.clone().lerp(end, 0.5); mid.z = 0.4 + hub.distanceTo(end) * 0.45
        const curve = new THREE.QuadraticBezierCurve3(hub, mid, end)
        const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(80)), new THREE.LineBasicMaterial({ color: '#7fe0ff', transparent: true, opacity: 0.45 }))
        board.add(line)
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 8), new THREE.MeshBasicMaterial({ color: '#7fe0ff' }))
        dot.position.copy(end); board.add(dot)
        const movers = [0, 1, 2, 3].map(k => { const mover = new THREE.Mesh(new THREE.SphereGeometry(k ? 0.05 - k * 0.01 : 0.075, 16, 8), new THREE.MeshBasicMaterial({ color: k ? '#ffd39a' : '#ffffff', transparent: true, opacity: 1 - k * 0.22 })); board.add(mover); return mover })
        return { curve, movers, dot, offset: i / cities.length }
      })
      const W = 2.5, H = 1.45
      const card = panel(THREE, W, H, (g, w) => {
        write(g, 'SEVKİYAT TR-4821', 30, 42, 20, '#8fb3bd', 700)
        write(g, 'İstanbul → Berlin', 30, 96, 38, '#ffffff', 700)
        write(g, '24 palet · Kara yolu', 30, 146, 24, '#8fb3bd')
        box(g, 30, 300, w - 60, 14, 7, '#ffffff1c')
        write(g, 'ETA 2 gün', w - 30, 360, 24, '#cfe9ef', 600, 'right')
      }, { bg: '#0c1a20', color: '#0c1a20' })
      card.position.set(2.6, 1.0, 0.8)
      card.rotation.y = -0.22
      scene.add(card)
      const bar = new THREE.Mesh(new THREE.PlaneGeometry(1, 14 / 300), new THREE.MeshBasicMaterial({ color: '#5fd4ff', toneMapped: false }))
      bar.geometry.translate(0.5, 0, 0)
      bar.position.set(-W / 2 + 30 / 300, H / 2 - 307 / 300, 0.035)
      card.add(bar)
      const states = [['● Yolda', '#5fd4ff', '#0b2630'], ['✓ Teslim edildi', '#3ddc84', '#0d2a1a']].map(([text, color, fill]) => {
        const tag = pill(THREE, text, { color, fill, height: 0.26 })
        tag.position.set(-W / 2 + 0.15 + tag.geometry.parameters.width / 2, H / 2 - 220 / 300, 0.035)
        card.add(tag)
        return tag
      })
      const count = pill(THREE, '128 aktif sevkiyat', { color: '#cfe9ef', stroke: '#5fd4ff', fill: '#08161be6', height: 0.3 })
      count.position.set(2.6, -0.05, 0.8)
      scene.add(count)
      const update = p => {
        routes.forEach(({ curve, movers, dot, offset }) => {
          movers.forEach((mover, k) => {
            const t = frac(p + offset - k * 0.012)
            mover.position.copy(curve.getPoint(t))
            mover.visible = t > 0.02 && t < 0.98
          })
          const arrive = pulse(frac(p + offset), 0.98, 0.04)
          dot.scale.setScalar(1 + 1.2 * arrive)
        })
        const q = frac(p * 2)
        hubRing.scale.setScalar(Math.max(0.001, 0.2 + 0.8 * q))
        hubRing.material.opacity = 0.8 * (1 - q)
        const berlin = frac(p)
        bar.scale.x = Math.max(0.001, (W - 60 / 300) * smooth(0.02, 0.9, berlin))
        const delivered = smooth(0.9, 0.93, berlin) * (1 - smooth(0.98, 1, berlin))
        opacity(states[0], 1 - delivered); opacity(states[1], delivered)
      }
      update.ready = ready
      return update
    },
  },

  // The game's own loop: a faceted hexagon is cut twice and the pieces slide
  // into the three target rings (%40 · %20 · %40).
  'slice-slide': {
    portrait: true,
    seconds: 7,
    background: ['#c8f3e6', '#2f7d88'],
    camera: [0, 0, 15], fov: 34, rim: '#e9fffb', exposure: 0.95, envIntensity: 0.6,
    build({ THREE, scene }) {
      const m = materials(THREE)
      const R = 1.5, W = R * Math.sqrt(3) / 2
      const hex = Array.from({ length: 6 }, (_, k) => { const a = Math.PI / 2 + k * Math.PI / 3; return [Math.cos(a) * R, Math.sin(a) * R] })
      // Middle strip width so that it holds 20% of the area (pointy-top hexagon).
      const total = 3 * Math.sqrt(3) / 2 * R * R
      let cut = 0
      for (let x = 0; x < W; x += 0.0005) if (4 * R * x - R * x * x / W >= 0.2 * total) { cut = x; break }
      const clip = (poly, side) => {
        const out = []
        poly.forEach((cur, i) => {
          const prev = poly[(i + poly.length - 1) % poly.length]
          const dc = side(cur), dp = side(prev)
          const hit = () => { const t = dp / (dp - dc); return [prev[0] + (cur[0] - prev[0]) * t, prev[1] + (cur[1] - prev[1]) * t] }
          if (dc >= 0) { if (dp < 0) out.push(hit()); out.push(cur) } else if (dp >= 0) out.push(hit())
        })
        return out
      }
      const gemMaterial = new THREE.MeshPhysicalMaterial({ color: '#5cc7bd', roughness: 0.22, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.08, iridescence: 0.5, iridescenceIOR: 1.5, emissive: '#1f8f88', emissiveIntensity: 0.18 })
      // Faceted gem: a hexagonal slab whose faces rise to a point in the centre,
      // so every piece (cut or whole) shares the same facets.
      const apothem = R * Math.sqrt(3) / 2
      const normals = Array.from({ length: 6 }, (_, k) => { const a = Math.PI / 2 + Math.PI / 6 + k * Math.PI / 3; return [Math.cos(a), Math.sin(a)] })
      const height = ([x, y]) => 0.12 + 0.42 * (1 - Math.max(...normals.map(([nx, ny]) => x * nx + y * ny)) / apothem)
      const cross = (a, b) => a[0] * b[1] - a[1] * b[0]
      const extrude = poly => {
        const positions = []
        const tri = (a, b, c) => positions.push(...a, ...b, ...c)
        hex.forEach((v, k) => {
          const next = hex[(k + 1) % 6]
          const wedge = clip(clip(poly, q => cross(v, q)), q => cross(q, next))
          for (let i = 1; i + 1 < wedge.length; i++) {
            const [a, b, c] = [wedge[0], wedge[i], wedge[i + 1]]
            tri([...a, height(a)], [...b, height(b)], [...c, height(c)])
            tri([...a, -height(a)], [...c, -height(c)], [...b, -height(b)])
          }
        })
        poly.forEach((a, i) => {
          const b = poly[(i + 1) % poly.length]
          // split the edge where it crosses a facet boundary so the walls follow the facets
          const ts = [0, 1]
          hex.forEach(v => { const da = cross(v, a), db = cross(v, b); if (da * db < 0) { const t = da / (da - db); const q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; if (q[0] * v[0] + q[1] * v[1] > 0) ts.push(t) } })
          ts.sort((x, y) => x - y)
          for (let j = 0; j + 1 < ts.length; j++) {
            const p0 = [a[0] + (b[0] - a[0]) * ts[j], a[1] + (b[1] - a[1]) * ts[j]], p1 = [a[0] + (b[0] - a[0]) * ts[j + 1], a[1] + (b[1] - a[1]) * ts[j + 1]]
            const h0 = height(p0), h1 = height(p1)
            tri([...p0, -h0], [...p1, -h1], [...p1, h1])
            tri([...p0, -h0], [...p1, h1], [...p0, h0])
          }
        })
        const geometry = new THREE.BufferGeometry()
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
        geometry.computeVertexNormals()
        return new THREE.Mesh(geometry, gemMaterial)
      }
      const dotGeometry = new THREE.SphereGeometry(0.13, 32, 16)
      const dotMaterial = m.metal('#1b2a4a', 0.25)
      const dots = [[-0.62, 0.45], [0.6, -0.5]]
      const addDots = (mesh, keep) => dots.filter(keep).forEach(([x, y]) => {
        const dot = new THREE.Mesh(dotGeometry, dotMaterial)
        dot.position.set(x, y, height([x, y]))
        mesh.add(dot)
      })

      const gem = new THREE.Group()
      gem.position.y = 1.1
      scene.add(gem)
      const whole = extrude(hex)
      addDots(whole, () => true)
      gem.add(whole)
      const rings = [-1.3, 0, 1.3]
      const parts = [[x => -cut - x[0], -1], [x => Math.min(x[0] + cut, cut - x[0]), 0], [x => x[0] - cut, 1]].map(([side, slot], i) => {
        const poly = clip(hex, side)
        const centroid = poly.reduce((c, [x, y]) => [c[0] + x / poly.length, c[1] + y / poly.length], [0, 0])
        const mesh = extrude(poly)
        addDots(mesh, ([x]) => side([x, 0]) >= 0)
        gem.add(mesh)
        return { mesh, centroid, slot, i }
      })

      const lineMaterial = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false })
      const lines = [-cut, cut].map(x => {
        const line = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 3.8), lineMaterial.clone())
        line.position.set(x, 1.1, 0.6)
        scene.add(line)
        return line
      })

      const label = text => canvasTexture(THREE, 256, 128, (g, w, h) => {
        g.fillStyle = '#ffffff'; g.font = '500 64px "SF Pro Display", "Helvetica Neue", Arial, sans-serif'
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2)
      })
      const targets = rings.map((x, i) => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.035, 16, 96), m.glow('#ffffff', 0.9))
        ring.position.set(x, -2.4, 0)
        const halo = new THREE.Mesh(new THREE.RingGeometry(0.53, 0.68, 96), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.2, depthWrite: false }))
        ring.add(halo)
        const fill = new THREE.Mesh(new THREE.CircleGeometry(0.47, 96), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }))
        ring.add(fill)
        const text = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), new THREE.MeshBasicMaterial({ map: label(i === 1 ? '%20' : '%40'), transparent: true, depthWrite: false }))
        text.position.set(x, -3.25, 0)
        scene.add(ring, text)
        return { ring, halo, fill, text }
      })

      // Small HUD in the game's style: level name, scissor counter and progress bar.
      const hudTexture = canvasTexture(THREE, 512, 200, (g, w) => {
        g.fillStyle = '#ffffff'; g.textAlign = 'center'
        g.font = '300 64px "SF Pro Display", "Helvetica Neue", Arial, sans-serif'; g.fillText('Bölüm 300', w / 2, 70)
        g.font = '36px Arial'; g.fillText('✂', w / 2 - 44, 132)
        g.fillRect(w / 2 - 14, 118, 30, 7); g.fillRect(w / 2 + 26, 118, 30, 7)
      })
      const hud = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.94), new THREE.MeshBasicMaterial({ map: hudTexture, transparent: true, depthWrite: false }))
      hud.position.set(0, 3.55, 0)
      const track = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.04), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.35 }))
      track.position.set(0, 2.98, 0)
      const bar = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.04), new THREE.MeshBasicMaterial({ color: '#ffffff' }))
      bar.position.set(0, 2.98, 0.01)
      scene.add(hud, track, bar)
      const dust = sparkles(THREE, 60, [5, 10, 3], '#ffffff', 11, 0.04)
      scene.add(dust)

      return p => {
        const sliced = p > 0.215 && p < 0.955
        const apart = smooth(0.25, 0.33, p) * (1 - smooth(0.86, 0.95, p))
        const travel = smooth(0.34, 0.52, p) * (1 - smooth(0.76, 0.9, p))
        whole.visible = !sliced
        gem.rotation.set(0.12 * wave(p, 1, 0.25) * (1 - apart), 0.35 * wave(p) * (1 - apart), 0)
        gem.position.y = 1.1 + 0.1 * wave(p, 2) * (1 - apart)
        parts.forEach(({ mesh, centroid, slot, i }) => {
          mesh.visible = sliced
          const delay = smooth(0, 1, (travel - i * 0.06) / 0.88)
          const ringX = rings[i], ringY = -2.4 - gem.position.y
          mesh.scale.setScalar(1 - 0.62 * delay)
          mesh.position.set(
            slot * 0.28 * apart + (ringX - centroid[0] * (1 - 0.62) - slot * 0.28 * apart) * delay,
            (ringY - centroid[1] * (1 - 0.62)) * delay + Math.sin(delay * Math.PI) * 0.5,
            0)
          mesh.rotation.z = slot * 0.25 * Math.sin(delay * Math.PI)
        })
        lines.forEach((line, i) => {
          const start = 0.13 + i * 0.05
          const sweep = smooth(start, start + 0.04, p)
          line.scale.y = Math.max(0.001, sweep)
          line.position.y = 1.1 + 1.9 * (1 - sweep)
          line.material.opacity = sweep * (1 - smooth(start + 0.05, start + 0.12, p))
        })
        const filled = smooth(0.5, 0.58, p) * (1 - smooth(0.76, 0.84, p))
        targets.forEach(({ ring, halo, fill, text }, i) => {
          const glow = filled * (0.75 + 0.25 * wave(p, 4, i / 3))
          ring.material.emissiveIntensity = 0.9 + 1.6 * glow
          halo.material.opacity = 0.12 + 0.3 * glow
          fill.material.opacity = 0.18 * glow
          text.material.opacity = 0.55 + 0.45 * filled
          ring.scale.setScalar(1 + 0.08 * pulse(p, 0.54 + i * 0.015, 0.03))
        })
        const progress = 0.35 + 0.65 * smooth(0.5, 0.6, p) * (1 - smooth(0.92, 1, p))
        bar.scale.x = progress
        bar.position.x = -0.95 * (1 - progress)
        dust.userData.update(p)
      }
    },
  },

  // duble's own mark: two cream squares and two orange half-rounds that fly in,
  // lock together into the "B" and drift apart again.
  dublestudio: {
    background: ['#2a120a', '#050404'],
    camera: [0, 0.3, 9.5], target: [0, 0, 0], fov: 34, rim: '#ff6a1f', exposure: 0.8, envIntensity: 0.45,
    build({ THREE, scene }) {
      const cream = new THREE.MeshPhysicalMaterial({ color: '#e9dfcf', roughness: 0.45, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.25 })
      const orange = new THREE.MeshPhysicalMaterial({ color: '#ff4a0a', roughness: 0.3, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.1, emissive: '#ff3300', emissiveIntensity: 0.25 })
      const size = 1, depth = 0.55, gap = 0.1
      const square = new RoundedBoxGeometry(size, size, depth, 4, 0.1)
      const half = (() => {
        const r = size / 2, b = 0.08
        const shape = new THREE.Shape()
        shape.moveTo(-r + b, -r + b)
        shape.lineTo(0, -r + b)
        shape.absarc(0, 0, r - b, -Math.PI / 2, Math.PI / 2, false)
        shape.lineTo(-r + b, r - b)
        shape.closePath()
        const geometry = new THREE.ExtrudeGeometry(shape, { depth: depth - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 4, curveSegments: 48 })
        geometry.translate(0, 0, -(depth - 2 * b) / 2)
        return geometry
      })()
      const logo = new THREE.Group()
      logo.scale.setScalar(1.45)
      scene.add(logo)
      const step = size + gap
      const rnd = random(21)
      const blocks = [[square, cream, -0.5, 0.5], [square, cream, -0.5, -0.5], [half, orange, 0.5, 0.5], [half, orange, 0.5, -0.5]].map(([geometry, material, x, y], i) => {
        const mesh = new THREE.Mesh(geometry, material)
        logo.add(mesh)
        const home = new THREE.Vector3(x * step, y * step, 0)
        const away = new THREE.Vector3(x * 4.2 + (rnd() - 0.5) * 1.2, y * 3 + (rnd() - 0.5) * 0.8, -1.5 + rnd() * 2.5)
        const spin = new THREE.Euler((rnd() - 0.5) * 3, (rnd() - 0.5) * 3, (rnd() - 0.5) * 2)
        return { mesh, home, away, spin, delay: i * 0.025 }
      })

      const glowMap = canvasTexture(THREE, 256, 256, (g, w) => {
        const gradient = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2)
        gradient.addColorStop(0, '#ff5a14ff'); gradient.addColorStop(0.35, '#ff4d0d88'); gradient.addColorStop(1, '#ff4d0d00')
        g.fillStyle = gradient; g.fillRect(0, 0, w, w)
      })
      const halo = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({ map: glowMap, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }))
      halo.rotation.x = -Math.PI / 2
      halo.position.y = -1.9
      scene.add(halo)
      const light = new THREE.PointLight('#ff5a14', 30, 9, 2)
      light.position.set(0, -2.2, 0.4)
      scene.add(light)
      const sweep = new THREE.PointLight('#ffffff', 0, 6, 2)
      scene.add(sweep)
      const dashes = Array.from({ length: 30 }, (_, i) => {
        const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.25 + rnd() * 0.5, 0.025), new THREE.MeshBasicMaterial({ color: i % 6 === 0 ? '#ff6a1f' : '#ffffff', transparent: true, opacity: 0.2 + rnd() * 0.3 }))
        dash.position.set((rnd() - 0.5) * 12, (rnd() - 0.5) * 7, -3 - rnd() * 3)
        scene.add(dash)
        return { dash, x: dash.position.x, speed: 1 + Math.floor(rnd() * 2) }
      })

      return p => {
        let locked = 1
        blocks.forEach(({ mesh, home, away, spin, delay }) => {
          const t = smooth(0.08 + delay, 0.3 + delay, p) * (1 - smooth(0.78 + delay, 0.95 + delay * 0.2, p))
          locked = Math.min(locked, t)
          const e = 1 - Math.pow(1 - t, 3)
          mesh.position.lerpVectors(away, home, e)
          mesh.position.y += 0.15 * wave(p, 2, delay * 4) * (1 - e)
          mesh.rotation.set(spin.x * (1 - e) + 0.6 * wave(p, 1) * (1 - e), spin.y * (1 - e), spin.z * (1 - e))
        })
        const snap = pulse(p, 0.33, 0.04)
        logo.rotation.set(0.12 + 0.05 * wave(p, 1, 0.2), -0.35 + 0.5 * smooth(0.3, 0.8, p) * locked, 0)
        logo.scale.setScalar(1.45 * (1 + 0.04 * snap))
        logo.position.y = 0.1 * wave(p, 2)
        light.intensity = 22 + 30 * locked + 40 * snap
        halo.material.opacity = 0.3 + 0.35 * locked
        orange.emissiveIntensity = 0.25 + 0.6 * snap
        const s = smooth(0.42, 0.7, p)
        sweep.position.set(-4 + 8 * s, 1.5, 2.5)
        sweep.intensity = 14 * Math.sin(Math.PI * s)
        dashes.forEach(({ dash, x, speed }) => { dash.position.x = frac((x + 6) / 12 - p * speed) * 12 - 6 })
      }
    },
  },

  // Nemere's live agent map: the ice "N" coordinator with specialist agents on
  // dashed orbits sending their findings to the centre.
  nemere: {
    background: ['#123049', '#03070c'],
    camera: [0, 3.4, 8.4], target: [0, -0.1, 0], fov: 36, rim: '#7fe0ff', exposure: 0.9, envIntensity: 0.7,
    build({ THREE, scene }) {
      const ice = new THREE.MeshPhysicalMaterial({ color: '#4ea6dc', roughness: 0.2, metalness: 0.7, clearcoat: 1, clearcoatRoughness: 0.04, iridescence: 0.8, iridescenceIOR: 1.5, emissive: '#2a9cff', emissiveIntensity: 0.15, flatShading: true })
      const outline = [[-0.95, -1.25], [-0.45, -0.95], [-0.45, 0.3], [0.5, -1.25], [0.95, -0.95], [0.95, 1.25], [0.45, 0.95], [0.45, -0.3], [-0.5, 1.25], [-0.95, 0.95]]
      const nGeometry = new THREE.ExtrudeGeometry(new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y))), { depth: 0.22, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.08, bevelSegments: 1 })
      nGeometry.translate(0, 0, -0.11)
      const mark = new THREE.Mesh(nGeometry, ice)
      mark.scale.setScalar(0.74)
      const core = new THREE.Group()
      core.add(mark)
      core.position.y = 0.55
      scene.add(core)
      const coreGlow = new THREE.PointLight('#5fd4ff', 8, 6, 2)
      coreGlow.position.set(0, 0.6, 0.8)
      scene.add(coreGlow)

      const glowMap = canvasTexture(THREE, 256, 256, (g, w) => {
        const gradient = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2)
        gradient.addColorStop(0, '#5fd4ffaa'); gradient.addColorStop(0.4, '#2a8cff33'); gradient.addColorStop(1, '#2a8cff00')
        g.fillStyle = gradient; g.fillRect(0, 0, w, w)
      })
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: glowMap, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))
      pool.rotation.x = -Math.PI / 2
      pool.position.y = -0.4
      scene.add(pool)

      const radii = [1.5, 2.3, 3.1, 3.9]
      radii.forEach((r, i) => {
        const points = Array.from({ length: 241 }, (_, k) => new THREE.Vector3(Math.cos(k / 240 * TAU) * r, -0.4, Math.sin(k / 240 * TAU) * r))
        const ring = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), new THREE.LineDashedMaterial({ color: '#7fd8ff', dashSize: i % 2 ? 0.12 : 0.3, gapSize: 0.1, transparent: true, opacity: 0.32 - i * 0.04 }))
        ring.computeLineDistances()
        scene.add(ring)
      })

      const pill = (text, color, icon) => canvasTexture(THREE, 320, 112, (g, w, h) => {
        const r = h / 2 - 6
        g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, r)
        g.fillStyle = '#0a1622ee'; g.fill()
        g.lineWidth = 4; g.strokeStyle = color; g.stroke()
        g.fillStyle = color; g.font = '600 40px Menlo, "SF Mono", monospace'; g.textBaseline = 'middle'
        g.fillText(icon, 34, h / 2 + 2)
        g.fillStyle = '#e8f4ff'; g.fillText(text, 34 + g.measureText(icon).width + 18, h / 2 + 2)
      })
      const agents = [
        ['KOD', '#5fd4ff', '</>', 2.3, 0.0, 1],
        ['TEST', '#ff6b81', '!', 3.1, 0.3, -1],
        ['BELGE', '#5fd4ff', '≡', 3.1, 0.75, -1],
        ['ARAMA', '#8fb2ff', '⌕', 3.9, 0.5, 1],
      ].map(([text, color, icon, r, offset, dir]) => {
        const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: pill(text, color, icon), depthWrite: false }))
        sprite.scale.set(1.25, 0.44, 1)
        scene.add(sprite)
        const packet = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 8), new THREE.MeshBasicMaterial({ color }))
        scene.add(packet)
        const trail = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 8), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.25, depthWrite: false }))
        packet.add(trail)
        return { sprite, packet, r, offset, dir }
      })
      const decision = new THREE.Sprite(new THREE.SpriteMaterial({ map: pill('KARAR', '#ffb54d', '◆'), transparent: true, depthWrite: false }))
      decision.scale.set(1.25, 0.44, 1)
      decision.position.set(0, 1.85, 0)
      scene.add(decision)
      const flakes = sparkles(THREE, 140, [14, 8, 8], '#cdeeff', 31, 0.03)
      scene.add(flakes)

      return p => {
        core.rotation.y = 0.45 * wave(p)
        core.position.y = 0.55 + 0.08 * wave(p, 2)
        let hit = 0
        agents.forEach(({ sprite, packet, r, offset, dir }) => {
          const a = TAU * (p * dir + offset)
          sprite.position.set(Math.cos(a) * r, -0.4 + 0.1 * wave(p, 2, offset), Math.sin(a) * r)
          // every agent hands its report to the coordinator twice per loop
          const q = frac(p * 2 - offset)
          const t = smooth(0.08, 0.5, q)
          packet.visible = q > 0.08 && q < 0.52
          packet.position.copy(sprite.position).multiplyScalar(1 - t)
          packet.position.y = sprite.position.y * (1 - t) + 0.55 * t + Math.sin(t * Math.PI) * 0.7
          hit = Math.max(hit, pulse(q, 0.52, 0.07))
        })
        coreGlow.intensity = 6 + 22 * hit
        ice.emissiveIntensity = 0.12 + 0.55 * hit
        decision.material.opacity = 0.35 + 0.65 * hit
        decision.position.y = 1.85 + 0.06 * wave(p, 2)
        pool.material.opacity = 0.55 + 0.45 * hit
        flakes.userData.update(p)
      }
    },
  },
}
