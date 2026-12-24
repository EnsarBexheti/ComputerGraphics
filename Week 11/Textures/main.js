import * as THREE from 'three'

const scene = new THREE.Scene()

const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 1000)
camera.position.z = 5

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(innerWidth, innerHeight)
document.body.appendChild(renderer.domElement)

const loader = new THREE.TextureLoader()
const earthTexture = loader.load('earth.jpg')
const boxTexture = loader.load('boxTexture.jpg')

scene.add(new THREE.AmbientLight(0x202020, 5))
const directionalLight = new THREE.DirectionalLight(0xffffff, 3)
directionalLight.position.set(5, 0, 5)
scene.add(directionalLight)

const earthGeometry = new THREE.SphereGeometry(1.5, 64, 64)
const earthMaterial = new THREE.MeshStandardMaterial({ map: earthTexture })
const earth = new THREE.Mesh(earthGeometry, earthMaterial)
scene.add(earth)

const boxGeo = new THREE.BoxGeometry(1.5, 1.5, 1.5)
const boxMaterial = new THREE.MeshStandardMaterial({ map: boxTexture })
const box = new THREE.Mesh(boxGeo, boxMaterial)
box.position.x = 3
scene.add(box)

function animate() {
    requestAnimationFrame(animate)
    earth.rotation.y += 0.005
    renderer.render(scene, camera)
}
animate()