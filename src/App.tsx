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

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { REPORT_PDF_PATH } from "./data/prandtlData";
import {
  PRANDTL_MODELS,
  computeAeroMetrics,
  mountProverseYawEngine,
  type CameraViewKey,
  type FanMode,
  type LiveTelemetry,
  type ManeuverMode,
  type ModelKey,
  type ProverseYawController,
  type SimConfigState,
  type WandMode,
} from "./three/proverseYawEngine";
import { drawAirfoilInspector2D } from "./components/AirfoilInspectorCanvas";
import { LabDataDrawer, type LabTab } from "./components/LabDataDrawer";
import { LicenseModal } from "./components/LicenseModal";
import { DocAnalyzerView } from "./components/DocAnalyzerView";
import { ResearchAiView } from "./components/ResearchAiView";

const INITIAL_CONFIG: SimConfigState = {
  modelKey: "d4",
  mu: 1.0,
  targetMu: 1.0,
  alpha: 4.0,
  rollCmd: 0.0,
  trim: 0.0,
  speed: 1.0,
  maneuver: "auto",
  showSpanload: true,
  showSheet: true,
  showCurl: true,
  showSmoke: true,
  showPiv: true,
  showWash: true,
  showVectors: true,
  showTwist: false,
  showSensors: true,
  showCompass: true,
  showFlex: true,
  pivZ: 0.62,
  wandMode: "off",
  fanMode: "bell",
  invActive: false,
  invTaper: 0.24,
  invSweep: 22,
  invAR: 15.4,
  invCL: 0.62,
};

const INITIAL_AERO = computeAeroMetrics(INITIAL_CONFIG);

const INITIAL_TELEMETRY: LiveTelemetry = {
  mu: 1.0,
  targetMu: 1.0,
  rollCmd: 0.0,
  rollElevon: 0.0,
  elL: 0.0,
  elR: 0.0,
  CL: INITIAL_AERO.CL,
  CD: INITIAL_AERO.CD,
  LD: INITIAL_AERO.LD,
  cn: INITIAL_AERO.cn,
  ducp: INITIAL_AERO.ducp,
  diPct: INITIAL_AERO.diPct,
  washout: INITIAL_AERO.washout,
  engineLabel: "GPGPU 6.1K",
  fps: 60,
  isRecording: false,
  isDemo: false,
  recSeconds: 0,
  simTime: 0,
  modelKey: "d4",
  alpha: 4.0,
  trim: 0.0,
  speed: 1.0,
  fanMode: "bell",
  invActive: false,
  invTaper: 0.24,
  invSweep: 22,
  invAR: 15.4,
  invCL: 0.62,
};

type SideDrawerMode = "ai" | "pdf" | null;
type AiTabMode = "docs" | "research";

const MODEL_KEYS: ModelKey[] = ["d4", "d3c", "d1", "pm", "larc", "ellip", "fan"];

function formatRecTime(totalSec: number): string {
  const mm = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const ss = String(totalSec % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<ProverseYawController | null>(null);
  const inspCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const inspCollapsedRef = useRef<boolean>(false);
  const zenModeRef = useRef<boolean>(true);
  const wasRecordingRef = useRef<boolean>(false);
  const toastTimerRef = useRef<number | null>(null);
  const lastInspDrawRef = useRef<number>(0);

  const [config, setConfig] = useState<SimConfigState>(INITIAL_CONFIG);
  const [tel, setTel] = useState<LiveTelemetry>(INITIAL_TELEMETRY);

  const [zenMode, setZenMode] = useState<boolean>(true);
  const [railCollapsed, setRailCollapsed] = useState<boolean>(false);
  const [inspCollapsed, setInspCollapsed] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<LabTab>("spanload");
  const [fossSmooth, setFossSmooth] = useState<number>(6);
  const [sideDrawer, setSideDrawer] = useState<SideDrawerMode>(null);
  const [aiTab, setAiTab] = useState<AiTabMode>("docs");
  const [licenseOpen, setLicenseOpen] = useState<boolean>(false);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const showToast = (msg: string, ms = 3200) => {
    setToastMsg(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), ms);
  };

  useEffect(() => {
    inspCollapsedRef.current = inspCollapsed;
  }, [inspCollapsed]);

  useEffect(() => {
    zenModeRef.current = zenMode;
    if (!zenMode && controllerRef.current) {
      setTel(controllerRef.current.getTelemetry());
    }
  }, [zenMode]);

  // Mount WebGL2 GPGPU engine ONCE
  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    let ctrl: ProverseYawController | null = null;
    try {
      ctrl = mountProverseYawEngine(el, INITIAL_CONFIG, {
        onTelemetry: (nextTel) => {
          const recChanged = nextTel.isRecording !== wasRecordingRef.current;
          wasRecordingRef.current = nextTel.isRecording;
          // Avoid re-rendering React tree in Zen mode unless recording is active or just stopped
          if (zenModeRef.current && !nextTel.isRecording && !recChanged) return;
          setTel(nextTel);
        },
        onToast: showToast,
        onError: (msg) => setErrorMsg(msg),
        onConfigSync: (patch) => setConfig((prev) => ({ ...prev, ...patch })),
        onRenderFrame: (nextTel) => {
          if (zenModeRef.current || inspCollapsedRef.current || !inspCanvasRef.current) return;
          const now = performance.now();
          if (now - lastInspDrawRef.current < 32) return;
          lastInspDrawRef.current = now;
          drawAirfoilInspector2D(inspCanvasRef.current, nextTel);
        },
      });
      controllerRef.current = ctrl;
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "WebGL failed to initialize. Ensure hardware acceleration is enabled."
      );
    }

    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      ctrl?.dispose();
      controllerRef.current = null;
    };
  }, []);

  // Keyboard shortcuts matching original simulator
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      if (e.key === "h" || e.key === "H") {
        setZenMode((z) => !z);
      } else if (e.key === "r" || e.key === "R") {
        controllerRef.current?.startRecording(false);
      } else if (e.key === "s" || e.key === "S") {
        controllerRef.current?.takeScreenshot();
      } else if (e.key === "Escape") {
        if (licenseOpen) setLicenseOpen(false);
        else if (sideDrawer !== null) setSideDrawer(null);
        else if (zenMode) setZenMode(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [licenseOpen, sideDrawer, zenMode]);

  const patchSim = (patch: Partial<SimConfigState>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
    controllerRef.current?.syncConfig(patch);
  };

  const handleModelChange = (key: ModelKey) => {
    const spec = PRANDTL_MODELS[key];
    setConfig((prev) => ({
      ...prev,
      modelKey: key,
      invActive: false,
      mu: spec.muDef,
      targetMu: spec.muDef,
    }));
    controllerRef.current?.setModel(key);
  };

  const handleMorphMu = (target: number) => {
    setConfig((prev) => ({ ...prev, targetMu: target }));
    controllerRef.current?.morphMu(target);
  };

  const handleManeuver = (mode: ManeuverMode) => {
    setConfig((prev) => ({
      ...prev,
      maneuver: mode,
      rollCmd:
        mode === "left"
          ? -12
          : mode === "right"
            ? 12
            : mode === "level"
              ? 0
              : prev.rollCmd,
    }));
    controllerRef.current?.setManeuver(mode);
  };

  const handleCamera = (view: CameraViewKey) => {
    if (view === "tip") {
      setConfig((prev) => ({ ...prev, showTwist: true }));
    }
    controllerRef.current?.setCamera(view);
  };

  const toggleLayer = (
    key:
      | "showSpanload"
      | "showSheet"
      | "showCurl"
      | "showSmoke"
      | "showPiv"
      | "showWash"
      | "showVectors"
      | "showTwist"
      | "showSensors"
      | "showCompass"
      | "showFlex"
  ) => {
    const next = !config[key];
    patchSim({ [key]: next } as Partial<SimConfigState>);
  };

  const activeModel = PRANDTL_MODELS[config.modelKey];
  const isRolling = Math.abs(tel.rollElevon) >= 0.4;
  const displayMu = tel.mu;
  const displayRoll = config.maneuver === "auto" ? tel.rollCmd : config.rollCmd;

  // Yaw status banner
  let badgeClass =
    "bg-white/[0.06] text-[#8492a6] border border-white/10";
  let badgeText = "NEUTRAL YAW TRANSITION";
  if (activeModel.isFan) {
    badgeClass =
      config.fanMode === "bell"
        ? "bg-[#34d399]/15 text-[#34d399] border border-[#34d399]/35"
        : "bg-[#f43f5e]/15 text-[#f43f5e] border border-[#f43f5e]/35";
    badgeText =
      config.fanMode === "bell"
        ? "BELL FAN · 86.2 dB (+24% FLOW)"
        : "ORIG FAN · 92.1 dB (TIP SHEAR)";
  } else if (!isRolling) {
    if (tel.cn > 0.2) {
      badgeClass = "bg-[#34d399]/15 text-[#34d399] border border-[#34d399]/35";
      badgeText = "LEVEL · SYMMETRIC OUTBOARD THRUST";
    } else if (tel.cn < -0.2) {
      badgeClass = "bg-[#f43f5e]/15 text-[#f43f5e] border border-[#f43f5e]/35";
      badgeText = "LEVEL · SYMMETRIC TIP DOWNWASH";
    }
  } else if (tel.cn > 0.2) {
    badgeClass = "bg-[#34d399]/15 text-[#34d399] border border-[#34d399]/35";
    badgeText = "PROVERSE YAW · OUTBOARD UPWASH";
  } else if (tel.cn < -0.2) {
    badgeClass = "bg-[#f43f5e]/15 text-[#f43f5e] border border-[#f43f5e]/35";
    badgeText = "ADVERSE YAW · TIP SINGULARITY";
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#07090e] select-none">
      {/* Isolated Full-Viewport WebGL2 Canvas Mount */}
      <div ref={mountRef} className="fixed inset-0 z-0" />

      {/* Error Banner */}
      {errorMsg && (
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 max-w-[420px] p-4 rounded-xl bg-slate-950/95 border border-[#f43f5e] text-rose-200 font-mono text-[11px] leading-relaxed whitespace-pre-wrap">
          {errorMsg}
          <div className="mt-3 text-right">
            <button
              type="button"
              className="p-btn"
              onClick={() => setErrorMsg(null)}
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Zen Mode Floating Top-Right Bar */}
      {zenMode && (
        <div className="fixed top-3 right-3 z-40 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => controllerRef.current?.startRecording(true)}
            title="Auto-record a 20s 60 FPS Showcase Video"
            className={`p-btn font-mono text-[10.5px] font-semibold px-2.5 py-1.5 rounded-lg bg-[#0b0f17]/88 border border-white/20 ${
              tel.isRecording && tel.isDemo ? "p-btn-rec" : "text-slate-200"
            }`}
          >
            {tel.isRecording && tel.isDemo ? "■ STOP REEL" : "AUTO VIDEO"}
          </button>
          <button
            type="button"
            onClick={() => controllerRef.current?.startRecording(false)}
            title="Record 60 FPS Video with Attributions (Shortcut: R)"
            className={`p-btn font-mono text-[10.5px] font-semibold px-2.5 py-1.5 rounded-lg bg-[#0b0f17]/88 border border-white/20 ${
              tel.isRecording && !tel.isDemo ? "p-btn-rec" : "text-slate-200"
            }`}
          >
            {tel.isRecording && !tel.isDemo ? "■ STOP" : "● REC"}
          </button>
          <button
            type="button"
            onClick={() => controllerRef.current?.takeScreenshot()}
            title="Save Clean PNG Screenshot with Attributions (Shortcut: S)"
            className="p-btn font-mono text-[10.5px] font-semibold px-2.5 py-1.5 rounded-lg bg-[#0b0f17]/88 border border-white/20 text-slate-200"
          >
            SHOT
          </button>
          <button
            type="button"
            onClick={() => setZenMode(false)}
            title="Restore Controls & HUD (Shortcut: H)"
            className="p-btn font-mono text-[10.5px] font-semibold px-2.5 py-1.5 rounded-lg bg-[#0b0f17]/90 border border-[#f0b942]/45 text-[#f0b942]"
          >
            SHOW UI [H]
          </button>
        </div>
      )}

      {/* Floating Recording Status Pill (static indicator, no pulse) */}
      {tel.isRecording && (
        <div className="fixed top-3 left-3 z-45 flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#0f0a10]/92 border border-[#f43f5e]/55 text-rose-200 font-mono text-[10.5px] font-semibold">
          <span className="inline-block w-2 h-2 rounded-full bg-[#f43f5e]" />
          <span className="tabular-nums">
            {tel.isDemo
              ? `AUTO REEL ${formatRecTime(tel.recSeconds)} / 00:20`
              : `REC ${formatRecTime(tel.recSeconds)}`}
          </span>
          <button
            type="button"
            onClick={() => controllerRef.current?.stopRecording()}
            className="p-btn text-[9.5px] py-0.5 px-2 border-[#f43f5e]/60 text-rose-300"
          >
            ■ STOP &amp; SAVE
          </button>
        </div>
      )}

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-11 left-1/2 -translate-x-1/2 z-55 px-3.5 py-1.5 rounded-lg bg-[#0b101a]/95 border border-[#f0b942]/45 text-[#f0b942] font-mono text-[10.5px] whitespace-nowrap pointer-events-none">
          {toastMsg}
        </div>
      )}

      {/* Full UI Overlay (Hidden in Zen Mode) */}
      {!zenMode && (
        <>
          {/* Floating Top Bar */}
          <header className="fixed top-2.5 left-2.5 right-2.5 z-20 flex items-center gap-1.5 flex-wrap px-2.5 py-1.5 rounded-[10px] p-panel">
            <div className="flex items-center gap-2 pr-2.5 border-r border-white/10 shrink-0">
              <div className="w-2 h-2 rounded-full bg-[#f0b942]" />
              <div>
                <div className="font-bold tracking-[0.09em] text-[11px] text-white whitespace-nowrap leading-tight">
                  PRANDTL // PROVERSE YAW LAB
                </div>
                <div className="text-[#8492a6] text-[9px] font-mono whitespace-nowrap leading-tight">
                  NASA/TM-20210014683
                </div>
              </div>
            </div>

            <select
              value={config.modelKey}
              onChange={(e) => handleModelChange(e.target.value as ModelKey)}
              title="Select 3D Model"
              className="font-sans text-[10px] text-[#e6edf7] bg-white/[0.05] border border-white/10 rounded-md px-2 py-1 cursor-pointer outline-none hover:bg-white/[0.09]"
            >
              {MODEL_KEYS.map((key) => (
                <option key={key} value={key} className="bg-[#0e131e] text-white">
                  {PRANDTL_MODELS[key].label}
                </option>
              ))}
            </select>

            <div className="w-px h-4 bg-white/10 mx-0.5" />

            <button
              type="button"
              onClick={() => handleMorphMu(0.0)}
              className={`p-btn ${config.targetMu < 0.05 ? "p-btn-active-gold" : ""}`}
            >
              1921 ELLIPTICAL (μ=0)
            </button>
            <button
              type="button"
              onClick={() => handleMorphMu(1.0)}
              className={`p-btn ${config.targetMu > 0.95 ? "p-btn-active-gold" : ""}`}
            >
              1933 BELL (μ=1)
            </button>

            <div className="w-px h-4 bg-white/10 mx-0.5" />

            <button
              type="button"
              onClick={() => handleManeuver("left")}
              className={`p-btn ${config.maneuver === "left" ? "p-btn-active-gold" : ""}`}
            >
              ROLL L
            </button>
            <button
              type="button"
              onClick={() => handleManeuver("level")}
              className={`p-btn ${config.maneuver === "level" ? "p-btn-active-gold" : ""}`}
            >
              LEVEL
            </button>
            <button
              type="button"
              onClick={() => handleManeuver("right")}
              className={`p-btn ${config.maneuver === "right" ? "p-btn-active-gold" : ""}`}
            >
              ROLL R
            </button>
            <button
              type="button"
              onClick={() => handleManeuver("auto")}
              className={`p-btn ${config.maneuver === "auto" ? "p-btn-active-gold" : ""}`}
            >
              AUTO ROLL
            </button>

            <div className="w-px h-4 bg-white/10 mx-0.5" />

            {(
              [
                { id: "iso", label: "ISO" },
                { id: "front", label: "FRONT" },
                { id: "aft", label: "AFT / VORTEX" },
                { id: "tip", label: "TIP / TWIST" },
                { id: "top", label: "TOP" },
              ] as const
            ).map((cam) => (
              <button
                key={cam.id}
                type="button"
                onClick={() => handleCamera(cam.id)}
                className="p-btn"
              >
                {cam.label}
              </button>
            ))}

            <div className="flex-1" />

            <button
              type="button"
              onClick={() => setRailCollapsed((c) => !c)}
              className={`p-btn ${!railCollapsed ? "p-btn-active-gold" : ""}`}
            >
              CONTROLS
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen((d) => !d)}
              className={`p-btn ${drawerOpen ? "p-btn-active-gold" : ""}`}
            >
              LAB DATA
            </button>
            <button
              type="button"
              onClick={() => setSideDrawer((cur) => (cur === "ai" ? null : "ai"))}
              className={`p-btn ${sideDrawer === "ai" ? "p-btn-active-cyan" : ""}`}
            >
              AI
            </button>
            <button
              type="button"
              onClick={() => setSideDrawer((cur) => (cur === "pdf" ? null : "pdf"))}
              className={`p-btn ${sideDrawer === "pdf" ? "p-btn-active-cyan" : ""}`}
            >
              PDF
            </button>
            <button
              type="button"
              onClick={() => controllerRef.current?.startRecording(true)}
              className={`p-btn ${tel.isRecording && tel.isDemo ? "p-btn-rec" : ""}`}
              title="Auto-record a 20s 60 FPS Showcase Video"
            >
              AUTO VIDEO
            </button>
            <button
              type="button"
              onClick={() => controllerRef.current?.startRecording(false)}
              className={`p-btn ${tel.isRecording && !tel.isDemo ? "p-btn-rec" : ""}`}
              title="Record 60 FPS Video with Attributions (Shortcut: R)"
            >
              {tel.isRecording && !tel.isDemo ? "■ STOP" : "● REC"}
            </button>
            <button
              type="button"
              onClick={() => controllerRef.current?.takeScreenshot()}
              className="p-btn"
              title="Save Clean PNG Screenshot with Attributions (Shortcut: S)"
            >
              SHOT
            </button>
            <button
              type="button"
              onClick={() => setLicenseOpen(true)}
              className="p-btn"
              title="License, Author Link & Contact"
            >
              ⓘ
            </button>
            <button
              type="button"
              onClick={() => setZenMode(true)}
              className="p-btn"
              title="Hide All Controls & HUD (Shortcut: H)"
            >
              HIDE UI [H]
            </button>
          </header>

          {/* Slim Left Control Rail */}
          <aside
            className={`fixed top-14 left-2.5 z-15 w-[244px] max-h-[calc(100vh-108px)] overflow-y-auto prandtl-scroll rounded-[10px] p-panel px-2.5 py-2.5 flex flex-col gap-2 transition-all duration-200 ${
              railCollapsed
                ? "-translate-x-[270px] opacity-0 pointer-events-none"
                : "translate-x-0 opacity-100"
            }`}
          >
            <div className="flex items-center justify-between text-[9px] font-bold tracking-[0.1em] uppercase text-[#8492a6]">
              <span>Spanload &amp; Flight</span>
              <span className="text-[#38bdf8] font-mono normal-case">
                {activeModel.spec}
              </span>
            </div>

            <label className="flex flex-col gap-1">
              <div className="flex justify-between text-[10.5px]">
                <span>Bell Parameter μ</span>
                <span className="font-mono text-[#f0b942] tabular-nums">
                  {displayMu.toFixed(2)}{" "}
                  {displayMu > 0.85 ? "(Bell)" : displayMu < 0.15 ? "(Ellip)" : ""}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={displayMu}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  patchSim({ mu: v, targetMu: v });
                }}
                className="prandtl-slider"
              />
            </label>

            <label className="flex flex-col gap-1">
              <div className="flex justify-between text-[10.5px]">
                <span>Roll Elevon δa</span>
                <span className="font-mono text-[#38bdf8] tabular-nums">
                  {displayRoll > 0 ? `+${displayRoll.toFixed(0)}°` : `${displayRoll.toFixed(0)}°`}
                </span>
              </div>
              <input
                type="range"
                min={-18}
                max={18}
                step={0.5}
                value={displayRoll}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  patchSim({ maneuver: "manual", rollCmd: v });
                }}
                className="prandtl-slider"
              />
            </label>

            <label className="flex flex-col gap-1">
              <div className="flex justify-between text-[10.5px]">
                <span>Angle of Attack α</span>
                <span className="font-mono text-[#f0b942] tabular-nums">
                  {config.alpha.toFixed(1)}°
                </span>
              </div>
              <input
                type="range"
                min={-4}
                max={18}
                step={0.5}
                value={config.alpha}
                onChange={(e) => patchSim({ alpha: Number(e.target.value) })}
                className="prandtl-slider"
              />
            </label>

            <label className="flex flex-col gap-1">
              <div className="flex justify-between text-[10.5px]">
                <span>Pitch Trim δe</span>
                <span className="font-mono text-[#f0b942] tabular-nums">
                  {config.trim > 0 ? `+${config.trim}°` : `${config.trim}°`}
                </span>
              </div>
              <input
                type="range"
                min={-10}
                max={10}
                step={0.5}
                value={config.trim}
                onChange={(e) => patchSim({ trim: Number(e.target.value) })}
                className="prandtl-slider"
              />
            </label>

            <label className="flex flex-col gap-1">
              <div className="flex justify-between text-[10.5px]">
                <span>Tunnel Speed</span>
                <span className="font-mono text-[#f0b942] tabular-nums">
                  {config.speed.toFixed(1)}x
                </span>
              </div>
              <input
                type="range"
                min={0.2}
                max={2.4}
                step={0.1}
                value={config.speed}
                onChange={(e) => patchSim({ speed: Number(e.target.value) })}
                className="prandtl-slider"
              />
            </label>

            <div className="text-[9px] font-bold tracking-[0.1em] uppercase text-[#8492a6] pt-1">
              Vortex &amp; Physics Layers
            </div>

            <div className="grid grid-cols-2 gap-1">
              {(
                [
                  { k: "showSpanload", label: "Spanload 3D", cls: "p-btn-active-gold" },
                  { k: "showSheet", label: "Vortex Sheet", cls: "p-btn-active-gold" },
                  { k: "showCurl", label: "Pressure Curls", cls: "p-btn-active-cyan" },
                  { k: "showSmoke", label: "Streaklines", cls: "p-btn-active-gold" },
                  { k: "showPiv", label: "PIV Laser", cls: "p-btn-active-cyan" },
                  { k: "showWash", label: "Wash Curtain", cls: "p-btn-active-gold" },
                  { k: "showVectors", label: "Yaw Vectors", cls: "p-btn-active-green" },
                  { k: "showTwist", label: "Twist Ribs", cls: "p-btn-active-gold" },
                  { k: "showSensors", label: "FOSS / Ports", cls: "p-btn-active-gold" },
                  { k: "showCompass", label: "Yaw Compass", cls: "p-btn-active-gold" },
                  { k: "showFlex", label: "1-g Flex", cls: "p-btn-active-gold" },
                ] as const
              ).map((item) => (
                <button
                  key={item.k}
                  type="button"
                  onClick={() => toggleLayer(item.k)}
                  className={`p-btn text-[9.5px] py-1 px-1 text-center ${
                    config[item.k] ? item.cls : ""
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <label className="flex flex-col gap-1">
              <div className="flex justify-between text-[10.5px]">
                <span>PIV Laser Slice z/b</span>
                <span className="font-mono text-[#38bdf8] tabular-nums">
                  {config.pivZ.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={0.12}
                max={1.65}
                step={0.02}
                value={config.pivZ}
                onChange={(e) => patchSim({ pivZ: Number(e.target.value) })}
                className="prandtl-slider"
              />
            </label>

            <div className="text-[9px] font-bold tracking-[0.1em] uppercase text-[#8492a6] pt-1">
              Hand-Held Smoke Wand
            </div>
            <div className="grid grid-cols-4 gap-1">
              {(
                [
                  { id: "tip", label: "TIP" },
                  { id: "ducp", label: "71%" },
                  { id: "mid", label: "45%" },
                  { id: "off", label: "OFF" },
                ] as Array<{ id: WandMode; label: string }>
              ).map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => patchSim({ wandMode: w.id })}
                  className={`p-btn text-[9.5px] py-1 px-1 text-center ${
                    config.wandMode === w.id ? "p-btn-active-cyan" : ""
                  }`}
                >
                  {w.label}
                </button>
              ))}
            </div>

            {activeModel.isFan && (
              <div className="flex flex-col gap-1.5 border-t border-white/10 pt-2">
                <div className="text-[9px] font-bold tracking-[0.1em] uppercase text-[#8492a6]">
                  5-Blade Fan Twist
                </div>
                <div className="grid grid-cols-2 gap-1">
                  {(
                    [
                      { id: "orig", label: "Original (92.1 dB)" },
                      { id: "bell", label: "Bell (86.2 dB)" },
                    ] as Array<{ id: FanMode; label: string }>
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => patchSim({ fanMode: f.id })}
                      className={`p-btn text-[9.5px] py-1 px-1 text-center ${
                        config.fanMode === f.id ? "p-btn-active-gold" : ""
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </aside>

          {/* Compact Top-Right Telemetry HUD */}
          <div className="hidden md:flex fixed top-14 right-2.5 z-15 w-[228px] rounded-[10px] p-panel px-2.5 py-2.5 flex-col gap-1.5">
            <div className="grid grid-cols-3 gap-x-2 gap-y-1.5 tabular-nums">
              <div className="flex flex-col">
                <span className="text-[8.5px] text-[#8492a6] uppercase tracking-wider">
                  C_L
                </span>
                <span className="font-mono text-[11.5px] font-semibold text-white">
                  {tel.CL.toFixed(2)}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[8.5px] text-[#8492a6] uppercase tracking-wider">
                  L/D
                </span>
                <span className="font-mono text-[11.5px] font-semibold text-[#f0b942]">
                  {tel.LD.toFixed(1)}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[8.5px] text-[#8492a6] uppercase tracking-wider">
                  DUCP
                </span>
                <span className="font-mono text-[11.5px] font-semibold text-[#38bdf8]">
                  {tel.ducp ? `${(tel.ducp * 100).toFixed(1)}%` : "TIP"}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[8.5px] text-[#8492a6] uppercase tracking-wider">
                  ΔDi
                </span>
                <span className="font-mono text-[11.5px] font-semibold text-[#34d399]">
                  {tel.diPct >= 0 ? `+${tel.diPct.toFixed(1)}%` : `${tel.diPct.toFixed(1)}%`}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[8.5px] text-[#8492a6] uppercase tracking-wider">
                  C_nδa
                </span>
                <span className="font-mono text-[11.5px] font-semibold text-white">
                  {tel.cn >= 0 ? `+${tel.cn.toFixed(1)}` : tel.cn.toFixed(1)}e-4
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[8.5px] text-[#8492a6] uppercase tracking-wider">
                  Washout
                </span>
                <span className="font-mono text-[11.5px] font-semibold text-[#f0b942]">
                  {tel.washout.toFixed(1)}°
                </span>
              </div>
            </div>

            <div className="flex justify-between items-center border-t border-white/10 pt-1.5 font-mono text-[10px] tabular-nums">
              <span className="text-[#8492a6]">ELEVON L / R</span>
              <span className="text-[#f0b942]">
                {tel.elL >= 0 ? `+${tel.elL.toFixed(1)}°` : `${tel.elL.toFixed(1)}°`} /{" "}
                {tel.elR >= 0 ? `+${tel.elR.toFixed(1)}°` : `${tel.elR.toFixed(1)}°`}
              </span>
            </div>

            <div className="flex justify-between items-center font-mono text-[9.5px] tabular-nums">
              <span className="text-[#38bdf8]">{tel.engineLabel}</span>
              <span className="text-[#34d399]">{tel.fps} FPS</span>
            </div>

            <div
              className={`font-mono text-[9.2px] py-1 px-1.5 rounded text-center font-semibold tracking-wide ${badgeClass}`}
            >
              {badgeText}
            </div>
          </div>

          {/* Bottom-Right Collapsible 2D Upwash -> Proverse Yaw Inspector */}
          <div className="fixed right-2.5 bottom-2.5 z-16 w-[300px] sm:w-[396px] rounded-[10px] p-panel overflow-hidden">
            <button
              type="button"
              onClick={() => setInspCollapsed((c) => !c)}
              className="w-full flex items-center justify-between px-2.5 py-1.5 border-b border-white/10 bg-white/[0.02] cursor-pointer text-left"
            >
              <span className="text-[9.5px] font-bold tracking-[0.08em] text-[#f0b942] uppercase">
                Upwash → Proverse Yaw (η = ±0.82)
              </span>
              <span className="text-[#8492a6] font-mono text-[10px]">
                {inspCollapsed ? "▲" : "▼"}
              </span>
            </button>
            {!inspCollapsed && (
              <div className="p-1.5 h-[214px]">
                <canvas ref={inspCanvasRef} className="w-full h-full block" />
              </div>
            )}
          </div>
        </>
      )}

      {/* Bottom-Left Compact Legend & Attributions */}
      <div
        className={`fixed bottom-2.5 left-2.5 z-14 flex items-center flex-wrap gap-x-2 gap-y-1 px-2.5 py-1.5 rounded-lg p-panel text-[10.5px] text-[#8492a6] ${
          zenMode ? "max-w-[calc(100vw-20px)] opacity-90" : "max-w-[calc(100vw-425px)]"
        }`}
      >
        {!zenMode && (
          <span className="inline-flex items-center flex-wrap gap-x-2 gap-y-0.5">
            <span>
              <i className="inline-block w-[7px] h-[7px] rounded-[2px] bg-[#38bdf8] mr-1 align-middle" />
              Downwash
            </span>
            <span>
              <i className="inline-block w-[7px] h-[7px] rounded-[2px] bg-[#f0b942] mr-1 align-middle" />
              Outboard Upwash
            </span>
            <span>
              <i className="inline-block w-[7px] h-[7px] rounded-[2px] bg-[#f43f5e] mr-1 align-middle" />
              Vortex Core / Drag
            </span>
            <span>
              <i className="inline-block w-[7px] h-[7px] rounded-[2px] bg-[#34d399] mr-1 align-middle" />
              Proverse Thrust
            </span>
            <span className="opacity-35">|</span>
          </span>
        )}
        <a
          href="https://albionbowers.com/research/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono font-bold text-[#38bdf8] hover:underline"
        >
          ALBION BOWERS
        </a>
        <span className="opacity-35">·</span>
        <span className="font-mono text-slate-300">
          simulator:{" "}
          <a
            href="https://www.instagram.com/suddu.i/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-100 font-bold hover:underline"
          >
            PHOENIX
          </a>
        </span>
        <span className="opacity-35">·</span>
        <span className="font-mono text-[#f0b942]">discord: 137.suddu</span>
        <span className="opacity-35">·</span>
        <a
          href="mailto:137.suddu@gmail.com"
          className="font-mono text-[#38bdf8] hover:underline"
        >
          137.suddu@gmail.com
        </a>
        <span className="opacity-35">·</span>
        <button
          type="button"
          onClick={() => setLicenseOpen(true)}
          className="font-mono text-[#38bdf8] hover:underline cursor-pointer bg-transparent border-0 p-0 text-[10.5px]"
        >
          GPLv3 / CC BY-SA 4.0
        </button>
      </div>

      {/* Collapsible 5-Tab Bottom NASA LAB DATA Drawer */}
      <LabDataDrawer
        open={drawerOpen && !zenMode}
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        onClose={() => setDrawerOpen(false)}
        onExportObj={() => controllerRef.current?.exportOBJ()}
        telemetry={tel}
        fossSmooth={fossSmooth}
        onChangeFossSmooth={setFossSmooth}
        invActive={config.invActive}
        invTaper={config.invTaper}
        invSweep={config.invSweep}
        invCL={config.invCL}
        onChangeInv={(patch) => patchSim(patch)}
        onResetInv={() => patchSim({ invActive: false })}
      />

      {/* Optional Slide-Over Drawers for Uploaded NASA PDF & Server-Side Gemini AI */}
      {sideDrawer !== null && (
        <aside
          className={`fixed top-0 right-0 bottom-0 z-50 flex flex-col border-l border-white/15 shadow-2xl ${
            sideDrawer === "pdf"
              ? "w-[min(780px,94vw)] bg-[#0b1018]"
              : "w-[min(680px,94vw)] bg-slate-50 text-slate-900"
          }`}
        >
          <div
            className={`flex items-center justify-between px-4 py-2.5 border-b shrink-0 ${
              sideDrawer === "ai"
                ? "bg-white border-slate-200 text-slate-900"
                : "bg-[#0b1018] border-white/10 text-slate-100"
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider">
                {sideDrawer === "pdf"
                  ? "NASA/TM-20210014683 (Source PDF)"
                  : "AI Analysis & Research"}
              </span>
              {sideDrawer === "ai" && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setAiTab("docs")}
                    className={`px-2 py-0.5 text-xs rounded font-medium cursor-pointer ${
                      aiTab === "docs"
                        ? "bg-slate-900 text-white"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    Docs
                  </button>
                  <button
                    type="button"
                    onClick={() => setAiTab("research")}
                    className={`px-2 py-0.5 text-xs rounded font-medium cursor-pointer ${
                      aiTab === "research"
                        ? "bg-slate-900 text-white"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    Think &amp; Research
                  </button>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSideDrawer(null)}
              aria-label="Close drawer"
              className={`p-1 rounded cursor-pointer ${
                sideDrawer === "ai"
                  ? "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 min-h-0 overflow-hidden">
            {sideDrawer === "pdf" ? (
              <iframe
                src={REPORT_PDF_PATH}
                title="NASA/TM-20210014683 Source PDF"
                className="w-full h-full border-0 bg-slate-900"
              />
            ) : (
              <div className="h-full overflow-y-auto p-4">
                {aiTab === "docs" ? (
                  <DocAnalyzerView />
                ) : (
                  <ResearchAiView
                    simState={{
                      modelName: activeModel.name,
                      airspeedFtS: Number((34 * config.speed).toFixed(1)),
                      aoaDeg: config.alpha,
                      mu: tel.mu,
                      designCL: Number(tel.CL.toFixed(2)),
                      taperRatio: Number((activeModel.tipC / activeModel.rootC).toFixed(2)),
                      aspectRatio: Number(activeModel.AR.toFixed(1)),
                      sweepDeg: config.invActive ? config.invSweep : activeModel.sweepDeg,
                      elevonRollDeg: Number(tel.rollElevon.toFixed(1)),
                    }}
                    fossNoise={0.55}
                    fossSmoothing={fossSmooth}
                    trimDeDeg={config.trim}
                  />
                )}
              </div>
            )}
          </div>
        </aside>
      )}

      {/* License & Research Attribution Modal */}
      <LicenseModal open={licenseOpen} onClose={() => setLicenseOpen(false)} />
    </div>
  );
}
