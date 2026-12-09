import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { scenes } from './scenes.js'

const params = new URLSearchParams(location.search)
const name = params.get('scene') || 'slice-slide'
const captureUrl = params.get('capture')
const status = document.getElementById('status')
const def = scenes[name]
if (!def) throw new Error(`Unknown scene ${name}. Known: ${Object.keys(scenes).join(', ')}`)

const FPS = 30
const SECONDS = def.seconds || 6
const FRAMES = FPS * SECONDS
const [width, height] = def.portrait ? [540, 1172] : [1280, 800]

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setPixelRatio(1)
renderer.setSize(width, height)
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = def.exposure || 1
renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.localClippingEnabled = true
document.body.prepend(renderer.domElement)

const scene = new THREE.Scene()
const pmrem = new THREE.PMREMGenerator(renderer)
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
scene.environmentIntensity = def.envIntensity ?? 0.9

// Soft radial backdrop in the project's tint, matching the cover frames on the site.
function backdrop([inner, outer]) {
  const canvas = document.createElement('canvas')
  canvas.width = width; canvas.height = height
  const g = canvas.getContext('2d')
  const gradient = g.createRadialGradient(width * .5, height * .28, 0, width * .5, height * .45, Math.max(width, height) * .8)
  gradient.addColorStop(0, inner)
  gradient.addColorStop(1, outer)
  g.fillStyle = gradient
  g.fillRect(0, 0, width, height)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}
scene.background = backdrop(def.background)

const camera = new THREE.PerspectiveCamera(def.fov || 32, width / height, 0.1, 100)
camera.position.set(...(def.camera || [0, 0, 10]))
camera.lookAt(...(def.target || [0, 0, 0]))

const key = new THREE.DirectionalLight('#ffffff', 2.2)
key.position.set(4, 6, 6)
const rim = new THREE.DirectionalLight(def.rim || '#9fb4ff', 2.4)
rim.position.set(-6, 3, -4)
scene.add(key, rim)

const update = def.build({ THREE, scene, camera, renderer })
// Scenes that load images expose a promise; wait so the first captured frame is complete.
if (update.ready) await update.ready

function draw(frame) {
  const p = (frame % FRAMES) / FRAMES // loop phase 0..1
  update(p)
  renderer.render(scene, camera)
}

if (params.has('t')) {
  // Freeze on one phase for inspection: ?t=0.45
  draw(Math.round(Number(params.get('t')) * FRAMES))
  status.textContent = `${name} · t=${params.get('t')}`
} else if (!captureUrl) {
  const start = performance.now()
  const tick = now => {
    draw(Math.floor(((now - start) / 1000) * FPS))
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
  status.textContent = `${name} · ${width}×${height} · ${SECONDS}s loop`
} else {
  // Deterministic capture: every frame is posted to the local capture server as PNG.
  ;(async () => {
    for (let frame = 0; frame < FRAMES; frame++) {
      draw(frame)
      const blob = await new Promise(resolve => renderer.domElement.toBlob(resolve, 'image/png'))
      await fetch(`${captureUrl}/${name}/${String(frame).padStart(4, '0')}`, { method: 'POST', body: blob })
      status.textContent = `capturing ${name} ${frame + 1}/${FRAMES}`
    }
    status.textContent = `done ${name}`
    document.title = `done ${name}`
  })()
}
