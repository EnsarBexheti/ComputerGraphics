import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/Addons.js'
import { GUI } from 'three/examples/jsm/libs/lil-gui.module.min.js'

const scene = new THREE.Scene()

const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 100)
camera.position.set(7, 6, 10)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(innerWidth, innerHeight)
renderer.shadowMap.enabled = true
document.body.appendChild(renderer.domElement)

const control = new OrbitControls(camera, renderer.domElement)
const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshStandardMaterial({ color: 0x453e3e, side: THREE.DoubleSide })
)
ground.receiveShadow = true
ground.rotation.x = -Math.PI / 2
scene.add(ground)

const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.3, 48, 32),
    new THREE.MeshStandardMaterial({ color: 0x4dbbc7, roughness: 0.35 })
)
sphere.castShadow = true
sphere.position.set(-3, 1.3, 0)

const cube = new THREE.Mesh(
    new THREE.BoxGeometry(2, 2, 2),
    new THREE.MeshStandardMaterial({ color: 0xe067d4, roughness: 0.5 })
)
cube.castShadow = true
cube.position.set(0, 1.3, 1)

const torus = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.8, 0.3, 120, 16),
    new THREE.MeshStandardMaterial({ color: 0xdce067, roughness: 0.4 })
)
torus.castShadow = true
torus.position.set(3, 1.5, 0)
scene.add(sphere, cube, torus)

const ambientLight = new THREE.AmbientLight(0xffffff, 0.5)
scene.add(ambientLight)

const directionalLight = new THREE.DirectionalLight(0xffffff, 2)
directionalLight.castShadow = true
directionalLight.position.set(6, 9, 5)
scene.add(directionalLight)

const pointLight = new THREE.PointLight(0xff0000, 50)
pointLight.position.set(-4, 4, 4)
scene.add(pointLight)

const pointHelper = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 16, 8),
    new THREE.MeshStandardMaterial({ color: 0xde8619 })
)
scene.add(pointHelper)
pointHelper.position.copy(pointLight.position)

const geo = new THREE.SphereGeometry(1, 24, 16)

const flatSphere = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({
        color: 0x2f9644, specular: 0xffffff, flatShading: true
    })
)
flatSphere.castShadow = true
flatSphere.position.set(-3, 1, 4)

const lambertSphere = new THREE.Mesh(geo,
    new THREE.MeshLambertMaterial({ color: 0x2f9644 })
)
lambertSphere.castShadow = true
lambertSphere.position.set(0, 1, 4)

const phongSphere = new THREE.Mesh(geo,
    new THREE.MeshPhongMaterial({ color: 0x2f9644, specular: 0xffffff, shininess: 60 })
)
phongSphere.castShadow = true
phongSphere.position.set(3, 1, 4)
scene.add(flatSphere, lambertSphere, phongSphere)

const spot = new THREE.SpotLight(0x0000ff, 100)
spot.position.set(-6, 8, -4)
spot.castShadow = true
scene.add(spot)

const spotHelper = new THREE.CameraHelper(spot.shadow.camera)
scene.add(spotHelper)

function animate() {
    requestAnimationFrame(animate)
    control.update()
    renderer.render(scene, camera)
}
animate()

const gui = new GUI({ title: 'Lab 9 Lights' })

const ambientFolder = gui.addFolder('Ambient Light')
ambientFolder.add(ambientLight, 'visible').name('On')
ambientFolder.addColor(ambientLight, 'color').name('Color')
ambientFolder.add(ambientLight, 'intensity', 0, 3, 0.05).name('Intensity')

const directionalFolder = gui.addFolder('Directional Light')
directionalFolder.add(directionalLight, 'visible').name('On')
directionalFolder.addColor(directionalLight, 'color').name('Color')
directionalFolder.add(directionalLight, 'intensity', 0, 10, 0.1).name('Intensity')
directionalFolder.add(directionalLight.position, 'x', -15, 15, 0.1)
directionalFolder.add(directionalLight.position, 'y', 0, 20, 0.1)
directionalFolder.add(directionalLight.position, 'z', -15, 15, 0.1)

const pointFolder = gui.addFolder('Point Light')
pointFolder.add(pointLight, 'visible').name('On')
pointFolder.addColor(pointLight, 'color').name('Color')
pointFolder.add(pointLight, 'intensity', 0, 200, 1).name('Intensity')
pointFolder.add(pointLight.position, 'x', -10, 10, 0.1).onChange(() => pointHelper.position.copy(pointLight.position))
pointFolder.add(pointLight.position, 'y', 0, 10, 0.1).onChange(() => pointHelper.position.copy(pointLight.position))
pointFolder.add(pointLight.position, 'z', -10, 10, 0.1).onChange(() => pointHelper.position.copy(pointLight.position))

const spotFolder = gui.addFolder('Spot Light')
spotFolder.add(spot, 'visible').name('On')
spotFolder.addColor(spot, 'color').name('Color')
spotFolder.add(spot, 'intensity', 0, 300, 1).name('Intensity')
spotFolder.add(spot, 'angle', 0.1, Math.PI / 2, 0.01).name('Angle').onChange(() => spotHelper.update())
spotFolder.add(spot, 'penumbra', 0, 1, 0.01).name('Penumbra')
spotFolder.add(spotHelper, 'visible').name('Show Helper')
