import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GUI } from 'three/examples/jsm/libs/lil-gui.module.min.js';

const scene = new THREE.Scene();

const width = innerWidth/2;
const camera = new THREE.PerspectiveCamera(55, width / window.innerHeight, 0.1, 1000);
camera.position.set(7, 6, 11);

document.body.style.margin = 0;
document.body.style.display = 'flex';

const sRGB = new THREE.WebGLRenderer( { antialias: true } );
sRGB.setSize(width, window.innerHeight);
sRGB.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(sRGB.domElement);

const LinearsRGB = new THREE.WebGLRenderer( { antialias: true } );
LinearsRGB.setSize(width, window.innerHeight);
LinearsRGB.outputColorSpace = THREE.LinearSRGBColorSpace;
document.body.appendChild(LinearsRGB.domElement);

sRGB.toneMapping = THREE.ReinhardToneMapping;
sRGB.toneMappingExposure = 1;

LinearsRGB.toneMapping = THREE.ACESFilmicToneMapping;
LinearsRGB.toneMappingExposure = 1;


THREE.ColorManagement.enabled = true;

const controls = new OrbitControls(camera, sRGB.domElement);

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

const pointLight = new THREE.PointLight(0xffffff, 50)
pointLight.position.set(-3, 4, 6)
scene.add(pointLight)

const pointLight2 = new THREE.PointLight(0xffffff, 50)
pointLight2.position.set(3, 4, 6)
scene.add(pointLight2)

scene.add(new THREE.AmbientLight(0xffffff, 0.5));


function hsvToRgb(h, s, v) {
    const c = v * s;
    const hp = h / 60;
    const x = c * (1 - Math.abs((hp % 2) - 1));
    let r = 0, g = 0, b = 0;
    if (hp <1 ) { r = c; g = x }
    else if (hp < 2) { r = x; g = c }
    else if (hp < 3) { g = c; b = x }
    else if (hp < 4) { g = x; b = c }
    else if (hp < 5) { r = x; b = c }
    else { r = c; b = x }
    const m = v - c;
    return {r: r + m, g: g + m, b: b + m};
}

const params = {H:15, S:0.88, V:0.91};

function updateColors() {
    const { r, g, b } = hsvToRgb(params.H, params.S, params.V);
    sphere.material.color.setRGB(r, g, b, THREE.SRGBColorSpace);
}
updateColors();

const gui = new GUI({title: 'HSV Color'});
gui.add(params, 'H', 0 , 360, 1).name('Hue').onChange(updateColors);
gui.add(params, 'S', 0 , 1, 0.01).name('Saturation').onChange(updateColors);
gui.add(params, 'V', 0 , 1, 0.01).name('Value').onChange(updateColors);

function animate() {
    requestAnimationFrame(animate);
    controls.update();
    sRGB.render(scene, camera);
    LinearsRGB.render(scene, camera);
}
animate();