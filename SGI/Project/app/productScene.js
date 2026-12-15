
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { gsap } from 'gsap';
import { accentMaterials } from './variables.js';

const DRACO_DECODER = 'https://cdn.jsdelivr.net/npm/three@0.186.0/examples/jsm/libs/draco/gltf/';
const CAMERA_POLAR = THREE.MathUtils.degToRad(77); // ângulo fixo: a rotação é só horizontal
const KEY_STEP = THREE.MathUtils.degToRad(15);
const RESUME_DELAY = 4000; // ms até a rotação automática voltar depois de o cliente rodar

const loader = new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath(DRACO_DECODER));
const gltfCache = new Map();   // url -> Promise<gltf>
const prepared = new WeakMap(); // gltf -> modelo preparado

export function preloadModel(url) {
  if (!gltfCache.has(url)) gltfCache.set(url, loader.loadAsync(url));
  return gltfCache.get(url);
}

export function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

function contactShadow() {
  const size = 128;
  const canvas = Object.assign(document.createElement('canvas'), { width: size, height: size });
  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(0,0,0,0.38)');
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.renderOrder = -1;
  return mesh;
}

function prepare(gltf) {
  if (prepared.has(gltf)) return prepared.get(gltf);
  const root = gltf.scene;
  const mixer = new THREE.AnimationMixer(root);
  const actions = gltf.animations.map(clip => {
    const action = mixer.clipAction(clip);
    action.setLoop(THREE.LoopOnce, 1);
    action.clampWhenFinished = true;
    action.play();
    action.paused = true; // o tempo é controlado à mão (scrubbing)
    return action;
  });
  const duration = Math.max(0, ...gltf.animations.map(clip => clip.duration));
  mixer.update(0);

  // Pousa a trotinete no chão (y = 0) e centra-a, com base na pose aberta.
  const box = new THREE.Box3().setFromObject(root);
  const center = box.getCenter(new THREE.Vector3());
  root.position.x -= center.x;
  root.position.z -= center.z;
  root.position.y -= box.min.y;
  root.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(root);

  // O guiador define a "frente": a câmara começa do lado em que ele fica à esquerda,
  // tal como na imagem lateral do carrossel (assim a passagem imagem → 3D é suave).
  const handlebar = root.getObjectByName('Guiador') ?? root.getObjectByName('Coluna_do_guiador');
  const handlebarX = handlebar ? handlebar.getWorldPosition(new THREE.Vector3()).x : -1;

  const accent = [];
  root.traverse(object => {
    if (!object.isMesh) return;
    [object.material].flat().forEach(material => {
      const base = material.name.split('.')[0];
      if (accentMaterials.includes(base) && !accent.includes(material)) {
        material.userData.originalColor = material.color.clone();
        accent.push(material);
      }
    });
  });

  const model = { root, mixer, actions, duration, bounds, startAzimuth: handlebarX > 0 ? Math.PI : 0, accent };
  prepared.set(gltf, model);
  return model;
}

export function createScooterViewer(canvas, { autoRotate = true, autoRotateSpeed = 1.6, foldSpeed = 1, reducedMotion = false, onInteract, onFoldChange } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f94, 0.9));
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
  keyLight.position.set(2, 3, 2);
  scene.add(keyLight);
  const shadow = contactShadow();
  scene.add(shadow);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 50);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.enableZoom = false; // a roda do rato continua a fazer scroll à página
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.rotateSpeed = 0.7;
  controls.minPolarAngle = controls.maxPolarAngle = CAMERA_POLAR;
  // A rotação lenta e a animação de dobragem são a demonstração do produto pedida pelo cliente,
  // por isso correm mesmo com "reduzir movimento" ativo no sistema (o cliente pode parar a rotação a arrastar).
  const rotating = autoRotate;
  controls.autoRotate = rotating;
  controls.autoRotateSpeed = autoRotateSpeed;
  // O OrbitControls põe touch-action: none; com pan-y o scroll vertical no telemóvel continua a funcionar.
  canvas.style.touchAction = 'pan-y';

  let current = null;
  let folded = false;
  let foldTween = null;
  let resumeTimer = 0;
  const fold = { progress: 0 };

  function interacted() {
    controls.autoRotate = false;
    clearTimeout(resumeTimer);
    onInteract?.();
  }
  function scheduleResume() {
    clearTimeout(resumeTimer);
    if (rotating) resumeTimer = setTimeout(() => { controls.autoRotate = true; }, RESUME_DELAY);
  }
  controls.addEventListener('start', interacted);
  controls.addEventListener('end', scheduleResume);

  // Acessibilidade: setas do teclado rodam o modelo quando o canvas tem foco.
  canvas.tabIndex = 0;
  canvas.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    interacted();
    const offset = camera.position.clone().sub(controls.target);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), event.key === 'ArrowLeft' ? -KEY_STEP : KEY_STEP);
    camera.position.copy(controls.target).add(offset);
    scheduleResume();
  });

  function applyFold() {
    if (!current) return;
    const time = fold.progress * current.duration;
    current.actions.forEach(action => { action.time = time; });
    current.mixer.update(0);
  }

  function frame(keepAngle = false) {
    const { bounds } = current;
    const offset = camera.position.clone().sub(controls.target);
    const startAzimuth = keepAngle && offset.lengthSq() > 0 ? Math.atan2(offset.x, offset.z) : current.startAzimuth;
    const size = bounds.getSize(new THREE.Vector3());
    const vertical = THREE.MathUtils.degToRad(camera.fov) / 2;
    const horizontal = Math.atan(Math.tan(vertical) * camera.aspect);
    // Enquadra pela caixa (a maior largura possível ao rodar é a diagonal em planta),
    // para a trotinete ocupar o palco como a imagem lateral.
    const halfWidth = Math.hypot(size.x, size.z) / 2;
    const halfHeight = size.y / 2;
    const distance = (Math.max(halfWidth / Math.tan(horizontal), halfHeight / Math.tan(vertical)) + size.z / 2) * 1.06;
    controls.target.set(0, size.y * 0.47, 0);
    camera.position.setFromSpherical(new THREE.Spherical(distance, CAMERA_POLAR, startAzimuth)).add(controls.target);
    camera.near = distance / 50;
    camera.far = distance * 10;
    camera.updateProjectionMatrix();
    shadow.scale.set(size.x * 1.25, Math.max(size.z, size.x * 0.3) * 1.6, 1);
    controls.update();
  }

  // Zoom: em vez de aproximar a câmara (o que mudaria a perspetiva), mostra só uma janela do
  // enquadramento com setViewOffset. level = ampliação; (cx, cy) = centro da janela, de 0 a 1.
  const view = { level: 1, cx: 0.5, cy: 0.5 };
  function applyView() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    if (view.level <= 1.0001) {
      camera.clearViewOffset();
      return;
    }
    const w = width / view.level;
    const h = height / view.level;
    camera.setViewOffset(width, height, view.cx * width - w / 2, view.cy * height - h / 2, w, h);
  }
  function setView(level, cx, cy) {
    Object.assign(view, { level, cx, cy });
    applyView();
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    if (current) frame(true);
    applyView();
  }
  new ResizeObserver(resize).observe(canvas);

  // Só desenha enquanto o canvas está visível (poupança de bateria/CPU).
  let visible = true;
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    renderer.setAnimationLoop(visible ? tick : null);
  }).observe(canvas);
  function tick() {
    controls.update();
    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(tick);

  let showRequest = 0;
  async function show(url) {
    const request = ++showRequest;
    const gltf = await preloadModel(url);
    if (request !== showRequest) return null; // o cliente já mudou de trotinete entretanto
    const model = prepare(gltf);
    if (current && current !== model) scene.remove(current.root);
    current = model;
    scene.add(model.root);
    setFolded(false, { instant: true });
    resize();
    frame();
    controls.autoRotate = rotating;
    renderer.render(scene, camera);
    return model;
  }

  function setFolded(next, { instant = false } = {}) {
    folded = next;
    foldTween?.kill();
    const target = next ? 1 : 0;
    const distance = Math.abs(target - fold.progress);
    onFoldChange?.(folded);
    if (instant || distance === 0) {
      fold.progress = target;
      applyFold();
      return Promise.resolve(folded);
    }
    return new Promise(resolve => {
      foldTween = gsap.to(fold, {
        progress: target,
        // Tempo real do clip do Blender (em segundos); inverter a meio demora só o que falta.
        duration: (current.duration / foldSpeed) * distance,
        ease: 'none', // as curvas de aceleração já vêm dos keyframes do Blender
        onUpdate: applyFold,
        onComplete: () => resolve(folded),
      });
    });
  }

  function setAccent(hex) {
    current?.accent.forEach(material => {
      if (hex) material.color.set(hex);
      else material.color.copy(material.userData.originalColor);
    });
  }

  return {
    canvas,
    show,
    setFolded,
    toggleFold: () => setFolded(!folded),
    isFolded: () => folded,
    setAccent,
    setView,
    get visible() { return visible; },
  };
}
