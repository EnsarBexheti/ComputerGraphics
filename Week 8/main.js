import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/Addons.js';
import GUI from 'three/examples/jsm/libs/lil-gui.module.min.js';

const scene = new THREE.Scene()
scene.background = new THREE.Color(0xcccccc);
const camera = new THREE.PerspectiveCamera(75,
  window.innerWidth / window.innerHeight,
  0.5,
  100
);
camera.position.set(0, 4, 10)

const settings = { near: camera.near, far: camera.far, depthView: true, logarithmicDepth: false }

let renderer
let control

function createRenderer() {
  if (renderer) {
    control.dispose()
    renderer.domElement.remove()
    renderer.dispose()
  }
  renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: settings.logarithmicDepth })
  renderer.setSize(window.innerWidth, window.innerHeight)
  document.body.appendChild(renderer.domElement)
  control = new OrbitControls(camera, renderer.domElement)
}
createRenderer()

scene.add(new THREE.AmbientLight(0xffffff, 0.5))
const directionalLight = new THREE.DirectionalLight(0xffffff, 2.5)
directionalLight.position.set(5, 7, 4)
scene.add(directionalLight)
scene.add(new THREE.GridHelper(40, 40))

const colors = [0xE8431C, 0x1E40FF, 0xF5C518, 0x3ecf8e];
for (let i = 0; i < 4; i++) {
  const cube = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 1.5, 1.5),
    new THREE.MeshStandardMaterial({ color: colors[i] })
  )
  cube.position.set(-3 + i * 2, 0.75, -i * 3)
  scene.add(cube)
}
const planeA = new THREE.Mesh(
  new THREE.PlaneGeometry(6, 6),
  new THREE.MeshStandardMaterial({ color: 0xff0000, side: THREE.DoubleSide })
)
const planeB = new THREE.Mesh(
  new THREE.PlaneGeometry(6, 6),
  new THREE.MeshStandardMaterial({ color: 0x0000ff, side: THREE.DoubleSide })
)
planeA.position.set(0, 3, -8)
planeB.position.set(0, 3, -8.001)
scene.add(planeA, planeB)

const depthMaterial = new THREE.MeshDepthMaterial();
scene.overrideMaterial = depthMaterial;

function applyPlanes() {
  camera.near = settings.near
  camera.far = settings.far
  camera.updateProjectionMatrix()
}

const gui = new GUI()
gui.add(settings, 'depthView').name('Depth View').onChange(v => {
  scene.overrideMaterial = v ? depthMaterial : null
})
const nearController = gui.add(settings, 'near', 0.001, 5, 0.001).name('Near').onChange(applyPlanes);
const farController = gui.add(settings, 'far', 20, 10000, 10).name('Far').onChange(applyPlanes);
gui.add({ provoke: () => {
  nearController.setValue(0.01)
  farController.setValue(10000)
}}, 'provoke').name('Provoke Z-Fighting (0.01 / 10000)')
gui.add({ fix: () => {
  nearController.setValue(0.5)
  farController.setValue(100)
}}, 'fix').name('Fix Z-Fighting (0.5 / 100)')
gui.add(settings, 'logarithmicDepth').name('Logarithmic Depth Buffer').onChange(createRenderer)

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

function animate() {
  requestAnimationFrame(animate)
  control.update()
  renderer.render(scene, camera)
}
animate()
