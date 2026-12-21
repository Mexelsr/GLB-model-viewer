import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TransformControls } from 'three/addons/controls/TransformControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// ---------------------------------------------------------------------------
// Theme definitions synchronized with style.css
// ---------------------------------------------------------------------------
const THEMES = {
  'light-gray': {
    label: 'Light',
    bg: 0xeef1f5,
    fog: 0xeef1f5,
    gridMain: 0xbac4d4,
    gridSub: 0xd5dce6,
    shadowOpacity: 0.14,
    envIntensity: 0.85,
    hemiSky: 0xffffff,
    hemiGround: 0xd4dae3,
    hemiIntensity: 0.85,
    keyIntensity: 2.0,
    rimIntensity: 0.65,
  },
  'dark-studio': {
    label: 'Dark',
    bg: 0x0b0c0f,
    fog: 0x0b0c0f,
    gridMain: 0x2e3440,
    gridSub: 0x1b1e26,
    shadowOpacity: 0.42,
    envIntensity: 0.72,
    hemiSky: 0xcbd5e1,
    hemiGround: 0x111318,
    hemiIntensity: 0.45,
    keyIntensity: 2.1,
    rimIntensity: 0.9,
  },
  charcoal: {
    label: 'Charcoal',
    bg: 0x22262e,
    fog: 0x22262e,
    gridMain: 0x414959,
    gridSub: 0x2d323d,
    shadowOpacity: 0.34,
    envIntensity: 0.78,
    hemiSky: 0xe2e8f0,
    hemiGround: 0x1f242d,
    hemiIntensity: 0.55,
    keyIntensity: 2.0,
    rimIntensity: 0.85,
  },
  'deep-navy': {
    label: 'Navy',
    bg: 0x0b152a,
    fog: 0x0b152a,
    gridMain: 0x264073,
    gridSub: 0x142648,
    shadowOpacity: 0.45,
    envIntensity: 0.75,
    hemiSky: 0xbfdbfe,
    hemiGround: 0x091326,
    hemiIntensity: 0.5,
    keyIntensity: 2.1,
    rimIntensity: 1.0,
  },
};

const CUSTOM_CLIP_NAME = 'Custom Pose';
const CUSTOM_CLIP_DURATION = 4.0;
const DEFAULT_EXPOSURE = 1.1;
const DEFAULT_ROTATE_SPEED = 1.5;
const KEY_MATCH_EPS = 0.08;
const MAX_HISTORY = 40;
const MOBILE_BREAKPOINT = 768;

const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

// ---------------------------------------------------------------------------
// DOM References
// ---------------------------------------------------------------------------
const $ = (id) => document.getElementById(id);

const dom = {
  srAnnouncer: $('sr-announcer'),
  dropOverlay: $('drop-overlay'),
  drawerBackdrop: $('drawer-backdrop'),
  toggleModelsBtn: $('toggle-models-btn'),
  closeModelsBtn: $('close-models-btn'),
  restoreModelsBtn: $('restore-models-btn'),
  modelsPanel: $('models-panel'),
  toggleStudioBtn: $('toggle-studio-btn'),
  closeStudioBtn: $('close-studio-btn'),
  studioPanel: $('studio-panel'),
  searchForm: $('header-search-form'),
  searchInput: $('header-search-input'),
  clearSearchBtn: $('clear-search-btn'),
  fileInput: $('file-input'),
  textureInput: $('texture-input'),
  uploadBtn: $('upload-btn'),
  panelUploadBtn: $('panel-upload-btn'),
  undoBtn: $('undo-btn'),
  redoBtn: $('redo-btn'),
  shortcutsBtn: $('shortcuts-btn'),
  inlineShortcutsBtn: $('inline-shortcuts-btn'),
  shortcutsModal: $('shortcuts-modal'),
  closeShortcutsBtn: $('close-shortcuts-btn'),
  headerFitBtn: $('header-fit-btn'),
  headerExportBtn: $('header-export-btn'),
  sidebarExportBtn: $('sidebar-export-btn'),
  sidebarKeyframeBtn: $('sidebar-keyframe-btn'),
  sidebarResetPoseBtn: $('sidebar-reset-pose-btn'),
  modelCountBadge: $('model-count-badge'),
  modelsList: $('models-list'),
  headerActiveName: $('header-active-name'),
  headerStatsPill: $('header-stats-pill'),
  headerTrisBadge: $('header-tris-badge'),
  tabWireframeBtn: $('tab-wireframe-btn'),
  tabVertexColorsBtn: $('tab-vertex-colors-btn'),
  tabAutoRotateBtn: $('tab-autorotate-btn'),
  tabGridBtn: $('tab-grid-btn'),
  inspectorBadge: $('inspector-badge'),
  viewportContainer: $('viewport-container'),
  canvas: $('three-canvas'),
  webglFallback: $('webgl-fallback'),
  webglFallbackMsg: $('webgl-fallback-msg'),
  webglReloadBtn: $('webgl-reload-btn'),
  posingToolbar: $('posing-toolbar'),
  posingTargetLabel: $('posing-target-label'),
  poseSpaceBtn: $('pose-space-btn'),
  poseKeyframeBtn: $('pose-keyframe-btn'),
  poseResetBtn: $('pose-reset-btn'),
  poseDoneBtn: $('pose-done-btn'),
  viewportHint: $('viewport-hint'),
  animBar: $('animation-bar'),
  animPlayBtn: $('anim-play-btn'),
  iconPause: $('icon-pause'),
  iconPlay: $('icon-play'),
  animClipSelect: $('anim-clip-select'),
  animScrubber: $('anim-scrubber'),
  animTimecode: $('anim-timecode'),
  bgLabel: $('bg-label'),
  autoRotateToggle: $('auto-rotate-toggle'),
  rotateSpeedSlider: $('rotate-speed-slider'),
  rotateSpeedVal: $('rotate-speed-val'),
  wireframeToggle: $('wireframe-toggle'),
  vertexColorsToggle: $('vertex-colors-toggle'),
  gridToggle: $('grid-toggle'),
  exposureSlider: $('exposure-slider'),
  exposureVal: $('exposure-val'),
  resetExposureBtn: $('reset-exposure-btn'),
  textureStatusBadge: $('texture-status-badge'),
  materialsList: $('materials-list'),
  infoMeshes: $('info-meshes'),
  infoMaterials: $('info-materials'),
  infoTriangles: $('info-triangles'),
  infoVertices: $('info-vertices'),
  infoName: $('info-name'),
  infoSize: $('info-size'),
  infoDimensions: $('info-dimensions'),
  loadingPill: $('loading-pill'),
  loadingText: $('loading-text'),
  toastContainer: $('toast-container'),
};

// ---------------------------------------------------------------------------
// Application State
// ---------------------------------------------------------------------------
const state = {
  theme: 'light-gray',
  autoRotate: !prefersReducedMotion,
  rotateSpeed: DEFAULT_ROTATE_SPEED,
  wireframe: false,
  vertexColors: true,
  showGrid: true,
  exposure: DEFAULT_EXPOSURE,
  activeView: 'iso',
  searchQuery: '',
  models: [],
  activeModelId: null,
  selectedObject: null,
  skeletonHelper: null,
  gizmoSpace: 'local',
  gizmoMode: 'rotate',
  isPlaying: !prefersReducedMotion,
  playbackSpeed: 1,
  isScrubbing: false,
  pendingTextureMaterial: null,
  nextModelSeq: 1,
  history: [],
  redoStack: [],
  dragStartTransform: null,
  lastModalTrigger: null,
  contextLost: false,
};

// Reference count for blob URLs shared across multi-file drops
const blobRefCounts = new Map();

function retainBlobUrls(urls) {
  urls.forEach((url) => {
    blobRefCounts.set(url, (blobRefCounts.get(url) || 0) + 1);
  });
}

function releaseBlobUrls(urls) {
  urls.forEach((url) => {
    const next = (blobRefCounts.get(url) || 0) - 1;
    if (next <= 0) {
      blobRefCounts.delete(url);
      URL.revokeObjectURL(url);
    } else {
      blobRefCounts.set(url, next);
    }
  });
}

// ---------------------------------------------------------------------------
// Three.js Setup with WebGL Fallback Safety
// ---------------------------------------------------------------------------
let renderer;
try {
  renderer = new THREE.WebGLRenderer({
    canvas: dom.canvas,
    antialias: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  });
} catch (err) {
  console.error('WebGL initialization failed:', err);
  showWebGLFallback('WebGL could not be initialized on this device or browser.');
}

function showWebGLFallback(message) {
  state.contextLost = true;
  if (dom.webglFallbackMsg && message) dom.webglFallbackMsg.textContent = message;
  dom.webglFallback?.classList.remove('hidden');
}

function hideWebGLFallback() {
  state.contextLost = false;
  dom.webglFallback?.classList.add('hidden');
}

dom.webglReloadBtn?.addEventListener('click', () => window.location.reload());

dom.canvas?.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  showWebGLFallback('The graphics context was interrupted. Waiting to restore or reload the viewport.');
  announce('3D viewport graphics context lost.');
});

dom.canvas?.addEventListener('webglcontextrestored', () => {
  hideWebGLFallback();
  resizeViewport();
  announce('3D viewport restored.');
});

if (renderer) {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = state.exposure;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
}

const scene = new THREE.Scene();
scene.background = new THREE.Color(THEMES[state.theme].bg);
scene.fog = new THREE.Fog(THEMES[state.theme].fog, 14, 42);

const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 150);
camera.position.set(3.2, 2.2, 3.8);

if (renderer) {
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = THEMES[state.theme].envIntensity;
  roomEnv.dispose();
  pmremGenerator.dispose();
}

const hemiLight = new THREE.HemisphereLight(0xffffff, 0xd4dae3, 0.85);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
keyLight.position.set(5, 8, 6);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 0.5;
keyLight.shadow.camera.far = 30;
const shadowBound = 4.5;
keyLight.shadow.camera.left = -shadowBound;
keyLight.shadow.camera.right = shadowBound;
keyLight.shadow.camera.top = shadowBound;
keyLight.shadow.camera.bottom = -shadowBound;
keyLight.shadow.bias = -0.0005;
keyLight.shadow.normalBias = 0.025;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xdbeafe, 0.65);
rimLight.position.set(-5, 4, -6);
scene.add(rimLight);

const floorGeo = new THREE.PlaneGeometry(60, 60);
const floorMat = new THREE.ShadowMaterial({ opacity: THEMES[state.theme].shadowOpacity });
const floorMesh = new THREE.Mesh(floorGeo, floorMat);
floorMesh.rotation.x = -Math.PI / 2;
floorMesh.position.y = -0.002;
floorMesh.receiveShadow = true;
scene.add(floorMesh);

let gridHelper = createGrid(THEMES[state.theme].gridMain, THEMES[state.theme].gridSub);
scene.add(gridHelper);

function createGrid(mainColor, subColor) {
  const helper = new THREE.GridHelper(16, 16, mainColor, subColor);
  helper.position.y = 0;
  const mats = Array.isArray(helper.material) ? helper.material : [helper.material];
  mats.forEach((m) => {
    m.transparent = true;
    m.opacity = 0.65;
    m.depthWrite = false;
  });
  return helper;
}

const orbitControls = new OrbitControls(camera, dom.canvas);
orbitControls.enableDamping = !prefersReducedMotion;
orbitControls.dampingFactor = 0.07;
orbitControls.autoRotate = state.autoRotate;
orbitControls.autoRotateSpeed = state.rotateSpeed;
orbitControls.minDistance = 0.35;
orbitControls.maxDistance = 30;
orbitControls.maxPolarAngle = Math.PI * 0.495;
orbitControls.target.set(0, 0.9, 0);

const transformControls = new TransformControls(camera, dom.canvas);
transformControls.setMode(state.gizmoMode);
transformControls.setSpace(state.gizmoSpace);
transformControls.setSize(0.75);
const transformHelper = typeof transformControls.getHelper === 'function'
  ? transformControls.getHelper()
  : transformControls;
scene.add(transformHelper);

transformControls.addEventListener('dragging-changed', (e) => {
  orbitControls.enabled = !e.value;
  dom.canvas.classList.toggle('is-posing', e.value);

  const obj = state.selectedObject;
  const model = getActiveModel();
  if (e.value && obj && model) {
    state.dragStartTransform = cloneTransform(obj);
    setInspectorBadge(`Posing ${getObjectLabel(obj)}`, true);
  } else if (!e.value && obj && model && state.dragStartTransform) {
    const endTransform = cloneTransform(obj);
    if (!transformsEqual(state.dragStartTransform, endTransform)) {
      pushHistory({
        type: 'transform',
        modelId: model.id,
        objectName: obj.name,
        before: state.dragStartTransform,
        after: endTransform,
      });
    }
    state.dragStartTransform = null;
    setInspectorBadge(`Selected: ${getObjectLabel(obj)}`, true);
  }
});

orbitControls.addEventListener('start', () => {
  if (!transformControls.dragging) {
    dom.canvas.classList.add('is-orbiting');
    setActiveViewPreset(null);
  }
});

orbitControls.addEventListener('end', () => {
  dom.canvas.classList.remove('is-orbiting');
});

const gltfLoader = new GLTFLoader();
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
gltfLoader.setDRACOLoader(dracoLoader);

const gltfExporter = new GLTFExporter();
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
const clock = new THREE.Clock();

let cameraTween = null;

// ---------------------------------------------------------------------------
// Utility & Accessibility Helpers
// ---------------------------------------------------------------------------
function formatNumber(n) {
  return Number(n || 0).toLocaleString('en-US');
}

function formatBytes(bytes) {
  if (bytes == null) return 'Procedural';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatTime(s) {
  return `${Math.max(0, s || 0).toFixed(1)}s`;
}

function getObjectLabel(obj) {
  if (!obj) return 'Part';
  return (obj.name || obj.type || 'Part').replace(/_/g, ' ');
}

function getActiveModel() {
  return state.models.find((m) => m.id === state.activeModelId) || null;
}

function cloneTransform(obj) {
  return {
    pos: [obj.position.x, obj.position.y, obj.position.z],
    quat: [obj.quaternion.x, obj.quaternion.y, obj.quaternion.z, obj.quaternion.w],
    scale: [obj.scale.x, obj.scale.y, obj.scale.z],
  };
}

function applyTransform(obj, t) {
  obj.position.set(t.pos[0], t.pos[1], t.pos[2]);
  obj.quaternion.set(t.quat[0], t.quat[1], t.quat[2], t.quat[3]);
  obj.scale.set(t.scale[0], t.scale[1], t.scale[2]);
  obj.updateMatrixWorld(true);
}

function transformsEqual(a, b, eps = 1e-4) {
  for (let i = 0; i < 3; i++) {
    if (Math.abs(a.pos[i] - b.pos[i]) > eps) return false;
    if (Math.abs(a.scale[i] - b.scale[i]) > eps) return false;
  }
  for (let i = 0; i < 4; i++) {
    if (Math.abs(a.quat[i] - b.quat[i]) > eps) return false;
  }
  return true;
}

function cloneKeyframesMap(map) {
  const copy = new Map();
  map.forEach((list, key) => {
    copy.set(
      key,
      list.map((kf) => ({
        time: kf.time,
        pos: [...kf.pos],
        quat: [...kf.quat],
        scale: [...kf.scale],
      }))
    );
  });
  return copy;
}

function announce(message) {
  if (!dom.srAnnouncer) return;
  dom.srAnnouncer.textContent = '';
  requestAnimationFrame(() => {
    dom.srAnnouncer.textContent = message;
  });
}

function showLoading(text = 'Loading 3D asset...') {
  if (dom.loadingText) dom.loadingText.textContent = text;
  dom.loadingPill?.classList.remove('hidden');
  dom.loadingPill?.classList.add('inline-flex');
}

function hideLoading() {
  dom.loadingPill?.classList.add('hidden');
  dom.loadingPill?.classList.remove('inline-flex');
}

function showToast(message, type = 'info', action = null) {
  if (!dom.toastContainer) return;
  const toast = document.createElement('div');
  const statusLabel = type === 'error' ? 'Error' : type === 'success' ? 'Done' : '';
  const colorVar =
    type === 'error'
      ? 'text-[var(--ui-danger)]'
      : type === 'success'
        ? 'text-[var(--ui-success)]'
        : 'text-[var(--ui-accent)]';

  toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
  toast.className = 'pointer-events-auto flex items-center justify-between gap-3 rounded-lg border border-[var(--ui-border)] bg-[var(--ui-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--ui-text)] shadow-xl transition-all duration-150';

  const body = document.createElement('div');
  body.className = 'min-w-0 leading-snug';
  if (statusLabel) {
    const prefix = document.createElement('span');
    prefix.className = `font-semibold mr-1.5 ${colorVar}`;
    prefix.textContent = `${statusLabel}:`;
    body.appendChild(prefix);
  }
  body.appendChild(document.createTextNode(message));
  toast.appendChild(body);

  let dismissed = false;
  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(6px)';
    setTimeout(() => toast.remove(), 180);
  };

  if (action && typeof action.onClick === 'function') {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'shrink-0 rounded-md px-2 py-1 text-[11.5px] font-semibold text-[var(--ui-accent)] hover:bg-[var(--ui-accent-soft)] transition whitespace-nowrap';
    btn.textContent = action.label;
    btn.addEventListener('click', () => {
      action.onClick();
      dismiss();
    });
    toast.appendChild(btn);
  }

  dom.toastContainer.appendChild(toast);
  announce(statusLabel ? `${statusLabel}: ${message}` : message);

  const timeout = action ? 5500 : 3200;
  setTimeout(dismiss, timeout);
}

function setInspectorBadge(label, isPosing = false) {
  if (!dom.inspectorBadge) return;
  dom.inspectorBadge.textContent = label;
  dom.inspectorBadge.classList.toggle('posing-badge', isPosing);
}

function setSwitch(el, checked) {
  if (!el) return;
  el.setAttribute('aria-checked', checked ? 'true' : 'false');
}

function setChip(el, active) {
  if (!el) return;
  el.setAttribute('data-active', active ? 'true' : 'false');
  el.setAttribute('aria-pressed', active ? 'true' : 'false');
}

function sanitizeFileName(name) {
  return (name || 'model')
    .replace(/\.(glb|gltf)$/i, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'model';
}

// ---------------------------------------------------------------------------
// Undo / Redo History
// ---------------------------------------------------------------------------
function updateUndoRedoButtons() {
  if (dom.undoBtn) dom.undoBtn.disabled = state.history.length === 0;
  if (dom.redoBtn) dom.redoBtn.disabled = state.redoStack.length === 0;
}

function pushHistory(entry) {
  state.history.push(entry);
  if (state.history.length > MAX_HISTORY) state.history.shift();
  state.redoStack = [];
  updateUndoRedoButtons();
}

function applyHistoryEntry(entry, isUndo) {
  const model = state.models.find((m) => m.id === entry.modelId);
  if (!model) return false;

  if (model.id !== state.activeModelId) {
    setActiveModel(model.id, false);
  }

  if (entry.type === 'transform') {
    const obj = model.root.getObjectByName(entry.objectName);
    if (!obj) return false;
    applyTransform(obj, isUndo ? entry.before : entry.after);
    showToast(`${isUndo ? 'Undid' : 'Redid'} pose edit on ${getObjectLabel(obj)}`, 'info');
    return true;
  }

  if (entry.type === 'keyframes') {
    model.customKeyframes = cloneKeyframesMap(isUndo ? entry.before : entry.after);
    rebuildCustomClip(model);
    showToast(`${isUndo ? 'Undid' : 'Redid'} keyframe change`, 'info');
    return true;
  }

  return false;
}

function undo() {
  const entry = state.history.pop();
  if (!entry) return;
  if (applyHistoryEntry(entry, true)) {
    state.redoStack.push(entry);
  }
  updateUndoRedoButtons();
}

function redo() {
  const entry = state.redoStack.pop();
  if (!entry) return;
  if (applyHistoryEntry(entry, false)) {
    state.history.push(entry);
  }
  updateUndoRedoButtons();
}

// ---------------------------------------------------------------------------
// Studio Theme & Display Controls
// ---------------------------------------------------------------------------
function applyTheme(themeKey) {
  const theme = THEMES[themeKey] || THEMES['light-gray'];
  state.theme = themeKey in THEMES ? themeKey : 'light-gray';
  document.documentElement.setAttribute('data-theme', state.theme);
  if (dom.bgLabel) dom.bgLabel.textContent = theme.label;

  document.querySelectorAll('.bg-preset-btn').forEach((btn) => {
    const active = btn.dataset.bg === state.theme;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });

  scene.background = new THREE.Color(theme.bg);
  scene.fog.color.setHex(theme.fog);
  scene.environmentIntensity = theme.envIntensity;
  hemiLight.color.setHex(theme.hemiSky);
  hemiLight.groundColor.setHex(theme.hemiGround);
  hemiLight.intensity = theme.hemiIntensity;
  keyLight.intensity = theme.keyIntensity;
  rimLight.intensity = theme.rimIntensity;
  floorMat.opacity = theme.shadowOpacity;

  scene.remove(gridHelper);
  gridHelper.geometry.dispose();
  if (Array.isArray(gridHelper.material)) {
    gridHelper.material.forEach((m) => m.dispose());
  } else {
    gridHelper.material.dispose();
  }
  gridHelper = createGrid(theme.gridMain, theme.gridSub);
  gridHelper.visible = state.showGrid;
  scene.add(gridHelper);
}

function setWireframe(enabled) {
  state.wireframe = Boolean(enabled);
  setSwitch(dom.wireframeToggle, state.wireframe);
  setChip(dom.tabWireframeBtn, state.wireframe);
  state.models.forEach((model) => {
    model.materials.forEach((entry) => {
      if ('wireframe' in entry.material) {
        entry.material.wireframe = state.wireframe;
        entry.material.needsUpdate = true;
      }
    });
  });
}

function setVertexColors(enabled) {
  state.vertexColors = Boolean(enabled);
  setSwitch(dom.vertexColorsToggle, state.vertexColors);
  setChip(dom.tabVertexColorsBtn, state.vertexColors);
  state.models.forEach((model) => {
    model.root.traverse((obj) => {
      if (!obj.isMesh || !obj.geometry) return;
      if (!obj.geometry.getAttribute('color')) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((mat) => {
        if (!mat || !('vertexColors' in mat)) return;
        const orig = model.origVertexColors.get(mat.uuid) ?? true;
        mat.vertexColors = state.vertexColors && orig;
        mat.needsUpdate = true;
      });
    });
  });
}

function setAutoRotate(enabled) {
  state.autoRotate = Boolean(enabled);
  setSwitch(dom.autoRotateToggle, state.autoRotate);
  setChip(dom.tabAutoRotateBtn, state.autoRotate);
  orbitControls.autoRotate = state.autoRotate && !transformControls.dragging && !state.selectedObject;
}

function setRotateSpeed(speed) {
  state.rotateSpeed = Math.max(0.5, Math.min(6, Number(speed) || DEFAULT_ROTATE_SPEED));
  orbitControls.autoRotateSpeed = state.rotateSpeed;
  if (dom.rotateSpeedSlider) dom.rotateSpeedSlider.value = String(state.rotateSpeed);
  if (dom.rotateSpeedVal) dom.rotateSpeedVal.textContent = `${state.rotateSpeed.toFixed(1)}x`;
}

function setGridVisible(visible) {
  state.showGrid = Boolean(visible);
  setSwitch(dom.gridToggle, state.showGrid);
  setChip(dom.tabGridBtn, state.showGrid);
  gridHelper.visible = state.showGrid;
  floorMesh.visible = state.showGrid;
}

function setExposure(ev) {
  state.exposure = Math.max(0.2, Math.min(2.5, Number(ev) || DEFAULT_EXPOSURE));
  if (renderer) renderer.toneMappingExposure = state.exposure;
  if (dom.exposureSlider) dom.exposureSlider.value = String(state.exposure);
  if (dom.exposureVal) dom.exposureVal.textContent = `${state.exposure.toFixed(2)} EV`;
}

function setActiveViewPreset(viewKey) {
  state.activeView = viewKey;
  document.querySelectorAll('.camera-preset-btn').forEach((btn) => {
    btn.setAttribute('aria-pressed', btn.dataset.view === viewKey ? 'true' : 'false');
  });
}

// ---------------------------------------------------------------------------
// Procedural Default Showcase Asset
// ---------------------------------------------------------------------------
function buildShowcaseModel() {
  const root = new THREE.Group();
  root.name = 'Studio_Showcase_Core';

  const plinthMat = new THREE.MeshStandardMaterial({
    name: 'Anodized_Plinth',
    color: 0x334155,
    metalness: 0.72,
    roughness: 0.28,
  });

  const ringOuterMat = new THREE.MeshStandardMaterial({
    name: 'Brushed_Alloy_Ring',
    color: 0x94a3b8,
    metalness: 0.88,
    roughness: 0.22,
  });

  const ringInnerMat = new THREE.MeshStandardMaterial({
    name: 'Cobalt_Frame_Ring',
    color: 0x2563eb,
    metalness: 0.65,
    roughness: 0.24,
  });

  const coreMat = new THREE.MeshStandardMaterial({
    name: 'Prism_Core_Faceted',
    color: 0xffffff,
    metalness: 0.35,
    roughness: 0.2,
    vertexColors: true,
    flatShading: true,
  });

  const accentMat = new THREE.MeshStandardMaterial({
    name: 'Ceramic_Nodes',
    color: 0xe2e8f0,
    metalness: 0.15,
    roughness: 0.18,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.08, 0.14, 48), plinthMat);
  base.name = 'Base_Plinth';
  base.position.y = 0.07;
  root.add(base);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.72, 0.08, 36), ringOuterMat);
  collar.name = 'Base_Collar';
  collar.position.y = 0.18;
  root.add(collar);

  const rig = new THREE.Group();
  rig.name = 'Gyro_Assembly';
  rig.position.y = 1.28;
  root.add(rig);

  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.055, 24, 96), ringOuterMat);
  outerRing.name = 'Outer_Gimbal_Ring';
  outerRing.rotation.x = Math.PI * 0.15;
  rig.add(outerRing);

  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.045, 24, 84), ringInnerMat);
  innerRing.name = 'Inner_Gimbal_Ring';
  innerRing.rotation.y = Math.PI * 0.35;
  innerRing.rotation.x = -Math.PI * 0.2;
  rig.add(innerRing);

  const coreGeo = new THREE.IcosahedronGeometry(0.42, 1).toNonIndexed();
  const pos = coreGeo.getAttribute('position');
  const colors = new Float32Array(pos.count * 3);
  const cTop = new THREE.Color(0x60a5fa);
  const cMid = new THREE.Color(0x2563eb);
  const cBot = new THREE.Color(0x38bdf8);
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i += 3) {
    const cy = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
    const t = THREE.MathUtils.clamp((cy + 0.42) / 0.84, 0, 1);
    if (t > 0.5) {
      tmp.copy(cMid).lerp(cTop, (t - 0.5) * 2);
    } else {
      tmp.copy(cBot).lerp(cMid, t * 2);
    }
    for (let j = 0; j < 3; j++) {
      colors[(i + j) * 3] = tmp.r;
      colors[(i + j) * 3 + 1] = tmp.g;
      colors[(i + j) * 3 + 2] = tmp.b;
    }
  }
  coreGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  coreGeo.computeVertexNormals();
  const core = new THREE.Mesh(coreGeo, coreMat);
  core.name = 'Faceted_Core';
  rig.add(core);

  const nodeGeo = new THREE.SphereGeometry(0.085, 24, 16);
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2;
    const node = new THREE.Mesh(nodeGeo, accentMat);
    node.name = `Orbital_Node_${i + 1}`;
    node.position.set(Math.cos(angle) * 0.92, Math.sin(angle) * 0.92, 0);
    outerRing.add(node);
  }

  const times = [0, 1.5, 3.0, 4.5, 6.0];
  const quatFromEuler = (x, y, z) => {
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
    return [q.x, q.y, q.z, q.w];
  };

  const showcaseClip = new THREE.AnimationClip('Showcase Orbit', 6.0, [
    new THREE.QuaternionKeyframeTrack('Outer_Gimbal_Ring.quaternion', times, [
      ...quatFromEuler(Math.PI * 0.15, 0, 0),
      ...quatFromEuler(Math.PI * 0.15, Math.PI * 0.5, Math.PI * 0.5),
      ...quatFromEuler(Math.PI * 0.15, Math.PI, Math.PI),
      ...quatFromEuler(Math.PI * 0.15, Math.PI * 1.5, Math.PI * 1.5),
      ...quatFromEuler(Math.PI * 0.15, Math.PI * 2, Math.PI * 2),
    ]),
    new THREE.QuaternionKeyframeTrack('Inner_Gimbal_Ring.quaternion', times, [
      ...quatFromEuler(-Math.PI * 0.2, Math.PI * 0.35, 0),
      ...quatFromEuler(-Math.PI * 0.2 + Math.PI * 0.5, Math.PI * 0.35, Math.PI * 0.5),
      ...quatFromEuler(-Math.PI * 0.2 + Math.PI, Math.PI * 0.35, Math.PI),
      ...quatFromEuler(-Math.PI * 0.2 + Math.PI * 1.5, Math.PI * 0.35, Math.PI * 1.5),
      ...quatFromEuler(-Math.PI * 0.2 + Math.PI * 2, Math.PI * 0.35, Math.PI * 2),
    ]),
    new THREE.QuaternionKeyframeTrack('Faceted_Core.quaternion', times, [
      ...quatFromEuler(0, 0, 0),
      ...quatFromEuler(0.3, Math.PI * 0.5, 0),
      ...quatFromEuler(0, Math.PI, 0.3),
      ...quatFromEuler(-0.3, Math.PI * 1.5, 0),
      0, 0, 0, 1,
    ]),
    new THREE.VectorKeyframeTrack('Faceted_Core.position', times, [
      0, 0, 0,
      0, 0.06, 0,
      0, 0, 0,
      0, -0.06, 0,
      0, 0, 0,
    ]),
  ]);

  registerModel({
    name: 'Studio Showcase Core',
    fileSize: null,
    root,
    animations: [showcaseClip],
    objectUrls: [],
  });
}

// ---------------------------------------------------------------------------
// Model Registration, Normalization & Removal (with Undo)
// ---------------------------------------------------------------------------
function registerModel({ name, fileSize, root, animations = [], objectUrls = [] }) {
  const id = `model-${state.nextModelSeq++}`;
  retainBlobUrls(objectUrls);

  const usedNames = new Set();
  let autoIdx = 1;
  root.traverse((obj) => {
    if (obj.isMesh || obj.isBone || obj.isGroup) {
      if (!obj.name) {
        obj.name = `${obj.isBone ? 'Bone' : obj.isMesh ? 'Mesh' : 'Node'}_${autoIdx++}`;
      }
      if (usedNames.has(obj.name)) {
        let suffix = 2;
        while (usedNames.has(`${obj.name}_${suffix}`)) suffix++;
        obj.name = `${obj.name}_${suffix}`;
      }
      usedNames.add(obj.name);
    }
  });

  root.updateMatrixWorld(true);
  const rawBox = new THREE.Box3().setFromObject(root);
  const rawSize = new THREE.Vector3();
  if (!rawBox.isEmpty()) rawBox.getSize(rawSize);

  const wrapper = new THREE.Group();
  wrapper.name = `Wrapper_${sanitizeFileName(name)}`;
  wrapper.add(root);

  const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z, 0.0001);
  const normScale = 2.2 / maxDim;
  root.scale.multiplyScalar(normScale);
  root.updateMatrixWorld(true);

  const scaledBox = new THREE.Box3().setFromObject(root);
  const center = new THREE.Vector3();
  scaledBox.getCenter(center);
  root.position.x -= center.x;
  root.position.z -= center.z;
  root.position.y -= scaledBox.min.y;
  wrapper.updateMatrixWorld(true);

  let meshes = 0;
  let triangles = 0;
  let vertices = 0;
  const materialMap = new Map();
  const origVertexColors = new Map();
  const restTransforms = new Map();

  root.traverse((obj) => {
    if (obj.isMesh || obj.isBone) {
      restTransforms.set(obj.uuid, cloneTransform(obj));
    }
    if (!obj.isMesh) return;

    meshes += 1;
    obj.castShadow = true;
    obj.receiveShadow = true;

    const geo = obj.geometry;
    if (geo) {
      const posAttr = geo.getAttribute('position');
      if (posAttr) vertices += posAttr.count;
      if (geo.index) {
        triangles += Math.floor(geo.index.count / 3);
      } else if (posAttr) {
        triangles += Math.floor(posAttr.count / 3);
      }
    }

    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    const hasColorAttr = Boolean(geo?.getAttribute('color'));
    mats.forEach((mat) => {
      if (!mat) return;
      if (!origVertexColors.has(mat.uuid)) {
        origVertexColors.set(mat.uuid, Boolean(mat.vertexColors));
      }
      if ('vertexColors' in mat && hasColorAttr) {
        mat.vertexColors = state.vertexColors && origVertexColors.get(mat.uuid);
      }
      if ('wireframe' in mat) {
        mat.wireframe = state.wireframe;
      }
      if (!materialMap.has(mat.uuid)) {
        materialMap.set(mat.uuid, {
          uuid: mat.uuid,
          name: mat.name || `Material ${materialMap.size + 1}`,
          material: mat,
          meshName: obj.name,
        });
      }
    });
  });

  const mixer = new THREE.AnimationMixer(root);

  const model = {
    id,
    name,
    fileSize,
    wrapper,
    root,
    rawSize,
    stats: {
      meshes,
      materials: materialMap.size,
      triangles,
      vertices,
    },
    materials: Array.from(materialMap.values()),
    origVertexColors,
    restTransforms,
    mixer,
    animations: [...animations],
    activeAction: null,
    activeClipIndex: animations.length > 0 ? 0 : -1,
    customKeyframes: new Map(),
    objectUrls: [...objectUrls],
  };

  state.models.push(model);
  scene.add(wrapper);
  setActiveModel(id, true);
  return model;
}

function setActiveModel(id, fit = true) {
  const target = state.models.find((m) => m.id === id);
  if (!target) return;

  deselectObject();
  state.activeModelId = id;

  state.models.forEach((m) => {
    m.wrapper.visible = m.id === id;
  });

  if (dom.headerActiveName) dom.headerActiveName.textContent = target.name;
  if (dom.headerTrisBadge) dom.headerTrisBadge.textContent = `${formatNumber(target.stats.triangles)} tris`;
  if (dom.modelCountBadge) dom.modelCountBadge.textContent = String(state.models.length);
  dom.canvas?.setAttribute(
    'aria-label',
    `Interactive 3D viewport showing ${target.name} with ${formatNumber(target.stats.triangles)} triangles. Drag to orbit, scroll to zoom, click any part to pose.`
  );

  if (dom.infoMeshes) dom.infoMeshes.textContent = formatNumber(target.stats.meshes);
  if (dom.infoMaterials) dom.infoMaterials.textContent = formatNumber(target.stats.materials);
  if (dom.infoTriangles) dom.infoTriangles.textContent = formatNumber(target.stats.triangles);
  if (dom.infoVertices) dom.infoVertices.textContent = formatNumber(target.stats.vertices);
  if (dom.infoName) dom.infoName.textContent = target.name;
  if (dom.infoSize) dom.infoSize.textContent = formatBytes(target.fileSize);
  if (dom.infoDimensions) {
    const s = target.rawSize;
    dom.infoDimensions.textContent = `${s.x.toFixed(2)} × ${s.y.toFixed(2)} × ${s.z.toFixed(2)}`;
  }

  renderModelsList();
  renderMaterialsList();
  setupModelAnimations(target);
  setInspectorBadge('Ready', false);

  if (fit) fitCameraToModel(target, 'iso', false);
}

function disposeModel(model) {
  model.mixer.stopAllAction();
  releaseBlobUrls(model.objectUrls);
  model.root.traverse((obj) => {
    if (obj.isMesh) {
      obj.geometry?.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((mat) => {
        if (!mat) return;
        mat.map?.dispose?.();
        mat.dispose?.();
      });
    }
  });
}

function removeModel(id, event) {
  event?.stopPropagation();
  if (state.models.length <= 1) {
    showToast('Keep at least one model in the scene.', 'info');
    return;
  }

  const idx = state.models.findIndex((m) => m.id === id);
  if (idx === -1) return;
  const [removed] = state.models.splice(idx, 1);
  const wasActive = state.activeModelId === id;

  if (wasActive) deselectObject();
  scene.remove(removed.wrapper);
  removed.mixer.stopAllAction();

  if (wasActive) {
    const next = state.models[Math.min(idx, state.models.length - 1)];
    setActiveModel(next.id, true);
  } else {
    if (dom.modelCountBadge) dom.modelCountBadge.textContent = String(state.models.length);
    renderModelsList();
  }

  let restored = false;
  const finalizeTimer = setTimeout(() => {
    if (!restored) disposeModel(removed);
  }, 6500);

  showToast(`Removed ${removed.name}`, 'info', {
    label: 'Undo',
    onClick: () => {
      restored = true;
      clearTimeout(finalizeTimer);
      state.models.splice(Math.min(idx, state.models.length), 0, removed);
      scene.add(removed.wrapper);
      setActiveModel(removed.id, true);
    },
  });
}

// ---------------------------------------------------------------------------
// Camera Presets & Framing
// ---------------------------------------------------------------------------
function fitCameraToModel(model = getActiveModel(), view = 'iso', animate = true) {
  if (!model) return;
  setActiveViewPreset(view);
  model.wrapper.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model.wrapper);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const maxDim = Math.max(size.x, size.y, size.z, 0.5);
  const fovRad = THREE.MathUtils.degToRad(camera.fov);
  const dist = (maxDim / (2 * Math.tan(fovRad / 2))) * 1.55;

  const directions = {
    fit: new THREE.Vector3(0.75, 0.45, 0.95),
    front: new THREE.Vector3(0, 0.12, 1),
    right: new THREE.Vector3(1, 0.12, 0),
    top: new THREE.Vector3(0.001, 1, 0.08),
    iso: new THREE.Vector3(0.8, 0.52, 0.95),
  };

  const dir = (directions[view] || directions.iso).clone().normalize();
  const targetPos = center.clone().addScaledVector(dir, dist);
  const targetLook = center.clone();

  if (!animate || prefersReducedMotion) {
    camera.position.copy(targetPos);
    orbitControls.target.copy(targetLook);
    orbitControls.update();
    cameraTween = null;
    return;
  }

  cameraTween = {
    startPos: camera.position.clone(),
    endPos: targetPos,
    startTarget: orbitControls.target.clone(),
    endTarget: targetLook,
    elapsed: 0,
    duration: 0.4,
  };
}

// ---------------------------------------------------------------------------
// UI Rendering: Models List & Material Slots
// ---------------------------------------------------------------------------
function clearSearch() {
  state.searchQuery = '';
  if (dom.searchInput) dom.searchInput.value = '';
  dom.clearSearchBtn?.classList.add('hidden');
  dom.clearSearchBtn?.classList.remove('flex');
  renderModelsList();
  renderMaterialsList();
  dom.searchInput?.focus();
}

function renderEmptyFilterState(container, label) {
  const wrap = document.createElement('div');
  wrap.className = 'px-2 py-3 text-center space-y-1.5';
  const msg = document.createElement('p');
  msg.className = 'text-[11.5px] text-[var(--ui-muted)]';
  msg.textContent = label;
  wrap.appendChild(msg);

  if (state.searchQuery.trim()) {
    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'text-[11.5px] font-medium text-[var(--ui-accent)] hover:underline';
    clearBtn.textContent = 'Clear filter';
    clearBtn.addEventListener('click', clearSearch);
    wrap.appendChild(clearBtn);
  }
  container.appendChild(wrap);
}

function renderModelsList() {
  if (!dom.modelsList) return;
  const q = state.searchQuery.trim().toLowerCase();
  dom.modelsList.innerHTML = '';

  const filtered = state.models.filter((m) => !q || m.name.toLowerCase().includes(q));
  if (filtered.length === 0) {
    renderEmptyFilterState(dom.modelsList, 'No matching assets');
    return;
  }

  filtered.forEach((m) => {
    const isActive = m.id === state.activeModelId;
    const row = document.createElement('div');
    row.setAttribute('role', 'option');
    row.setAttribute('aria-selected', isActive ? 'true' : 'false');
    row.className = `group flex items-center justify-between gap-1 rounded-lg px-2 py-1.5 text-xs transition border ${
      isActive
        ? 'border-[var(--ui-accent)] bg-[var(--ui-accent-soft)] text-[var(--ui-heading)] font-medium'
        : 'border-transparent hover:bg-[var(--ui-hover)] text-[var(--ui-text)]'
    }`;

    const selectBtn = document.createElement('button');
    selectBtn.type = 'button';
    selectBtn.className = 'min-w-0 flex-1 text-left rounded px-1 py-0.5';
    const title = document.createElement('div');
    title.className = 'truncate';
    title.textContent = m.name;
    const meta = document.createElement('div');
    meta.className = 'font-mono tabular-nums text-[10.5px] text-[var(--ui-muted)]';
    meta.textContent = `${formatNumber(m.stats.triangles)} tris · ${m.stats.meshes} mesh`;
    selectBtn.appendChild(title);
    selectBtn.appendChild(meta);
    selectBtn.addEventListener('click', () => {
      setActiveModel(m.id, true);
      if (window.innerWidth < MOBILE_BREAKPOINT) closeMobileDrawers();
    });
    row.appendChild(selectBtn);

    if (state.models.length > 1) {
      const del = document.createElement('button');
      del.type = 'button';
      del.title = `Remove ${m.name}`;
      del.setAttribute('aria-label', `Remove ${m.name}`);
      del.className = 'flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-sm leading-none text-[var(--ui-muted)] opacity-75 hover:opacity-100 hover:bg-red-500/15 hover:text-[var(--ui-danger)] transition';
      del.textContent = '×';
      del.addEventListener('click', (e) => removeModel(m.id, e));
      row.appendChild(del);
    }

    dom.modelsList.appendChild(row);
  });
}

function renderMaterialsList() {
  if (!dom.materialsList) return;
  const model = getActiveModel();
  dom.materialsList.innerHTML = '';

  if (!model) {
    if (dom.textureStatusBadge) dom.textureStatusBadge.textContent = '0/0 textures';
    return;
  }

  const q = state.searchQuery.trim().toLowerCase();
  const texturedCount = model.materials.filter((entry) => Boolean(entry.material.map)).length;
  if (dom.textureStatusBadge) {
    dom.textureStatusBadge.textContent = `${texturedCount}/${model.materials.length} textures`;
  }

  const filtered = model.materials.filter(
    (entry) => !q || entry.name.toLowerCase().includes(q) || entry.meshName.toLowerCase().includes(q)
  );

  if (filtered.length === 0) {
    renderEmptyFilterState(
      dom.materialsList,
      model.materials.length ? 'No matching materials' : 'No materials found'
    );
    return;
  }

  filtered.forEach((entry) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-label', `Apply diffuse image texture to ${entry.name}`);
    btn.className = 'w-full flex items-center justify-between gap-2 rounded-lg border border-[var(--ui-divider)] bg-[var(--ui-subtle)] px-2.5 py-2 text-left hover:bg-[var(--ui-hover)] hover:border-[var(--ui-border)] transition';

    const left = document.createElement('div');
    left.className = 'flex items-center gap-2 min-w-0';

    const swatch = document.createElement('span');
    swatch.className = 'h-3.5 w-3.5 shrink-0 rounded border border-black/15';
    swatch.setAttribute('aria-hidden', 'true');
    const col = entry.material.color ? `#${entry.material.color.getHexString()}` : '#94a3b8';
    swatch.style.backgroundColor = col;

    const label = document.createElement('span');
    label.className = 'truncate text-[11.5px] font-medium text-[var(--ui-text)]';
    label.textContent = entry.name.replace(/_/g, ' ');

    left.appendChild(swatch);
    left.appendChild(label);

    const status = document.createElement('span');
    const hasTex = Boolean(entry.material.map);
    status.className = `shrink-0 text-[11px] font-medium ${
      hasTex ? 'text-[var(--ui-accent)]' : 'text-[var(--ui-muted)]'
    }`;
    status.textContent = hasTex ? 'Textured' : 'Add image';

    btn.appendChild(left);
    btn.appendChild(status);
    btn.addEventListener('click', () => {
      state.pendingTextureMaterial = entry;
      dom.textureInput.value = '';
      dom.textureInput.click();
    });

    dom.materialsList.appendChild(btn);
  });
}

function applyTextureFileToMaterial(file, entry) {
  const model = getActiveModel();
  if (!model || !file || !entry) return;
  const url = URL.createObjectURL(file);
  retainBlobUrls([url]);
  model.objectUrls.push(url);
  const loader = new THREE.TextureLoader();
  loader.load(
    url,
    (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.flipY = false;
      tex.needsUpdate = true;
      entry.material.map?.dispose?.();
      entry.material.map = tex;
      if (entry.material.color) entry.material.color.setHex(0xffffff);
      entry.material.needsUpdate = true;
      renderMaterialsList();
      showToast(`Applied ${file.name} to ${entry.name.replace(/_/g, ' ')}`, 'success');
    },
    undefined,
    () => showToast(`Could not read texture ${file.name}`, 'error')
  );
}

// ---------------------------------------------------------------------------
// File Loading (GLB / GLTF + .bin + External Textures)
// ---------------------------------------------------------------------------
async function handleFiles(fileList) {
  const files = Array.from(fileList || []);
  if (files.length === 0) return;

  const modelFiles = files.filter((f) => /\.(glb|gltf)$/i.test(f.name));
  const imageFiles = files.filter((f) => f.type.startsWith('image/') || /\.(png|jpe?g|webp|bmp)$/i.test(f.name));

  if (modelFiles.length === 0 && imageFiles.length > 0) {
    const active = getActiveModel();
    if (!active || active.materials.length === 0) {
      showToast('Load a 3D model before dropping textures.', 'info');
      return;
    }
    imageFiles.forEach((img, idx) => {
      const targetMat = active.materials[idx % active.materials.length];
      applyTextureFileToMaterial(img, targetMat);
    });
    return;
  }

  if (modelFiles.length === 0) {
    showToast('Unsupported file. Choose .glb, .gltf, or PNG/JPG texture files.', 'error');
    return;
  }

  const urlMap = new Map();
  const createdUrls = [];
  files.forEach((f) => {
    const u = URL.createObjectURL(f);
    createdUrls.push(u);
    urlMap.set(f.name.toLowerCase(), u);
    const stripped = f.name.replace(/^.*\//, '').toLowerCase();
    urlMap.set(stripped, u);
  });

  const manager = new THREE.LoadingManager();
  manager.setURLModifier((requestedUrl) => {
    if (requestedUrl.startsWith('blob:') || requestedUrl.startsWith('data:')) {
      return requestedUrl;
    }
    const clean = decodeURIComponent(requestedUrl.split('?')[0].split('/').pop() || '').toLowerCase();
    return urlMap.get(clean) || requestedUrl;
  });

  const loader = new GLTFLoader(manager);
  loader.setDRACOLoader(dracoLoader);

  for (const modelFile of modelFiles) {
    showLoading(`Loading ${modelFile.name}...`);
    try {
      const modelUrl = urlMap.get(modelFile.name.toLowerCase());
      const gltf = await loader.loadAsync(modelUrl);
      const cleanTitle = modelFile.name.replace(/\.(glb|gltf)$/i, '');
      registerModel({
        name: cleanTitle,
        fileSize: modelFile.size,
        root: gltf.scene || gltf.scenes[0],
        animations: gltf.animations || [],
        objectUrls: createdUrls,
      });
      showToast(`Loaded ${modelFile.name}`, 'success');
    } catch (err) {
      console.error('Failed to load model:', err);
      showToast(`Could not parse ${modelFile.name}. Check that any companion .bin or texture files are included.`, 'error');
    } finally {
      hideLoading();
    }
  }
}

// ---------------------------------------------------------------------------
// Animation Timeline & Playback
// ---------------------------------------------------------------------------
function setupModelAnimations(model) {
  if (!model || !dom.animBar || !dom.animClipSelect) return;

  model.mixer.stopAllAction();
  model.activeAction = null;

  const clips = model.animations;
  dom.animClipSelect.innerHTML = '';

  if (clips.length === 0) {
    dom.animBar.classList.add('hidden');
    updateKeyframeTrackVisuals(model);
    return;
  }

  dom.animBar.classList.remove('hidden');
  clips.forEach((clip, idx) => {
    const opt = document.createElement('option');
    opt.value = String(idx);
    opt.textContent = clip.name || `Clip ${idx + 1}`;
    dom.animClipSelect.appendChild(opt);
  });

  const index = Math.max(0, Math.min(model.activeClipIndex, clips.length - 1));
  model.activeClipIndex = index;
  dom.animClipSelect.value = String(index);
  playClipAtIndex(model, index);
  updateKeyframeTrackVisuals(model);
}

function playClipAtIndex(model, index) {
  if (!model || index < 0 || index >= model.animations.length) return;
  model.mixer.stopAllAction();
  const clip = model.animations[index];
  const action = model.mixer.clipAction(clip);
  action.reset();
  action.setEffectiveTimeScale(state.playbackSpeed);
  action.paused = !state.isPlaying;
  action.play();
  model.activeAction = action;
  model.activeClipIndex = index;

  if (dom.animScrubber) {
    dom.animScrubber.max = String(Math.max(clip.duration, 0.01));
    dom.animScrubber.value = '0';
  }
  updateTimecodeDisplay(0, clip.duration);
  syncPlayIcons();
}

function syncPlayIcons() {
  if (!dom.iconPlay || !dom.iconPause) return;
  dom.iconPause.classList.toggle('hidden', !state.isPlaying);
  dom.iconPlay.classList.toggle('hidden', state.isPlaying);
  dom.animPlayBtn?.setAttribute('aria-label', state.isPlaying ? 'Pause animation' : 'Play animation');
}

function togglePlayPause() {
  const model = getActiveModel();
  if (!model || !model.activeAction) return;
  state.isPlaying = !state.isPlaying;
  model.activeAction.paused = !state.isPlaying;
  syncPlayIcons();
}

function setPlaybackSpeed(speed) {
  state.playbackSpeed = Number(speed) || 1;
  const model = getActiveModel();
  if (model?.activeAction) {
    model.activeAction.setEffectiveTimeScale(state.playbackSpeed);
  }
  document.querySelectorAll('.anim-speed-btn').forEach((btn) => {
    const active = Number(btn.dataset.speed) === state.playbackSpeed;
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    btn.classList.toggle('bg-[var(--ui-accent)]', active);
    btn.classList.toggle('text-[var(--ui-btn-text)]', active);
    btn.classList.toggle('font-semibold', active);
    btn.classList.toggle('text-[var(--ui-muted)]', !active);
  });
}

function updateTimecodeDisplay(current, duration) {
  if (!dom.animTimecode) return;
  dom.animTimecode.textContent = `${formatTime(current)} / ${formatTime(duration)}`;
}

// ---------------------------------------------------------------------------
// Interactive Mesh & Bone Posing + Keyframe Editor
// ---------------------------------------------------------------------------
function syncPosingToolbar() {
  const obj = state.selectedObject;
  if (!dom.posingToolbar) return;
  if (!obj) {
    dom.posingToolbar.classList.add('hidden');
    dom.viewportHint?.classList.remove('md:hidden');
    return;
  }
  dom.posingToolbar.classList.remove('hidden');
  dom.viewportHint?.classList.add('md:hidden');
  if (dom.posingTargetLabel) dom.posingTargetLabel.textContent = getObjectLabel(obj);
  if (dom.poseSpaceBtn) {
    dom.poseSpaceBtn.textContent = state.gizmoSpace === 'local' ? 'Local' : 'World';
  }
  document.querySelectorAll('.pose-mode-btn').forEach((btn) => {
    btn.setAttribute('aria-pressed', btn.dataset.gizmoMode === state.gizmoMode ? 'true' : 'false');
  });
}

function setGizmoMode(mode) {
  state.gizmoMode = mode;
  transformControls.setMode(mode);
  syncPosingToolbar();
  if (state.selectedObject) {
    const label = mode === 'translate' ? 'Move' : mode === 'scale' ? 'Scale' : 'Rotate';
    setInspectorBadge(`${label}: ${getObjectLabel(state.selectedObject)}`, true);
  }
}

function toggleGizmoSpace() {
  state.gizmoSpace = state.gizmoSpace === 'local' ? 'world' : 'local';
  transformControls.setSpace(state.gizmoSpace);
  syncPosingToolbar();
}

function selectObject(obj) {
  const model = getActiveModel();
  if (!model || !obj) return;

  deselectObject();
  state.selectedObject = obj;
  transformControls.attach(obj);
  transformControls.setMode(state.gizmoMode);
  transformControls.setSpace(state.gizmoSpace);

  if (obj.isBone) {
    state.skeletonHelper = new THREE.SkeletonHelper(model.root);
    scene.add(state.skeletonHelper);
  }

  dom.animBar?.classList.add('posing-active');
  setInspectorBadge(`Selected: ${getObjectLabel(obj)}`, true);
  orbitControls.autoRotate = false;
  syncPosingToolbar();
}

function deselectObject() {
  state.selectedObject = null;
  state.dragStartTransform = null;
  transformControls.detach();
  if (state.skeletonHelper) {
    scene.remove(state.skeletonHelper);
    state.skeletonHelper.dispose?.();
    state.skeletonHelper = null;
  }
  dom.animBar?.classList.remove('posing-active');
  setInspectorBadge('Ready', false);
  orbitControls.autoRotate = state.autoRotate;
  syncPosingToolbar();
}

function findNearestBone(skinnedMesh, hitPoint) {
  const bones = skinnedMesh?.skeleton?.bones;
  if (!bones || bones.length === 0) return null;
  const worldPos = new THREE.Vector3();
  let bestBone = null;
  let bestDist = Infinity;
  bones.forEach((bone) => {
    bone.getWorldPosition(worldPos);
    const dist = worldPos.distanceTo(hitPoint);
    if (dist < bestDist) {
      bestDist = dist;
      bestBone = bone;
    }
  });
  return bestBone;
}

function resetSelectedPose() {
  const model = getActiveModel();
  const obj = state.selectedObject;
  if (!model || !obj) {
    showToast('Select a mesh or bone first to reset its pose.', 'info');
    return;
  }
  const rest = model.restTransforms.get(obj.uuid);
  if (rest) {
    const before = cloneTransform(obj);
    if (!transformsEqual(before, rest)) {
      applyTransform(obj, rest);
      pushHistory({
        type: 'transform',
        modelId: model.id,
        objectName: obj.name,
        before,
        after: rest,
      });
      showToast(`Reset pose for ${getObjectLabel(obj)}`, 'info');
    }
  }
}

function getCurrentTimelineTime(model) {
  if (!model) return 0;
  if (model.activeAction) {
    const clip = model.animations[model.activeClipIndex];
    if (clip && clip.duration > 0) {
      return Number(dom.animScrubber?.value || model.activeAction.time % clip.duration);
    }
  }
  return 0;
}

function rebuildCustomClip(model) {
  const tracks = [];
  let maxTime = CUSTOM_CLIP_DURATION;

  model.customKeyframes.forEach((frames, targetName) => {
    if (!frames || frames.length === 0) return;
    const sorted = [...frames].sort((a, b) => a.time - b.time);
    const times = [];
    const posVals = [];
    const quatVals = [];
    const scaleVals = [];

    sorted.forEach((kf) => {
      times.push(kf.time);
      posVals.push(...kf.pos);
      quatVals.push(...kf.quat);
      scaleVals.push(...kf.scale);
      if (kf.time > maxTime) maxTime = kf.time;
    });

    if (times.length === 1) {
      const tEnd = Math.max(maxTime, times[0] + 0.1);
      times.push(tEnd);
      posVals.push(...sorted[0].pos);
      quatVals.push(...sorted[0].quat);
      scaleVals.push(...sorted[0].scale);
    }

    tracks.push(new THREE.VectorKeyframeTrack(`${targetName}.position`, times, posVals));
    tracks.push(new THREE.QuaternionKeyframeTrack(`${targetName}.quaternion`, times, quatVals));
    tracks.push(new THREE.VectorKeyframeTrack(`${targetName}.scale`, times, scaleVals));
  });

  const existingIdx = model.animations.findIndex((c) => c.name === CUSTOM_CLIP_NAME);
  if (tracks.length === 0) {
    if (existingIdx !== -1) {
      model.animations.splice(existingIdx, 1);
      model.activeClipIndex = model.animations.length > 0 ? 0 : -1;
      setupModelAnimations(model);
    }
    return;
  }

  const clip = new THREE.AnimationClip(CUSTOM_CLIP_NAME, maxTime, tracks);
  if (existingIdx !== -1) {
    model.animations[existingIdx] = clip;
    model.activeClipIndex = existingIdx;
  } else {
    model.animations.push(clip);
    model.activeClipIndex = model.animations.length - 1;
  }

  const prevTime = Number(dom.animScrubber?.value || 0);
  setupModelAnimations(model);
  if (model.activeAction) {
    model.activeAction.time = Math.min(prevTime, clip.duration);
    if (dom.animScrubber) dom.animScrubber.value = String(model.activeAction.time);
    updateTimecodeDisplay(model.activeAction.time, clip.duration);
  }
}

function recordKeyframe() {
  const model = getActiveModel();
  const obj = state.selectedObject;
  if (!model || !obj) {
    showToast('Click a mesh or bone first, then press K to record a keyframe.', 'info');
    return;
  }

  if (state.isPlaying && model.activeAction) {
    state.isPlaying = false;
    model.activeAction.paused = true;
    syncPlayIcons();
  }

  const before = cloneKeyframesMap(model.customKeyframes);
  const time = Number(getCurrentTimelineTime(model).toFixed(3));
  const targetName = obj.name;
  const list = model.customKeyframes.get(targetName) || [];
  const snapshot = {
    time,
    ...cloneTransform(obj),
  };

  const matchIdx = list.findIndex((k) => Math.abs(k.time - time) <= KEY_MATCH_EPS);
  if (matchIdx !== -1) {
    list[matchIdx] = snapshot;
  } else {
    list.push(snapshot);
  }
  model.customKeyframes.set(targetName, list);
  pushHistory({
    type: 'keyframes',
    modelId: model.id,
    before,
    after: cloneKeyframesMap(model.customKeyframes),
  });
  rebuildCustomClip(model);
  showToast(`Saved keyframe for ${getObjectLabel(obj)} at ${formatTime(time)}`, 'success');
}

function deleteKeyframeAtCurrentTime() {
  const model = getActiveModel();
  const obj = state.selectedObject;
  if (!model || !obj) return;
  const list = model.customKeyframes.get(obj.name);
  if (!list || list.length === 0) return;

  const time = getCurrentTimelineTime(model);
  const idx = list.findIndex((k) => Math.abs(k.time - time) <= KEY_MATCH_EPS * 1.5);
  if (idx === -1) {
    showToast('No custom keyframe near the current timeline position.', 'info');
    return;
  }

  const before = cloneKeyframesMap(model.customKeyframes);
  list.splice(idx, 1);
  if (list.length === 0) {
    model.customKeyframes.delete(obj.name);
  } else {
    model.customKeyframes.set(obj.name, list);
  }
  pushHistory({
    type: 'keyframes',
    modelId: model.id,
    before,
    after: cloneKeyframesMap(model.customKeyframes),
  });
  rebuildCustomClip(model);
  showToast(`Deleted keyframe at ${formatTime(time)}`, 'info', {
    label: 'Undo',
    onClick: () => undo(),
  });
}

function updateKeyframeTrackVisuals(model) {
  if (!dom.animScrubber) return;
  const times = new Set();
  let duration = CUSTOM_CLIP_DURATION;

  if (model) {
    const activeClip = model.animations[model.activeClipIndex];
    if (activeClip) duration = Math.max(activeClip.duration, 0.01);
    model.customKeyframes.forEach((list) => list.forEach((kf) => times.add(kf.time)));
  }

  if (times.size === 0) {
    dom.animScrubber.classList.remove('has-manual-keys');
    dom.animScrubber.style.removeProperty('--kf-track');
    return;
  }

  const stops = ['var(--ui-track) 0%'];
  Array.from(times)
    .sort((a, b) => a - b)
    .forEach((t) => {
      const pct = THREE.MathUtils.clamp((t / duration) * 100, 0, 100);
      const start = Math.max(0, pct - 0.8);
      const end = Math.min(100, pct + 0.8);
      stops.push(`var(--ui-track) ${start.toFixed(2)}%`);
      stops.push(`var(--ui-accent) ${start.toFixed(2)}%`);
      stops.push(`var(--ui-accent) ${end.toFixed(2)}%`);
      stops.push(`var(--ui-track) ${end.toFixed(2)}%`);
    });
  stops.push('var(--ui-track) 100%');

  dom.animScrubber.classList.add('has-manual-keys');
  dom.animScrubber.style.setProperty('--kf-track', `linear-gradient(to right, ${stops.join(', ')})`);
}

// ---------------------------------------------------------------------------
// GLB Export
// ---------------------------------------------------------------------------
function exportActiveGLB() {
  const model = getActiveModel();
  if (!model) return;

  showLoading(`Exporting ${model.name}.glb...`);
  deselectObject();

  gltfExporter.parse(
    model.root,
    (result) => {
      hideLoading();
      if (!(result instanceof ArrayBuffer)) {
        showToast('Unexpected export format received.', 'error');
        return;
      }
      const blob = new Blob([result], { type: 'model/gltf-binary' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${sanitizeFileName(model.name)}.glb`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      showToast(`Exported ${sanitizeFileName(model.name)}.glb`, 'success');
    },
    (error) => {
      hideLoading();
      console.error('Export failed:', error);
      showToast('Failed to export GLB file.', 'error');
    },
    {
      binary: true,
      animations: model.animations,
    }
  );
}

// ---------------------------------------------------------------------------
// Raycasting & Pointer Interactions
// ---------------------------------------------------------------------------
let pointerDownPos = { x: 0, y: 0 };

function updatePointerNDC(clientX, clientY) {
  const rect = dom.canvas.getBoundingClientRect();
  pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
}

dom.canvas?.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});

dom.canvas?.addEventListener('pointermove', (e) => {
  if (transformControls.dragging || !getActiveModel()) return;
  updatePointerNDC(e.clientX, e.clientY);
  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObject(getActiveModel().root, true);
  dom.canvas.classList.toggle('can-select', hits.length > 0);
});

dom.canvas?.addEventListener('pointerup', (e) => {
  if (e.button !== 0 || transformControls.dragging) return;
  const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (dist > 5) return;

  const model = getActiveModel();
  if (!model) return;

  updatePointerNDC(e.clientX, e.clientY);
  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObject(model.root, true);

  if (hits.length === 0) {
    if (state.selectedObject) deselectObject();
    return;
  }

  const hit = hits[0];
  if (hit.object.isSkinnedMesh && hit.object.skeleton?.bones?.length) {
    const bone = findNearestBone(hit.object, hit.point);
    if (bone) {
      selectObject(bone);
      showToast(`Selected bone: ${getObjectLabel(bone)}`, 'info');
      return;
    }
  }
  selectObject(hit.object);
  showToast(`Selected ${getObjectLabel(hit.object)}`, 'info');
});

// ---------------------------------------------------------------------------
// Drawers, Mobile Scrim & Shortcuts Modal
// ---------------------------------------------------------------------------
function syncDrawerBackdrop() {
  if (!dom.drawerBackdrop) return;
  const isMobile = window.innerWidth < MOBILE_BREAKPOINT;
  const leftOpen = dom.modelsPanel && !dom.modelsPanel.classList.contains('hidden');
  const rightOpen = dom.studioPanel && !dom.studioPanel.classList.contains('hidden');
  dom.drawerBackdrop.classList.toggle('hidden', !(isMobile && (leftOpen || rightOpen)));
}

function closeMobileDrawers() {
  if (window.innerWidth >= MOBILE_BREAKPOINT) return false;
  let closed = false;
  if (dom.modelsPanel && !dom.modelsPanel.classList.contains('hidden')) {
    toggleModelsPanel(false);
    closed = true;
  }
  if (dom.studioPanel && !dom.studioPanel.classList.contains('hidden')) {
    toggleStudioPanel(false);
    closed = true;
  }
  return closed;
}

function toggleModelsPanel(force) {
  if (!dom.modelsPanel) return;
  const isHidden = dom.modelsPanel.classList.contains('hidden');
  const show = typeof force === 'boolean' ? force : isHidden;
  dom.modelsPanel.classList.toggle('hidden', !show);
  dom.restoreModelsBtn?.classList.toggle('hidden', show);
  dom.toggleModelsBtn?.setAttribute('aria-expanded', show ? 'true' : 'false');
  if (show && window.innerWidth < MOBILE_BREAKPOINT) {
    dom.studioPanel?.classList.add('hidden');
    dom.toggleStudioBtn?.setAttribute('aria-expanded', 'false');
  }
  syncDrawerBackdrop();
  resizeViewport();
}

function toggleStudioPanel(force) {
  if (!dom.studioPanel) return;
  const isHidden = dom.studioPanel.classList.contains('hidden');
  const show = typeof force === 'boolean' ? force : isHidden;
  dom.studioPanel.classList.toggle('hidden', !show);
  dom.toggleStudioBtn?.setAttribute('aria-expanded', show ? 'true' : 'false');
  if (show && window.innerWidth < MOBILE_BREAKPOINT) {
    dom.modelsPanel?.classList.add('hidden');
    dom.restoreModelsBtn?.classList.remove('hidden');
    dom.toggleModelsBtn?.setAttribute('aria-expanded', 'false');
  }
  syncDrawerBackdrop();
  resizeViewport();
}

function openShortcutsModal(triggerEl) {
  if (!dom.shortcutsModal) return;
  state.lastModalTrigger = triggerEl || document.activeElement;
  dom.shortcutsModal.classList.remove('hidden');
  dom.closeShortcutsBtn?.focus();
}

function closeShortcutsModal() {
  if (!dom.shortcutsModal || dom.shortcutsModal.classList.contains('hidden')) return false;
  dom.shortcutsModal.classList.add('hidden');
  state.lastModalTrigger?.focus?.();
  state.lastModalTrigger = null;
  return true;
}

dom.drawerBackdrop?.addEventListener('click', closeMobileDrawers);
dom.toggleModelsBtn?.addEventListener('click', () => toggleModelsPanel());
dom.closeModelsBtn?.addEventListener('click', () => toggleModelsPanel(false));
dom.restoreModelsBtn?.addEventListener('click', () => toggleModelsPanel(true));
dom.toggleStudioBtn?.addEventListener('click', () => toggleStudioPanel());
dom.closeStudioBtn?.addEventListener('click', () => toggleStudioPanel(false));
dom.headerStatsPill?.addEventListener('click', () => toggleStudioPanel(true));

dom.shortcutsBtn?.addEventListener('click', (e) => openShortcutsModal(e.currentTarget));
dom.inlineShortcutsBtn?.addEventListener('click', (e) => openShortcutsModal(e.currentTarget));
dom.closeShortcutsBtn?.addEventListener('click', closeShortcutsModal);
dom.shortcutsModal?.addEventListener('click', (e) => {
  if (e.target === dom.shortcutsModal) closeShortcutsModal();
});

if (window.innerWidth < MOBILE_BREAKPOINT) {
  toggleModelsPanel(false);
  toggleStudioPanel(false);
}

// ---------------------------------------------------------------------------
// Event Listeners
// ---------------------------------------------------------------------------
dom.searchInput?.addEventListener('input', (e) => {
  state.searchQuery = e.target.value;
  const hasText = Boolean(state.searchQuery.trim());
  dom.clearSearchBtn?.classList.toggle('hidden', !hasText);
  dom.clearSearchBtn?.classList.toggle('flex', hasText);
  renderModelsList();
  renderMaterialsList();
});

dom.clearSearchBtn?.addEventListener('click', clearSearch);

dom.searchForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const cmd = (dom.searchInput?.value || '').trim().toLowerCase();
  if (['fit', 'front', 'right', 'top', 'iso'].includes(cmd)) {
    fitCameraToModel(getActiveModel(), cmd, true);
    clearSearch();
  } else if (cmd === 'wire' || cmd === 'wireframe') {
    setWireframe(!state.wireframe);
    clearSearch();
  }
});

dom.uploadBtn?.addEventListener('click', () => {
  dom.fileInput.value = '';
  dom.fileInput.click();
});
dom.panelUploadBtn?.addEventListener('click', () => {
  dom.fileInput.value = '';
  dom.fileInput.click();
});
dom.fileInput?.addEventListener('change', (e) => handleFiles(e.target.files));
dom.textureInput?.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (file && state.pendingTextureMaterial) {
    applyTextureFileToMaterial(file, state.pendingTextureMaterial);
  }
  state.pendingTextureMaterial = null;
});

dom.undoBtn?.addEventListener('click', undo);
dom.redoBtn?.addEventListener('click', redo);
dom.headerFitBtn?.addEventListener('click', () => fitCameraToModel(getActiveModel(), 'iso', true));
dom.headerExportBtn?.addEventListener('click', exportActiveGLB);
dom.sidebarExportBtn?.addEventListener('click', exportActiveGLB);
dom.sidebarKeyframeBtn?.addEventListener('click', recordKeyframe);
dom.sidebarResetPoseBtn?.addEventListener('click', resetSelectedPose);

// Contextual posing toolbar buttons
document.querySelectorAll('.pose-mode-btn').forEach((btn) => {
  btn.addEventListener('click', () => setGizmoMode(btn.dataset.gizmoMode));
});
dom.poseSpaceBtn?.addEventListener('click', toggleGizmoSpace);
dom.poseKeyframeBtn?.addEventListener('click', recordKeyframe);
dom.poseResetBtn?.addEventListener('click', resetSelectedPose);
dom.poseDoneBtn?.addEventListener('click', deselectObject);

document.querySelectorAll('.camera-preset-btn').forEach((btn) => {
  btn.addEventListener('click', () => fitCameraToModel(getActiveModel(), btn.dataset.view, true));
});

document.querySelectorAll('.bg-preset-btn').forEach((btn) => {
  btn.addEventListener('click', () => applyTheme(btn.dataset.bg));
});

dom.autoRotateToggle?.addEventListener('click', () => setAutoRotate(!state.autoRotate));
dom.tabAutoRotateBtn?.addEventListener('click', () => setAutoRotate(!state.autoRotate));
dom.rotateSpeedSlider?.addEventListener('input', (e) => setRotateSpeed(e.target.value));
dom.rotateSpeedSlider?.addEventListener('dblclick', () => setRotateSpeed(DEFAULT_ROTATE_SPEED));

dom.wireframeToggle?.addEventListener('click', () => setWireframe(!state.wireframe));
dom.tabWireframeBtn?.addEventListener('click', () => setWireframe(!state.wireframe));

dom.vertexColorsToggle?.addEventListener('click', () => setVertexColors(!state.vertexColors));
dom.tabVertexColorsBtn?.addEventListener('click', () => setVertexColors(!state.vertexColors));

dom.gridToggle?.addEventListener('click', () => setGridVisible(!state.showGrid));
dom.tabGridBtn?.addEventListener('click', () => setGridVisible(!state.showGrid));

dom.exposureSlider?.addEventListener('input', (e) => setExposure(e.target.value));
dom.exposureSlider?.addEventListener('dblclick', () => setExposure(DEFAULT_EXPOSURE));
dom.resetExposureBtn?.addEventListener('click', () => setExposure(DEFAULT_EXPOSURE));

dom.animPlayBtn?.addEventListener('click', togglePlayPause);
dom.animClipSelect?.addEventListener('change', (e) => {
  const model = getActiveModel();
  if (!model) return;
  playClipAtIndex(model, Number(e.target.value));
});
dom.animScrubber?.addEventListener('input', (e) => {
  const model = getActiveModel();
  if (!model || !model.activeAction) return;
  const clip = model.animations[model.activeClipIndex];
  const t = Number(e.target.value);
  state.isScrubbing = true;
  model.activeAction.time = t;
  model.mixer.update(0);
  updateTimecodeDisplay(t, clip?.duration || 0);
});
dom.animScrubber?.addEventListener('change', () => {
  state.isScrubbing = false;
});
document.querySelectorAll('.anim-speed-btn').forEach((btn) => {
  btn.addEventListener('click', () => setPlaybackSpeed(btn.dataset.speed));
});

// Drag & Drop Overlay
let dragDepth = 0;
window.addEventListener('dragenter', (e) => {
  e.preventDefault();
  dragDepth += 1;
  dom.dropOverlay?.classList.remove('hidden');
  dom.dropOverlay?.classList.add('flex');
});
window.addEventListener('dragover', (e) => e.preventDefault());
window.addEventListener('dragleave', (e) => {
  e.preventDefault();
  dragDepth = Math.max(0, dragDepth - 1);
  if (dragDepth === 0) {
    dom.dropOverlay?.classList.add('hidden');
    dom.dropOverlay?.classList.remove('flex');
  }
});
window.addEventListener('drop', (e) => {
  e.preventDefault();
  dragDepth = 0;
  dom.dropOverlay?.classList.add('hidden');
  dom.dropOverlay?.classList.remove('flex');
  if (e.dataTransfer?.files?.length) {
    handleFiles(e.dataTransfer.files);
  }
});

// Keyboard shortcuts with predictable Escape hierarchy
window.addEventListener('keydown', (e) => {
  const tag = document.activeElement?.tagName;
  const key = e.key.toLowerCase();
  const ctrlOrMeta = e.ctrlKey || e.metaKey;

  if (key === 'escape') {
    if (closeShortcutsModal()) return;
    if (closeMobileDrawers()) return;
    if (state.searchQuery.trim()) {
      clearSearch();
      return;
    }
    if (state.selectedObject) {
      deselectObject();
      return;
    }
    return;
  }

  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

  if (ctrlOrMeta && key === 'z') {
    e.preventDefault();
    if (e.shiftKey) redo();
    else undo();
    return;
  }

  if (ctrlOrMeta && key === 'y') {
    e.preventDefault();
    redo();
    return;
  }

  if (ctrlOrMeta && key === 'e') {
    e.preventDefault();
    exportActiveGLB();
    return;
  }

  if (e.altKey && key === 'r') {
    e.preventDefault();
    resetSelectedPose();
    return;
  }

  if (e.key === '?') {
    e.preventDefault();
    if (dom.shortcutsModal?.classList.contains('hidden')) {
      openShortcutsModal(document.activeElement);
    } else {
      closeShortcutsModal();
    }
    return;
  }

  if (key === 'r' && !ctrlOrMeta && !e.altKey) {
    fitCameraToModel(getActiveModel(), 'iso', true);
  } else if (key === '1') {
    fitCameraToModel(getActiveModel(), 'front', true);
  } else if (key === '2') {
    fitCameraToModel(getActiveModel(), 'right', true);
  } else if (key === '3') {
    fitCameraToModel(getActiveModel(), 'top', true);
  } else if (key === '4') {
    fitCameraToModel(getActiveModel(), 'iso', true);
  } else if (e.code === 'Space') {
    e.preventDefault();
    togglePlayPause();
  } else if (key === 'w' && state.selectedObject) {
    setGizmoMode('translate');
  } else if (key === 'e' && state.selectedObject) {
    setGizmoMode('rotate');
  } else if (key === 's' && state.selectedObject) {
    setGizmoMode('scale');
  } else if (key === 'x' && state.selectedObject) {
    toggleGizmoSpace();
  } else if (key === 'k') {
    recordKeyframe();
  } else if (key === 'delete' || key === 'backspace') {
    if (state.selectedObject) deleteKeyframeAtCurrentTime();
  }
});

// ---------------------------------------------------------------------------
// Resize & Render Loop
// ---------------------------------------------------------------------------
function resizeViewport() {
  if (!dom.viewportContainer || !renderer) return;
  const width = Math.max(1, dom.viewportContainer.clientWidth);
  const height = Math.max(1, dom.viewportContainer.clientHeight);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
  syncDrawerBackdrop();
}

const resizeObserver = new ResizeObserver(resizeViewport);
if (dom.viewportContainer) resizeObserver.observe(dom.viewportContainer);
window.addEventListener('resize', resizeViewport);

function animate() {
  requestAnimationFrame(animate);
  if (state.contextLost || !renderer) return;

  const delta = Math.min(clock.getDelta(), 0.05);

  if (cameraTween) {
    cameraTween.elapsed += delta;
    const t = Math.min(1, cameraTween.elapsed / cameraTween.duration);
    const eased = 1 - Math.pow(1 - t, 3);
    camera.position.lerpVectors(cameraTween.startPos, cameraTween.endPos, eased);
    orbitControls.target.lerpVectors(cameraTween.startTarget, cameraTween.endTarget, eased);
    if (t >= 1) cameraTween = null;
  }

  const active = getActiveModel();
  if (active && active.activeAction && !state.isScrubbing && !transformControls.dragging) {
    active.mixer.update(delta);
    const clip = active.animations[active.activeClipIndex];
    if (clip && clip.duration > 0) {
      const t = ((active.activeAction.time % clip.duration) + clip.duration) % clip.duration;
      if (dom.animScrubber) dom.animScrubber.value = String(t);
      updateTimecodeDisplay(t, clip.duration);
    }
  }

  orbitControls.update();
  renderer.render(scene, camera);
}

// ---------------------------------------------------------------------------
// Boot
// ---------------------------------------------------------------------------
applyTheme('light-gray');
setAutoRotate(state.autoRotate);
syncPlayIcons();
updateUndoRedoButtons();
resizeViewport();
buildShowcaseModel();
animate();
