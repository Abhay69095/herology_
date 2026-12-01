import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { Eye, EyeOff, Layers, Pause, Play, RotateCcw } from 'lucide-react';
import type { FinishPreset } from '../data/watches';
import type { AtelierScrollState } from '../utils/atelierChoreography';
import {
  WATCH_FINISH_STYLES,
  createAlligatorLeatherTextures,
  createCalfskinLiningTextures,
  createCasebackTextures,
  createDialBumpTexture,
  createDialColorTexture,
  createGenevaStripesTexture,
} from '../utils/watchTextures';
import {
  computeStrapHalfWidth,
  createBottomTongueStrapCurve,
  createBuckleSideArmGeometry,
  createCurvedLugGeometry,
  createLeatherKeeperGeometry,
  createPaddedStrapGeometry,
  createSwordHandGeometry,
  createTopBuckleStrapCurve,
  evaluateStrapFrame,
} from '../utils/watchGeometry';

export type { AtelierScrollState } from '../utils/atelierChoreography';
export type CameraPreset = 'hero' | 'dial' | 'profile' | 'caseback';

interface Watch3DCanvasProps {
  initialFinish?: FinishPreset;
  watchTitle?: string;
  compact?: boolean;
  scrollDriven?: boolean;
  externalStateRef?: React.MutableRefObject<AtelierScrollState | null>;
  freeOrbit?: boolean;
  onUserOrbitChange?: (freeOrbit: boolean) => void;
}

const CAMERA_PRESETS: Record<
  CameraPreset,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  hero: { label: '3/4 View', pos: [3.2, 1.75, 4.65], target: [0, 0.85, -0.35] },
  dial: { label: 'Dial Macro', pos: [0.05, 0.95, 5.65], target: [0, 0.88, -0.1] },
  profile: { label: 'Crown Profile', pos: [7.2, 1.05, -1.35], target: [0, 0.88, -1.1] },
  caseback: { label: 'Caseback', pos: [5.4, 1.1, -5.2], target: [0, 0.88, -1.1] },
};

// Pre-allocated scratch math objects (zero GC inside animation loop)
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _scratchMat = new THREE.Matrix4();
const _scratchQuat = new THREE.Quaternion();
const _scratchPos = new THREE.Vector3();
const _scratchScale = new THREE.Vector3(1, 1, 1);
const _scratchEuler = new THREE.Euler();

export function Watch3DCanvas({
  initialFinish = 'cobalt-rose',
  watchTitle = 'Sovereign Chronomètre',
  compact = false,
  scrollDriven = false,
  externalStateRef,
  freeOrbit = false,
  onUserOrbitChange,
}: Watch3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [finish, setFinish] = useState<FinishPreset>(initialFinish);
  const [exploded, setExploded] = useState(0);
  const [activePreset, setActivePreset] = useState<CameraPreset>('hero');
  const [turntable, setTurntable] = useState(!scrollDriven);
  const [hudCollapsed, setHudCollapsed] = useState(false);
  const [webglError, setWebglError] = useState(false);

  const finishRef = useRef<FinishPreset>(initialFinish);
  const explodedRef = useRef(0);
  const turntableRef = useRef(!scrollDriven);
  const scrollDrivenRef = useRef(scrollDriven);
  const freeOrbitRef = useRef(freeOrbit);
  const targetPresetRef = useRef<CameraPreset | null>(null);
  const applyFinishRef = useRef<((preset: FinishPreset) => void) | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const onUserOrbitChangeRef = useRef(onUserOrbitChange);

  useEffect(() => {
    onUserOrbitChangeRef.current = onUserOrbitChange;
  }, [onUserOrbitChange]);

  useEffect(() => {
    scrollDrivenRef.current = scrollDriven;
  }, [scrollDriven]);

  useEffect(() => {
    freeOrbitRef.current = freeOrbit;
    if (controlsRef.current) {
      controlsRef.current.enableZoom = !scrollDrivenRef.current || freeOrbit;
    }
  }, [freeOrbit]);

  useEffect(() => {
    setFinish(initialFinish);
    finishRef.current = initialFinish;
    applyFinishRef.current?.(initialFinish);
  }, [initialFinish]);

  useEffect(() => {
    finishRef.current = finish;
    applyFinishRef.current?.(finish);
  }, [finish]);

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);

  useEffect(() => {
    turntableRef.current = turntable;
  }, [turntable]);

  const handleSelectPreset = (preset: CameraPreset) => {
    setActivePreset(preset);
    targetPresetRef.current = preset;
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        preserveDrawingBuffer: isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 520;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const scene = new THREE.Scene();
    const bgHex = scrollDrivenRef.current ? 0xf7f4f0 : 0xf4e6d2;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.024);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 80);
    if (scrollDrivenRef.current && externalStateRef?.current) {
      const s = externalStateRef.current;
      camera.position.set(s.cameraX, s.cameraY, s.cameraZ);
    } else {
      camera.position.set(...CAMERA_PRESETS.hero.pos);
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controlsRef.current = controls;
    if (scrollDrivenRef.current && externalStateRef?.current) {
      const s = externalStateRef.current;
      controls.target.set(s.targetX, s.targetY, s.targetZ);
    } else {
      controls.target.set(...CAMERA_PRESETS.hero.target);
    }
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enableZoom = !scrollDrivenRef.current || freeOrbitRef.current;
    controls.minDistance = 2.1;
    controls.maxDistance = 14.0;
    controls.maxPolarAngle = Math.PI * 0.92;
    controls.update();

    controls.addEventListener('start', () => {
      targetPresetRef.current = null;
      setTurntable(false);
      turntableRef.current = false;
      if (scrollDrivenRef.current) {
        freeOrbitRef.current = true;
        onUserOrbitChangeRef.current?.(true);
      }
    });

    // Three-point Warm/Cool Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xf3f6ff, 0x624638, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e2, 2.45);
    keyLight.position.set(4.5, 6.2, 5.4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -3.8;
    keyLight.shadow.camera.right = 3.8;
    keyLight.shadow.camera.top = 3.8;
    keyLight.shadow.camera.bottom = -3.8;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffe0c4, 1.35);
    rimLight.position.set(-4.8, 3.0, -4.8);
    scene.add(rimLight);

    const backFillLight = new THREE.DirectionalLight(0xfff5e8, 1.25);
    backFillLight.position.set(-1.5, 2.5, -5.2);
    scene.add(backFillLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight(0xfff8ed, 2.2, 4.5, 2.2);
      softbox.position.set(-4.2, 5.0, -3.5);
      softbox.lookAt(0, 0, 0);
      scene.add(softbox);
    }

    // Contact shadow & standalone travertine pedestal (only visible in standalone mode)
    const studioGroup = new THREE.Group();
    scene.add(studioGroup);

    const lowerPlinthGeo = new THREE.CylinderGeometry(2.65, 2.75, 0.16, 64);
    const lowerPlinthMat = new THREE.MeshStandardMaterial({
      color: 0xe6d3b9,
      roughness: 0.72,
      metalness: 0.04,
    });
    const lowerPlinth = new THREE.Mesh(lowerPlinthGeo, lowerPlinthMat);
    lowerPlinth.position.y = -0.58;
    lowerPlinth.receiveShadow = true;
    studioGroup.add(lowerPlinth);

    const velvetRingGeo = new THREE.CylinderGeometry(1.92, 1.98, 0.06, 64);
    const velvetMat = new THREE.MeshPhysicalMaterial({
      color: 0x5c070e,
      roughness: 0.9,
      metalness: 0.0,
      sheen: 0.9,
      sheenRoughness: 0.7,
      sheenColor: new THREE.Color(0x9e1824),
    });
    const velvetRing = new THREE.Mesh(velvetRingGeo, velvetMat);
    velvetRing.position.y = -0.47;
    velvetRing.receiveShadow = true;
    studioGroup.add(velvetRing);

    const brassTrimGeo = new THREE.TorusGeometry(1.94, 0.016, 12, 64);
    brassTrimGeo.rotateX(Math.PI / 2);
    const brassTrimMat = new THREE.MeshStandardMaterial({
      color: 0xc9a35f,
      metalness: 0.92,
      roughness: 0.22,
    });
    const brassTrim = new THREE.Mesh(brassTrimGeo, brassTrimMat);
    brassTrim.position.y = -0.44;
    studioGroup.add(brassTrim);

    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d')!;
    const sGrad = sCtx.createRadialGradient(128, 128, 12, 128, 128, 126);
    sGrad.addColorStop(0, 'rgba(20, 14, 14, 0.28)');
    sGrad.addColorStop(1, 'rgba(20, 14, 14, 0)');
    sCtx.fillStyle = sGrad;
    sCtx.fillRect(0, 0, 256, 256);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const floorShadow = new THREE.Mesh(
      new THREE.CircleGeometry(1.75, 48),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    floorShadow.rotation.x = -Math.PI / 2;
    floorShadow.position.set(0, scrollDrivenRef.current ? -1.48 : -0.425, scrollDrivenRef.current ? -0.9 : 0);
    scene.add(floorShadow);

    // Watch Root (Upright orientation: dial +Z, 12h +Y, 3h +X, loop -Z)
    const watchRoot = new THREE.Group();
    watchRoot.position.y = scrollDrivenRef.current ? 0.0 : 0.88;
    watchRoot.rotation.x = Math.PI / 2;
    scene.add(watchRoot);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const initialStyle = WATCH_FINISH_STYLES[finishRef.current];

    const metalMat = new THREE.MeshPhysicalMaterial({
      color: initialStyle.caseColor,
      metalness: 0.94,
      roughness: initialStyle.caseRoughness,
      anisotropy: 0.75,
      clearcoat: 0.36,
      clearcoatRoughness: 0.12,
    });

    const brushedMetalMat = new THREE.MeshPhysicalMaterial({
      color: initialStyle.caseColor,
      metalness: 0.9,
      roughness: initialStyle.caseRoughness + 0.22,
      anisotropy: 0.88,
    });

    const handMat = new THREE.MeshPhysicalMaterial({
      color: initialStyle.caseColor,
      metalness: 0.96,
      roughness: 0.14,
      clearcoat: 0.35,
      clearcoatRoughness: 0.1,
    });

    const genevaBumpTex = createGenevaStripesTexture();
    const movementBridgeMat = new THREE.MeshPhysicalMaterial({
      color: 0xd9dce2,
      metalness: 0.9,
      roughness: 0.26,
      bumpMap: genevaBumpTex,
      bumpScale: 0.015,
    });

    const movementBrassMat = new THREE.MeshStandardMaterial({
      color: 0xcba158,
      metalness: 0.9,
      roughness: 0.24,
    });

    const bluedSteelMat = new THREE.MeshPhysicalMaterial({
      color: 0x1a3e7a,
      metalness: 0.92,
      roughness: 0.16,
      clearcoat: 0.6,
    });

    const rubyMat = new THREE.MeshPhysicalMaterial({
      color: 0x790b13,
      metalness: 0.1,
      roughness: 0.08,
      clearcoat: 1,
    });

    let dialTexture = createDialColorTexture(finishRef.current, maxAniso);
    const dialBump = createDialBumpTexture();
    const dialMat = new THREE.MeshStandardMaterial({
      map: dialTexture,
      bumpMap: dialBump,
      bumpScale: 0.008,
      roughness: 0.36,
      metalness: 0.14,
    });

    let casebackTex = createCasebackTextures(finishRef.current, maxAniso);
    const casebackMedallionMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: casebackTex.colorMap,
      bumpMap: casebackTex.bumpMap,
      bumpScale: 0.018,
      metalness: 0.9,
      roughness: 0.26,
    });

    let leatherTex = createAlligatorLeatherTextures(initialStyle.strapColor, initialStyle.strapCrevice);
    const strapOuterMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: leatherTex.colorMap,
      bumpMap: leatherTex.bumpMap,
      bumpScale: 0.024,
      roughness: 0.7,
      metalness: 0.04,
    });

    const liningTex = createCalfskinLiningTextures();
    const strapLiningMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: liningTex.colorMap,
      bumpMap: liningTex.bumpMap,
      bumpScale: 0.01,
      roughness: 0.84,
      metalness: 0.02,
    });

    const whiteStitchMat = new THREE.MeshStandardMaterial({
      color: 0xf4eee4,
      roughness: 0.6,
      metalness: 0.02,
    });

    const darkStitchMat = new THREE.MeshStandardMaterial({
      color: 0x261209,
      roughness: 0.72,
      metalness: 0.02,
    });

    const lumeMat = new THREE.MeshStandardMaterial({
      color: 0xf6efe0,
      roughness: 0.45,
      metalness: 0.05,
    });

    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.04,
      roughness: 0.04,
      transparent: true,
      opacity: 0.065,
      clearcoat: 0.45,
      clearcoatRoughness: 0.06,
      envMapIntensity: 0.35,
      depthWrite: false,
    });

    // 1. Stepped Sculpted Watch Case + Angled Inner Rehaut (LatheGeometry)
    const caseProfile = [
      new THREE.Vector2(0.88, -0.14),
      new THREE.Vector2(1.06, -0.13),
      new THREE.Vector2(1.16, -0.06),
      new THREE.Vector2(1.17, 0.04),
      new THREE.Vector2(1.13, 0.12),
      new THREE.Vector2(1.05, 0.17),
      new THREE.Vector2(0.97, 0.17),
      new THREE.Vector2(0.945, 0.09),
      new THREE.Vector2(0.945, -0.06),
      new THREE.Vector2(0.88, -0.14),
    ];
    const caseGeo = new THREE.LatheGeometry(caseProfile, 64);
    caseGeo.computeTangents();
    const caseMesh = new THREE.Mesh(caseGeo, metalMat);
    caseMesh.castShadow = true;
    caseMesh.receiveShadow = true;
    watchRoot.add(caseMesh);

    // 2. Sculpted Downward-Arched Tapered Horn Lugs (4x) + Cylindrical Spring Bars
    const lugGeo = createCurvedLugGeometry();
    const lugPositions: Array<[number, number, number, number]> = [
      [-0.535, 0.0, -0.94, Math.PI - 0.1],
      [0.535, 0.0, -0.94, Math.PI + 0.1],
      [-0.535, 0.0, 0.94, 0.1],
      [0.535, 0.0, 0.94, -0.1],
    ];
    for (const [lx, ly, lz, rotY] of lugPositions) {
      const lug = new THREE.Mesh(lugGeo, handMat);
      lug.position.set(lx, ly, lz);
      lug.rotation.y = rotY;
      lug.castShadow = true;
      watchRoot.add(lug);
    }

    const springBarGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.9, 14);
    springBarGeo.rotateZ(Math.PI / 2);
    for (const sz of [-1.21, 1.21]) {
      const sb = new THREE.Mesh(springBarGeo, brushedMetalMat);
      sb.position.set(0, -0.068, sz);
      watchRoot.add(sb);
    }

    // 3. Smooth Domed Step Bezel (Explodable)
    const bezelGroup = new THREE.Group();
    const bezelGeo = new THREE.TorusGeometry(1.01, 0.068, 24, 64);
    bezelGeo.rotateX(Math.PI / 2);
    const bezelMesh = new THREE.Mesh(bezelGeo, metalMat);
    bezelMesh.position.y = 0.178;
    bezelMesh.castShadow = true;
    bezelGroup.add(bezelMesh);
    watchRoot.add(bezelGroup);

    // 4. Full-Bezel Anti-Reflective Domed Sapphire Crystal (Explodable)
    const crystalGroup = new THREE.Group();
    const crystalGeo = new THREE.SphereGeometry(
      2.68,
      48,
      16,
      0,
      Math.PI * 2,
      0,
      Math.PI * 0.118
    );
    const crystalMesh = new THREE.Mesh(crystalGeo, crystalMat);
    crystalMesh.scale.set(1, 0.45, 1);
    crystalMesh.position.y = -0.919;
    crystalMesh.renderOrder = 10;
    crystalGroup.add(crystalMesh);
    watchRoot.add(crystalGroup);

    // 5. Royal Cobalt Chronograph Dial + 3D Subdial Rings + Raised Hour Batons
    const dialGroup = new THREE.Group();
    const dialBacking = new THREE.Mesh(
      new THREE.CylinderGeometry(0.955, 0.955, 0.024, 48),
      brushedMetalMat
    );
    dialBacking.position.y = 0.088;
    dialGroup.add(dialBacking);

    const dialFace = new THREE.Mesh(new THREE.CircleGeometry(0.955, 64), dialMat);
    dialFace.rotation.x = -Math.PI / 2;
    dialFace.position.y = 0.104;
    dialFace.receiveShadow = true;
    dialGroup.add(dialFace);

    // 3D metallic rims for 12h, 9h, and 6h chronograph subdials
    const subdialRingGeo = new THREE.TorusGeometry(0.204, 0.0085, 12, 40);
    subdialRingGeo.rotateX(Math.PI / 2);
    const subdialCenters: Array<[number, number]> = [
      [0, -0.352],
      [-0.392, 0.026],
      [0, 0.382],
    ];
    for (const [sx, sz] of subdialCenters) {
      const sRing = new THREE.Mesh(subdialRingGeo, metalMat);
      sRing.position.set(sx, 0.108, sz);
      dialGroup.add(sRing);
    }

    // 3D luminous hour baton frames on the peripheral ring
    const batonGeo = new THREE.BoxGeometry(0.024, 0.014, 0.056);
    const batonInst = new THREE.InstancedMesh(batonGeo, metalMat, 12);
    for (let h = 0; h < 12; h++) {
      const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
      _scratchPos.set(Math.cos(a) * 0.84, 0.112, Math.sin(a) * 0.84);
      _scratchEuler.set(0, -a + Math.PI / 2, 0);
      _scratchQuat.setFromEuler(_scratchEuler);
      _scratchMat.compose(_scratchPos, _scratchQuat, _scratchScale);
      batonInst.setMatrixAt(h, _scratchMat);
    }
    batonInst.computeBoundingSphere();
    dialGroup.add(batonInst);
    watchRoot.add(dialGroup);

    // 6. Sculpted Luminous Sword Hands + Central Chrono Sweep + 3 Subdial Needles
    const handsGroup = new THREE.Group();
    handsGroup.position.y = 0.14;
    watchRoot.add(handsGroup);

    const hourHandGeo = createSwordHandGeometry(0.49, 0.068, 0.08);
    const minuteHandGeo = createSwordHandGeometry(0.76, 0.056, 0.09);

    const hourPivot = new THREE.Group();
    const hourHand = new THREE.Mesh(hourHandGeo, handMat);
    hourPivot.add(hourHand);
    const hourLumeGeo = new THREE.BoxGeometry(0.024, 0.008, 0.32);
    const hourLume = new THREE.Mesh(hourLumeGeo, lumeMat);
    hourLume.position.set(0, 0.017, -0.23);
    hourPivot.add(hourLume);
    handsGroup.add(hourPivot);

    const minutePivot = new THREE.Group();
    const minuteHand = new THREE.Mesh(minuteHandGeo, handMat);
    minuteHand.position.y = 0.018;
    minutePivot.add(minuteHand);
    const minuteLumeGeo = new THREE.BoxGeometry(0.02, 0.008, 0.52);
    const minuteLume = new THREE.Mesh(minuteLumeGeo, lumeMat);
    minuteLume.position.set(0, 0.035, -0.34);
    minutePivot.add(minuteLume);
    handsGroup.add(minutePivot);

    // Slim central chronograph sweep seconds hand with counterweight
    const chronoSweepPivot = new THREE.Group();
    chronoSweepPivot.position.y = 0.044;
    const chronoNeedle = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.008, 1.04), handMat);
    chronoNeedle.position.z = -0.34;
    chronoSweepPivot.add(chronoNeedle);
    handsGroup.add(chronoSweepPivot);

    // 3 Subdial needles (12h / 9h / 6h)
    const subNeedleGeo = new THREE.BoxGeometry(0.013, 0.01, 0.17);
    const subHand12Pivot = new THREE.Group();
    subHand12Pivot.position.set(0, 0.002, -0.352);
    const subHand12 = new THREE.Mesh(subNeedleGeo, handMat);
    subHand12.position.z = -0.055;
    subHand12Pivot.add(subHand12);
    handsGroup.add(subHand12Pivot);

    const subHand9Pivot = new THREE.Group();
    subHand9Pivot.position.set(-0.392, 0.002, 0.026);
    const subHand9 = new THREE.Mesh(subNeedleGeo, handMat);
    subHand9.position.z = -0.055;
    subHand9Pivot.add(subHand9);
    handsGroup.add(subHand9Pivot);

    const subHand6Pivot = new THREE.Group();
    subHand6Pivot.position.set(0, 0.002, 0.382);
    const subHand6 = new THREE.Mesh(subNeedleGeo, handMat);
    subHand6.position.z = -0.055;
    subHand6Pivot.add(subHand6);
    handsGroup.add(subHand6Pivot);

    const centerCap = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.058, 20), handMat);
    centerCap.position.y = 0.024;
    handsGroup.add(centerCap);

    // 7. Internal Mechanical Chronograph Calibre (Visible during Chapter 04 Exploded View)
    const movementGroup = new THREE.Group();
    const mainPlate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.88, 0.88, 0.036, 48),
      movementBridgeMat
    );
    mainPlate.position.y = 0.02;
    movementGroup.add(mainPlate);

    const rearBridgeGeo = new THREE.CylinderGeometry(
      0.84,
      0.84,
      0.028,
      40,
      1,
      false,
      Math.PI * 0.25,
      Math.PI * 1.4
    );
    const rearBridge = new THREE.Mesh(rearBridgeGeo, movementBridgeMat);
    rearBridge.position.y = -0.02;
    movementGroup.add(rearBridge);

    const balanceBridge = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.024, 0.18), movementBridgeMat);
    balanceBridge.position.set(0.24, 0.052, -0.2);
    balanceBridge.rotation.y = 0.45;
    movementGroup.add(balanceBridge);

    const balanceWheel = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.022, 12, 32),
      movementBrassMat
    );
    balanceWheel.rotation.x = Math.PI / 2;
    balanceWheel.position.set(0.28, 0.058, -0.22);
    movementGroup.add(balanceWheel);

    const barrelGear = new THREE.Mesh(
      new THREE.CylinderGeometry(0.29, 0.29, 0.064, 28),
      movementBrassMat
    );
    barrelGear.position.set(-0.22, 0.018, 0.18);
    movementGroup.add(barrelGear);

    const thirdWheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.068, 24),
      movementBrassMat
    );
    thirdWheel.position.set(0.16, 0.018, 0.28);
    movementGroup.add(thirdWheel);

    const jewelGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.022, 14);
    const jewelCoords: Array<[number, number, number]> = [
      [0, 0.054, 0],
      [0.28, 0.054, -0.22],
      [-0.22, 0.054, 0.18],
      [0.16, 0.054, 0.28],
      [-0.36, 0.054, -0.24],
      [0.36, 0.054, 0.12],
    ];
    const jewelInst = new THREE.InstancedMesh(jewelGeo, rubyMat, jewelCoords.length);
    jewelCoords.forEach(([jx, jy, jz], idx) => {
      _scratchPos.set(jx, jy, jz);
      _scratchEuler.set(0, 0, 0);
      _scratchQuat.setFromEuler(_scratchEuler);
      _scratchMat.compose(_scratchPos, _scratchQuat, _scratchScale);
      jewelInst.setMatrixAt(idx, _scratchMat);
    });
    jewelInst.computeBoundingSphere();
    movementGroup.add(jewelInst);

    const screwGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.022, 12);
    const screwCoords: Array<[number, number, number]> = [
      [-0.5, 0.052, 0.05],
      [0.05, 0.052, -0.52],
      [-0.08, 0.052, 0.54],
      [0.48, 0.052, -0.06],
    ];
    const screwInst = new THREE.InstancedMesh(screwGeo, bluedSteelMat, screwCoords.length);
    screwCoords.forEach(([sx, sy, sz], idx) => {
      _scratchPos.set(sx, sy, sz);
      _scratchEuler.set(0, 0, 0);
      _scratchQuat.setFromEuler(_scratchEuler);
      _scratchMat.compose(_scratchPos, _scratchQuat, _scratchScale);
      screwInst.setMatrixAt(idx, _scratchMat);
    });
    screwInst.computeBoundingSphere();
    movementGroup.add(screwInst);
    watchRoot.add(movementGroup);

    // 8. Solid 6-Notch Screw-Down Engraved Rose-Gold Caseback (SAPPHIRE CRYSTAL / WATERRESISTANT 30M)
    const casebackGroup = new THREE.Group();
    const casebackRimGeo = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.76, -0.175),
        new THREE.Vector2(0.95, -0.175),
        new THREE.Vector2(1.03, -0.135),
        new THREE.Vector2(0.86, -0.115),
        new THREE.Vector2(0.76, -0.135),
      ],
      48
    );
    const casebackRim = new THREE.Mesh(casebackRimGeo, metalMat);
    casebackGroup.add(casebackRim);

    const casebackMedallionGeo = new THREE.CircleGeometry(0.86, 64);
    const casebackMedallion = new THREE.Mesh(casebackMedallionGeo, casebackMedallionMat);
    // Face straight downward (-Y local -> -Z world)
    casebackMedallion.rotation.x = Math.PI / 2;
    casebackMedallion.position.y = -0.178;
    casebackGroup.add(casebackMedallion);

    // 6 Rectangular/Trapezoidal Caseback Tool Notches inset along sloped bevel
    const notchGeo = new THREE.BoxGeometry(0.072, 0.026, 0.062);
    const notchInst = new THREE.InstancedMesh(notchGeo, darkStitchMat, 6);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      _scratchPos.set(Math.cos(a) * 0.968, -0.148, Math.sin(a) * 0.968);
      _scratchEuler.set(0, -a, 0);
      _scratchQuat.setFromEuler(_scratchEuler);
      _scratchMat.compose(_scratchPos, _scratchQuat, _scratchScale);
      notchInst.setMatrixAt(i, _scratchMat);
    }
    notchInst.computeBoundingSphere();
    casebackGroup.add(notchInst);
    watchRoot.add(casebackGroup);

    // 9. Grooved Stepped 3 o'clock Winding Crown + Dual Piston Chronograph Pushers (2h & 4h)
    const crownGroup = new THREE.Group();
    crownGroup.position.set(1.19, 0.015, 0);
    const crownTube = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.1, 16), metalMat);
    crownTube.rotation.z = Math.PI / 2;
    crownGroup.add(crownTube);

    const crownHead = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.13, 28), metalMat);
    crownHead.rotation.z = Math.PI / 2;
    crownHead.position.x = 0.082;
    crownGroup.add(crownHead);

    const crownStepCap = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.016, 12, 28), metalMat);
    crownStepCap.rotation.y = Math.PI / 2;
    crownStepCap.position.x = 0.146;
    crownGroup.add(crownStepCap);

    const crownFluteGeo = new THREE.BoxGeometry(0.118, 0.018, 0.018);
    const crownFlutes = new THREE.InstancedMesh(crownFluteGeo, brushedMetalMat, 22);
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      _scratchPos.set(0.082, Math.cos(a) * 0.168, Math.sin(a) * 0.168);
      _scratchEuler.set(a, 0, 0);
      _scratchQuat.setFromEuler(_scratchEuler);
      _scratchMat.compose(_scratchPos, _scratchQuat, _scratchScale);
      crownFlutes.setMatrixAt(i, _scratchMat);
    }
    crownFlutes.computeBoundingSphere();
    crownGroup.add(crownFlutes);

    // 2 o'clock (-30 deg Z) and 4 o'clock (+30 deg Z) Piston Chronograph Pushers
    const pusherNeckGeo = new THREE.CylinderGeometry(0.064, 0.064, 0.11, 20);
    pusherNeckGeo.rotateZ(Math.PI / 2);
    const pusherCapGeo = new THREE.CylinderGeometry(0.104, 0.098, 0.078, 24);
    pusherCapGeo.rotateZ(Math.PI / 2);

    for (const angleDeg of [-30, 30]) {
      const rad = THREE.MathUtils.degToRad(angleDeg);
      const pusher = new THREE.Group();
      pusher.position.set(Math.cos(rad) * 1.15 - 1.19, 0.005, Math.sin(rad) * 1.15);
      pusher.rotation.y = -rad;

      const neck = new THREE.Mesh(pusherNeckGeo, brushedMetalMat);
      neck.position.x = 0.05;
      pusher.add(neck);

      const cap = new THREE.Mesh(pusherCapGeo, metalMat);
      cap.position.x = 0.118;
      pusher.add(cap);

      crownGroup.add(pusher);
    }
    watchRoot.add(crownGroup);

    // 10. Tangential Bolstered Alligator Straps, Tan Calfskin Lining, Hollow Keepers & Arched Tang Buckle
    const strapGroup = new THREE.Group();
    const topCurve = createTopBuckleStrapCurve();
    const botCurve = createBottomTongueStrapCurve();

    const topOuterGeo = createPaddedStrapGeometry(topCurve, 1, 0.422, 0.372, 'outer', 36, false);
    const topOuterMesh = new THREE.Mesh(topOuterGeo, strapOuterMat);
    topOuterMesh.castShadow = true;
    strapGroup.add(topOuterMesh);

    const topInnerGeo = createPaddedStrapGeometry(topCurve, 1, 0.418, 0.368, 'lining', 36, false);
    strapGroup.add(new THREE.Mesh(topInnerGeo, strapLiningMat));

    const botOuterGeo = createPaddedStrapGeometry(botCurve, -1, 0.422, 0.365, 'outer', 48, true);
    const botOuterMesh = new THREE.Mesh(botOuterGeo, strapOuterMat);
    botOuterMesh.castShadow = true;
    strapGroup.add(botOuterMesh);

    const botInnerGeo = createPaddedStrapGeometry(botCurve, -1, 0.418, 0.361, 'lining', 48, true);
    strapGroup.add(new THREE.Mesh(botInnerGeo, strapLiningMat));

    // Spline-aligned saddle stitches along outer alligator channel & inner calfskin lining
    const buildSplineStitches = (
      curve: THREE.CatmullRomCurve3,
      outwardSign: 1 | -1,
      startHw: number,
      endHw: number,
      pointedTip: boolean,
      rOffset: number,
      mat: THREE.Material,
      count: number,
      tMax = 0.96
    ) => {
      const stGeo = new THREE.BoxGeometry(0.013, 0.01, 0.044);
      const inst = new THREE.InstancedMesh(stGeo, mat, count * 2);
      let cursor = 0;
      for (let i = 0; i < count; i++) {
        const t = THREE.MathUtils.lerp(0.04, tMax, i / Math.max(1, count - 1));
        const { point, normal, pitchX } = evaluateStrapFrame(curve, t, outwardSign);
        const hw = computeStrapHalfWidth(t, startHw, endHw, pointedTip) * 0.84;

        for (const sideX of [-hw, hw]) {
          _scratchPos.set(sideX, point.y + normal.y * rOffset, point.z + normal.z * rOffset);
          _scratchEuler.set(pitchX, 0, 0);
          _scratchQuat.setFromEuler(_scratchEuler);
          _scratchMat.compose(_scratchPos, _scratchQuat, _scratchScale);
          inst.setMatrixAt(cursor++, _scratchMat);
        }
      }
      inst.computeBoundingSphere();
      strapGroup.add(inst);
      return stGeo;
    };

    const stGeo1 = buildSplineStitches(topCurve, 1, 0.418, 0.368, false, -0.025, whiteStitchMat, 22, 0.93);
    const stGeo2 = buildSplineStitches(botCurve, -1, 0.418, 0.361, true, -0.025, whiteStitchMat, 32, 0.95);
    const stGeo3 = buildSplineStitches(topCurve, 1, 0.422, 0.372, false, 0.025, darkStitchMat, 22, 0.94);
    const stGeo4 = buildSplineStitches(botCurve, -1, 0.422, 0.365, true, 0.025, darkStitchMat, 34, 0.96);

    // Rose-Gold Arched Tang Buckle hinged cleanly at end of 12h strap (pointing toward 6h curve)
    const topEnd = evaluateStrapFrame(topCurve, 1.0, 1);
    const buckleAnchor = new THREE.Group();
    buckleAnchor.position.set(
      0,
      topEnd.point.y + topEnd.normal.y * 0.015,
      topEnd.point.z + topEnd.normal.z * 0.015
    );
    buckleAnchor.rotation.x = topEnd.pitchX;

    // Wrapped leather loop around the buckle hinge bar + inner tan lock-stitched fold
    const buckleWrapGeo = new THREE.CylinderGeometry(0.044, 0.044, 0.742, 16);
    buckleWrapGeo.rotateZ(Math.PI / 2);
    const buckleWrapMesh = new THREE.Mesh(buckleWrapGeo, strapOuterMat);
    buckleWrapMesh.position.set(0, -0.012, 0);
    buckleAnchor.add(buckleWrapMesh);

    const foldFlapGeo = new THREE.BoxGeometry(0.735, 0.022, 0.16);
    const foldFlap = new THREE.Mesh(foldFlapGeo, strapLiningMat);
    foldFlap.position.set(0, -0.048, 0.08);
    buckleAnchor.add(foldFlap);

    const lockStitchGeo = new THREE.BoxGeometry(0.11, 0.009, 0.015);
    for (const lx of [-0.23, -0.08, 0.08, 0.23]) {
      const ls = new THREE.Mesh(lockStitchGeo, whiteStitchMat);
      ls.position.set(lx, -0.06, 0.11);
      buckleAnchor.add(ls);
    }

    const buckleSideGeo = createBuckleSideArmGeometry();
    for (const sx of [-0.405, 0.405]) {
      const arm = new THREE.Mesh(buckleSideGeo, handMat);
      arm.position.set(sx, 0.008, -0.185);
      arm.castShadow = true;
      buckleAnchor.add(arm);
    }

    const pivotPinGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.875, 12);
    pivotPinGeo.rotateZ(Math.PI / 2);
    const hingePin = new THREE.Mesh(pivotPinGeo, metalMat);
    hingePin.position.set(0, -0.006, 0.008);
    buckleAnchor.add(hingePin);

    const frontBridgeGeo = new THREE.BoxGeometry(0.84, 0.056, 0.072);
    const frontBridge = new THREE.Mesh(frontBridgeGeo, metalMat);
    frontBridge.position.set(0, 0.005, -0.375);
    buckleAnchor.add(frontBridge);

    const tangPinGeo = new THREE.BoxGeometry(0.038, 0.032, 0.39);
    const tangPin = new THREE.Mesh(tangPinGeo, metalMat);
    tangPin.position.set(0, 0.054, -0.185);
    tangPin.rotation.x = 0.08;
    buckleAnchor.add(tangPin);

    strapGroup.add(buckleAnchor);

    // Double Hollow Beveled Leather Keepers wrapping both overlapped straps cleanly
    const keeperGeo = createLeatherKeeperGeometry(0.398, 0.084, 0.024, 0.13);
    for (const keeperT of [0.765, 0.805]) {
      const kf = evaluateStrapFrame(botCurve, keeperT, -1);
      const keeper = new THREE.Mesh(keeperGeo, strapOuterMat);
      keeper.position.set(
        0,
        kf.point.y - kf.normal.y * 0.032,
        kf.point.z - kf.normal.z * 0.032
      );
      keeper.rotation.x = kf.pitchX;
      keeper.castShadow = true;
      strapGroup.add(keeper);
    }

    // Punched Sizing Holes along the 6h tongue tail (including hole beneath tang pin + upper tail)
    const holeGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.068, 12);
    const holeTs = [0.735, 0.785, 0.84, 0.895];
    const holeInst = new THREE.InstancedMesh(holeGeo, darkStitchMat, holeTs.length);
    holeTs.forEach((ht, idx) => {
      const hf = evaluateStrapFrame(botCurve, ht, -1);
      _scratchPos.set(
        0,
        hf.point.y + hf.normal.y * 0.022,
        hf.point.z + hf.normal.z * 0.022
      );
      _scratchEuler.set(hf.pitchX, 0, 0);
      _scratchQuat.setFromEuler(_scratchEuler);
      _scratchMat.compose(_scratchPos, _scratchQuat, _scratchScale);
      holeInst.setMatrixAt(idx, _scratchMat);
    });
    holeInst.computeBoundingSphere();
    strapGroup.add(holeInst);

    watchRoot.add(strapGroup);

    // Dynamic Finish Switcher
    applyFinishRef.current = (preset: FinishPreset) => {
      const style = WATCH_FINISH_STYLES[preset];
      metalMat.color.setHex(style.caseColor);
      metalMat.roughness = style.caseRoughness;
      brushedMetalMat.color.setHex(style.caseColor);
      brushedMetalMat.roughness = style.caseRoughness + 0.22;
      handMat.color.setHex(style.caseColor);
      hourLume.visible = style.handLume;
      minuteLume.visible = style.handLume;

      dialTexture.dispose();
      dialTexture = createDialColorTexture(preset, maxAniso);
      dialMat.map = dialTexture;
      dialMat.needsUpdate = true;

      casebackTex.colorMap.dispose();
      casebackTex.bumpMap.dispose();
      casebackTex = createCasebackTextures(preset, maxAniso);
      casebackMedallionMat.map = casebackTex.colorMap;
      casebackMedallionMat.bumpMap = casebackTex.bumpMap;
      casebackMedallionMat.needsUpdate = true;

      leatherTex.colorMap.dispose();
      leatherTex.bumpMap.dispose();
      leatherTex = createAlligatorLeatherTextures(style.strapColor, style.strapCrevice);
      strapOuterMat.map = leatherTex.colorMap;
      strapOuterMat.bumpMap = leatherTex.bumpMap;
      strapOuterMat.needsUpdate = true;
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    let currentExplode = 0;
    const mountTime = performance.now();
    let lastTime = mountTime;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function stepScene(now: number) {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      // Classic horological 10:09 posture with live sweeping chronograph & subdial seconds
      const elapsedSec = (now - mountTime) / 1000;
      const baseHour = 10 + 9 / 60 + elapsedSec / 3600;
      const baseMinute = 9 + elapsedSec / 60;
      const baseSweep = 34 + elapsedSec;

      chronoSweepPivot.rotation.y = -(baseSweep / 60) * Math.PI * 2;
      minutePivot.rotation.y = -(baseMinute / 60) * Math.PI * 2;
      hourPivot.rotation.y = -(baseHour / 12) * Math.PI * 2;
      subHand9Pivot.rotation.y = -(elapsedSec / 60) * Math.PI * 2;
      subHand6Pivot.rotation.y = -((elapsedSec / 60) / 60) * Math.PI * 2;
      subHand12Pivot.rotation.y = -(((elapsedSec * 10) % 60) / 60) * Math.PI * 2;

      balanceWheel.rotation.z += dt * 5.2;
      thirdWheel.rotation.y -= dt * 0.4;

      const ext = scrollDrivenRef.current ? externalStateRef?.current : null;
      const isScrollChoreo = Boolean(ext && !freeOrbitRef.current);

      if (isScrollChoreo && ext) {
        watchRoot.rotation.y = THREE.MathUtils.damp(watchRoot.rotation.y, ext.watchRotY, 6, dt);
        watchRoot.rotation.x = THREE.MathUtils.damp(watchRoot.rotation.x, ext.watchRotX, 6, dt);
      } else if (turntableRef.current && !targetPresetRef.current) {
        watchRoot.rotation.y += dt * 0.22;
        watchRoot.rotation.x = THREE.MathUtils.damp(watchRoot.rotation.x, Math.PI / 2, 6, dt);
      } else {
        watchRoot.rotation.y = THREE.MathUtils.damp(watchRoot.rotation.y, 0, 5, dt);
        watchRoot.rotation.x = THREE.MathUtils.damp(watchRoot.rotation.x, Math.PI / 2, 6, dt);
      }

      // Coaxial movement strata separation along local Y (World Z dial-to-caseback axis)
      const desiredExplode = isScrollChoreo && ext ? ext.explode : explodedRef.current;
      currentExplode = THREE.MathUtils.damp(currentExplode, desiredExplode, 7, dt);
      crystalGroup.position.y = currentExplode * 0.92;
      bezelGroup.position.y = currentExplode * 0.58;
      handsGroup.position.y = 0.14 + currentExplode * 0.42;
      dialGroup.position.y = currentExplode * 0.22;
      movementGroup.position.y = -currentExplode * 0.18;
      casebackGroup.position.y = -currentExplode * 0.68;

      // Pedestal only shows in standalone ProductDetails mode when not exploded or rear-angled
      studioGroup.visible =
        !scrollDrivenRef.current && camera.position.z > -0.25 && currentExplode < 0.12;
      floorShadow.visible = currentExplode < 0.35;

      if (isScrollChoreo && ext) {
        _targetPos.set(ext.cameraX, ext.cameraY, ext.cameraZ);
        _targetLook.set(ext.targetX, ext.targetY, ext.targetZ);
        const alpha = 1 - Math.exp(-12 * dt);
        camera.position.lerp(_targetPos, alpha);
        controls.target.lerp(_targetLook, alpha);
      } else if (targetPresetRef.current) {
        const preset = CAMERA_PRESETS[targetPresetRef.current];
        _targetPos.set(...preset.pos);
        _targetLook.set(...preset.target);
        const alpha = 1 - Math.exp(-6 * dt);
        camera.position.lerp(_targetPos, alpha);
        controls.target.lerp(_targetLook, alpha);
        if (camera.position.distanceTo(_targetPos) < 0.025) {
          camera.position.copy(_targetPos);
          controls.target.copy(_targetLook);
          targetPresetRef.current = null;
        }
      }

      controls.update();
    }

    function tick() {
      if (disposed) return;
      stepScene(performance.now());
      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      stepScene(performance.now());
      renderer.render(scene, camera);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();
      envTex.dispose();
      dialTexture.dispose();
      dialBump.dispose();
      casebackTex.colorMap.dispose();
      casebackTex.bumpMap.dispose();
      genevaBumpTex.dispose();
      leatherTex.colorMap.dispose();
      leatherTex.bumpMap.dispose();
      liningTex.colorMap.dispose();
      liningTex.bumpMap.dispose();
      shadowTex.dispose();
      caseGeo.dispose();
      lugGeo.dispose();
      springBarGeo.dispose();
      bezelGeo.dispose();
      crystalGeo.dispose();
      subdialRingGeo.dispose();
      batonGeo.dispose();
      hourHandGeo.dispose();
      minuteHandGeo.dispose();
      hourLumeGeo.dispose();
      minuteLumeGeo.dispose();
      subNeedleGeo.dispose();
      jewelGeo.dispose();
      screwGeo.dispose();
      casebackRimGeo.dispose();
      casebackMedallionGeo.dispose();
      notchGeo.dispose();
      crownFluteGeo.dispose();
      pusherNeckGeo.dispose();
      pusherCapGeo.dispose();
      topOuterGeo.dispose();
      topInnerGeo.dispose();
      botOuterGeo.dispose();
      botInnerGeo.dispose();
      stGeo1.dispose();
      stGeo2.dispose();
      stGeo3.dispose();
      stGeo4.dispose();
      buckleWrapGeo.dispose();
      foldFlapGeo.dispose();
      lockStitchGeo.dispose();
      buckleSideGeo.dispose();
      pivotPinGeo.dispose();
      frontBridgeGeo.dispose();
      tangPinGeo.dispose();
      keeperGeo.dispose();
      holeGeo.dispose();
      lowerPlinthGeo.dispose();
      velvetRingGeo.dispose();
      brassTrimGeo.dispose();
      metalMat.dispose();
      brushedMetalMat.dispose();
      movementBridgeMat.dispose();
      movementBrassMat.dispose();
      bluedSteelMat.dispose();
      rubyMat.dispose();
      dialMat.dispose();
      casebackMedallionMat.dispose();
      strapOuterMat.dispose();
      strapLiningMat.dispose();
      whiteStitchMat.dispose();
      darkStitchMat.dispose();
      lumeMat.dispose();
      crystalMat.dispose();
      handMat.dispose();
      lowerPlinthMat.dispose();
      velvetMat.dispose();
      brassTrimMat.dispose();
      renderer.dispose();
    };
  }, []);

  if (webglError) {
    return (
      <div className="relative flex h-full w-full items-center justify-center bg-[#F7F4F0] p-8 text-center">
        <div>
          <p className="font-serif text-2xl text-[#1E1918]">{watchTitle}</p>
          <p className="mt-2 text-sm text-[#5C524E]">
            3D WebGL preview is unavailable in this browser environment. Explore our macro studio gallery instead.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      data-cursor-label="Orbit"
      {...(!scrollDriven || freeOrbit ? { 'data-lenis-prevent': 'true' } : {})}
      className={`relative w-full overflow-hidden ${
        scrollDriven ? 'bg-[#F7F4F0]' : 'bg-[#F4E6D2]'
      } ${compact ? 'h-[480px]' : 'h-full min-h-[580px]'}`}
    >
      <div
        ref={mountRef}
        data-testid="watch-3d-canvas"
        aria-label={`Interactive 3D view of ${watchTitle}`}
        className="h-full w-full cursor-grab active:cursor-grabbing"
      />

      {!scrollDriven && (
        <div className="pointer-events-none absolute top-4 left-4 z-10 border border-[#1E1918]/12 bg-[#FFF9F0]/95 px-4 py-2.5">
          <p className="text-[11px] font-medium tracking-[0.18em] text-[#790B13] uppercase">
            3D Horology Atelier
          </p>
          <p className="font-serif text-lg font-medium text-[#1E1918]">{watchTitle}</p>
          <p className="text-xs text-[#5C524E]">Drag to orbit · Scroll to zoom</p>
        </div>
      )}

      {!scrollDriven && (
        <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex flex-col items-center px-4">
          <button
            type="button"
            onClick={() => setHudCollapsed((c) => !c)}
            className="pointer-events-auto mb-2 inline-flex items-center gap-2 border border-[#1E1918]/15 bg-[#FFF9F0]/95 px-3.5 py-1.5 text-xs font-medium tracking-wider text-[#1E1918] uppercase transition-colors hover:border-[#790B13] hover:text-[#790B13]"
          >
            {hudCollapsed ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span>{hudCollapsed ? 'Show Controls' : 'Hide Controls'}</span>
          </button>

          {!hudCollapsed && (
            <div className="pointer-events-auto flex w-full max-w-[1080px] flex-wrap items-center justify-between gap-3 border border-[#1E1918]/12 bg-[#FFF9F0]/95 px-4 py-3 shadow-sm">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[11px] font-semibold tracking-wider text-[#5C524E] uppercase">
                  Finish
                </span>
                {(Object.keys(WATCH_FINISH_STYLES) as FinishPreset[]).map((key) => {
                  const item = WATCH_FINISH_STYLES[key];
                  const active = finish === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setFinish(key)}
                      aria-label={`Select ${item.label} finish`}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                        active
                          ? 'border-[#790B13] bg-[#790B13] text-[#FFF0DC]'
                          : 'border-[#1E1918]/15 bg-[#FFF0DC]/50 text-[#1E1918] hover:border-[#790B13]'
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-black/20"
                        style={{ backgroundColor: item.swatch }}
                      />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-[#1E1918]">
                <Layers className="h-3.5 w-3.5 text-[#790B13]" />
                <span className="whitespace-nowrap">Explode</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={exploded}
                  onChange={(e) => setExploded(parseFloat(e.target.value))}
                  className="h-1.5 w-20 accent-[#790B13]"
                />
              </label>

              <div className="flex flex-wrap items-center gap-1.5">
                {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className={`border px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                      activePreset === preset
                        ? 'border-[#790B13] bg-[#FFF0DC] text-[#790B13]'
                        : 'border-[#1E1918]/15 text-[#5C524E] hover:border-[#1E1918] hover:text-[#1E1918]'
                    }`}
                  >
                    {CAMERA_PRESETS[preset].label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setTurntable((t) => !t)}
                  aria-label={turntable ? 'Pause turntable rotation' : 'Play turntable rotation'}
                  aria-pressed={turntable}
                  className={`inline-flex items-center gap-1 border px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                    turntable
                      ? 'border-[#790B13] bg-[#790B13] text-[#FFF0DC]'
                      : 'border-[#1E1918]/15 text-[#5C524E] hover:border-[#790B13]'
                  }`}
                >
                  {turntable ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  <span>Turntable</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFinish(initialFinish);
                    setExploded(0);
                    setTurntable(true);
                    handleSelectPreset('hero');
                  }}
                  aria-label="Reset 3D watch camera and layers"
                  className="border border-[#1E1918]/15 p-1.5 text-[#5C524E] hover:border-[#790B13] hover:text-[#790B13]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
