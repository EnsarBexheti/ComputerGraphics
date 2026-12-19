import * as THREE from 'three'
import {
  OrbitControls,
  GLTFLoader,
  RoomEnvironment,
  EffectComposer,
  RenderPass,
  UnrealBloomPass,
  OutputPass
} from 'three/examples/jsm/Addons.js'
import GUI from 'three/examples/jsm/libs/lil-gui.module.min.js'

const scene = new THREE.Scene()
scene.background = new THREE.Color(0x1d1a17)

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100)
camera.position.set(2.35, 1.85, 2.4)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1
document.body.appendChild(renderer.domElement)

const pmrem = new THREE.PMREMGenerator(renderer)
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
scene.environmentIntensity = 0.3

const controls = new OrbitControls(camera, renderer.domElement)
controls.target.set(0, 0.8, 0)
controls.enableDamping = true
controls.minDistance = 1.5
controls.maxDistance = 6
controls.maxPolarAngle = Math.PI / 2 - 0.05

const composer = new EffectComposer(renderer)
composer.addPass(new RenderPass(scene, camera))
composer.addPass(new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.35, 0.4, 1.1))
composer.addPass(new OutputPass())

const roomWidth = 6
const roomDepth = 5
const roomHeight = 3
const panelHeight = 1.05

const textureLoader = new THREE.TextureLoader()
const parquet = ['parquet_diff.jpg', 'parquet_nor.jpg'].map((file) => {
  const texture = textureLoader.load('textures/' + file)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(roomWidth / 0.8, roomDepth / 0.8)
  return texture
})
parquet[0].colorSpace = THREE.SRGBColorSpace

const floorMaterial = new THREE.MeshStandardMaterial({
  map: parquet[0],
  normalMap: parquet[1],
  roughness: 0.8,
  side: THREE.BackSide
})
const wallMaterial = new THREE.MeshStandardMaterial({ color: 0xf0dcbf, roughness: 0.9, side: THREE.BackSide })
const ceilingMaterial = new THREE.MeshStandardMaterial({ color: 0xf6f1ea, roughness: 1, side: THREE.BackSide })

const room = new THREE.Mesh(
  new THREE.BoxGeometry(roomWidth, roomHeight, roomDepth),
  [wallMaterial, wallMaterial, ceilingMaterial, floorMaterial, wallMaterial, wallMaterial]
)
room.position.y = roomHeight / 2
room.receiveShadow = true
scene.add(room)

const accentWall = new THREE.Mesh(
  new THREE.PlaneGeometry(roomWidth, roomHeight),
  new THREE.MeshStandardMaterial({ color: 0x1f5a5c, roughness: 0.85 })
)
accentWall.position.set(0, roomHeight / 2, -roomDepth / 2 + 0.01)
accentWall.receiveShadow = true
scene.add(accentWall)

const panelMaterial = new THREE.MeshStandardMaterial({ color: 0xa8553a, roughness: 0.8 })
const railMaterial = new THREE.MeshStandardMaterial({ color: 0xfaf4ea, roughness: 0.5 })

const sideWalls = [
  { length: roomDepth, x: -roomWidth / 2, z: 0, angle: Math.PI / 2 },
  { length: roomDepth, x: roomWidth / 2, z: 0, angle: -Math.PI / 2 },
  { length: roomWidth, x: 0, z: roomDepth / 2, angle: Math.PI }
]

sideWalls.forEach((wall) => {
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(wall.length, panelHeight), panelMaterial)
  panel.position.set(wall.x, panelHeight / 2, wall.z)
  panel.rotation.y = wall.angle
  panel.translateZ(0.01)
  panel.receiveShadow = true
  scene.add(panel)

  const rail = new THREE.Mesh(new THREE.BoxGeometry(wall.length, 0.05, 0.03), railMaterial)
  rail.position.set(wall.x, panelHeight, wall.z)
  rail.rotation.y = wall.angle
  rail.translateZ(0.015)
  rail.castShadow = true
  scene.add(rail)

  const skirting = new THREE.Mesh(new THREE.BoxGeometry(wall.length, 0.1, 0.02), railMaterial)
  skirting.position.set(wall.x, 0.05, wall.z)
  skirting.rotation.y = wall.angle
  skirting.translateZ(0.02)
  scene.add(skirting)
})

const rugCanvas = document.createElement('canvas')
rugCanvas.width = 512
rugCanvas.height = 512
const rugContext = rugCanvas.getContext('2d')
const rugRings = [
  [256, '#e8dcc4'],
  [238, '#5e2e22'],
  [226, '#c99a4a'],
  [218, '#7a3b2b'],
  [120, '#c99a4a'],
  [112, '#7a3b2b']
]
rugRings.forEach(([radius, color]) => {
  rugContext.fillStyle = color
  rugContext.beginPath()
  rugContext.arc(256, 256, radius, 0, Math.PI * 2)
  rugContext.fill()
})
const rugTexture = new THREE.CanvasTexture(rugCanvas)
rugTexture.colorSpace = THREE.SRGBColorSpace

const rug = new THREE.Mesh(
  new THREE.CircleGeometry(1.45, 64),
  new THREE.MeshStandardMaterial({ map: rugTexture, roughness: 1 })
)
rug.rotation.x = -Math.PI / 2
rug.position.set(0, 0.005, 0.2)
rug.receiveShadow = true
scene.add(rug)

const windowGroup = new THREE.Group()
const windowWidth = 1.4
const windowHeight = 1.5
const sky = new THREE.Mesh(
  new THREE.PlaneGeometry(windowWidth, windowHeight),
  new THREE.MeshBasicMaterial({ color: new THREE.Color(0xbfe3ff) })
)
windowGroup.add(sky)

const frameMaterial = new THREE.MeshStandardMaterial({ color: 0xfaf4ea, roughness: 0.5 })
const frameParts = [
  [windowWidth + 0.12, 0.08, 0, windowHeight / 2],
  [windowWidth + 0.12, 0.08, 0, -windowHeight / 2],
  [0.08, windowHeight, -windowWidth / 2, 0],
  [0.08, windowHeight, windowWidth / 2, 0],
  [0.04, windowHeight, 0, 0],
  [windowWidth, 0.04, 0, 0.2]
]
frameParts.forEach(([w, h, x, y]) => {
  const part = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), frameMaterial)
  part.position.set(x, y, 0.03)
  part.castShadow = true
  windowGroup.add(part)
})

const sill = new THREE.Mesh(new THREE.BoxGeometry(windowWidth + 0.3, 0.04, 0.16), frameMaterial)
sill.position.set(0, -windowHeight / 2 - 0.06, 0.08)
windowGroup.add(sill)

windowGroup.position.set(-roomWidth / 2 + 0.01, 1.65, 0.4)
windowGroup.rotation.y = Math.PI / 2
scene.add(windowGroup)

const hemisphere = new THREE.HemisphereLight(0xfff1dd, 0x3b2f25, 0.45)
scene.add(hemisphere)

const sun = new THREE.DirectionalLight(0xffe7c4, 2.4)
sun.position.set(-6, 5.5, 1.2)
sun.target.position.set(0, 0, 0.2)
sun.castShadow = true
sun.shadow.mapSize.set(2048, 2048)
sun.shadow.camera.left = -4
sun.shadow.camera.right = 4
sun.shadow.camera.top = 4
sun.shadow.camera.bottom = -4
sun.shadow.bias = -0.0005
scene.add(sun)
scene.add(sun.target)

const lampHeight = roomHeight - 1.17
const lampLight = new THREE.PointLight(0xffb866, 9, 10, 1.4)
lampLight.position.set(0, lampHeight + 0.32, 0.2)
lampLight.castShadow = true
lampLight.shadow.mapSize.set(1024, 1024)
lampLight.shadow.bias = -0.002
scene.add(lampLight)

const loader = new GLTFLoader()

function loadModel(name, setup) {
  loader.load('models/' + name + '/' + name + '.gltf', (gltf) => {
    gltf.scene.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true
        child.receiveShadow = true
        if (child.material.name.includes('glass') && !name.includes('lamp')) {
          child.material.transparent = true
          child.material.opacity = 0.12
          child.material.transmission = 0
          child.material.depthWrite = false
          child.castShadow = false
        }
      }
    })
    setup(gltf.scene)
  })
}

loadModel('round_wooden_table_01', (table) => {
  table.scale.setScalar(0.78)
  table.position.set(0, 0, 0.2)
  scene.add(table)
})

const chairs = [
  { x: 0, z: -0.62, angle: 0 },
  { x: 0.82, z: 0.2, angle: -Math.PI / 2 },
  { x: 0.05, z: 1.05, angle: Math.PI + 0.25 },
  { x: -0.8, z: 0.2, angle: Math.PI / 2 }
]

loadModel('dining_chair_02', (chair) => {
  chairs.forEach((spot) => {
    const copy = chair.clone()
    copy.scale.set(1.05, 1.05, 1.05)
    copy.position.set(spot.x, 0, spot.z)
    copy.rotation.y = spot.angle
    scene.add(copy)
  })
})

const cabinetTop = 0.68 * 0.85

loadModel('modern_wooden_cabinet', (cabinet) => {
  cabinet.scale.setScalar(0.85)
  cabinet.position.set(0, 0, -roomDepth / 2 + 0.3)
  scene.add(cabinet)
})

loadModel('potted_plant_02', (plant) => {
  const small = plant.clone()
  small.scale.setScalar(0.55)
  small.position.set(0.7, cabinetTop, -roomDepth / 2 + 0.3)
  scene.add(small)

  plant.scale.setScalar(1.4)
  plant.position.set(-roomWidth / 2 + 0.6, 0, -roomDepth / 2 + 0.6)
  plant.rotation.y = 0.8
  scene.add(plant)
})

loadModel('ceramic_vase_02', (vase) => {
  vase.scale.setScalar(1.3)
  vase.position.set(-0.65, cabinetTop, -roomDepth / 2 + 0.3)
  scene.add(vase)
})

loadModel('wooden_bowl_01', (bowl) => {
  bowl.scale.setScalar(1.1)
  bowl.position.set(0, 1.01 * 0.78, 0.2)
  scene.add(bowl)
})

loadModel('hanging_picture_frame_02', (frame) => {
  frame.scale.setScalar(1.3)
  frame.position.set(0, 1.75, -roomDepth / 2 + 0.02)
  scene.add(frame)
})

loadModel('hanging_picture_frame_03', (frame) => {
  frame.scale.setScalar(1.2)
  frame.position.set(1.85, 1.6, -roomDepth / 2 + 0.02)
  scene.add(frame)
})

loadModel('hanging_picture_frame_01', (frame) => {
  frame.position.set(roomWidth / 2 - 0.02, 1.75, 0.3)
  frame.rotation.y = -Math.PI / 2
  scene.add(frame)
})

let globe = null

const lighting = { night: false, lamp: true }

function applyLighting() {
  const night = lighting.night
  sun.intensity = night ? 0 : 2.4
  hemisphere.intensity = night ? 0.06 : 0.45
  scene.environmentIntensity = night ? 0.04 : 0.3
  sky.material.color.set(night ? 0x0b1630 : 0xbfe3ff)
  lampLight.intensity = lighting.lamp ? (night ? 14 : 9) : 0
  if (globe) globe.emissiveIntensity = lighting.lamp ? (night ? 4 : 2.2) : 0
}

const gui = new GUI({ title: 'Lights' })
gui.add(lighting, 'night').name('Night').onChange(applyLighting)
gui.add(lighting, 'lamp').name('Lamp on').onChange(applyLighting)

const clockHands = {}

loadModel('wall_clock', (clock) => {
  clock.scale.setScalar(1.2)
  clock.position.set(-1.85, 1.95, -roomDepth / 2 + 0.02)
  clock.traverse((child) => {
    if (child.name.includes('hand')) {
      clockHands[child.name.split('_')[2]] = child
    }
  })
  scene.add(clock)
})

loadModel('modern_ceiling_lamp_01', (lamp) => {
  lamp.position.set(0, lampHeight, 0.2)
  lamp.traverse((child) => {
    if (child.isMesh && child.material.name.includes('globe')) {
      child.material = child.material.clone()
      child.material.emissive = new THREE.Color(0xffc27a)
      child.castShadow = false
      globe = child.material
      applyLighting()
    }
  })
  scene.add(lamp)
})

function updateClock() {
  if (!clockHands.hours) return
  const now = new Date()
  const seconds = now.getSeconds() + now.getMilliseconds() / 1000
  const minutes = now.getMinutes() + seconds / 60
  const hours = (now.getHours() % 12) + minutes / 60
  const turn = (hand, angle, start) => {
    hand.rotation.z = THREE.MathUtils.degToRad(start - angle)
  }
  turn(clockHands.second, seconds * 6, 170.5)
  turn(clockHands.minute, minutes * 6, 57)
  turn(clockHands.hours, hours * 30, -53.2)
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
  composer.setSize(window.innerWidth, window.innerHeight)
})

function animate() {
  requestAnimationFrame(animate)
  controls.update()
  updateClock()
  composer.render()
}
animate()
