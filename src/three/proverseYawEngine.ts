/**
 * PRANDTL // Proverse Yaw Lab
 * Copyright (c) 2026 PHOENIX <137.suddu@gmail.com>
 * (Instagram: https://www.instagram.com/suddu.i/ | Discord: 137.suddu)
 *
 * SPDX-License-Identifier: GPL-3.0-or-later AND CC-BY-SA-4.0
 * Scientific Basis:
 * Albion H. Bowers et al., "Experimental Flight Validation of the Prandtl 1933 Bell Spanload",
 * NASA/TM-20210014683 (July 2021) — https://albionbowers.com/research/
 */

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export type ModelKey = "d4" | "d3c" | "d1" | "pm" | "larc" | "ellip" | "fan";
export type ManeuverMode = "left" | "level" | "right" | "auto" | "manual";
export type WandMode = "tip" | "ducp" | "mid" | "off";
export type FanMode = "orig" | "bell";
export type CameraViewKey = "iso" | "front" | "aft" | "tip" | "top";

export interface ModelSpec {
  name: string;
  label: string;
  spanVis: number;
  rootC: number;
  tipC: number;
  sweepDeg: number;
  dihedralDeg: number;
  AR: number;
  desCL: number;
  hasPod: boolean;
  hasSting: boolean;
  hasFOSS: boolean;
  hasPorts: boolean;
  isFan: boolean;
  muDef: number;
  spec: string;
}

export const PRANDTL_MODELS: Record<ModelKey, ModelSpec> = {
  d4: {
    name: "Prandtl-D4",
    label: "Prandtl-D4 (50 ft · Piloted Glider)",
    spanVis: 11.4,
    rootC: 1.46,
    tipC: 0.34,
    sweepDeg: 22,
    dihedralDeg: 2.5,
    AR: 15.4,
    desCL: 0.62,
    hasPod: true,
    hasSting: false,
    hasFOSS: false,
    hasPorts: false,
    isFan: false,
    muDef: 1.0,
    spec: "50 ft · Piloted",
  },
  d3c: {
    name: "Prandtl-D3 / D3c",
    label: "Prandtl-D3 / D3c (25 ft · FOSS & 89 Ports)",
    spanVis: 10.4,
    rootC: 1.32,
    tipC: 0.33,
    sweepDeg: 24,
    dihedralDeg: 2.0,
    AR: 15.4,
    desCL: 0.6,
    hasPod: false,
    hasSting: false,
    hasFOSS: true,
    hasPorts: true,
    isFan: false,
    muDef: 1.0,
    spec: "25 ft · FOSS + 89 Ports",
  },
  d1: {
    name: "Prandtl-D1 / D2",
    label: "Prandtl-D1 / D2 (12.5 ft · Flight Mech)",
    spanVis: 8.6,
    rootC: 1.15,
    tipC: 0.32,
    sweepDeg: 25,
    dihedralDeg: 1.5,
    AR: 15.6,
    desCL: 0.55,
    hasPod: false,
    hasSting: false,
    hasFOSS: false,
    hasPorts: false,
    isFan: false,
    muDef: 1.0,
    spec: "12.5 ft · 14 lb",
  },
  pm: {
    name: "Prandtl-M",
    label: "Prandtl-M (Mars 3U CubeSat · M0.5)",
    spanVis: 6.8,
    rootC: 1.45,
    tipC: 0.44,
    sweepDeg: 29,
    dihedralDeg: 3.0,
    AR: 4.0,
    desCL: 0.5,
    hasPod: true,
    hasSting: false,
    hasFOSS: false,
    hasPorts: false,
    isFan: false,
    muDef: 1.0,
    spec: "31.25 in · Mars M0.5",
  },
  larc: {
    name: "LaRC 6-ft Tunnel",
    label: "LaRC 6-ft Tunnel Model (Sting + Fan)",
    spanVis: 8.8,
    rootC: 1.18,
    tipC: 0.31,
    sweepDeg: 24,
    dihedralDeg: 1.5,
    AR: 15.3,
    desCL: 0.6,
    hasPod: false,
    hasSting: true,
    hasFOSS: false,
    hasPorts: false,
    isFan: false,
    muDef: 1.0,
    spec: "6 ft · LaRC 12-ft",
  },
  ellip: {
    name: "1921 Elliptical",
    label: "1921 Elliptical Baseline (μ=0)",
    spanVis: 8.5,
    rootC: 1.36,
    tipC: 0.14,
    sweepDeg: 2,
    dihedralDeg: 0.5,
    AR: 12.2,
    desCL: 0.6,
    hasPod: false,
    hasSting: false,
    hasFOSS: false,
    hasPorts: false,
    isFan: false,
    muDef: 0.0,
    spec: "1921 Baseline · μ=0",
  },
  fan: {
    name: "5-Blade Bell Fan",
    label: "5-Blade Bell Fan (86.2 vs 92.1 dB)",
    spanVis: 5.2,
    rootC: 0.9,
    tipC: 0.7,
    sweepDeg: 0,
    dihedralDeg: 0.0,
    AR: 4.0,
    desCL: 0.7,
    hasPod: false,
    hasSting: false,
    hasFOSS: false,
    hasPorts: false,
    isFan: true,
    muDef: 1.0,
    spec: "5-Blade · 86.2 dB",
  },
};

export interface SimConfigState {
  modelKey: ModelKey;
  mu: number;
  targetMu: number;
  alpha: number;
  rollCmd: number;
  trim: number;
  speed: number;
  maneuver: ManeuverMode;
  showSpanload: boolean;
  showSheet: boolean;
  showCurl: boolean;
  showSmoke: boolean;
  showPiv: boolean;
  showWash: boolean;
  showVectors: boolean;
  showTwist: boolean;
  showSensors: boolean;
  showCompass: boolean;
  showFlex: boolean;
  pivZ: number;
  wandMode: WandMode;
  fanMode: FanMode;
  invActive: boolean;
  invTaper: number;
  invSweep: number;
  invAR: number;
  invCL: number;
}

export interface AeroMetrics {
  CL: number;
  CD: number;
  LD: number;
  cn: number;
  ducp: number | null;
  diPct: number;
  washout: number;
}

export interface LiveTelemetry {
  mu: number;
  targetMu: number;
  rollCmd: number;
  rollElevon: number;
  elL: number;
  elR: number;
  CL: number;
  CD: number;
  LD: number;
  cn: number;
  ducp: number | null;
  diPct: number;
  washout: number;
  engineLabel: string;
  fps: number;
  isRecording: boolean;
  isDemo: boolean;
  recSeconds: number;
  simTime: number;
  modelKey: ModelKey;
  alpha: number;
  trim: number;
  speed: number;
  fanMode: FanMode;
  invActive: boolean;
  invTaper: number;
  invSweep: number;
  invAR: number;
  invCL: number;
}

// ---------------------------------------------------------------------------
// Pure Aerodynamic Functions (Exported for 2D Inspector & 5-Tab Lab Drawer)
// ---------------------------------------------------------------------------

export function gammaDistribution(
  eta: number,
  mu: number,
  rollDeg = 0,
  trimDeg = 0
): number {
  const e2 = eta * eta;
  if (e2 >= 1) return 0;
  const base = (1 - mu * e2) * Math.sqrt(1 - e2);
  let elev = 0;
  const ae = Math.abs(eta);
  if (ae >= 0.68 && ae <= 0.96) {
    const blend = Math.sin(((ae - 0.68) / 0.28) * Math.PI);
    const sign = eta >= 0 ? -1 : 1;
    elev = (sign * (rollDeg / 15) * 0.18 + (trimDeg / 10) * 0.12) * blend;
  }
  return Math.max(-0.25, base + elev);
}

/**
 * Exact Glauert induced wash: w(eta) = (1 + 0.5*mu) - 3*mu*eta^2
 * Positive = Downwash, Negative = Upwash. DUCP = 70.71% at mu = 1.0.
 */
export function inducedWash(eta: number, mu: number): number {
  return 1 + 0.5 * mu - 3 * mu * eta * eta;
}

export function computeDUCP(mu: number): number | null {
  if (mu <= 0.4001) return null;
  const e2 = (1 + 0.5 * mu) / (3 * mu);
  return e2 < 1 ? Math.sqrt(e2) : null;
}

export function computePrandtlTwistDeg(
  absEta: number,
  mu: number,
  modelKey: ModelKey,
  invActive: boolean,
  invTaper: number,
  invAR: number,
  invCL: number
): number {
  if (mu < 0.001) return 0.0;
  const m = PRANDTL_MODELS[modelKey];
  const taper = invActive ? invTaper : m.tipC / m.rootC;
  const AR = invActive ? invAR : m.AR;
  const desCL = invActive ? invCL : m.desCL;

  const e = Math.min(0.995, Math.max(0, absEta));
  const cNorm = 1 - e + taper * e;
  const cAvg = 0.5 * (1 + taper);
  const gBell = (1 - mu * e * e) * Math.sqrt(Math.max(0.0001, 1 - e * e));
  const clLocal =
    ((desCL * cAvg * (4 / Math.PI) * (1 / (1 - 0.25 * mu)) * gBell) /
      Math.max(0.16, cNorm));
  const alphaEff = (clLocal / (2 * Math.PI)) * (180 / Math.PI);
  const alphaInd =
    (desCL / (Math.PI * Math.max(4, AR))) *
    inducedWash(e, mu) *
    (180 / Math.PI) *
    2.15;
  const alpha0 = -2.4 * (1 - 0.88 * e);

  const raw = alphaEff + alphaInd + alpha0;
  const rootRef =
    (((desCL * cAvg * (4 / Math.PI) * (1 / (1 - 0.25 * mu))) / (2 * Math.PI)) *
      (180 / Math.PI)) +
    (desCL / (Math.PI * Math.max(4, AR))) *
      (1 + 0.5 * mu) *
      (180 / Math.PI) *
      2.15 -
    2.4;

  const washoutCurve = (raw - rootRef) * 1.15 - 2.2 * mu * Math.pow(e, 2.1);
  return 4.8 * mu + washoutCurve * mu;
}

export function computeAeroMetrics(cfg: {
  modelKey: ModelKey;
  mu: number;
  alpha: number;
  trim: number;
  invActive: boolean;
  invTaper: number;
  invAR: number;
  invCL: number;
}): AeroMetrics {
  const m = PRANDTL_MODELS[cfg.modelKey];
  const aEff = cfg.alpha + 2.4 + cfg.trim * 0.08;
  let CL =
    aEff <= 9.5
      ? 0.088 * aEff
      : 0.088 * 9.5 -
        0.032 * Math.min(aEff - 9.5, 8) +
        0.004 * Math.max(0, aEff - 17.5);
  CL = Math.max(-0.35, Math.min(1.16, CL));

  const offDesign = Math.abs(CL - 0.6);
  const bellBonus = cfg.mu * (0.1187 - 0.14 * offDesign * offDesign);
  const CD0 = 0.017 + 0.0012 * Math.abs(cfg.trim) + (m.hasPod ? 0.004 : 0);
  const AR = cfg.invActive ? cfg.invAR : m.AR;
  const CDi = ((CL * CL) / (Math.PI * AR * 0.96)) * (1 - bellBonus);
  const stallDrag = aEff > 9.5 ? 0.014 * Math.pow(aEff - 9.5, 1.35) : 0;
  const CD = CD0 + CDi + stallDrag;
  const LD = CL / Math.max(0.005, CD);

  const cn = -5.8 * CL * (1 - cfg.mu) + (5.2 * CL - 0.25) * cfg.mu;
  const ducp = computeDUCP(cfg.mu);
  const twistRoot = computePrandtlTwistDeg(
    0.0,
    cfg.mu,
    cfg.modelKey,
    cfg.invActive,
    cfg.invTaper,
    cfg.invAR,
    cfg.invCL
  );
  const twistTip = computePrandtlTwistDeg(
    0.98,
    cfg.mu,
    cfg.modelKey,
    cfg.invActive,
    cfg.invTaper,
    cfg.invAR,
    cfg.invCL
  );
  return {
    CL,
    CD,
    LD,
    cn,
    ducp,
    diPct: -bellBonus * 100,
    washout: twistTip - twistRoot,
  };
}

// ---------------------------------------------------------------------------
// Pre-allocated scratch helpers (zero GC inside animation loop)
// ---------------------------------------------------------------------------
const _upVec = new THREE.Vector3(0, 1, 0);
const _dirTmp = new THREE.Vector3();
const _vStartTmp = new THREE.Vector3();
const _teVecTmp = new THREE.Vector3();
const _zoomOffsetTmp = new THREE.Vector3();
const _colorTmp = new THREE.Color();

function airfoilXY(u: number, thickness = 0.11, camber = 0.022) {
  const yt =
    5 *
    thickness *
    (0.2969 * Math.sqrt(u) -
      0.126 * u -
      0.3516 * u * u +
      0.2843 * u * u * u -
      0.1015 * u * u * u * u);
  const yc = camber * 4 * u * (1 - u);
  return { upper: yc + yt, lower: yc - yt };
}

// Shared unit geometries (never disposed per-group rebuild)
const _sharedCylGeo = new THREE.CylinderGeometry(1, 1, 1, 10);
_sharedCylGeo.userData.cached = true;
const _sharedConeGeo = new THREE.ConeGeometry(1, 1, 12);
_sharedConeGeo.userData.cached = true;
const _sharedAnchorGeo = new THREE.SphereGeometry(0.072, 10, 10);
_sharedAnchorGeo.userData.cached = true;
const _sharedDotGeo = new THREE.SphereGeometry(0.055, 8, 8);
_sharedDotGeo.userData.cached = true;
const _sharedWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
_sharedWhiteMat.userData.cached = true;
const _sharedCyanDotMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
_sharedCyanDotMat.userData.cached = true;

function disposeGroupDeep(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry && !mesh.geometry.userData?.cached) {
      mesh.geometry.dispose();
    }
    const mat = (mesh as THREE.Mesh & { material?: THREE.Material | THREE.Material[] }).material;
    if (mat) {
      const mats = Array.isArray(mat) ? mat : [mat];
      for (const m of mats) {
        if (m.userData?.cached) continue;
        const anyMat = m as unknown as { map?: THREE.Texture | null };
        if (anyMat.map && !anyMat.map.userData?.cached) anyMat.map.dispose();
        m.dispose();
      }
    }
  });
}

function clearAndDisposeGroup(group: THREE.Group) {
  while (group.children.length > 0) {
    const ch = group.children[group.children.length - 1];
    group.remove(ch);
    disposeGroupDeep(ch);
  }
}

function makeLabelUncached(
  text: string,
  color: string
): THREE.SpriteMaterial {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 60;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "rgba(7, 9, 14, 0.86)";
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(6, 8, 244, 44, 9);
  else ctx.rect(6, 8, 244, 44);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.font = 'bold 20px "IBM Plex Mono", ui-monospace, monospace';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 128, 30);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.userData.cached = true;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
  });
  mat.userData.cached = true;
  return mat;
}

function makeBoldArrow(
  dir: THREE.Vector3,
  origin: THREE.Vector3,
  length: number,
  hexColor: number,
  shaftR = 0.032,
  headR = 0.11,
  headL = 0.3,
  withHalo = false,
  matCache?: Map<number, THREE.MeshBasicMaterial>,
  haloCache?: Map<number, THREE.MeshBasicMaterial>
): THREE.Group {
  const grp = new THREE.Group();
  const clampedHeadL = Math.min(headL, length * 0.45);
  const shaftL = Math.max(0.04, length - clampedHeadL);

  let mat = matCache?.get(hexColor);
  if (!mat) {
    mat = new THREE.MeshBasicMaterial({ color: hexColor });
    if (matCache) {
      mat.userData.cached = true;
      matCache.set(hexColor, mat);
    }
  }

  const shaft = new THREE.Mesh(_sharedCylGeo, mat);
  shaft.scale.set(shaftR, shaftL, shaftR);
  shaft.position.y = shaftL * 0.5;
  const head = new THREE.Mesh(_sharedConeGeo, mat);
  head.scale.set(headR, clampedHeadL, headR);
  head.position.y = shaftL + clampedHeadL * 0.5;
  grp.add(shaft, head);

  if (withHalo) {
    let haloMat = haloCache?.get(hexColor);
    if (!haloMat) {
      haloMat = new THREE.MeshBasicMaterial({
        color: hexColor,
        transparent: true,
        opacity: 0.28,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      if (haloCache) {
        haloMat.userData.cached = true;
        haloCache.set(hexColor, haloMat);
      }
    }
    const halo = new THREE.Mesh(_sharedCylGeo, haloMat);
    halo.scale.set(shaftR * 2.2, shaftL, shaftR * 2.2);
    halo.position.y = shaftL * 0.5;
    grp.add(halo);
  }

  grp.position.copy(origin);
  grp.quaternion.setFromUnitVectors(_upVec, _dirTmp.copy(dir).normalize());
  return grp;
}

export interface ProverseYawController {
  syncConfig: (patch: Partial<SimConfigState>) => void;
  setModel: (key: ModelKey) => void;
  morphMu: (target: number) => void;
  setManeuver: (mode: ManeuverMode) => void;
  setCamera: (preset: CameraViewKey) => void;
  exportOBJ: () => void;
  takeScreenshot: () => void;
  startRecording: (asDemo?: boolean) => void;
  stopRecording: () => void;
  getTelemetry: () => LiveTelemetry;
  dispose: () => void;
}

export interface ProverseYawCallbacks {
  onTelemetry?: (tel: LiveTelemetry) => void;
  onToast?: (msg: string, ms?: number) => void;
  onError?: (msg: string) => void;
  onConfigSync?: (patch: Partial<SimConfigState>) => void;
  onRenderFrame?: (tel: LiveTelemetry) => void;
}

export function mountProverseYawEngine(
  container: HTMLElement,
  initialConfig: SimConfigState,
  callbacks: ProverseYawCallbacks = {}
): ProverseYawController {
  // Detect software WebGL strictly for rendering cost / frame pacing
  const isSoftwareGl = (() => {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  })();

  const state: SimConfigState & {
    autoRollPhase: number;
    rollElevon: number;
    bankAngle: number;
    yawAngle: number;
  } = {
    ...initialConfig,
    autoRollPhase: 0.0,
    rollElevon: 0.0,
    bankAngle: 0.0,
    yawAngle: 0.0,
  };

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: "high-performance",
    });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "WebGL failed to initialize.";
    callbacks.onError?.(msg);
    throw err;
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setPixelRatio(
    isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5)
  );
  renderer.setSize(
    container.clientWidth || window.innerWidth,
    container.clientHeight || window.innerHeight
  );
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07090e);
  scene.fog = new THREE.FogExp2(0x07090e, 0.021);

  // Studio RoomEnvironment reflection for metallic struts, elevons, sting, and pods
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmremGenerator.dispose();

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;
  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 140);
  camera.position.set(7.4, 3.6, 13.6);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.08;
  controls.enableZoom = false; // Custom logarithmic trackpad/pinch zoom
  controls.target.set(0, 0.2, 3.4);
  controls.maxDistance = 44;
  controls.minDistance = 1.6;

  // Custom low-latency logarithmic zoom + touch pinch
  let zoomVel = 0.0;
  let camGoalPos: THREE.Vector3 | null = null;
  let camGoalTarget: THREE.Vector3 | null = null;

  const setCam = (
    px: number,
    py: number,
    pz: number,
    tx: number,
    ty: number,
    tz: number
  ) => {
    zoomVel = 0;
    if (isSoftwareGl) {
      camera.position.set(px, py, pz);
      controls.target.set(tx, ty, tz);
      camGoalPos = null;
      camGoalTarget = null;
    } else {
      camGoalPos = new THREE.Vector3(px, py, pz);
      camGoalTarget = new THREE.Vector3(tx, ty, tz);
    }
  };

  const onControlsStart = () => {
    camGoalPos = null;
    camGoalTarget = null;
  };
  controls.addEventListener("start", onControlsStart);

  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    camGoalPos = null;
    camGoalTarget = null;
    let dy = e.deltaY;
    if (e.deltaMode === 1) dy *= 24;
    else if (e.deltaMode === 2) dy *= 240;
    const gain = e.ctrlKey ? 0.018 : 0.0024;
    const impulse = Math.max(-0.45, Math.min(0.45, dy * gain));
    zoomVel = Math.max(-1.6, Math.min(1.6, zoomVel + impulse));
  };
  renderer.domElement.addEventListener("wheel", onWheel, { passive: false });

  let lastPinchDist = 0;
  const onTouchStart = (e: TouchEvent) => {
    if (e.touches.length === 2) {
      lastPinchDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
    }
  };
  const onTouchMove = (e: TouchEvent) => {
    if (e.touches.length === 2 && lastPinchDist > 0) {
      e.preventDefault();
      camGoalPos = null;
      camGoalTarget = null;
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const ratio = lastPinchDist / Math.max(1, dist);
      zoomVel = Math.max(-1.6, Math.min(1.6, zoomVel + Math.log(ratio) * 1.4));
      lastPinchDist = dist;
    }
  };
  const onTouchEnd = () => {
    lastPinchDist = 0;
  };
  renderer.domElement.addEventListener("touchstart", onTouchStart, {
    passive: true,
  });
  renderer.domElement.addEventListener("touchmove", onTouchMove, {
    passive: false,
  });
  renderer.domElement.addEventListener("touchend", onTouchEnd, {
    passive: true,
  });

  // WebGL context loss safety
  const onContextLost = (e: Event) => {
    e.preventDefault();
    callbacks.onError?.("WebGL context lost. Attempting to restore...");
  };
  renderer.domElement.addEventListener("webglcontextlost", onContextLost);

  // Studio 3-point warm/cool lighting rig
  scene.add(new THREE.HemisphereLight(0x9ec5f0, 0x161d29, 0.72));
  const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.9);
  keyLight.position.set(10, 15, 9);
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.95);
  rimLight.position.set(-10, 5, -12);
  scene.add(rimLight);
  const fillLight = new THREE.DirectionalLight(0xf0b942, 0.38);
  fillLight.position.set(0, -8, 6);
  scene.add(fillLight);

  const grid = new THREE.GridHelper(36, 36, 0x1e293b, 0x0f172a);
  grid.position.set(0, -2.8, 5.5);
  scene.add(grid);

  const aircraftGroup = new THREE.Group();
  aircraftGroup.rotation.order = "YXZ";
  scene.add(aircraftGroup);

  let wingMesh: THREE.Mesh | null = null;
  let leftElevonMesh: THREE.Mesh | null = null;
  let rightElevonMesh: THREE.Mesh | null = null;
  let fanHubGroup: THREE.Group | null = null;
  let tunnelFanGroup: THREE.Group | null = null;

  const spanloadGroup = new THREE.Group();
  const twistRibsGroup = new THREE.Group();
  const washCurtainGroup = new THREE.Group();
  const forceVecGroup = new THREE.Group();
  const sensorGroup = new THREE.Group();
  aircraftGroup.add(
    spanloadGroup,
    twistRibsGroup,
    washCurtainGroup,
    forceVecGroup,
    sensorGroup
  );

  // Per-engine caches for zero-GC label sprites & arrow materials
  const labelMatCache = new Map<string, THREE.SpriteMaterial>();
  const arrowMatCache = new Map<number, THREE.MeshBasicMaterial>();
  const haloMatCache = new Map<number, THREE.MeshBasicMaterial>();
  const makeLabel = (text: string, color = "#f0b942", scale = 1.0): THREE.Sprite => {
    const key = `${text}|${color}`;
    let mat = labelMatCache.get(key);
    if (!mat) {
      if (labelMatCache.size > 96) {
        const oldestKey = labelMatCache.keys().next().value;
        if (oldestKey !== undefined) {
          const old = labelMatCache.get(oldestKey);
          old?.map?.dispose();
          old?.dispose();
          labelMatCache.delete(oldestKey);
        }
      }
      mat = makeLabelUncached(text, color);
      labelMatCache.set(key, mat);
    }
    const sp = new THREE.Sprite(mat);
    sp.scale.set(1.4 * scale, 0.33 * scale, 1);
    return sp;
  };

  // -------------------------------------------------------------------------
  // Wing geometry & flush elevon lofting
  // -------------------------------------------------------------------------
  const getAero = () =>
    computeAeroMetrics({
      modelKey: state.modelKey,
      mu: state.mu,
      alpha: state.alpha,
      trim: state.trim,
      invActive: state.invActive,
      invTaper: state.invTaper,
      invAR: state.invAR,
      invCL: state.invCL,
    });

  const evalWingPoint = (
    eta: number,
    u: number,
    isUpper: boolean,
    m: ModelSpec,
    aero: AeroMetrics
  ) => {
    const halfSpan = m.spanVis * 0.5;
    const sweepRad =
      ((state.invActive ? state.invSweep : m.sweepDeg) * Math.PI) / 180;
    const dihRad = (m.dihedralDeg * Math.PI) / 180;
    const taper = state.invActive ? state.invTaper : m.tipC / m.rootC;
    const rootC = m.rootC;
    const tipC = rootC * taper;
    const flexAmp = state.showFlex ? 0.34 * Math.max(0, aero.CL / 0.6) : 0;

    const ae = Math.abs(eta);
    const x = eta * halfSpan;
    const chord =
      state.modelKey === "ellip"
        ? rootC * Math.sqrt(Math.max(0.015, 1 - ae * ae))
        : rootC * (1 - ae) + tipC * ae;

    const zLE = ae * halfSpan * Math.tan(sweepRad) - 0.25 * chord;
    const yBase = ae * halfSpan * Math.tan(dihRad) + flexAmp * Math.pow(ae, 2.2);

    const twistDeg = computePrandtlTwistDeg(
      ae,
      state.mu,
      state.modelKey,
      state.invActive,
      state.invTaper,
      state.invAR,
      state.invCL
    );
    const twRad = (twistDeg * Math.PI) / 180;
    const cosT = Math.cos(twRad);
    const sinT = Math.sin(twRad);

    const thick = 0.115 * (1 - 0.32 * ae);
    const camber = 0.025 * (1 - 0.85 * ae) * (0.25 + 0.75 * state.mu);
    const af = airfoilXY(u, thick, camber);
    const yLocal = (isUpper ? af.upper : af.lower) * chord;
    const zLocal = (u - 0.25) * chord;

    const zRot = zLocal * cosT + yLocal * sinT;
    const yRot = -zLocal * sinT + yLocal * cosT;
    return { x, y: yBase + yRot, z: zLE + 0.25 * chord + zRot };
  };

  function buildFlushElevonMesh(side: number, m: ModelSpec, aero: AeroMetrics) {
    const etaA = side > 0 ? 0.68 : -0.96;
    const etaB = side > 0 ? 0.96 : -0.68;
    const U_HINGE = 0.72;
    const NS = 16;
    const NC = 14;
    const pos: number[] = [];
    const idx: number[] = [];

    for (let i = 0; i <= NS; i++) {
      const eta = etaA + (i / NS) * (etaB - etaA);
      for (let j = 0; j <= NC; j++) {
        const half = NC / 2;
        let u: number;
        let isUpper: boolean;
        if (j <= half) {
          isUpper = true;
          u = 1.0 - (j / half) * (1.0 - U_HINGE);
        } else {
          isUpper = false;
          u = U_HINGE + ((j - half) / half) * (1.0 - U_HINGE);
        }
        const pt = evalWingPoint(eta, u, isUpper, m, aero);
        pos.push(pt.x, pt.y, pt.z);
      }
    }
    const stride = NC + 1;
    for (let i = 0; i < NS; i++) {
      for (let j = 0; j < NC; j++) {
        const a = i * stride + j;
        const b = (i + 1) * stride + j;
        const c = (i + 1) * stride + (j + 1);
        const d = i * stride + (j + 1);
        idx.push(a, b, d, b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    const posArr = new Float32Array(pos);
    geo.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();

    const pAu = evalWingPoint(etaA, U_HINGE, true, m, aero);
    const pAl = evalWingPoint(etaA, U_HINGE, false, m, aero);
    const pBu = evalWingPoint(etaB, U_HINGE, true, m, aero);
    const pBl = evalWingPoint(etaB, U_HINGE, false, m, aero);
    const hA = new THREE.Vector3(
      0.5 * (pAu.x + pAl.x),
      0.5 * (pAu.y + pAl.y),
      0.5 * (pAu.z + pAl.z)
    );
    const hB = new THREE.Vector3(
      0.5 * (pBu.x + pBl.x),
      0.5 * (pBu.y + pBl.y),
      0.5 * (pBu.z + pBl.z)
    );
    const hingeAxis = hB.clone().sub(hA).normalize();

    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        color: 0xe6be5c,
        metalness: 0.48,
        roughness: 0.28,
        side: THREE.DoubleSide,
      })
    );
    mesh.userData = {
      neutralPos: new Float32Array(posArr),
      hingeAnchor: hA,
      hingeAxis,
    };
    return mesh;
  }

  function rotateElevonMesh(mesh: THREE.Mesh | null, teUpDeg: number) {
    if (!mesh || !mesh.userData.neutralPos) return;
    const prevDeg = mesh.userData.lastTeUpDeg as number | undefined;
    if (prevDeg !== undefined && Math.abs(teUpDeg - prevDeg) < 0.04) return;
    mesh.userData.lastTeUpDeg = teUpDeg;
    const { neutralPos, hingeAnchor: a, hingeAxis: k } = mesh.userData as {
      neutralPos: Float32Array;
      hingeAnchor: THREE.Vector3;
      hingeAxis: THREE.Vector3;
    };
    const posAttr = mesh.geometry.attributes.position as THREE.BufferAttribute;
    const out = posAttr.array as Float32Array;

    const phi = (-teUpDeg * Math.PI) / 180;
    const cosP = Math.cos(phi);
    const sinP = Math.sin(phi);
    const oneMC = 1 - cosP;

    for (let i = 0; i < neutralPos.length; i += 3) {
      const vx = neutralPos[i] - a.x;
      const vy = neutralPos[i + 1] - a.y;
      const vz = neutralPos[i + 2] - a.z;

      const kDotV = k.x * vx + k.y * vy + k.z * vz;
      const cx = k.y * vz - k.z * vy;
      const cy = k.z * vx - k.x * vz;
      const cz = k.x * vy - k.y * vx;

      out[i] = a.x + vx * cosP + cx * sinP + k.x * kDotV * oneMC;
      out[i + 1] = a.y + vy * cosP + cy * sinP + k.y * kDotV * oneMC;
      out[i + 2] = a.z + vz * cosP + cz * sinP + k.z * kDotV * oneMC;
    }
    posAttr.needsUpdate = true;
    mesh.geometry.computeVertexNormals();
  }

  function buildUnifiedWing(m: ModelSpec, aero: AeroMetrics) {
    const NS = 84;
    const NC = 28;
    const U_HINGE = 0.72;
    const pos: number[] = [];
    const idx: number[] = [];

    for (let i = 0; i <= NS; i++) {
      const eta = -1 + (2 * i) / NS;
      for (let j = 0; j <= NC; j++) {
        const th = (j / NC) * Math.PI * 2;
        const u = 0.5 * (1 + Math.cos(th));
        const pt = evalWingPoint(eta, u, j <= NC / 2, m, aero);
        pos.push(pt.x, pt.y, pt.z);
      }
    }
    const stride = NC + 1;
    for (let i = 0; i < NS; i++) {
      const etaMid = -1 + (2 * (i + 0.5)) / NS;
      const inElevSpan = Math.abs(etaMid) >= 0.68 && Math.abs(etaMid) <= 0.96;
      for (let j = 0; j < NC; j++) {
        const thMid = ((j + 0.5) / NC) * Math.PI * 2;
        const uMid = 0.5 * (1 + Math.cos(thMid));
        if (inElevSpan && uMid > U_HINGE) continue;
        const a = i * stride + j;
        const b = (i + 1) * stride + j;
        const c = (i + 1) * stride + (j + 1);
        const d = i * stride + (j + 1);
        idx.push(a, b, d, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();

    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        color: state.modelKey === "ellip" ? 0x94a3b8 : 0xe2e8f0,
        metalness: 0.28,
        roughness: 0.34,
        side: THREE.DoubleSide,
      })
    );

    const seamMat = new THREE.LineBasicMaterial({
      color: 0x0f172a,
      transparent: true,
      opacity: 0.9,
    });
    for (const side of [-1, 1]) {
      for (const isUpper of [true, false]) {
        const pts: THREE.Vector3[] = [];
        for (let k = 0; k <= 16; k++) {
          const p = evalWingPoint(
            side * (0.68 + (k / 16) * 0.28),
            U_HINGE,
            isUpper,
            m,
            aero
          );
          pts.push(
            new THREE.Vector3(p.x, p.y + (isUpper ? 0.004 : -0.004), p.z)
          );
        }
        mesh.add(
          new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), seamMat)
        );
      }
    }
    return mesh;
  }

  function buildFanModel() {
    const grp = new THREE.Group();
    const hubGeo = new THREE.CylinderGeometry(0.68, 0.72, 0.55, 28);
    hubGeo.rotateX(Math.PI / 2);
    grp.add(
      new THREE.Mesh(
        hubGeo,
        new THREE.MeshStandardMaterial({
          color: 0x1e293b,
          metalness: 0.65,
          roughness: 0.32,
        })
      )
    );
    const bladeMat = new THREE.MeshStandardMaterial({
      color: state.fanMode === "bell" ? 0xf0b942 : 0x94a3b8,
      metalness: 0.38,
      roughness: 0.34,
      side: THREE.DoubleSide,
    });
    for (let b = 0; b < 5; b++) {
      const bGrp = new THREE.Group();
      bGrp.rotation.z = (b / 5) * Math.PI * 2;
      const NR = 16;
      const NC = 8;
      const pos: number[] = [];
      const idx: number[] = [];
      for (let i = 0; i <= NR; i++) {
        const rNorm = i / NR;
        const r = 0.68 + rNorm * 1.75;
        const chord = 0.72 * (0.8 + 0.35 * Math.sin(rNorm * Math.PI));
        const pitchDeg =
          state.fanMode === "bell"
            ? rNorm < 0.68
              ? 38 - 10 * rNorm
              : 31.2 - 28 * ((rNorm - 0.68) / 0.32)
            : 36 - 14 * rNorm;
        const pRad = (pitchDeg * Math.PI) / 180;
        for (let j = 0; j <= NC; j++) {
          const u = j / NC;
          pos.push(
            r,
            (u - 0.5) * chord * Math.cos(pRad),
            (u - 0.5) * chord * Math.sin(pRad)
          );
        }
      }
      for (let i = 0; i < NR; i++) {
        for (let j = 0; j < NC; j++) {
          const a = i * (NC + 1) + j;
          const b1 = (i + 1) * (NC + 1) + j;
          const c = b1 + 1;
          const d = a + 1;
          idx.push(a, b1, d, b1, c, d);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      bGrp.add(new THREE.Mesh(g, bladeMat));
      grp.add(bGrp);
    }
    return grp;
  }

  function buildTwistRibs(m: ModelSpec, aero: AeroMetrics) {
    clearAndDisposeGroup(twistRibsGroup);
    twistRibsGroup.visible = state.showTwist && !m.isFan;
    if (!twistRibsGroup.visible) return;
    const stations = [0.0, 0.3, 0.5, 0.71, 0.9, 0.98];
    const halfSpan = m.spanVis * 0.5;
    const sweepRad =
      ((state.invActive ? state.invSweep : m.sweepDeg) * Math.PI) / 180;
    const dihRad = (m.dihedralDeg * Math.PI) / 180;
    const flexAmp = state.showFlex ? 0.34 * Math.max(0, aero.CL / 0.6) : 0;

    for (const eta of stations) {
      const pts: THREE.Vector3[] = [];
      for (let j = 0; j <= 32; j++) {
        const p = evalWingPoint(
          eta,
          0.5 * (1 + Math.cos((j / 32) * Math.PI * 2)),
          j <= 16,
          m,
          aero
        );
        pts.push(new THREE.Vector3(p.x, p.y, p.z));
      }
      const isDUCP = Math.abs(eta - 0.71) < 0.02;
      twistRibsGroup.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(pts),
          new THREE.LineBasicMaterial({
            color: isDUCP ? 0x38bdf8 : 0xf0b942,
          })
        )
      );
      const x = eta * halfSpan;
      const yBase =
        eta * halfSpan * Math.tan(dihRad) + flexAmp * Math.pow(eta, 2.2);
      const zQC = eta * halfSpan * Math.tan(sweepRad);
      const chord = m.rootC * (1 - eta) + m.tipC * eta;
      twistRibsGroup.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(x, yBase, zQC - 0.42 * chord),
            new THREE.Vector3(x, yBase, zQC + 0.9 * chord),
          ]),
          new THREE.LineBasicMaterial({
            color: 0x94a3b8,
            transparent: true,
            opacity: 0.55,
          })
        )
      );
      const deg = computePrandtlTwistDeg(
        eta,
        state.mu,
        state.modelKey,
        state.invActive,
        state.invTaper,
        state.invAR,
        state.invCL
      );
      const sp = makeLabel(
        `${deg >= 0 ? "+" : ""}${deg.toFixed(1)}°${isDUCP ? " DUCP" : ""}`,
        isDUCP ? "#38bdf8" : "#f0b942",
        0.72
      );
      sp.position.set(x, yBase + 0.4, zQC + 0.12);
      twistRibsGroup.add(sp);
    }
  }

  function buildWashCurtain(m: ModelSpec, aero: AeroMetrics) {
    clearAndDisposeGroup(washCurtainGroup);
    washCurtainGroup.visible = state.showWash && !m.isFan;
    if (!washCurtainGroup.visible) return;
    const halfSpan = m.spanVis * 0.5;
    const sweepRad =
      ((state.invActive ? state.invSweep : m.sweepDeg) * Math.PI) / 180;
    const dihRad = (m.dihedralDeg * Math.PI) / 180;
    const flexAmp = state.showFlex ? 0.34 * Math.max(0, aero.CL / 0.6) : 0;
    const clScale = Math.max(0.25, aero.CL / 0.6);

    for (let i = -12; i <= 12; i++) {
      const eta = (i / 12) * 0.96;
      const ae = Math.abs(eta);
      const w = inducedWash(eta, state.mu);
      const mag = Math.abs(w) * 0.52 * clScale;
      if (mag < 0.06) continue;
      const x = eta * halfSpan;
      const y =
        ae * halfSpan * Math.tan(dihRad) + flexAmp * Math.pow(ae, 2.2) + 0.04;
      const z = ae * halfSpan * Math.tan(sweepRad) - 0.45;
      const isUp = w < 0;
      washCurtainGroup.add(
        new THREE.ArrowHelper(
          new THREE.Vector3(0, isUp ? 1 : -1, 0),
          new THREE.Vector3(x, isUp ? y - mag * 0.35 : y + mag * 0.35, z),
          Math.min(1.3, mag),
          isUp ? 0xf0b942 : 0x38bdf8,
          0.18,
          0.1
        )
      );
    }
  }

  // Pre-allocated persistent buffers for zero-GC spanload updates
  const SPAN_N = 80;
  const spanCurtainPos = new Float32Array((SPAN_N + 1) * 2 * 3);
  const spanCurtainCol = new Float32Array((SPAN_N + 1) * 2 * 3);
  const spanCurtainIdx: number[] = [];
  for (let i = 0; i < SPAN_N; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 3;
    const d = a + 2;
    spanCurtainIdx.push(a, b, d, b, c, d);
  }
  const spanCurtainGeo = new THREE.BufferGeometry();
  spanCurtainGeo.setAttribute(
    "position",
    new THREE.BufferAttribute(spanCurtainPos, 3)
  );
  spanCurtainGeo.setAttribute(
    "color",
    new THREE.BufferAttribute(spanCurtainCol, 3)
  );
  spanCurtainGeo.setIndex(spanCurtainIdx);
  const spanCurtainMesh = new THREE.Mesh(
    spanCurtainGeo,
    new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const spanEnvPos = new Float32Array((SPAN_N + 1) * 3);
  const spanEnvGeo = new THREE.BufferGeometry();
  spanEnvGeo.setAttribute("position", new THREE.BufferAttribute(spanEnvPos, 3));
  const spanEnvLine = new THREE.Line(
    spanEnvGeo,
    new THREE.LineBasicMaterial({ color: 0xfef08a })
  );
  const spanEllipPos = new Float32Array((SPAN_N + 1) * 3);
  const spanEllipGeo = new THREE.BufferGeometry();
  spanEllipGeo.setAttribute(
    "position",
    new THREE.BufferAttribute(spanEllipPos, 3)
  );
  const spanEllipLine = new THREE.Line(
    spanEllipGeo,
    new THREE.LineDashedMaterial({
      color: 0x94a3b8,
      dashSize: 0.22,
      gapSize: 0.14,
      transparent: true,
      opacity: 0.55,
    })
  );
  const spanArrowPool: THREE.ArrowHelper[] = [];
  for (let k = -9; k <= 9; k++) {
    const ah = new THREE.ArrowHelper(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(0, 0, 0),
      0.5,
      0xf0b942,
      0.15,
      0.08
    );
    spanArrowPool.push(ah);
  }
  const spanDotL = new THREE.Mesh(_sharedDotGeo, _sharedCyanDotMat);
  const spanDotR = new THREE.Mesh(_sharedDotGeo, _sharedCyanDotMat);
  const spanDynamicLabels = new THREE.Group();
  spanloadGroup.add(
    spanCurtainMesh,
    spanEnvLine,
    spanEllipLine,
    spanDotL,
    spanDotR,
    spanDynamicLabels
  );
  for (const ah of spanArrowPool) spanloadGroup.add(ah);
  let lastSpanLabelKey = "";

  function buildWholeWingSpanload(m: ModelSpec, aero: AeroMetrics) {
    spanloadGroup.visible = state.showSpanload && !m.isFan;
    if (!spanloadGroup.visible) return;

    const liftScale = (aero.CL / 0.6) * 1.95;
    const showEllip = state.mu > 0.05;
    spanEllipLine.visible = showEllip;

    for (let i = 0; i <= SPAN_N; i++) {
      const eta = -1 + (2 * i) / SPAN_N;
      const basePt = evalWingPoint(eta, 0.25, true, m, aero);
      const y0 = basePt.y + 0.025;

      const gVal = gammaDistribution(
        eta,
        state.mu,
        state.rollElevon,
        state.trim
      );
      const h = gVal * liftScale;
      const y1 = y0 + h;

      const wash = inducedWash(eta, state.mu);
      if (h < -0.01) _colorTmp.setHex(0xf43f5e);
      else if (wash < 0) _colorTmp.setHex(0x34d399);
      else _colorTmp.setHex(0xf0b942);

      const p6 = i * 6;
      spanCurtainPos[p6] = basePt.x;
      spanCurtainPos[p6 + 1] = y0;
      spanCurtainPos[p6 + 2] = basePt.z;
      spanCurtainPos[p6 + 3] = basePt.x;
      spanCurtainPos[p6 + 4] = y1;
      spanCurtainPos[p6 + 5] = basePt.z;

      spanCurtainCol[p6] = _colorTmp.r * 0.32;
      spanCurtainCol[p6 + 1] = _colorTmp.g * 0.32;
      spanCurtainCol[p6 + 2] = _colorTmp.b * 0.32;
      spanCurtainCol[p6 + 3] = _colorTmp.r;
      spanCurtainCol[p6 + 4] = _colorTmp.g;
      spanCurtainCol[p6 + 5] = _colorTmp.b;

      const p3 = i * 3;
      spanEnvPos[p3] = basePt.x;
      spanEnvPos[p3 + 1] = y1;
      spanEnvPos[p3 + 2] = basePt.z;

      if (showEllip) {
        const gEllip = Math.sqrt(Math.max(0, 1 - eta * eta));
        spanEllipPos[p3] = basePt.x;
        spanEllipPos[p3 + 1] = y0 + gEllip * liftScale;
        spanEllipPos[p3 + 2] = basePt.z;
      }
    }

    spanCurtainGeo.attributes.position.needsUpdate = true;
    spanCurtainGeo.attributes.color.needsUpdate = true;
    spanEnvGeo.attributes.position.needsUpdate = true;
    if (showEllip) {
      spanEllipGeo.attributes.position.needsUpdate = true;
      spanEllipLine.computeLineDistances();
    }

    for (let idx = 0; idx < spanArrowPool.length; idx++) {
      const k = idx - 9;
      const ah = spanArrowPool[idx];
      const eta = k * 0.1;
      const basePt = evalWingPoint(eta, 0.25, true, m, aero);
      const y0 = basePt.y + 0.025;
      const h =
        gammaDistribution(eta, state.mu, state.rollElevon, state.trim) *
        liftScale;
      if (Math.abs(h) < 0.06) {
        ah.visible = false;
        continue;
      }
      ah.visible = true;
      const wash = inducedWash(eta, state.mu);
      const colHex = h < 0 ? 0xf43f5e : wash < 0 ? 0x34d399 : 0xf0b942;
      ah.position.set(basePt.x, y0, basePt.z);
      _dirTmp.set(0, h >= 0 ? 1 : -1, 0);
      ah.setDirection(_dirTmp);
      ah.setLength(Math.abs(h), Math.min(0.18, Math.abs(h) * 0.32), 0.08);
      ah.setColor(colHex);
    }

    const rootPt = evalWingPoint(0, 0.25, true, m, aero);
    const rootH =
      gammaDistribution(0, state.mu, state.rollElevon, state.trim) * liftScale;
    const tipPt = evalWingPoint(0.99, 0.25, true, m, aero);
    const labelKey = `${aero.CL.toFixed(2)}|${aero.ducp ? (aero.ducp * 100).toFixed(1) : "none"}`;

    if (labelKey !== lastSpanLabelKey) {
      lastSpanLabelKey = labelKey;
      while (spanDynamicLabels.children.length > 0) {
        spanDynamicLabels.remove(spanDynamicLabels.children[spanDynamicLabels.children.length - 1]);
      }
      const lblRoot = makeLabel(
        `Γ₀ (CL ${aero.CL.toFixed(2)})`,
        "#f0b942",
        0.68
      );
      lblRoot.name = "root";
      spanDynamicLabels.add(lblRoot);
      if (aero.ducp) {
        const lblD = makeLabel(
          `DUCP ${(aero.ducp * 100).toFixed(1)}%`,
          "#38bdf8",
          0.62
        );
        lblD.name = "ducp";
        spanDynamicLabels.add(lblD);
      }
      const lblTip = makeLabel("Γ = 0", "#34d399", 0.52);
      lblTip.name = "tip";
      spanDynamicLabels.add(lblTip);
    }

    const lblRoot = spanDynamicLabels.getObjectByName("root");
    if (lblRoot) {
      lblRoot.position.set(
        rootPt.x,
        rootPt.y + rootH + (rootH >= 0 ? 0.34 : -0.34),
        rootPt.z
      );
    }
    const lblTip = spanDynamicLabels.getObjectByName("tip");
    if (lblTip) {
      lblTip.position.set(tipPt.x, tipPt.y + 0.28, tipPt.z);
    }

    if (aero.ducp) {
      spanDotL.visible = true;
      spanDotR.visible = true;
      const pL = evalWingPoint(-aero.ducp, 0.25, true, m, aero);
      const hL =
        gammaDistribution(-aero.ducp, state.mu, state.rollElevon, state.trim) *
        liftScale;
      spanDotL.position.set(pL.x, pL.y + 0.025 + hL, pL.z);

      const pR = evalWingPoint(aero.ducp, 0.25, true, m, aero);
      const hR =
        gammaDistribution(aero.ducp, state.mu, state.rollElevon, state.trim) *
        liftScale;
      spanDotR.position.set(pR.x, pR.y + 0.025 + hR, pR.z);

      const lblD = spanDynamicLabels.getObjectByName("ducp");
      if (lblD) {
        lblD.position.set(pR.x, pR.y + hR + 0.36, pR.z);
      }
    } else {
      spanDotL.visible = false;
      spanDotR.visible = false;
    }
  }

  function buildForceVectorTriangles(m: ModelSpec, aero: AeroMetrics) {
    clearAndDisposeGroup(forceVecGroup);
    forceVecGroup.visible = state.showVectors && !m.isFan;
    if (!forceVecGroup.visible) return;

    const halfSpan = m.spanVis * 0.5;
    const sweepRad =
      ((state.invActive ? state.invSweep : m.sweepDeg) * Math.PI) / 180;
    const dihRad = (m.dihedralDeg * Math.PI) / 180;
    const flexAmp = state.showFlex ? 0.34 * Math.max(0, aero.CL / 0.6) : 0;
    const etaOut = 0.82;
    const wash = inducedWash(etaOut, state.mu);
    const inflowTilt = -wash * 0.25 * Math.max(0.3, aero.CL / 0.6);

    const isRolling = Math.abs(state.rollElevon) >= 0.4;
    const gBase = Math.max(
      0.08,
      gammaDistribution(etaOut, state.mu, 0, state.trim)
    );

    for (const side of [-1, 1]) {
      const x = side * etaOut * halfSpan;
      const y =
        etaOut * halfSpan * Math.tan(dihRad) +
        flexAmp * Math.pow(etaOut, 2.2) +
        0.16;
      const z = etaOut * halfSpan * Math.tan(sweepRad);
      const origin = new THREE.Vector3(x, y, z);

      const anchor = new THREE.Mesh(_sharedAnchorGeo, _sharedWhiteMat);
      anchor.position.copy(origin);
      forceVecGroup.add(anchor);

      const vDir = new THREE.Vector3(
        0,
        Math.sin(inflowTilt),
        Math.cos(inflowTilt)
      ).normalize();
      const vStart = origin.clone().addScaledVector(vDir, -1.65);
      forceVecGroup.add(
        makeBoldArrow(
          vDir,
          vStart,
          1.55,
          inflowTilt > 0 ? 0xf0b942 : 0x38bdf8,
          0.024,
          0.09,
          0.25,
          false,
          arrowMatCache,
          haloMatCache
        )
      );

      const gLocal = gammaDistribution(
        side * etaOut,
        state.mu,
        state.rollElevon,
        state.trim
      );
      const gRatio = Math.max(-0.6, Math.min(2.4, gLocal / gBase));
      const liftSigned = 1.65 * Math.max(0.3, aero.CL / 0.6) * gRatio;
      const liftMag = Math.abs(liftSigned);

      if (liftMag > 0.08) {
        const lSign = liftSigned >= 0 ? 1 : -1;
        const lDir = new THREE.Vector3(
          0,
          lSign * Math.cos(inflowTilt),
          -lSign * Math.sin(inflowTilt)
        ).normalize();
        forceVecGroup.add(
          makeBoldArrow(
            lDir,
            origin,
            Math.min(2.9, liftMag),
            0xe2e8f0,
            0.026,
            0.095,
            0.26,
            false,
            arrowMatCache,
            haloMatCache
          )
        );
      }

      const fz = -Math.sin(inflowTilt) * liftSigned;
      if (Math.abs(fz) > 0.015) {
        const isThrust = fz < 0;
        const isHighLiftWing =
          isRolling &&
          ((state.rollElevon > 0 && side < 0) ||
            (state.rollElevon < 0 && side > 0));
        const rollBlend = Math.min(1, Math.abs(state.rollElevon) / 3.5);
        const fLen = Math.min(3.2, Math.abs(fz) * (2.6 + 1.35 * rollBlend));
        const fDir = new THREE.Vector3(0, 0, isThrust ? -1 : 1);
        const fHex = isThrust ? (isRolling ? 0x34d399 : 0x2dd4bf) : 0xf43f5e;
        const shaftR = 0.032 + (isHighLiftWing ? 0.016 * rollBlend : 0);
        const headR = 0.105 + (isHighLiftWing ? 0.04 * rollBlend : 0);
        forceVecGroup.add(
          makeBoldArrow(
            fDir,
            origin,
            fLen,
            fHex,
            shaftR,
            headR,
            0.34,
            isRolling && isHighLiftWing,
            arrowMatCache,
            haloMatCache
          )
        );

        if (!isRolling && side < 0) {
          const txt = isThrust
            ? "LOCAL INDUCED THRUST (-Di)"
            : "INDUCED DRAG (+Di)";
          const spF = makeLabel(txt, isThrust ? "#2dd4bf" : "#f43f5e", 0.78);
          spF.position.set(
            x,
            y + 0.32,
            z + (isThrust ? -fLen - 0.15 : fLen + 0.15)
          );
          forceVecGroup.add(spF);
        } else if (isRolling && isHighLiftWing) {
          const txt = isThrust
            ? "+Δ THRUST → PROVERSE YAW"
            : "+Δ DRAG → ADVERSE YAW";
          const spF = makeLabel(txt, isThrust ? "#34d399" : "#f43f5e", 0.86);
          spF.position.set(
            x,
            y + 0.36,
            z + (isThrust ? -fLen - 0.15 : fLen + 0.15)
          );
          forceVecGroup.add(spF);
        } else if (isRolling && !isHighLiftWing) {
          const txt = isThrust ? "-Δ THRUST" : "LOCAL DRAG";
          const spF = makeLabel(txt, isThrust ? "#94a3b8" : "#f43f5e", 0.62);
          spF.position.set(
            x,
            y + 0.28,
            z + (isThrust ? -fLen - 0.12 : fLen + 0.12)
          );
          forceVecGroup.add(spF);
        }
      }

      if (side < 0) {
        const spV = makeLabel(
          inflowTilt > 0 ? "UPWASH V_loc" : "DOWNWASH V_loc",
          inflowTilt > 0 ? "#f0b942" : "#38bdf8",
          0.7
        );
        spV.position.set(x, y - 0.42, z - 1.3);
        forceVecGroup.add(spV);
      }
    }

    if (isRolling && Math.abs(aero.cn) > 0.08) {
      const isProverse = aero.cn >= 0;
      const rollRight = state.rollElevon > 0;
      const yawRight = rollRight ? isProverse : !isProverse;
      const noseOrigin = new THREE.Vector3(0, 0.22, -m.rootC * 0.45);
      const yawLen = Math.min(
        2.2,
        Math.max(0.28, (Math.abs(state.rollElevon) / 15) * 2.1)
      );
      const yawDir = new THREE.Vector3(yawRight ? 1 : -1, 0, 0);
      const yawHex = isProverse ? 0x34d399 : 0xf43f5e;
      forceVecGroup.add(
        makeBoldArrow(
          yawDir,
          noseOrigin,
          yawLen,
          yawHex,
          0.044,
          0.135,
          0.34,
          true,
          arrowMatCache,
          haloMatCache
        )
      );
      const spYaw = makeLabel(
        isProverse ? "NET PROVERSE YAW" : "NET ADVERSE YAW",
        isProverse ? "#34d399" : "#f43f5e",
        0.8
      );
      spYaw.position.set(
        (yawRight ? 1 : -1) * (yawLen + 0.45),
        0.44,
        -m.rootC * 0.45
      );
      forceVecGroup.add(spYaw);
    }
  }

  function buildSensors(m: ModelSpec, aero: AeroMetrics) {
    clearAndDisposeGroup(sensorGroup);
    sensorGroup.visible = state.showSensors && !m.isFan;
    if (!sensorGroup.visible) return;

    if (m.hasFOSS) {
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 28; k++) {
        const p = evalWingPoint((k / 28) * 0.96, 0.3, true, m, aero);
        pts.push(new THREE.Vector3(p.x, p.y + 0.014, p.z));
      }
      sensorGroup.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(pts),
          new THREE.LineBasicMaterial({ color: 0xf43f5e })
        )
      );
    }

    if (m.hasPorts) {
      const pMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
      const pGeo = new THREE.SphereGeometry(0.022, 6, 6);
      const matrices: THREE.Matrix4[] = [];
      const dummy = new THREE.Object3D();
      for (const st of [0.1, 0.3, 0.5, 0.7, 0.9, 0.95]) {
        const count = st === 0.95 ? 1 : 7;
        for (let k = 0; k < count; k++) {
          const u = st === 0.95 ? 0.35 : 0.08 + (k / (count - 1)) * 0.72;
          const p = evalWingPoint(-st, u, true, m, aero);
          dummy.position.set(p.x, p.y + 0.012, p.z);
          dummy.updateMatrix();
          matrices.push(dummy.matrix.clone());
        }
      }
      const inst = new THREE.InstancedMesh(pGeo, pMat, matrices.length);
      matrices.forEach((mat, i) => inst.setMatrixAt(i, mat));
      inst.instanceMatrix.needsUpdate = true;
      inst.computeBoundingSphere();
      sensorGroup.add(inst);
    }
  }

  // -------------------------------------------------------------------------
  // Lagrangian Free-Wake & 36-Filament Krasny-Vatistas (n=2) Roll-Up
  // -------------------------------------------------------------------------
  const N_FIL = 36;
  const N_Z = 60;
  const WAKE_LEN = 17.5;
  const DZ = WAKE_LEN / (N_Z - 1);

  const filEta = new Float32Array(N_FIL);
  for (let i = 0; i < N_FIL; i++) {
    filEta[i] = -Math.cos(((i + 0.5) / N_FIL) * Math.PI);
  }

  const wakeWX = new Float32Array(N_Z * N_FIL);
  const wakeWY = new Float32Array(N_Z * N_FIL);
  const wakeWZ = new Float32Array(N_Z * N_FIL);
  const wakeGamma = new Float32Array(N_Z * N_FIL);

  const teX = new Float32Array(N_FIL);
  const teY = new Float32Array(N_FIL);
  const teZ = new Float32Array(N_FIL);

  const rkMX = new Float32Array(N_FIL);
  const rkMY = new Float32Array(N_FIL);
  const rkVX = new Float32Array(N_FIL);
  const rkVY = new Float32Array(N_FIL);

  let smoothWakeMaxG = 0.25;
  let smoothCoreEtaR = 0.707;
  let smoothCoreEtaL = 0.707;

  const wakeTexBuf = new Float32Array(N_Z * N_FIL * 4);
  const wakeDataTex = new THREE.DataTexture(
    wakeTexBuf,
    N_FIL,
    N_Z,
    THREE.RGBAFormat,
    THREE.FloatType
  );
  wakeDataTex.minFilter = THREE.NearestFilter;
  wakeDataTex.magFilter = THREE.NearestFilter;
  wakeDataTex.wrapS = THREE.ClampToEdgeWrapping;
  wakeDataTex.wrapT = THREE.ClampToEdgeWrapping;
  wakeDataTex.generateMipmaps = false;

  function uploadWakeTexture() {
    for (let k = 0; k < N_Z * N_FIL; k++) {
      const k4 = k * 4;
      wakeTexBuf[k4] = wakeWX[k];
      wakeTexBuf[k4 + 1] = wakeWY[k];
      wakeTexBuf[k4 + 2] = wakeWZ[k];
      wakeTexBuf[k4 + 3] = wakeGamma[k];
    }
    wakeDataTex.needsUpdate = true;
  }

  function updateTrailingEdgeBodyCoords() {
    const m = PRANDTL_MODELS[state.modelKey];
    if (m.isFan) return;
    const aero = getAero();
    for (let i = 0; i < N_FIL; i++) {
      const ptTE = evalWingPoint(filEta[i], 1.0, true, m, aero);
      teX[i] = ptTE.x;
      teY[i] = ptTE.y;
      teZ[i] = ptTE.z;
    }
  }

  function writeRow0FromAircraft(aero: AeroMetrics) {
    const gammaScale = Math.max(-0.4, aero.CL) * 3.05;
    aircraftGroup.updateMatrixWorld();
    for (let i = 0; i < N_FIL; i++) {
      _teVecTmp.set(teX[i], teY[i], teZ[i]).applyMatrix4(aircraftGroup.matrixWorld);
      wakeWX[i] = _teVecTmp.x;
      wakeWY[i] = _teVecTmp.y;
      wakeWZ[i] = _teVecTmp.z;

      const etaL = -Math.cos((i / N_FIL) * Math.PI);
      const etaR = -Math.cos(((i + 1) / N_FIL) * Math.PI);
      const gL = gammaDistribution(etaL, state.mu, state.rollElevon, state.trim);
      const gR = gammaDistribution(etaR, state.mu, state.rollElevon, state.trim);
      wakeGamma[i] = -(gR - gL) * gammaScale;
    }
  }

  const activeFils = new Int32Array(N_FIL);
  const filBaseR = new Float32Array(N_FIL);
  const filBaseG = new Float32Array(N_FIL);
  const filBaseB = new Float32Array(N_FIL);
  let lastCachedWashMu = -1;

  function ensureWashColorCache() {
    if (Math.abs(state.mu - lastCachedWashMu) < 1e-4) return;
    lastCachedWashMu = state.mu;
    for (let i = 0; i < N_FIL; i++) {
      const wash = inducedWash(filEta[i], state.mu);
      const t = Math.max(0, Math.min(1, (wash - 0.15) / -0.3));
      const upBlend = t * t * (3 - 2 * t);
      filBaseR[i] = 0.22 * (1 - upBlend) + 0.94 * upBlend;
      filBaseG[i] = 0.74 * (1 - upBlend) + 0.72 * upBlend;
      filBaseB[i] = 0.97 * (1 - upBlend) + 0.26 * upBlend;
    }
  }

  function stepSliceKrasnyVatistas(
    base: number,
    stepDist: number,
    zAgeDist: number
  ) {
    const rc0 = 0.19 + 0.14 * state.mu;
    const rc2 = rc0 * rc0 + Math.max(0, zAgeDist) * 0.014;
    const rc4 = rc2 * rc2;
    const inv2Pi = 0.15915494309189535;
    const halfStep = stepDist * 0.5;

    // Collect active filaments once per slice
    let nAct = 0;
    for (let i = 0; i < N_FIL; i++) {
      rkVX[i] = 0;
      rkVY[i] = 0;
      if (Math.abs(wakeGamma[base + i]) >= 1e-5) activeFils[nAct++] = i;
    }

    // Pass 1: symmetric pair loop (2x fewer sqrt/div, exact Biot-Savart)
    for (let ai = 0; ai < nAct; ai++) {
      const i = activeFils[ai];
      const xi = wakeWX[base + i];
      const yi = wakeWY[base + i];
      const gi = wakeGamma[base + i];
      for (let aj = ai + 1; aj < nAct; aj++) {
        const j = activeFils[aj];
        const dx = xi - wakeWX[base + j];
        const dy = yi - wakeWY[base + j];
        const r2 = dx * dx + dy * dy;
        const invDen = inv2Pi / Math.sqrt(r2 * r2 + rc4);
        const fj = wakeGamma[base + j] * invDen;
        const fi = gi * invDen;
        rkVX[i] -= fj * dy;
        rkVY[i] += fj * dx;
        rkVX[j] += fi * dy;
        rkVY[j] -= fi * dx;
      }
    }
    for (let i = 0; i < N_FIL; i++) {
      rkMX[i] = wakeWX[base + i] + rkVX[i] * halfStep;
      rkMY[i] = wakeWY[base + i] + rkVY[i] * halfStep;
      rkVX[i] = 0;
      rkVY[i] = 0;
    }

    // Pass 2: midpoint RK2 with symmetric pair loop
    for (let ai = 0; ai < nAct; ai++) {
      const i = activeFils[ai];
      const xi = rkMX[i];
      const yi = rkMY[i];
      const gi = wakeGamma[base + i];
      for (let aj = ai + 1; aj < nAct; aj++) {
        const j = activeFils[aj];
        const dx = xi - rkMX[j];
        const dy = yi - rkMY[j];
        const r2 = dx * dx + dy * dy;
        const invDen = inv2Pi / Math.sqrt(r2 * r2 + rc4);
        const fj = wakeGamma[base + j] * invDen;
        const fi = gi * invDen;
        rkVX[i] -= fj * dy;
        rkVY[i] += fj * dx;
        rkVX[j] += fi * dy;
        rkVY[j] -= fi * dx;
      }
    }

    for (let i = 0; i < N_FIL; i++) {
      wakeWX[base + i] += rkVX[i] * stepDist;
      wakeWY[base + i] += rkVY[i] * stepDist;
    }
  }

  function initLagrangianWake() {
    const m = PRANDTL_MODELS[state.modelKey];
    if (m.isFan) return;
    const aero = getAero();
    updateTrailingEdgeBodyCoords();
    writeRow0FromAircraft(aero);

    for (let iz = 1; iz < N_Z; iz++) {
      const prev = (iz - 1) * N_FIL;
      const cur = iz * N_FIL;
      for (let i = 0; i < N_FIL; i++) {
        wakeWX[cur + i] = wakeWX[prev + i];
        wakeWY[cur + i] = wakeWY[prev + i];
        wakeWZ[cur + i] = wakeWZ[prev + i] + DZ;
        wakeGamma[cur + i] = wakeGamma[prev + i];
      }
      stepSliceKrasnyVatistas(cur, DZ, iz * DZ);
    }
    uploadWakeTexture();
  }

  function stepLagrangianWake(dt: number) {
    const m = PRANDTL_MODELS[state.modelKey];
    if (m.isFan) return;
    const aero = getAero();
    const flowSpd = 6.2 * state.speed;
    const advZ = flowSpd * dt;

    writeRow0FromAircraft(aero);

    const midFil = Math.floor(N_FIL / 2);
    const zRoot0 = wakeWZ[midFil];
    for (let iz = 1; iz < N_Z; iz++) {
      const base = iz * N_FIL;
      const zAge = wakeWZ[base + midFil] - zRoot0;
      for (let i = 0; i < N_FIL; i++) {
        wakeWZ[base + i] += advZ;
      }
      stepSliceKrasnyVatistas(base, advZ, zAge);
    }

    let safety = 0;
    while (wakeWZ[N_FIL + midFil] - wakeWZ[midFil] >= DZ && safety < 3) {
      safety++;
      for (let iz = N_Z - 1; iz >= 1; iz--) {
        const dst = iz * N_FIL;
        const src = (iz - 1) * N_FIL;
        for (let i = 0; i < N_FIL; i++) {
          wakeWX[dst + i] = wakeWX[src + i];
          wakeWY[dst + i] = wakeWY[src + i];
          wakeWZ[dst + i] = wakeWZ[src + i];
          wakeGamma[dst + i] = wakeGamma[src + i];
        }
      }
      const excess = Math.max(
        0.01,
        wakeWZ[2 * N_FIL + midFil] - wakeWZ[midFil] - DZ
      );
      for (let i = 0; i < N_FIL; i++) {
        wakeWZ[N_FIL + i] += excess;
      }
      stepSliceKrasnyVatistas(N_FIL, excess, excess);
    }

    uploadWakeTexture();
  }

  function blendWakeGammaForMorph() {
    const m = PRANDTL_MODELS[state.modelKey];
    if (m.isFan) return;
    const aero = getAero();
    updateTrailingEdgeBodyCoords();
    writeRow0FromAircraft(aero);
    for (let iz = 1; iz < N_Z; iz++) {
      const base = iz * N_FIL;
      for (let i = 0; i < N_FIL; i++) {
        wakeGamma[base + i] += (wakeGamma[i] - wakeGamma[base + i]) * 0.25;
      }
    }
    uploadWakeTexture();
  }

  function sampleWakeVelocity(
    wx: number,
    wy: number,
    wz: number,
    out: number[]
  ) {
    const m = PRANDTL_MODELS[state.modelKey];
    if (m.isFan) {
      const r = Math.hypot(wx, wy) + 1e-4;
      const rn = r / 2.4;
      const swirl =
        state.fanMode === "bell"
          ? rn < 0.72
            ? 1.8 * rn
            : 1.8 * 0.72 * Math.max(0, 1 - (rn - 0.72) / 0.35)
          : 1.5 * rn * Math.exp(-Math.pow(Math.max(0, rn - 0.95) * 4, 2));
      out[0] = (-wy / r) * swirl;
      out[1] = (wx / r) * swirl;
      out[2] = state.fanMode === "bell" ? 1.24 : 1.0;
      return;
    }

    const rc0 = 0.19 + 0.14 * state.mu;
    const inv2Pi = 1.0 / (2.0 * Math.PI);
    let ux = 0;
    let uy = 0;

    for (let j = 0; j < N_FIL; j++) {
      const z0 = wakeWZ[j];
      const dzj = wz - z0;
      if (dzj < -3.0) continue;

      const gap01 = Math.max(0.05, wakeWZ[N_FIL + j] - z0);
      let iz0 = 0;
      let f = 0;
      if (dzj <= 0) {
        iz0 = 0;
        f = 0;
      } else if (dzj < gap01) {
        iz0 = 0;
        f = dzj / gap01;
      } else {
        const zIdxF = Math.min(N_Z - 1.001, 1.0 + (dzj - gap01) / DZ);
        iz0 = Math.floor(zIdxF);
        f = zIdxF - iz0;
      }

      const k0 = iz0 * N_FIL + j;
      const k1 = (iz0 + 1) * N_FIL + j;
      const gj = wakeGamma[k0] * (1 - f) + wakeGamma[k1] * f;
      if (Math.abs(gj) < 1e-5) continue;

      const xj = wakeWX[k0] * (1 - f) + wakeWX[k1] * f;
      const yj = wakeWY[k0] * (1 - f) + wakeWY[k1] * f;
      const dx = wx - xj;
      const dy = wy - yj;
      const rc2 = rc0 * rc0 + Math.max(0, dzj) * 0.014;
      const r2 = dx * dx + dy * dy;

      const semiInf = 0.5 * (1 + dzj / Math.sqrt(dzj * dzj + r2 + rc2));
      const fac = (gj * semiInf * inv2Pi) / Math.sqrt(r2 * r2 + rc2 * rc2);
      ux += -fac * dy;
      uy += fac * dx;
    }
    out[0] = ux;
    out[1] = uy;
    out[2] = 1.0;
  }

  // -------------------------------------------------------------------------
  // 3D Yaw & Bank Compass Ring
  // -------------------------------------------------------------------------
  const compassGroup = new THREE.Group();
  compassGroup.position.set(0, -2.2, 0.6);
  scene.add(compassGroup);

  const compassRing = new THREE.Mesh(
    new THREE.RingGeometry(4.4, 4.55, 72),
    new THREE.MeshBasicMaterial({
      color: 0x334155,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.6,
    })
  );
  compassRing.rotation.x = -Math.PI / 2;
  compassGroup.add(compassRing);

  for (let deg = 0; deg < 360; deg += 15) {
    const rad = (deg * Math.PI) / 180;
    const r0 = deg % 45 === 0 ? 4.05 : 4.25;
    const pts = [
      new THREE.Vector3(Math.sin(rad) * r0, 0.01, -Math.cos(rad) * r0),
      new THREE.Vector3(Math.sin(rad) * 4.55, 0.01, -Math.cos(rad) * 4.55),
    ];
    compassGroup.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: deg === 0 ? 0xf0b942 : 0x475569 })
      )
    );
  }

  const cmdPtr = new THREE.Mesh(
    new THREE.ConeGeometry(0.18, 0.45, 4),
    new THREE.MeshBasicMaterial({ color: 0xf0b942 })
  );
  cmdPtr.rotation.x = -Math.PI / 2;
  const cmdPivot = new THREE.Group();
  cmdPtr.position.set(0, 0.05, -4.85);
  cmdPivot.add(cmdPtr);
  compassGroup.add(cmdPivot);

  const nosePtrMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
  const nosePtr = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.55, 4),
    nosePtrMat
  );
  nosePtr.rotation.x = -Math.PI / 2;
  const nosePivot = new THREE.Group();
  nosePtr.position.set(0, 0.08, -4.25);
  nosePivot.add(nosePtr);
  compassGroup.add(nosePivot);

  // -------------------------------------------------------------------------
  // Layer A: Convected Vortex Sheet + Core Filaments
  // -------------------------------------------------------------------------
  const sheetGeo = new THREE.BufferGeometry();
  const sheetPos = new Float32Array(N_Z * N_FIL * 3);
  const sheetCol = new Float32Array(N_Z * N_FIL * 3);
  const sheetIdx: number[] = [];
  for (let iz = 0; iz < N_Z - 1; iz++) {
    for (let i = 0; i < N_FIL - 1; i++) {
      const a = iz * N_FIL + i;
      const b = a + 1;
      const c = (iz + 1) * N_FIL + i + 1;
      const d = c - 1;
      sheetIdx.push(a, b, d, b, c, d);
    }
  }
  sheetGeo.setAttribute("position", new THREE.BufferAttribute(sheetPos, 3));
  sheetGeo.setAttribute("color", new THREE.BufferAttribute(sheetCol, 3));
  sheetGeo.setIndex(sheetIdx);
  const sheetMesh = new THREE.Mesh(
    sheetGeo,
    new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  scene.add(sheetMesh);

  const CORE_FIL_INDICES: number[] = [];
  for (let i = 0; i < N_FIL; i += 2) CORE_FIL_INDICES.push(i);
  const filLinePos = new Float32Array(
    CORE_FIL_INDICES.length * (N_Z - 1) * 6
  );
  const filLineCol = new Float32Array(
    CORE_FIL_INDICES.length * (N_Z - 1) * 6
  );
  const filLineGeo = new THREE.BufferGeometry();
  filLineGeo.setAttribute("position", new THREE.BufferAttribute(filLinePos, 3));
  filLineGeo.setAttribute("color", new THREE.BufferAttribute(filLineCol, 3));
  const filLines = new THREE.LineSegments(
    filLineGeo,
    new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  scene.add(filLines);

  function updateVortexSheetWorld() {
    const m = PRANDTL_MODELS[state.modelKey];
    const vis = state.showSheet && !m.isFan;
    sheetMesh.visible = vis;
    filLines.visible = vis;
    if (!vis) return;

    let instMaxStr = 0.08;
    for (let i = 0; i < N_FIL; i++) {
      instMaxStr = Math.max(instMaxStr, Math.abs(wakeGamma[i]));
    }
    smoothWakeMaxG += (instMaxStr - smoothWakeMaxG) * 0.12;
    const maxStr = Math.max(0.08, smoothWakeMaxG);

    const smoothstep = (e0: number, e1: number, x: number) => {
      const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
      return t * t * (3 - 2 * t);
    };

    ensureWashColorCache();

    const invMaxStr = 1 / Math.max(0.08, smoothWakeMaxG);
    for (let iz = 0; iz < N_Z; iz++) {
      const fade = 1 - (iz / (N_Z - 1)) * 0.84;
      const base = iz * N_FIL;
      for (let i = 0; i < N_FIL; i++) {
        const k = base + i;
        const k3 = k * 3;
        sheetPos[k3] = wakeWX[k];
        sheetPos[k3 + 1] = wakeWY[k];
        sheetPos[k3 + 2] = wakeWZ[k];

        const strN = Math.min(1, Math.abs(wakeGamma[k]) * invMaxStr);
        const coreBlend = smoothstep(0.38, 0.78, strN);
        const r = filBaseR[i] * (1 - coreBlend) + 0.97 * coreBlend;
        const g = filBaseG[i] * (1 - coreBlend) + 0.36 * coreBlend;
        const b = filBaseB[i] * (1 - coreBlend) + 0.45 * coreBlend;

        const amp = (0.2 + 0.8 * strN) * fade;
        sheetCol[k3] = r * amp;
        sheetCol[k3 + 1] = g * amp;
        sheetCol[k3 + 2] = b * amp;
      }
    }
    sheetGeo.attributes.position.needsUpdate = true;
    sheetGeo.attributes.color.needsUpdate = true;

    let ptr = 0;
    for (let ci = 0; ci < CORE_FIL_INDICES.length; ci++) {
      const i = CORE_FIL_INDICES[ci];
      const baseR = filBaseR[i];
      const baseG = filBaseG[i];
      const baseB = filBaseB[i];

      for (let iz = 0; iz < N_Z - 1; iz++) {
        const k0 = iz * N_FIL + i;
        const k1 = (iz + 1) * N_FIL + i;
        const strN = Math.min(1, Math.abs(wakeGamma[k0]) * invMaxStr);
        const active = smoothstep(0.1, 0.3, strN);
        const coreBlend = smoothstep(0.45, 0.82, strN);
        const r = baseR * (1 - coreBlend) + 0.97 * coreBlend;
        const g = baseG * (1 - coreBlend) + 0.36 * coreBlend;
        const b = baseB * (1 - coreBlend) + 0.45 * coreBlend;
        const a = active * (0.25 + 0.72 * strN) * (1 - (iz / N_Z) * 0.85);
        filLinePos[ptr] = wakeWX[k0];
        filLinePos[ptr + 1] = wakeWY[k0];
        filLinePos[ptr + 2] = wakeWZ[k0];
        filLinePos[ptr + 3] = wakeWX[k1];
        filLinePos[ptr + 4] = wakeWY[k1];
        filLinePos[ptr + 5] = wakeWZ[k1];
        filLineCol[ptr] = r * a;
        filLineCol[ptr + 1] = g * a;
        filLineCol[ptr + 2] = b * a;
        filLineCol[ptr + 3] = r * a;
        filLineCol[ptr + 4] = g * a;
        filLineCol[ptr + 5] = b * a;
        ptr += 6;
      }
    }
    filLineGeo.attributes.position.needsUpdate = true;
    filLineGeo.attributes.color.needsUpdate = true;
  }

  // -------------------------------------------------------------------------
  // Layer B: Zero-Flicker Under-to-Over Pressure Curls (L4 Smooth Centroid)
  // -------------------------------------------------------------------------
  const CURL_STREAMS = 24;
  const CURL_PTS = 72;
  const curlPos = new Float32Array(CURL_STREAMS * (CURL_PTS - 1) * 6);
  const curlCol = new Float32Array(CURL_STREAMS * (CURL_PTS - 1) * 6);
  const curlGeo = new THREE.BufferGeometry();
  curlGeo.setAttribute("position", new THREE.BufferAttribute(curlPos, 3));
  curlGeo.setAttribute("color", new THREE.BufferAttribute(curlCol, 3));
  const curlLines = new THREE.LineSegments(
    curlGeo,
    new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  scene.add(curlLines);

  const curlArrows: THREE.Mesh[] = [];
  const arrowConeGeo = new THREE.ConeGeometry(0.052, 0.17, 6);
  const arrowConeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  for (let i = 0; i < CURL_STREAMS; i++) {
    const cone = new THREE.Mesh(arrowConeGeo, arrowConeMat);
    scene.add(cone);
    curlArrows.push(cone);
  }

  const _v1 = [0, 0, 1];
  const _v2 = [0, 0, 1];
  function updatePressureCurl(t: number, dt: number) {
    const m = PRANDTL_MODELS[state.modelKey];
    const vis = state.showCurl && !m.isFan;
    curlLines.visible = vis;
    for (let i = 0; i < curlArrows.length; i++) curlArrows[i].visible = vis;
    if (!vis) return;

    const aero = getAero();
    const ds = 0.17;
    let ptr = 0;
    aircraftGroup.updateMatrixWorld();

    const calcSmoothCentroid = (side: number) => {
      let num = 0;
      let den = 0;
      for (let i = 0; i < N_FIL; i++) {
        if ((side > 0 && filEta[i] <= 0.15) || (side < 0 && filEta[i] >= -0.15))
          continue;
        const g = wakeGamma[i];
        const g2 = g * g;
        const w = g2 * g2;
        num += w * Math.abs(filEta[i]);
        den += w;
      }
      return den > 1e-12
        ? num / den
        : 0.98 * (1 - state.mu) + 0.707 * state.mu;
    };
    const targetR = Math.min(0.985, Math.max(0.5, calcSmoothCentroid(1)));
    const targetL = Math.min(0.985, Math.max(0.5, calcSmoothCentroid(-1)));
    const alphaLerp = Math.min(1, dt * 7.0);
    smoothCoreEtaR += (targetR - smoothCoreEtaR) * alphaLerp;
    smoothCoreEtaL += (targetL - smoothCoreEtaL) * alphaLerp;

    const smoothstep = (e0: number, e1: number, x: number) => {
      const u = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
      return u * u * (3 - 2 * u);
    };

    for (let s = 0; s < CURL_STREAMS; s++) {
      const side = s < CURL_STREAMS / 2 ? 1 : -1;
      const localIdx = s % (CURL_STREAMS / 2);
      const frac = localIdx / (CURL_STREAMS / 2);
      const coreEta = side > 0 ? smoothCoreEtaR : smoothCoreEtaL;

      const tipBlend = smoothstep(0.84, 0.96, coreEta);
      const etaIn = coreEta - 0.07 + frac * 0.125;
      const etaTip = Math.min(0.996, coreEta - 0.04 + frac * 0.048);
      const seedEta = Math.min(
        0.996,
        Math.max(0.35, etaIn * (1 - tipBlend) + etaTip * tipBlend)
      );

      const seedU =
        0.99 * (1 - tipBlend) + (0.8 + (localIdx % 3) * 0.08) * tipBlend;
      const dropY = 0.055 + (localIdx % 3) * 0.045;
      const aftOffset = 0.065 * (1 - tipBlend) + 0.03 * tipBlend;

      const ptLower = evalWingPoint(side * seedEta, seedU, false, m, aero);
      _vStartTmp.set(ptLower.x, ptLower.y - dropY, ptLower.z + aftOffset);
      _vStartTmp.applyMatrix4(aircraftGroup.matrixWorld);

      let px = _vStartTmp.x;
      let py = _vStartTmp.y;
      let pz = _vStartTmp.z;
      const arrowPosF =
        ((t * 14 * state.speed + localIdx * 5.2) % (CURL_PTS - 8)) + 3.0;
      const arrowIdx = Math.floor(arrowPosF);
      const arrowFrac = arrowPosF - arrowIdx;

      for (let k = 0; k < CURL_PTS - 1; k++) {
        sampleWakeVelocity(px, py, pz, _v1);
        sampleWakeVelocity(
          px + _v1[0] * ds * 0.5,
          py + _v1[1] * ds * 0.5,
          pz + _v1[2] * ds * 0.5,
          _v2
        );
        const nx = px + _v2[0] * ds;
        const ny = py + _v2[1] * ds;
        const nz = pz + _v2[2] * ds;

        curlPos[ptr] = px;
        curlPos[ptr + 1] = py;
        curlPos[ptr + 2] = pz;
        curlPos[ptr + 3] = nx;
        curlPos[ptr + 4] = ny;
        curlPos[ptr + 5] = nz;

        if (k === arrowIdx) {
          const cone = curlArrows[s];
          cone.position.set(
            px + (nx - px) * arrowFrac,
            py + (ny - py) * arrowFrac,
            pz + (nz - pz) * arrowFrac
          );
          _dirTmp.set(nx - px, ny - py, nz - pz).normalize();
          cone.quaternion.setFromUnitVectors(_upVec, _dirTmp);
        }

        const swirl = Math.hypot(_v2[0], _v2[1]);
        const hot = Math.min(1, swirl * 0.48);
        const fade = 1 - k / CURL_PTS;
        const r = 0.98 * fade;
        const g = (0.86 - hot * 0.48) * fade;
        const b = (0.42 + (1 - hot) * 0.48) * fade;
        curlCol[ptr] = r;
        curlCol[ptr + 1] = g;
        curlCol[ptr + 2] = b;
        curlCol[ptr + 3] = r;
        curlCol[ptr + 4] = g;
        curlCol[ptr + 5] = b;
        ptr += 6;
        px = nx;
        py = ny;
        pz = nz;
      }
    }
    curlGeo.attributes.position.needsUpdate = true;
    curlGeo.attributes.color.needsUpdate = true;
  }

  // -------------------------------------------------------------------------
  // Hand-Held Smoke Wand (TIP / 71% DUCP / 45% MID)
  // -------------------------------------------------------------------------
  const WAND_STREAMS = 16;
  const WAND_PTS = 64;
  const wandPos = new Float32Array(WAND_STREAMS * (WAND_PTS - 1) * 6);
  const wandCol = new Float32Array(WAND_STREAMS * (WAND_PTS - 1) * 6);
  const wandGeo = new THREE.BufferGeometry();
  wandGeo.setAttribute("position", new THREE.BufferAttribute(wandPos, 3));
  wandGeo.setAttribute("color", new THREE.BufferAttribute(wandCol, 3));
  const wandLines = new THREE.LineSegments(
    wandGeo,
    new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  scene.add(wandLines);

  const nozzleMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  scene.add(nozzleMesh);

  function updateSmokeWand(t: number) {
    const m = PRANDTL_MODELS[state.modelKey];
    const vis = state.wandMode !== "off" && !m.isFan;
    wandLines.visible = vis;
    nozzleMesh.visible = vis;
    if (!vis) return;

    const etaMap: Record<Exclude<WandMode, "off">, number> = {
      tip: 0.96,
      ducp: 0.707,
      mid: 0.45,
    };
    const eta = etaMap[state.wandMode as Exclude<WandMode, "off">] ?? 0.96;
    const aero = getAero();
    const ptLE = evalWingPoint(eta, 0.0, true, m, aero);
    aircraftGroup.updateMatrixWorld();
    _vStartTmp.set(ptLE.x, ptLE.y + 0.04, ptLE.z - 0.9);
    _vStartTmp.applyMatrix4(aircraftGroup.matrixWorld);
    nozzleMesh.position.copy(_vStartTmp);

    const ds = 0.22;
    let ptr = 0;
    for (let s = 0; s < WAND_STREAMS; s++) {
      const ang = (s / WAND_STREAMS) * Math.PI * 2 + t * 1.3;
      const rad = 0.03 + (s % 3) * 0.04;
      let px = _vStartTmp.x + Math.cos(ang) * rad;
      let py = _vStartTmp.y + Math.sin(ang) * rad;
      let pz = _vStartTmp.z;
      for (let k = 0; k < WAND_PTS - 1; k++) {
        sampleWakeVelocity(px, py, pz, _v1);
        sampleWakeVelocity(
          px + _v1[0] * ds * 0.5,
          py + _v1[1] * ds * 0.5,
          pz + _v1[2] * ds * 0.5,
          _v2
        );
        const nx = px + _v2[0] * ds;
        const ny = py + _v2[1] * ds;
        const nz = pz + _v2[2] * ds;
        wandPos[ptr] = px;
        wandPos[ptr + 1] = py;
        wandPos[ptr + 2] = pz;
        wandPos[ptr + 3] = nx;
        wandPos[ptr + 4] = ny;
        wandPos[ptr + 5] = nz;
        const fade = 1 - k / WAND_PTS;
        const r = 0.35 * fade;
        const g = 0.92 * fade;
        const b = 1.0 * fade;
        wandCol[ptr] = r;
        wandCol[ptr + 1] = g;
        wandCol[ptr + 2] = b;
        wandCol[ptr + 3] = r;
        wandCol[ptr + 4] = g;
        wandCol[ptr + 5] = b;
        ptr += 6;
        px = nx;
        py = ny;
        pz = nz;
      }
    }
    wandGeo.attributes.position.needsUpdate = true;
    wandGeo.attributes.color.needsUpdate = true;
  }

  // -------------------------------------------------------------------------
  // Layer C: GPGPU 8-Slot Ring-Buffer Curving Smoke Ribbons (6,144 Ribbons)
  // -------------------------------------------------------------------------
  const SIM_W = 96;
  const SIM_H = 64;
  const GPGPU_COUNT = SIM_W * SIM_H;
  const RING_N = 8;

  const isWebGL2 = renderer.capabilities.isWebGL2;
  const hasFloatRT = isWebGL2 && !!renderer.extensions.get("EXT_color_buffer_float");
  const hasHalfFloatRT =
    isWebGL2 && !!renderer.extensions.get("EXT_color_buffer_half_float");
  const hasEnoughVTex = (renderer.capabilities.maxVertexTextures || 0) >= 10;
  let useGPGPU = (hasFloatRT || hasHalfFloatRT) && hasEnoughVTex && !isSoftwareGl;
  let gpgpuTexType: THREE.TextureDataType = hasFloatRT
    ? THREE.FloatType
    : THREE.HalfFloatType;
  let engineLabel = useGPGPU
    ? `GPGPU ${(GPGPU_COUNT / 1000).toFixed(1)}K`
    : "CPU 1.4K";

  let gpgpuScene: THREE.Scene | null = null;
  let gpgpuCam: THREE.OrthographicCamera | null = null;
  let gpgpuQuad: THREE.Mesh | null = null;
  let posRT: Array<THREE.WebGLRenderTarget | null> = [null, null];
  let velRT: THREE.WebGLRenderTarget | null = null;
  let trailRT: THREE.WebGLRenderTarget[] = [];
  let pingIdx = 0;
  let trailHead = 0;
  let trailFrame = 0;
  let copyMat: THREE.ShaderMaterial | null = null;
  let velMat: THREE.ShaderMaterial | null = null;
  let posMat: THREE.ShaderMaterial | null = null;
  let seedTex: THREE.DataTexture | null = null;
  let initPosTex: THREE.DataTexture | null = null;
  let gpuStreakMesh: THREE.Mesh | null = null;
  let gpuStreakMat: THREE.ShaderMaterial | null = null;

  const CPU_PART = 1400;
  const cpuPos = new Float32Array(CPU_PART * 3);
  const cpuStreakPos = new Float32Array(CPU_PART * 6);
  const cpuStreakCol = new Float32Array(CPU_PART * 6);
  let cpuStreakLines: THREE.LineSegments | null = null;
  let cpuStreakGeo: THREE.BufferGeometry | null = null;

  function initCPUFallback() {
    useGPGPU = false;
    engineLabel = "CPU 1.4K";
    cpuStreakGeo = new THREE.BufferGeometry();
    cpuStreakGeo.setAttribute("position", new THREE.BufferAttribute(cpuStreakPos, 3));
    cpuStreakGeo.setAttribute("color", new THREE.BufferAttribute(cpuStreakCol, 3));
    cpuStreakLines = new THREE.LineSegments(
      cpuStreakGeo,
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    scene.add(cpuStreakLines);
  }

  function buildGPGPUPipeline() {
    if (!useGPGPU) {
      initCPUFallback();
      return;
    }

    const makeRtOpts = (texType: THREE.TextureDataType): THREE.RenderTargetOptions => ({
      type: texType,
      format: THREE.RGBAFormat,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      wrapS: THREE.ClampToEdgeWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
      depthBuffer: false,
      stencilBuffer: false,
      generateMipmaps: false,
    });

    const verifyFBO = (rt: THREE.WebGLRenderTarget) => {
      renderer.setRenderTarget(rt);
      const gl = renderer.getContext();
      const ok =
        gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      renderer.setRenderTarget(null);
      return ok;
    };

    let testRT = new THREE.WebGLRenderTarget(
      SIM_W,
      SIM_H,
      makeRtOpts(gpgpuTexType)
    );
    if (!verifyFBO(testRT)) {
      testRT.dispose();
      if (gpgpuTexType === THREE.FloatType && hasHalfFloatRT) {
        gpgpuTexType = THREE.HalfFloatType;
        testRT = new THREE.WebGLRenderTarget(
          SIM_W,
          SIM_H,
          makeRtOpts(gpgpuTexType)
        );
        if (!verifyFBO(testRT)) {
          testRT.dispose();
          initCPUFallback();
          return;
        }
      } else {
        initCPUFallback();
        return;
      }
    }

    const rtOpts = makeRtOpts(gpgpuTexType);
    posRT = [testRT, new THREE.WebGLRenderTarget(SIM_W, SIM_H, rtOpts)];
    velRT = new THREE.WebGLRenderTarget(SIM_W, SIM_H, rtOpts);
    trailRT = [];
    for (let r = 0; r < RING_N; r++) {
      trailRT.push(new THREE.WebGLRenderTarget(SIM_W, SIM_H, rtOpts));
    }

    engineLabel = `GPGPU ${(GPGPU_COUNT / 1000).toFixed(1)}K`;

    const seedBuf = new Float32Array(GPGPU_COUNT * 4);
    for (let i = 0; i < seedBuf.length; i++) seedBuf[i] = Math.random();
    seedTex = new THREE.DataTexture(
      seedBuf,
      SIM_W,
      SIM_H,
      THREE.RGBAFormat,
      THREE.FloatType
    );
    seedTex.minFilter = THREE.NearestFilter;
    seedTex.magFilter = THREE.NearestFilter;
    seedTex.needsUpdate = true;

    initPosTex = new THREE.DataTexture(
      new Float32Array(GPGPU_COUNT * 4),
      SIM_W,
      SIM_H,
      THREE.RGBAFormat,
      THREE.FloatType
    );
    initPosTex.minFilter = THREE.NearestFilter;
    initPosTex.magFilter = THREE.NearestFilter;

    gpgpuScene = new THREE.Scene();
    gpgpuCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const passVert = `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `;

    copyMat = new THREE.ShaderMaterial({
      vertexShader: passVert,
      fragmentShader: `
        precision highp float;
        uniform sampler2D uSrc;
        varying vec2 vUv;
        void main() { gl_FragColor = texture2D(uSrc, vUv); }
      `,
      uniforms: { uSrc: { value: initPosTex } },
      depthTest: false,
      depthWrite: false,
    });

    velMat = new THREE.ShaderMaterial({
      vertexShader: passVert,
      fragmentShader: `
        precision highp float;
        uniform sampler2D uPosTex;
        uniform sampler2D uWakeTex;
        uniform float uDZ;
        uniform float uDt;
        uniform float uFlowSpd;
        uniform float uMu;
        uniform float uIsFan;
        uniform float uFanBell;
        varying vec2 vUv;

        vec3 evalWakeVel(vec3 pt) {
          if (uIsFan > 0.5) {
            float r = length(pt.xy) + 1e-4;
            float rn = r / 2.4;
            float swirl = uFanBell > 0.5
              ? (rn < 0.72 ? 1.8 * rn : 1.8 * 0.72 * max(0.0, 1.0 - (rn - 0.72) / 0.35))
              : (1.5 * rn * exp(-pow(max(0.0, rn - 0.95) * 4.0, 2.0)));
            return vec3((-pt.y / r) * swirl, (pt.x / r) * swirl, uFanBell > 0.5 ? 1.24 : 1.0);
          }

          float ux = 0.0;
          float uy = 0.0;
          float rc0 = 0.19 + 0.14 * uMu;
          float rc02 = rc0 * rc0;
          const float INV_NFIL = 1.0 / 36.0;
          const float INV_NZ = 1.0 / 60.0;
          const float INV_2PI = 0.15915494;

          for (int j = 0; j < 36; j++) {
            float uF = (float(j) + 0.5) * INV_NFIL;
            vec4 te0 = texture2D(uWakeTex, vec2(uF, 0.5 * INV_NZ));
            float dzj = pt.z - te0.z;
            if (dzj < -3.0) continue;

            vec4 te1 = texture2D(uWakeTex, vec2(uF, 1.5 * INV_NZ));
            float gap01 = max(0.05, te1.z - te0.z);

            vec4 s;
            if (dzj <= 0.0) {
              s = te0;
            } else if (dzj < gap01) {
              s = mix(te0, te1, dzj / gap01);
            } else {
              float zIdxF = min(58.999, 1.0 + (dzj - gap01) / uDZ);
              float iz0 = floor(zIdxF);
              float frac = zIdxF - iz0;
              vec4 s0 = texture2D(uWakeTex, vec2(uF, (iz0 + 0.5) * INV_NZ));
              vec4 s1 = texture2D(uWakeTex, vec2(uF, (iz0 + 1.5) * INV_NZ));
              s = mix(s0, s1, frac);
            }

            float gj = s.w;
            if (abs(gj) < 1e-5) continue;

            float dx = pt.x - s.x;
            float dy = pt.y - s.y;
            float rc2 = rc02 + max(0.0, dzj) * 0.014;
            float r2 = dx * dx + dy * dy;
            float semiInf = 0.5 * (1.0 + dzj / sqrt(dzj * dzj + r2 + rc2));
            float fac = (gj * semiInf * INV_2PI) / sqrt(r2 * r2 + rc2 * rc2);
            ux += -fac * dy;
            uy +=  fac * dx;
          }
          return vec3(ux, uy, 1.0);
        }

        void main() {
          vec3 p = texture2D(uPosTex, vUv).xyz;
          vec3 v1 = evalWakeVel(p);
          vec3 mid = p + v1 * (uFlowSpd * uDt * 0.5);
          vec3 v2 = evalWakeVel(mid);
          float swirl = length(v2.xy);
          gl_FragColor = vec4(v2 * uFlowSpd, swirl);
        }
      `,
      uniforms: {
        uPosTex: { value: null },
        uWakeTex: { value: wakeDataTex },
        uDZ: { value: DZ },
        uDt: { value: 0.016 },
        uFlowSpd: { value: 6.2 },
        uMu: { value: 1.0 },
        uIsFan: { value: 0.0 },
        uFanBell: { value: 1.0 },
      },
      depthTest: false,
      depthWrite: false,
    });

    posMat = new THREE.ShaderMaterial({
      vertexShader: passVert,
      fragmentShader: `
        precision highp float;
        uniform sampler2D uPosTex;
        uniform sampler2D uVelTex;
        uniform sampler2D uWakeTex;
        uniform sampler2D uSeedTex;
        uniform float uDt;
        uniform float uTime;
        uniform float uHalfSpan;
        uniform float uIsFan;
        varying vec2 vUv;

        void main() {
          vec4 p = texture2D(uPosTex, vUv);
          vec4 v = texture2D(uVelTex, vUv);
          vec3 np = p.xyz + v.xyz * uDt;
          float age = p.w + uDt * 0.24;

          float maxZ = uIsFan > 0.5 ? 11.5 : 18.2;
          bool dead = (np.z > maxZ) || (abs(np.x) > 13.5) || (abs(np.y) > 8.5) || (age >= 1.0);

          if (dead) {
            vec4 sd = texture2D(uSeedTex, vUv);
            float h1 = fract(sd.x + uTime * 0.173);
            float h2 = fract(sd.y + uTime * 0.291);
            float h3 = fract(sd.z + uTime * 0.419);

            if (uIsFan > 0.5) {
              float ang = h1 * 6.2831853;
              float rad = 0.5 + sqrt(h2) * 2.1;
              np = vec3(cos(ang) * rad, sin(ang) * rad, -2.5 - h3 * 1.4);
            } else if (sd.w < 0.80) {
              float fIdx = h1 * 34.999;
              float i0 = floor(fIdx);
              float frac = fIdx - i0;
              const float INV_NFIL = 1.0 / 36.0;
              const float ROW0 = 0.5 / 60.0;
              vec3 te0 = texture2D(uWakeTex, vec2((i0 + 0.5) * INV_NFIL, ROW0)).xyz;
              vec3 te1 = texture2D(uWakeTex, vec2((i0 + 1.5) * INV_NFIL, ROW0)).xyz;
              vec3 te = mix(te0, te1, frac);
              np = te + vec3((h2 - 0.5) * 0.08, (h3 - 0.5) * 0.10, -fract(sd.x + h3) * 0.28);
            } else {
              np = vec3((h1 * 2.0 - 1.0) * uHalfSpan * 1.05, (h2 - 0.5) * 0.85, -2.8 - h3 * 1.5);
            }
            age = 0.0;
          }
          gl_FragColor = vec4(np, age);
        }
      `,
      uniforms: {
        uPosTex: { value: null },
        uVelTex: { value: velRT.texture },
        uWakeTex: { value: wakeDataTex },
        uSeedTex: { value: seedTex },
        uDt: { value: 0.016 },
        uTime: { value: 0.0 },
        uHalfSpan: { value: 5.7 },
        uIsFan: { value: 0.0 },
      },
      depthTest: false,
      depthWrite: false,
    });

    gpgpuQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), copyMat);
    gpgpuScene.add(gpgpuQuad);

    const instGeo = new THREE.InstancedBufferGeometry();
    const baseVerts: number[] = [];
    const baseIdx: number[] = [];
    for (let r = 0; r < RING_N; r++) {
      baseVerts.push(r, -0.5, 0, r, 0.5, 0);
      if (r < RING_N - 1) {
        const a = r * 2;
        const b = a + 1;
        const c = a + 3;
        const d = a + 2;
        baseIdx.push(a, d, b, b, d, c);
      }
    }
    instGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(baseVerts), 3)
    );
    instGeo.setIndex(baseIdx);

    const simUvs = new Float32Array(GPGPU_COUNT * 2);
    let pIdx = 0;
    for (let iy = 0; iy < SIM_H; iy++) {
      for (let ix = 0; ix < SIM_W; ix++) {
        simUvs[pIdx++] = (ix + 0.5) / SIM_W;
        simUvs[pIdx++] = (iy + 0.5) / SIM_H;
      }
    }
    instGeo.setAttribute(
      "aSimUv",
      new THREE.InstancedBufferAttribute(simUvs, 2)
    );
    instGeo.instanceCount = GPGPU_COUNT;

    gpuStreakMat = new THREE.ShaderMaterial({
      vertexShader: `
        precision highp float;
        attribute vec2 aSimUv;
        uniform sampler2D uRing0;
        uniform sampler2D uRing1;
        uniform sampler2D uRing2;
        uniform sampler2D uRing3;
        uniform sampler2D uRing4;
        uniform sampler2D uRing5;
        uniform sampler2D uRing6;
        uniform sampler2D uRing7;
        uniform sampler2D uVelTex;
        uniform float uFlowSpd;
        varying vec3 vColor;
        varying float vAlpha;
        varying float vAlong;
        varying float vAcross;

        void main() {
          vec4 r0 = texture2D(uRing0, aSimUv);
          vec4 vData = texture2D(uVelTex, aSimUv);
          float age = r0.w;
          vec3 vel = vData.xyz;
          float swirl = vData.w;

          vec3 pts[8];
          pts[0] = r0.xyz;
          pts[1] = texture2D(uRing1, aSimUv).xyz;
          pts[2] = texture2D(uRing2, aSimUv).xyz;
          pts[3] = texture2D(uRing3, aSimUv).xyz;
          pts[4] = texture2D(uRing4, aSimUv).xyz;
          pts[5] = texture2D(uRing5, aSimUv).xyz;
          pts[6] = texture2D(uRing6, aSimUv).xyz;
          pts[7] = texture2D(uRing7, aSimUv).xyz;

          bool broken = false;
          for (int k = 1; k < 8; k++) {
            if (broken || length(pts[k] - pts[k - 1]) > 1.25) {
              broken = true;
              pts[k] = pts[k - 1];
            }
          }

          int idx = int(position.x + 0.5);
          vec3 curP = pts[0];
          vec3 fwdP = pts[0];
          vec3 bckP = pts[1];
          for (int k = 0; k < 8; k++) {
            if (k == idx) {
              curP = pts[k];
              fwdP = (k == 0) ? pts[0] : pts[k - 1];
              bckP = (k == 7) ? pts[7] : pts[k + 1];
            }
          }

          vec3 tangent = fwdP - bckP;
          float tanLen = length(tangent);
          vec3 segDir = tanLen > 1e-4 ? (tangent / tanLen) : normalize(vel + vec3(0.0, 0.0, 1.0));
          vec3 viewDir = normalize(cameraPosition - curP);
          vec3 side = normalize(cross(segDir, viewDir) + vec3(1e-4, 0.0, 0.0));

          float along = 1.0 - (position.x / 7.0);
          float width = mix(0.026, 0.056, clamp(swirl * 0.45, 0.0, 1.0)) * (0.28 + 0.72 * along);
          vec3 worldPos = curP + side * (position.y * width);

          float vyNorm = vel.y / max(0.5, uFlowSpd);
          vec3 colDown = vec3(0.24, 0.78, 1.00);
          vec3 colUp   = vec3(0.98, 0.75, 0.26);
          vec3 colCore = vec3(1.00, 0.42, 0.52);
          vec3 baseCol = mix(colDown, colUp, smoothstep(0.01, 0.14, vyNorm));
          vColor = mix(baseCol, colCore, smoothstep(0.75, 1.35, swirl));

          float zFade = smoothstep(-3.4, -1.2, curP.z) * (1.0 - smoothstep(13.5, 18.2, curP.z));
          float lifeFade = smoothstep(0.0, 0.05, age) * (1.0 - smoothstep(0.78, 1.0, age));
          float bri = 0.42 + min(0.58, swirl * 0.42);
          vAlpha = zFade * lifeFade * bri * 0.72;
          vAlong = along;
          vAcross = position.y;

          gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
        }
      `,
      fragmentShader: `
        precision highp float;
        varying vec3 vColor;
        varying float vAlpha;
        varying float vAlong;
        varying float vAcross;
        void main() {
          float coreGlow = exp(-vAcross * vAcross * 7.5);
          float taper = smoothstep(0.0, 0.35, vAlong) * (1.0 - smoothstep(0.88, 1.0, vAlong) * 0.25);
          float a = clamp(vAlpha * coreGlow * taper, 0.0, 1.0);
          if (a < 0.012) discard;
          gl_FragColor = vec4(vColor * 1.35, a);
        }
      `,
      uniforms: {
        uRing0: { value: posRT[0]!.texture },
        uRing1: { value: trailRT[0].texture },
        uRing2: { value: trailRT[1].texture },
        uRing3: { value: trailRT[2].texture },
        uRing4: { value: trailRT[3].texture },
        uRing5: { value: trailRT[4].texture },
        uRing6: { value: trailRT[5].texture },
        uRing7: { value: trailRT[6].texture },
        uVelTex: { value: velRT.texture },
        uFlowSpd: { value: 6.2 },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    gpuStreakMesh = new THREE.Mesh(instGeo, gpuStreakMat);
    gpuStreakMesh.frustumCulled = false;
    scene.add(gpuStreakMesh);
  }

  function resetParticlesAll() {
    const m = PRANDTL_MODELS[state.modelKey];
    if (!useGPGPU) {
      for (let i = 0; i < CPU_PART; i++) {
        if (m.isFan) {
          const ang = Math.random() * Math.PI * 2;
          const rad = 0.5 + Math.sqrt(Math.random()) * 2.1;
          cpuPos[i * 3] = Math.cos(ang) * rad;
          cpuPos[i * 3 + 1] = Math.sin(ang) * rad;
          cpuPos[i * 3 + 2] = -2.5 + Math.random() * 14;
        } else {
          const iz = Math.floor(Math.random() * (N_Z - 1));
          const fi = Math.floor(Math.random() * N_FIL);
          const k = iz * N_FIL + fi;
          cpuPos[i * 3] = wakeWX[k] + (Math.random() - 0.5) * 0.16;
          cpuPos[i * 3 + 1] = wakeWY[k] + (Math.random() - 0.5) * 0.16;
          cpuPos[i * 3 + 2] = wakeWZ[k] + (Math.random() - 0.5) * DZ;
        }
      }
      return;
    }

    const arr = initPosTex!.image.data as Float32Array;
    for (let i = 0; i < GPGPU_COUNT; i++) {
      const i4 = i * 4;
      if (m.isFan) {
        const ang = Math.random() * Math.PI * 2;
        const rad = 0.5 + Math.sqrt(Math.random()) * 2.1;
        arr[i4] = Math.cos(ang) * rad;
        arr[i4 + 1] = Math.sin(ang) * rad;
        arr[i4 + 2] = -2.5 + Math.random() * 13.5;
      } else if (Math.random() < 0.8) {
        const iz = Math.floor(Math.random() * (N_Z - 1));
        const fi = Math.floor(Math.random() * N_FIL);
        const k = iz * N_FIL + fi;
        arr[i4] = wakeWX[k] + (Math.random() - 0.5) * 0.18;
        arr[i4 + 1] = wakeWY[k] + (Math.random() - 0.5) * 0.18;
        arr[i4 + 2] = wakeWZ[k] + (Math.random() - 0.5) * DZ;
      } else {
        const halfSpan = m.spanVis * 0.5 * 1.05;
        arr[i4] = (Math.random() * 2 - 1) * halfSpan;
        arr[i4 + 1] = (Math.random() - 0.5) * 0.9;
        arr[i4 + 2] = -2.8 + Math.random() * 3.5;
      }
      arr[i4 + 3] = Math.random();
    }
    initPosTex!.needsUpdate = true;

    gpgpuQuad!.material = copyMat!;
    copyMat!.uniforms.uSrc.value = initPosTex;
    renderer.setRenderTarget(posRT[0]!);
    renderer.render(gpgpuScene!, gpgpuCam!);
    renderer.setRenderTarget(posRT[1]!);
    renderer.render(gpgpuScene!, gpgpuCam!);
    for (let r = 0; r < RING_N; r++) {
      renderer.setRenderTarget(trailRT[r]);
      renderer.render(gpgpuScene!, gpgpuCam!);
    }
    renderer.setRenderTarget(null);
    pingIdx = 0;
    trailHead = 0;
    trailFrame = 0;
  }

  const _velTmp1 = [0, 0, 1];
  const _velTmp2 = [0, 0, 1];
  function stepGPGPUParticles(dt: number, t: number) {
    const m = PRANDTL_MODELS[state.modelKey];
    const flowSpd = 6.2 * state.speed;

    if (!useGPGPU) {
      if (!cpuStreakLines || !cpuStreakGeo) return;
      cpuStreakLines.visible = state.showSmoke;
      if (!state.showSmoke) return;
      const hdt = dt * 0.5;
      for (let i = 0; i < CPU_PART; i++) {
        const x = cpuPos[i * 3];
        const y = cpuPos[i * 3 + 1];
        const z = cpuPos[i * 3 + 2];
        sampleWakeVelocity(x, y, z, _velTmp1);
        sampleWakeVelocity(
          x + _velTmp1[0] * flowSpd * hdt,
          y + _velTmp1[1] * flowSpd * hdt,
          z + _velTmp1[2] * flowSpd * hdt,
          _velTmp2
        );
        const vx = _velTmp2[0] * flowSpd;
        const vy = _velTmp2[1] * flowSpd;
        const vz = _velTmp2[2] * flowSpd;
        const nx = x + vx * dt;
        const ny = y + vy * dt;
        const nz = z + vz * dt;
        const stretch = 0.075 * state.speed;
        cpuStreakPos[i * 6] = x - vx * stretch;
        cpuStreakPos[i * 6 + 1] = y - vy * stretch;
        cpuStreakPos[i * 6 + 2] = z - vz * stretch;
        cpuStreakPos[i * 6 + 3] = nx;
        cpuStreakPos[i * 6 + 4] = ny;
        cpuStreakPos[i * 6 + 5] = nz;
        const swirl = Math.hypot(_velTmp2[0], _velTmp2[1]);
        const up = _velTmp2[1] > 0.05;
        const core = swirl > 1.15;
        const fade =
          Math.max(0, 1 - Math.max(0, z - 12.5) / 6.0) *
          Math.min(1, (z + 3.2) / 1.4);
        const bri = (0.38 + Math.min(0.62, swirl * 0.48)) * fade;
        const r = core ? 0.98 : up ? 0.96 : 0.24;
        const g = core ? 0.38 : up ? 0.74 : 0.78;
        const b = core ? 0.48 : up ? 0.28 : 1.0;
        cpuStreakCol[i * 6] = r * bri * 0.35;
        cpuStreakCol[i * 6 + 1] = g * bri * 0.35;
        cpuStreakCol[i * 6 + 2] = b * bri * 0.35;
        cpuStreakCol[i * 6 + 3] = r * bri;
        cpuStreakCol[i * 6 + 4] = g * bri;
        cpuStreakCol[i * 6 + 5] = b * bri;
        if (
          nz > (m.isFan ? 11.5 : 18.2) ||
          Math.abs(nx) > 13 ||
          Math.abs(ny) > 8
        ) {
          const f = Math.random() * (N_FIL - 1);
          const i0 = Math.floor(f);
          const tr = f - i0;
          cpuPos[i * 3] = wakeWX[i0] * (1 - tr) + wakeWX[i0 + 1] * tr;
          cpuPos[i * 3 + 1] = wakeWY[i0] * (1 - tr) + wakeWY[i0 + 1] * tr;
          cpuPos[i * 3 + 2] = wakeWZ[i0] * (1 - tr) + wakeWZ[i0 + 1] * tr;
        } else {
          cpuPos[i * 3] = nx;
          cpuPos[i * 3 + 1] = ny;
          cpuPos[i * 3 + 2] = nz;
        }
      }
      cpuStreakGeo.attributes.position.needsUpdate = true;
      cpuStreakGeo.attributes.color.needsUpdate = true;
      return;
    }

    if (!gpuStreakMesh || !gpuStreakMat || !velMat || !posMat || !copyMat) return;
    gpuStreakMesh.visible = state.showSmoke;
    if (!state.showSmoke) return;

    const readRT = posRT[pingIdx]!;
    const writeRT = posRT[1 - pingIdx]!;

    velMat.uniforms.uPosTex.value = readRT.texture;
    velMat.uniforms.uDt.value = dt;
    velMat.uniforms.uFlowSpd.value = flowSpd;
    velMat.uniforms.uMu.value = state.mu;
    velMat.uniforms.uIsFan.value = m.isFan ? 1.0 : 0.0;
    velMat.uniforms.uFanBell.value = state.fanMode === "bell" ? 1.0 : 0.0;
    gpgpuQuad!.material = velMat;
    renderer.setRenderTarget(velRT!);
    renderer.render(gpgpuScene!, gpgpuCam!);

    posMat.uniforms.uPosTex.value = readRT.texture;
    posMat.uniforms.uVelTex.value = velRT!.texture;
    posMat.uniforms.uDt.value = dt;
    posMat.uniforms.uTime.value = t;
    posMat.uniforms.uHalfSpan.value = m.spanVis * 0.5;
    posMat.uniforms.uIsFan.value = m.isFan ? 1.0 : 0.0;
    gpgpuQuad!.material = posMat;
    renderer.setRenderTarget(writeRT);
    renderer.render(gpgpuScene!, gpgpuCam!);

    trailFrame++;
    if (trailFrame % 2 === 0) {
      trailHead = (trailHead + 1) % RING_N;
      copyMat.uniforms.uSrc.value = writeRT.texture;
      gpgpuQuad!.material = copyMat;
      renderer.setRenderTarget(trailRT[trailHead]);
      renderer.render(gpgpuScene!, gpgpuCam!);
    }

    renderer.setRenderTarget(null);
    pingIdx = 1 - pingIdx;

    const u = gpuStreakMat.uniforms;
    u.uRing0.value = writeRT.texture;
    u.uRing1.value = trailRT[trailHead].texture;
    u.uRing2.value = trailRT[(trailHead + RING_N - 1) % RING_N].texture;
    u.uRing3.value = trailRT[(trailHead + RING_N - 2) % RING_N].texture;
    u.uRing4.value = trailRT[(trailHead + RING_N - 3) % RING_N].texture;
    u.uRing5.value = trailRT[(trailHead + RING_N - 4) % RING_N].texture;
    u.uRing6.value = trailRT[(trailHead + RING_N - 5) % RING_N].texture;
    u.uRing7.value = trailRT[(trailHead + RING_N - 6) % RING_N].texture;
    u.uVelTex.value = velRT!.texture;
    u.uFlowSpd.value = flowSpd;
  }

  buildGPGPUPipeline();

  // -------------------------------------------------------------------------
  // Layer D: Movable Laser PIV Vapor-Screen Cross-Section
  // -------------------------------------------------------------------------
  const pivGroup = new THREE.Group();
  scene.add(pivGroup);
  pivGroup.add(
    new THREE.Mesh(
      new THREE.PlaneGeometry(13.6, 5.2),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.055,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    )
  );
  pivGroup.add(
    new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.PlaneGeometry(13.6, 5.2)),
      new THREE.LineBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.45,
      })
    )
  );
  const N_PIV = 380;
  const pivPts = new Float32Array(N_PIV * 2);
  const pivPos = new Float32Array(N_PIV * 6);
  const pivCol = new Float32Array(N_PIV * 6);
  for (let i = 0; i < N_PIV; i++) {
    pivPts[i * 2] = (Math.random() - 0.5) * 12.6;
    pivPts[i * 2 + 1] = (Math.random() - 0.5) * 4.6;
  }
  const pivGeo = new THREE.BufferGeometry();
  pivGeo.setAttribute("position", new THREE.BufferAttribute(pivPos, 3));
  pivGeo.setAttribute("color", new THREE.BufferAttribute(pivCol, 3));
  pivGroup.add(
    new THREE.LineSegments(
      pivGeo,
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
  );

  function updatePIV(dt: number) {
    const m = PRANDTL_MODELS[state.modelKey];
    pivGroup.visible = state.showPiv && !m.isFan;
    if (!pivGroup.visible) return;
    const zPos = 1.1 + state.pivZ * m.spanVis;
    pivGroup.position.set(0, 0.2, zPos);
    for (let i = 0; i < N_PIV; i++) {
      const x = pivPts[i * 2];
      const y = pivPts[i * 2 + 1];
      sampleWakeVelocity(x, y + 0.2, zPos, _v1);
      const vx = _v1[0] * 0.95;
      const vy = _v1[1] * 0.95;
      const nx = x + vx * dt * state.speed * 1.4;
      const ny = y + vy * dt * state.speed * 1.4;
      pivPos[i * 6] = x;
      pivPos[i * 6 + 1] = y;
      pivPos[i * 6 + 2] = 0.01;
      pivPos[i * 6 + 3] = x + vx * 0.24;
      pivPos[i * 6 + 4] = y + vy * 0.24;
      pivPos[i * 6 + 5] = 0.01;

      const spd = Math.hypot(vx, vy);
      const up = vy > 0;
      const r = spd > 1.3 ? 0.96 : up ? 0.94 : 0.22;
      const g = spd > 1.3 ? 0.35 : up ? 0.72 : 0.78;
      const b = spd > 1.3 ? 0.45 : up ? 0.26 : 0.98;
      const a = Math.min(1, 0.3 + spd * 0.55);
      pivCol[i * 6] = r * a * 0.4;
      pivCol[i * 6 + 1] = g * a * 0.4;
      pivCol[i * 6 + 2] = b * a * 0.4;
      pivCol[i * 6 + 3] = r * a;
      pivCol[i * 6 + 4] = g * a;
      pivCol[i * 6 + 5] = b * a;

      if (Math.abs(nx) > 6.5 || Math.abs(ny) > 2.4 || Math.random() < 0.015) {
        pivPts[i * 2] = (Math.random() - 0.5) * 12.2;
        pivPts[i * 2 + 1] = (Math.random() - 0.5) * 4.4;
      } else {
        pivPts[i * 2] = nx;
        pivPts[i * 2 + 1] = ny;
      }
    }
    pivGeo.attributes.position.needsUpdate = true;
    pivGeo.attributes.color.needsUpdate = true;
  }

  // -------------------------------------------------------------------------
  // Aircraft Rebuild & Refresh
  // -------------------------------------------------------------------------
  function buildPrandtlD4SailplanePod(
    m: ModelSpec,
    aero: AeroMetrics
  ): THREE.Group {
    const podGroup = new THREE.Group();

    const zNose = -0.82;
    const podLen = 2.04; // spans z = -0.82 (nose) to +1.22 (laminar tail sting)

    // Parametric laminar sailplane cross-section evaluator
    const evalPodSurface = (
      t: number,
      theta: number,
      normalOffset = 0
    ): { x: number; y: number; z: number } => {
      const tc = Math.max(0, Math.min(1, t));
      const z = zNose + tc * podLen;

      // Teardrop half-width: full elliptic nose entry peaking ~29% chord, long smooth recovery
      const noseShape = Math.pow(Math.sin(Math.PI * Math.pow(tc, 0.54)), 0.78);
      const rxBase = Math.max(0.004, 0.228 * noseShape * (1 - 0.14 * tc));

      // Gentle sailplane centerline upsweep from nose to tail sting
      const yCenter = -0.625 + 0.165 * Math.pow(tc, 1.35) + 0.025 * Math.sin(Math.PI * Math.min(1, tc * 1.4));

      // Subtle canopy headroom crown along forward cockpit stations
      const canopyBumpT =
        tc > 0.07 && tc < 0.58
          ? Math.sin(((tc - 0.07) / 0.51) * Math.PI)
          : 0;
      const ryTop = Math.max(
        0.004,
        rxBase * (1.16 - 0.18 * tc) + 0.036 * canopyBumpT * canopyBumpT
      );
      const ryBot = Math.max(0.004, rxBase * (0.9 + 0.02 * tc));

      const ct = Math.cos(theta);
      const st = Math.sin(theta);

      // Slight super-ellipse flattening on lower belly for retracted landing profile
      let x = ct * rxBase;
      let yRel: number;
      if (st >= 0) {
        yRel = st * ryTop;
      } else {
        yRel = -Math.pow(-st, 0.8) * ryBot;
      }

      if (normalOffset !== 0) {
        // Outward radial offset normal to the local ellipse cross-section
        const nx = ct / Math.max(0.02, rxBase);
        const ny = st / Math.max(0.02, st >= 0 ? ryTop : ryBot);
        const nLen = Math.hypot(nx, ny) || 1;
        x += (nx / nLen) * normalOffset;
        yRel += (ny / nLen) * normalOffset;
      }

      return { x, y: yCenter + yRel, z };
    };

    // 1. Enclosed Teardrop Sailplane Pod Shell (satin composite slate)
    const NS = 38;
    const NR = 28;
    const stride = NR + 1;
    const podPos = new Float32Array((NS + 1) * stride * 3);
    const podIdx: number[] = [];

    let pPtr = 0;
    for (let i = 0; i <= NS; i++) {
      // Cosine-biased spacing clusters rings cleanly at the curved nose & sharp tail
      const u = i / NS;
      const t = 0.5 * (1 - Math.cos(u * Math.PI));
      for (let j = 0; j <= NR; j++) {
        const theta = (j / NR) * Math.PI * 2;
        const pt = evalPodSurface(t, theta, 0);
        podPos[pPtr++] = pt.x;
        podPos[pPtr++] = pt.y;
        podPos[pPtr++] = pt.z;
      }
    }
    for (let i = 0; i < NS; i++) {
      for (let j = 0; j < NR; j++) {
        const a = i * stride + j;
        const b = (i + 1) * stride + j;
        const c = (i + 1) * stride + j + 1;
        const d = i * stride + j + 1;
        podIdx.push(a, d, b, b, d, c);
      }
    }
    const podGeo = new THREE.BufferGeometry();
    podGeo.setAttribute("position", new THREE.BufferAttribute(podPos, 3));
    podGeo.setIndex(podIdx);
    podGeo.computeVertexNormals();

    const podMat = new THREE.MeshStandardMaterial({
      color: 0x243044,
      metalness: 0.36,
      roughness: 0.28,
    });
    podGroup.add(new THREE.Mesh(podGeo, podMat));

    // 2. Flush Tinted Bubble Canopy (matches loft curvature with +0.005 offset)
    const CT_START = 0.09;
    const CT_END = 0.54;
    const CAN_S = 20;
    const CAN_R = 16;
    const cStride = CAN_R + 1;
    const canPos = new Float32Array((CAN_S + 1) * cStride * 3);
    const canIdx: number[] = [];
    const evalCanopyHalfAng = (u: number) =>
      0.345 * Math.PI * Math.pow(Math.sin(Math.PI * u), 0.7);

    let cPtr = 0;
    for (let i = 0; i <= CAN_S; i++) {
      const u = i / CAN_S;
      const t = CT_START + u * (CT_END - CT_START);
      const halfAng = evalCanopyHalfAng(u);
      for (let j = 0; j <= CAN_R; j++) {
        const v = j / CAN_R; // 0 = right edge (+X), 1 = left edge (-X)
        const theta = Math.PI * 0.5 + (v * 2 - 1) * halfAng;
        const pt = evalPodSurface(t, theta, 0.005);
        canPos[cPtr++] = pt.x;
        canPos[cPtr++] = pt.y;
        canPos[cPtr++] = pt.z;
      }
    }
    for (let i = 0; i < CAN_S; i++) {
      for (let j = 0; j < CAN_R; j++) {
        const a = i * cStride + j;
        const b = (i + 1) * cStride + j;
        const c = (i + 1) * cStride + j + 1;
        const d = i * cStride + j + 1;
        canIdx.push(a, d, b, b, d, c);
      }
    }
    const canopyGeo = new THREE.BufferGeometry();
    canopyGeo.setAttribute("position", new THREE.BufferAttribute(canPos, 3));
    canopyGeo.setIndex(canIdx);
    canopyGeo.computeVertexNormals();

    const canopyMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b1929,
      metalness: 0.14,
      roughness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 0.96,
      envMapIntensity: 1.75,
    });
    podGroup.add(new THREE.Mesh(canopyGeo, canopyMat));

    // Hairline anodized titanium-slate canopy perimeter seam
    const seamPts: THREE.Vector3[] = [];
    for (let i = 0; i <= CAN_S; i++) {
      const u = i / CAN_S;
      const t = CT_START + u * (CT_END - CT_START);
      const halfAng = evalCanopyHalfAng(u);
      const pt = evalPodSurface(t, Math.PI * 0.5 - halfAng, 0.0072);
      seamPts.push(new THREE.Vector3(pt.x, pt.y, pt.z));
    }
    for (let i = CAN_S; i >= 0; i--) {
      const u = i / CAN_S;
      const t = CT_START + u * (CT_END - CT_START);
      const halfAng = evalCanopyHalfAng(u);
      const pt = evalPodSurface(t, Math.PI * 0.5 + halfAng, 0.0072);
      seamPts.push(new THREE.Vector3(pt.x, pt.y, pt.z));
    }
    const seamGeo = new THREE.BufferGeometry().setFromPoints(seamPts);
    const seamMat = new THREE.LineBasicMaterial({
      color: 0x64748b,
      transparent: true,
      opacity: 0.9,
    });
    podGroup.add(new THREE.LineLoop(seamGeo, seamMat));

    // 3. Single Faired Symmetric Airfoil Pylon (NACA 0018) with Wing & Pod Root Fillets
    const wingBotMid = evalWingPoint(0, 0.44, false, m, aero);
    const wingBotFront = evalWingPoint(0, 0.24, false, m, aero);
    const wingBotAft = evalWingPoint(0, 0.68, false, m, aero);
    const yWingAttach = Math.min(wingBotMid.y, wingBotFront.y, wingBotAft.y) + 0.03;
    const zWingCenter = (wingBotFront.z + wingBotAft.z) * 0.5;
    const yPodAttach = evalPodSurface(0.56, Math.PI * 0.5, 0).y - 0.07;

    const PY_LEVELS = 10;
    const PY_RING = 24;
    const pStride = PY_RING + 1;
    const pyPos = new Float32Array((PY_LEVELS + 1) * pStride * 3);
    const pyIdx: number[] = [];

    let pyPtr = 0;
    for (let i = 0; i <= PY_LEVELS; i++) {
      const s = i / PY_LEVELS; // 0 = inside pod spine, 1 = inside wing root
      const y = yPodAttach + s * (yWingAttach - yPodAttach);
      // Slight backward sweep for clean sailplane aerodynamics
      const zCenter = zWingCenter + (1 - s) * 0.085;

      // Upper and lower fillet flares smoothly blend into pod spine and wing underside
      const lowerFillet = Math.pow(Math.max(0, 1 - s / 0.28), 2.0);
      const upperFillet = Math.pow(Math.max(0, (s - 0.72) / 0.28), 2.0);
      const fillet = lowerFillet + upperFillet;

      const chord = 0.74 * (1 + 0.22 * fillet);
      const thickRatio = 0.18 * (1 + 0.52 * fillet);

      for (let j = 0; j <= PY_RING; j++) {
        // Parameter runs TE (+Z) -> +X side -> LE (-Z) -> -X side -> TE (+Z)
        const ang = (j / PY_RING) * Math.PI * 2;
        const u = 0.5 * (1 + Math.cos(ang)); // 0 at LE, 1 at TE
        const side = Math.sin(ang) >= 0 ? 1 : -1;
        const yt =
          5 *
          thickRatio *
          (0.2969 * Math.sqrt(u) -
            0.126 * u -
            0.3516 * u * u +
            0.2843 * u * u * u -
            0.1015 * u * u * u * u);
        const x = side * yt * chord;
        const z = zCenter + (u - 0.45) * chord;
        pyPos[pyPtr++] = x;
        pyPos[pyPtr++] = y;
        pyPos[pyPtr++] = z;
      }
    }
    for (let i = 0; i < PY_LEVELS; i++) {
      for (let j = 0; j < PY_RING; j++) {
        const a = i * pStride + j;
        const b = (i + 1) * pStride + j;
        const c = (i + 1) * pStride + j + 1;
        const d = i * pStride + j + 1;
        pyIdx.push(a, d, b, b, d, c);
      }
    }
    const pylonGeo = new THREE.BufferGeometry();
    pylonGeo.setAttribute("position", new THREE.BufferAttribute(pyPos, 3));
    pylonGeo.setIndex(pyIdx);
    pylonGeo.computeVertexNormals();

    const pylonMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      metalness: 0.56,
      roughness: 0.3,
    });
    podGroup.add(new THREE.Mesh(pylonGeo, pylonMat));

    // 4. Retracted Belly with Flush Molded Skid Strip & Wheel-Bay Door Seam
    const SK_S = 18;
    const skVerts: number[] = [];
    const skIdx: number[] = [];
    const skT0 = 0.16;
    const skT1 = 0.68;

    for (let i = 0; i <= SK_S; i++) {
      const u = i / SK_S;
      const t = skT0 + u * (skT1 - skT0);
      const halfW = 0.028 * Math.pow(Math.sin(Math.PI * u), 0.35);
      const depth = 0.015 * Math.pow(Math.sin(Math.PI * u), 0.4);
      const basePt = evalPodSurface(t, -Math.PI * 0.5, 0);
      const topY = basePt.y + 0.004;
      const botY = basePt.y - depth;
      // 4-point cross-section (top-right, bot-right, bot-left, top-left)
      skVerts.push(
        halfW * 1.15, topY, basePt.z,
        halfW * 0.72, botY, basePt.z,
        -halfW * 0.72, botY, basePt.z,
        -halfW * 1.15, topY, basePt.z
      );
      if (i < SK_S) {
        const a = i * 4;
        const b = (i + 1) * 4;
        // Right bevel, flat bottom runner, left bevel
        skIdx.push(a, a + 1, b, b, a + 1, b + 1);
        skIdx.push(a + 1, a + 2, b + 1, b + 1, a + 2, b + 2);
        skIdx.push(a + 2, a + 3, b + 2, b + 2, a + 3, b + 3);
      }
    }
    const skidGeo = new THREE.BufferGeometry();
    skidGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(skVerts, 3)
    );
    skidGeo.setIndex(skIdx);
    skidGeo.computeVertexNormals();
    const skidMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.84,
      metalness: 0.12,
      side: THREE.DoubleSide,
    });
    podGroup.add(new THREE.Mesh(skidGeo, skidMat));

    // Recessed retracted landing-gear bay door outline underneath the belly
    const bayPts: THREE.Vector3[] = [];
    const BAY_N = 28;
    const bayTCenter = 0.37;
    const bayTHalf = 0.17;
    const bayAngHalf = 0.145 * Math.PI;
    for (let i = 0; i <= BAY_N; i++) {
      const a = (i / BAY_N) * Math.PI * 2;
      const t = bayTCenter + Math.cos(a) * bayTHalf;
      const theta = -Math.PI * 0.5 + Math.sin(a) * bayAngHalf;
      const pt = evalPodSurface(t, theta, 0.003);
      bayPts.push(new THREE.Vector3(pt.x, pt.y, pt.z));
    }
    const bayGeo = new THREE.BufferGeometry().setFromPoints(bayPts);
    const bayMat = new THREE.LineBasicMaterial({
      color: 0x475569,
      transparent: true,
      opacity: 0.72,
    });
    podGroup.add(new THREE.LineLoop(bayGeo, bayMat));

    return podGroup;
  }

  function rebuildAircraft() {
    const keep = new Set<THREE.Object3D>([
      spanloadGroup,
      twistRibsGroup,
      washCurtainGroup,
      forceVecGroup,
      sensorGroup,
    ]);
    for (let i = aircraftGroup.children.length - 1; i >= 0; i--) {
      const ch = aircraftGroup.children[i];
      if (!keep.has(ch)) {
        aircraftGroup.remove(ch);
        disposeGroupDeep(ch);
      }
    }
    wingMesh = null;
    leftElevonMesh = null;
    rightElevonMesh = null;
    fanHubGroup = null;
    tunnelFanGroup = null;

    const m = PRANDTL_MODELS[state.modelKey];
    const aero = getAero();

    if (m.isFan) {
      fanHubGroup = buildFanModel();
      aircraftGroup.add(fanHubGroup);
      clearAndDisposeGroup(spanloadGroup);
      clearAndDisposeGroup(twistRibsGroup);
      clearAndDisposeGroup(washCurtainGroup);
      clearAndDisposeGroup(forceVecGroup);
      clearAndDisposeGroup(sensorGroup);
      return;
    }

    wingMesh = buildUnifiedWing(m, aero);
    rightElevonMesh = buildFlushElevonMesh(1, m, aero);
    leftElevonMesh = buildFlushElevonMesh(-1, m, aero);
    aircraftGroup.add(wingMesh, rightElevonMesh, leftElevonMesh);

    const teUpR = -(state.trim - state.rollElevon);
    const teUpL = -(state.trim + state.rollElevon);
    rotateElevonMesh(rightElevonMesh, teUpR);
    rotateElevonMesh(leftElevonMesh, teUpL);

    if (m.hasPod) {
      if (state.modelKey === "pm") {
        const pod = new THREE.Mesh(
          new THREE.BoxGeometry(0.32, 0.24, 1.05),
          new THREE.MeshStandardMaterial({
            color: 0x334155,
            metalness: 0.55,
            roughness: 0.34,
          })
        );
        pod.position.set(0, -0.22, 0.22);
        aircraftGroup.add(pod);
      } else {
        aircraftGroup.add(buildPrandtlD4SailplanePod(m, aero));
      }
    }

    if (m.hasSting) {
      const stingGeo = new THREE.CylinderGeometry(0.06, 0.11, 5.5, 12);
      stingGeo.rotateX(Math.PI / 2);
      const sting = new THREE.Mesh(
        stingGeo,
        new THREE.MeshStandardMaterial({
          color: 0x64748b,
          metalness: 0.82,
          roughness: 0.25,
        })
      );
      sting.position.set(0, -0.05, 3.0);
      aircraftGroup.add(sting);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(6.8, 0.24, 12, 48),
        new THREE.MeshStandardMaterial({
          color: 0x1e293b,
          metalness: 0.6,
          roughness: 0.45,
        })
      );
      ring.position.set(0, 0, -7.5);
      aircraftGroup.add(ring);

      tunnelFanGroup = new THREE.Group();
      tunnelFanGroup.position.set(0, 0, -7.6);
      for (let k = 0; k < 6; k++) {
        const b = new THREE.Mesh(
          new THREE.BoxGeometry(6.4, 0.44, 0.08),
          new THREE.MeshStandardMaterial({
            color: 0x475569,
            metalness: 0.42,
            roughness: 0.55,
          })
        );
        b.rotation.z = (k / 6) * Math.PI * 2;
        b.position.set(
          Math.cos(b.rotation.z) * 3.2,
          Math.sin(b.rotation.z) * 3.2,
          0
        );
        tunnelFanGroup.add(b);
      }
      aircraftGroup.add(tunnelFanGroup);
    }

    buildWholeWingSpanload(m, aero);
    buildTwistRibs(m, aero);
    buildWashCurtain(m, aero);
    buildForceVectorTriangles(m, aero);
    buildSensors(m, aero);
  }

  function refreshAll(reinitWake = true) {
    rebuildAircraft();
    if (reinitWake) initLagrangianWake();
    else blendWakeGammaForMorph();
    updateVortexSheetWorld();
    emitTelemetry();
  }

  // -------------------------------------------------------------------------
  // 60 FPS Canvas Video Recorder, PNG Screenshot & .OBJ Export
  // -------------------------------------------------------------------------
  let mediaRecorder: MediaRecorder | null = null;
  let recChunks: BlobPart[] = [];
  let recStartMs = 0;
  let recExt = "webm";
  let recIsDemo = false;
  let demoActive = false;
  let demoElapsed = 0;
  let demoStage = -1;

  const recCanvas = document.createElement("canvas");
  const recCtx = recCanvas.getContext("2d")!;

  function drawCompositedRecFrame() {
    const src = renderer.domElement;
    const w = src.width;
    const h = src.height;
    if (w < 2 || h < 2) return;
    if (recCanvas.width !== w || recCanvas.height !== h) {
      recCanvas.width = w;
      recCanvas.height = h;
    }
    recCtx.drawImage(src, 0, 0, w, h);

    const dpr = renderer.getPixelRatio() || 1;
    const fontSize = Math.round(10.5 * dpr);
    const padX = Math.round(10 * dpr);
    const padY = Math.round(6 * dpr);
    const margin = Math.round(10 * dpr);
    const radius = Math.round(8 * dpr);

    const segments: Array<{ text: string; color: string; bold: boolean; w?: number }> = [
      { text: "ALBION BOWERS", color: "#38bdf8", bold: true },
      { text: "  ·  ", color: "rgba(148,163,184,0.45)", bold: false },
      { text: "simulator: ", color: "#cbd5e1", bold: false },
      { text: "PHOENIX", color: "#f8fafc", bold: true },
      { text: "  ·  ", color: "rgba(148,163,184,0.45)", bold: false },
      { text: "discord: 137.suddu", color: "#f0b942", bold: false },
      { text: "  ·  ", color: "rgba(148,163,184,0.45)", bold: false },
      { text: "137.suddu@gmail.com", color: "#38bdf8", bold: false },
      { text: "  ·  ", color: "rgba(148,163,184,0.45)", bold: false },
      { text: "GPLv3 / CC BY-SA 4.0", color: "#38bdf8", bold: false },
    ];

    let totalW = 0;
    for (const seg of segments) {
      recCtx.font = `${seg.bold ? "700" : "500"} ${fontSize}px "IBM Plex Mono", ui-monospace, monospace`;
      seg.w = recCtx.measureText(seg.text).width;
      totalW += seg.w;
    }

    const boxW = Math.min(w - margin * 2, totalW + padX * 2);
    const boxH = fontSize + padY * 2 + Math.round(2 * dpr);
    const boxX = margin;
    const boxY = h - margin - boxH;

    recCtx.save();
    recCtx.fillStyle = "rgba(11, 15, 23, 0.88)";
    recCtx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    recCtx.lineWidth = Math.max(1, dpr);
    recCtx.beginPath();
    if (recCtx.roundRect) recCtx.roundRect(boxX, boxY, boxW, boxH, radius);
    else recCtx.rect(boxX, boxY, boxW, boxH);
    recCtx.fill();
    recCtx.stroke();

    recCtx.textBaseline = "middle";
    recCtx.textAlign = "left";
    let curX = boxX + padX;
    const textY = boxY + boxH * 0.52;
    for (const seg of segments) {
      recCtx.font = `${seg.bold ? "700" : "500"} ${fontSize}px "IBM Plex Mono", ui-monospace, monospace`;
      recCtx.fillStyle = seg.color;
      recCtx.fillText(seg.text, curX, textY);
      curX += seg.w ?? 0;
    }
    recCtx.restore();
  }

  function takeScreenshot() {
    renderer.render(scene, camera);
    drawCompositedRecFrame();
    const ts = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
    const fname = `prandtl_${state.modelKey}_${ts}.png`;
    recCanvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fname;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 3000);
      callbacks.onToast?.(`Saved screenshot ${fname}`, 3200);
    }, "image/png");
  }

  function startRecording(asDemo = false) {
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      stopRecording();
      return;
    }
    if (
      typeof MediaRecorder === "undefined" ||
      typeof recCanvas.captureStream !== "function"
    ) {
      callbacks.onToast?.(
        "Video recording is not supported in this browser.",
        4000
      );
      return;
    }

    try {
      renderer.render(scene, camera);
      drawCompositedRecFrame();
      const stream = recCanvas.captureStream(60);
      const candidates = [
        { mime: "video/mp4;codecs=avc1.42E01E", ext: "mp4" },
        { mime: "video/mp4", ext: "mp4" },
        { mime: "video/webm;codecs=vp9", ext: "webm" },
        { mime: "video/webm;codecs=vp8", ext: "webm" },
        { mime: "video/webm", ext: "webm" },
      ];
      let chosen = { mime: "", ext: "webm" };
      for (const c of candidates) {
        if (MediaRecorder.isTypeSupported(c.mime)) {
          chosen = c;
          break;
        }
      }

      const opts: MediaRecorderOptions = { videoBitsPerSecond: 12000000 };
      if (chosen.mime) opts.mimeType = chosen.mime;
      recExt = chosen.ext;
      recIsDemo = asDemo;
      recChunks = [];

      mediaRecorder = new MediaRecorder(stream, opts);
      mediaRecorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) recChunks.push(ev.data);
      };
      mediaRecorder.onstop = () => {
        const mimeOut =
          chosen.mime || (recExt === "mp4" ? "video/mp4" : "video/webm");
        const blob = new Blob(recChunks, { type: mimeOut });
        const ts = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
        const fname = `prandtl_${state.modelKey}_${recIsDemo ? "showcase_" : ""}${ts}.${recExt}`;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fname;
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 4000);
        callbacks.onToast?.(
          `Saved ${fname} (${(blob.size / (1024 * 1024)).toFixed(1)} MB · 60 FPS)`,
          4500
        );
        demoActive = false;
        recIsDemo = false;
        emitTelemetry();
      };

      mediaRecorder.start(200);
      recStartMs = performance.now();

      if (asDemo) {
        demoActive = true;
        demoElapsed = 0;
        demoStage = -1;
        state.maneuver = "auto";
        state.autoRollPhase = 0;
        state.targetMu = 1.0;
        callbacks.onConfigSync?.({ maneuver: "auto", targetMu: 1.0 });
        callbacks.onToast?.("Recording 20s 60 FPS Showcase Reel...", 3200);
      } else {
        callbacks.onToast?.(
          "Recording 60 FPS video. Click STOP or press R to save.",
          3000
        );
      }
      emitTelemetry();
    } catch (err) {
      callbacks.onToast?.(
        `Recorder error: ${err instanceof Error ? err.message : String(err)}`,
        4500
      );
      demoActive = false;
      emitTelemetry();
    }
  }

  function stopRecording() {
    demoActive = false;
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      mediaRecorder.stop();
    } else {
      emitTelemetry();
    }
  }

  function updateDemoReel(dt: number) {
    if (!demoActive) return;
    demoElapsed += dt;
    if (demoElapsed < 5.0) {
      if (demoStage !== 0) {
        demoStage = 0;
        state.targetMu = 1.0;
        callbacks.onConfigSync?.({ targetMu: 1.0 });
        setCam(7.6, 3.6, 13.4, 0, 0.2, 3.2);
      }
    } else if (demoElapsed < 9.5) {
      if (demoStage !== 1) {
        demoStage = 1;
        setCam(0.0, 1.4, 16.8, 0, 0.2, 3.8);
      }
    } else if (demoElapsed < 14.8) {
      if (demoStage !== 2) {
        demoStage = 2;
        state.targetMu = 0.0;
        callbacks.onConfigSync?.({ targetMu: 0.0 });
        setCam(6.0, 2.5, 14.2, 0, 0.2, 3.4);
      }
    } else if (demoElapsed < 20.0) {
      if (demoStage !== 3) {
        demoStage = 3;
        state.targetMu = 1.0;
        callbacks.onConfigSync?.({ targetMu: 1.0 });
        setCam(0.0, 1.45, -13.0, 0, 0.2, 1.2);
      }
    } else {
      stopRecording();
    }
  }

  function exportOBJ() {
    if (!wingMesh) {
      callbacks.onToast?.("Switch to a wing model to export .OBJ geometry.", 3000);
      return;
    }
    const pos = wingMesh.geometry.attributes.position;
    const idx = wingMesh.geometry.index;
    if (!idx) return;
    let obj = `# PRANDTL Proverse Yaw Lab - ${PRANDTL_MODELS[state.modelKey].name} (mu=${state.mu.toFixed(2)})\n`;
    for (let i = 0; i < pos.count; i++) {
      obj += `v ${pos.getX(i).toFixed(4)} ${pos.getY(i).toFixed(4)} ${pos.getZ(i).toFixed(4)}\n`;
    }
    for (let i = 0; i < idx.count; i += 3) {
      obj += `f ${idx.getX(i) + 1} ${idx.getX(i + 1) + 1} ${idx.getX(i + 2) + 1}\n`;
    }
    const a = document.createElement("a");
    const url = URL.createObjectURL(new Blob([obj], { type: "text/plain" }));
    a.href = url;
    a.download = `prandtl_${state.modelKey}_mu${state.mu.toFixed(2)}.obj`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 3000);
    callbacks.onToast?.(`Exported ${a.download}`, 2800);
  }

  // -------------------------------------------------------------------------
  // Telemetry & Animation Loop (software-WebGL paced via afterDraw)
  // -------------------------------------------------------------------------
  let fpsFrames = 0;
  let fpsTimer = performance.now();
  let lastFps = 60;
  let prevTime = performance.now();
  let lastWakeRoll = 0;
  let lastWasRolling = false;
  let lastTelemetryPush = 0;
  let simTime = 0;
  let frameId = 0;
  let disposed = false;

  const buildTelemetry = (): LiveTelemetry => {
    const aero = getAero();
    const isRecording = !!mediaRecorder && mediaRecorder.state === "recording";
    return {
      mu: state.mu,
      targetMu: state.targetMu,
      rollCmd: state.rollCmd,
      rollElevon: state.rollElevon,
      elL: -(state.trim + state.rollElevon),
      elR: -(state.trim - state.rollElevon),
      CL: aero.CL,
      CD: aero.CD,
      LD: aero.LD,
      cn: aero.cn,
      ducp: aero.ducp,
      diPct: aero.diPct,
      washout: aero.washout,
      engineLabel,
      fps: lastFps,
      isRecording,
      isDemo: recIsDemo,
      recSeconds: isRecording ? Math.floor((performance.now() - recStartMs) / 1000) : 0,
      simTime,
      modelKey: state.modelKey,
      alpha: state.alpha,
      trim: state.trim,
      speed: state.speed,
      fanMode: state.fanMode,
      invActive: state.invActive,
      invTaper: state.invTaper,
      invSweep: state.invSweep,
      invAR: state.invAR,
      invCL: state.invCL,
    };
  };

  const emitTelemetry = () => {
    callbacks.onTelemetry?.(buildTelemetry());
  };

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== "function") {
      frameId = window.setTimeout(cb, 16);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const st = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (st === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 4);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 16);
      }
    };
    frameId = window.setTimeout(poll, 4);
  }

  function tick() {
    if (disposed) return;
    const now = performance.now();
    const dt = Math.min(0.04, Math.max(0.001, (now - prevTime) / 1000));
    prevTime = now;
    simTime += dt;
    const t = now * 0.001;

    fpsFrames++;
    if (now - fpsTimer >= 450) {
      lastFps = Math.round((fpsFrames * 1000) / (now - fpsTimer));
      fpsFrames = 0;
      fpsTimer = now;
    }

    // Smooth mu morph animation
    if (Math.abs(state.mu - state.targetMu) > 0.004) {
      state.mu += (state.targetMu - state.mu) * Math.min(1, dt * 5.2);
      if (Math.abs(state.mu - state.targetMu) <= 0.004) state.mu = state.targetMu;
      refreshAll(false);
    }

    // Continuous left-to-right Auto Roll
    if (state.maneuver === "auto") {
      state.autoRollPhase += dt * 1.05;
      state.rollCmd = -Math.sin(state.autoRollPhase) * 14.0;
    }

    updateDemoReel(dt);

    // Smooth damped elevon response
    state.rollElevon += (state.rollCmd - state.rollElevon) * Math.min(1, dt * 8.5);
    const m = PRANDTL_MODELS[state.modelKey];
    const aero = getAero();

    if (!m.isFan) {
      const teUpR = -(state.trim - state.rollElevon);
      const teUpL = -(state.trim + state.rollElevon);
      rotateElevonMesh(rightElevonMesh, teUpR);
      rotateElevonMesh(leftElevonMesh, teUpL);

      const isRollingNow = Math.abs(state.rollElevon) >= 0.4;
      if (
        Math.abs(state.rollElevon - lastWakeRoll) > 0.25 ||
        isRollingNow !== lastWasRolling
      ) {
        lastWakeRoll = state.rollElevon;
        lastWasRolling = isRollingNow;
        buildWholeWingSpanload(m, aero);
        buildForceVectorTriangles(m, aero);
      }

      const targetBank = -(state.rollElevon / 15) * 0.42;
      const yawNorm = Math.max(-1, Math.min(1, aero.cn / 2.6));
      const targetYaw = -(state.rollElevon / 15) * 0.34 * yawNorm;
      state.bankAngle += (targetBank - state.bankAngle) * Math.min(1, dt * 4.5);
      state.yawAngle += (targetYaw - state.yawAngle) * Math.min(1, dt * 3.8);

      aircraftGroup.rotation.y = state.yawAngle;
      aircraftGroup.rotation.x = (state.alpha * Math.PI) / 180;
      aircraftGroup.rotation.z = state.bankAngle;
      if (tunnelFanGroup) tunnelFanGroup.rotation.z += dt * state.speed * 4.5;

      stepLagrangianWake(dt);
      updateVortexSheetWorld();
    } else {
      aircraftGroup.rotation.set(0, 0, 0);
      if (fanHubGroup) {
        fanHubGroup.rotation.z -=
          dt * state.speed * (state.fanMode === "bell" ? 11.5 : 10.0);
      }
    }

    compassGroup.visible = state.showCompass && !m.isFan;
    if (compassGroup.visible) {
      cmdPivot.rotation.y = -(state.rollElevon / 15) * 0.34;
      nosePivot.rotation.y = state.yawAngle;
      nosePtrMat.color.setHex(aero.cn >= 0 ? 0x34d399 : 0xf43f5e);
    }

    if (camGoalPos && camGoalTarget) {
      camera.position.lerp(camGoalPos, Math.min(1, dt * 5.5));
      controls.target.lerp(camGoalTarget, Math.min(1, dt * 5.5));
      if (camera.position.distanceTo(camGoalPos) < 0.05) {
        camGoalPos = null;
        camGoalTarget = null;
      }
    }

    if (Math.abs(zoomVel) > 1e-4) {
      _zoomOffsetTmp.copy(camera.position).sub(controls.target);
      const curDist = _zoomOffsetTmp.length();
      const scale = Math.exp(zoomVel * Math.min(0.05, dt) * 14.0);
      const newDist = Math.max(
        controls.minDistance,
        Math.min(controls.maxDistance, curDist * scale)
      );
      _zoomOffsetTmp.multiplyScalar(newDist / Math.max(1e-4, curDist));
      camera.position.copy(controls.target).add(_zoomOffsetTmp);
      zoomVel *= Math.exp(-dt * 12.0);
      if (Math.abs(zoomVel) < 1e-4) zoomVel = 0;
    }

    controls.update();

    stepGPGPUParticles(dt, t);
    updatePressureCurl(t, dt);
    updateSmokeWand(t);
    updatePIV(dt);

    renderer.render(scene, camera);
    if (mediaRecorder && mediaRecorder.state === "recording") {
      drawCompositedRecFrame();
    }

    const tel = buildTelemetry();
    callbacks.onRenderFrame?.(tel);
    if (now - lastTelemetryPush >= 180) {
      lastTelemetryPush = now;
      callbacks.onTelemetry?.(tel);
    }

    if (isSoftwareGl) afterDraw(tick);
    else frameId = requestAnimationFrame(tick);
  }

  const onResize = () => {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    if (w < 1 || h < 1) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener("resize", onResize);

  // Initial build + start loop
  refreshAll(true);
  resetParticlesAll();
  if (!isSoftwareGl) renderer.compile(scene, camera);
  prevTime = performance.now();
  tick();

  // -------------------------------------------------------------------------
  // Public Controller
  // -------------------------------------------------------------------------
  return {
    syncConfig(patch) {
      let needRebuild = false;
      let needReinitWake = false;
      const rebuildKeys: Array<keyof SimConfigState> = [
        "mu",
        "alpha",
        "trim",
        "showSpanload",
        "showWash",
        "showVectors",
        "showTwist",
        "showSensors",
        "showFlex",
        "fanMode",
        "invActive",
        "invTaper",
        "invSweep",
        "invAR",
        "invCL",
      ];
      for (const k of Object.keys(patch) as Array<keyof SimConfigState>) {
        const value = patch[k];
        if (value === undefined) continue;
        if (k === "fanMode") needReinitWake = true;
        if (rebuildKeys.includes(k)) needRebuild = true;
        (state as unknown as Record<string, unknown>)[k] = value;
      }
      if (needRebuild) refreshAll(needReinitWake);
      else {
        updateVortexSheetWorld();
        emitTelemetry();
      }
    },
    setModel(key) {
      state.modelKey = key;
      state.invActive = false;
      state.targetMu = state.mu = PRANDTL_MODELS[key].muDef;
      refreshAll(true);
      resetParticlesAll();
    },
    morphMu(target) {
      state.targetMu = Math.max(0, Math.min(1, target));
      emitTelemetry();
    },
    setManeuver(mode) {
      state.maneuver = mode;
      if (mode === "left") state.rollCmd = -12;
      else if (mode === "right") state.rollCmd = 12;
      else if (mode === "level") state.rollCmd = 0;
      else if (mode === "auto") state.autoRollPhase = 0;
      emitTelemetry();
    },
    setCamera(preset) {
      if (preset === "iso") setCam(7.4, 3.6, 13.6, 0, 0.2, 3.4);
      else if (preset === "front") setCam(0.0, 1.35, -13.2, 0, 0.2, 1.2);
      else if (preset === "aft") setCam(0.0, 1.3, 17.5, 0, 0.2, 4.0);
      else if (preset === "top") setCam(0.0, 16.5, 4.2, 0, 0.0, 4.0);
      else if (preset === "tip") {
        state.showTwist = true;
        callbacks.onConfigSync?.({ showTwist: true });
        refreshAll(false);
        setCam(7.8, 1.5, 5.2, 3.8, 0.2, 2.2);
      }
    },
    exportOBJ,
    takeScreenshot,
    startRecording,
    stopRecording,
    getTelemetry: buildTelemetry,
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      if (mediaRecorder && mediaRecorder.state !== "inactive") {
        try {
          mediaRecorder.stop();
        } catch {
          // ignore
        }
      }
      window.removeEventListener("resize", onResize);
      controls.removeEventListener("start", onControlsStart);
      renderer.domElement.removeEventListener("wheel", onWheel);
      renderer.domElement.removeEventListener("touchstart", onTouchStart);
      renderer.domElement.removeEventListener("touchmove", onTouchMove);
      renderer.domElement.removeEventListener("touchend", onTouchEnd);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      controls.dispose();

      disposeGroupDeep(scene);
      labelMatCache.forEach((mat) => {
        mat.map?.dispose();
        mat.dispose();
      });
      labelMatCache.clear();
      arrowMatCache.forEach((mat) => mat.dispose());
      arrowMatCache.clear();
      haloMatCache.forEach((mat) => mat.dispose());
      haloMatCache.clear();
      envTex.dispose();
      wakeDataTex.dispose();
      seedTex?.dispose();
      initPosTex?.dispose();
      posRT.forEach((rt) => rt?.dispose());
      velRT?.dispose();
      trailRT.forEach((rt) => rt.dispose());
      copyMat?.dispose();
      velMat?.dispose();
      posMat?.dispose();
      gpuStreakMat?.dispose();
      arrowConeGeo.dispose();
      arrowConeMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
