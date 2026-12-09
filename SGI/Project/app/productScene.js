import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export async function createProductScene(canvas, url) {
  const { scene: model } = await new GLTFLoader().loadAsync(url);
  const bounds = new THREE.Box3().setFromObject(model);
  if (bounds.isEmpty()) throw new Error('The model has no renderable bounds.');
  const sphere = bounds.getBoundingSphere(new THREE.Sphere());
  const radius = Math.max(sphere.radius, 0.01);
  const scene = new THREE.Scene();
  scene.add(model, new THREE.HemisphereLight(0xffffff, 0x808080, 2));
  const keyLight = new THREE.DirectionalLight(0xffffff, 2);
  keyLight.position.copy(sphere.center).addScaledVector(new THREE.Vector3(1, 2, 1), radius);
  scene.add(keyLight, keyLight.target);
  keyLight.target.position.copy(sphere.center);

  const camera = new THREE.PerspectiveCamera(40, 1, radius / 100, radius * 100);
  camera.position.copy(sphere.center).addScaledVector(new THREE.Vector3(1, 0.5, 1).normalize(), radius * 3.5);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(sphere.center);
  controls.enablePan = false;
  controls.minDistance = radius * 1.1;
  controls.maxDistance = radius * 10;
  controls.update();

  const render = () => renderer.render(scene, camera);
  controls.addEventListener('change', render);
  new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    render();
  }).observe(canvas);

  return canvas;
}
