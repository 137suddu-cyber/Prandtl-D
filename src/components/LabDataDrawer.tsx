import React, { useEffect, useRef } from "react";
import {
  computeDUCP,
  computePrandtlTwistDeg,
  gammaDistribution,
  inducedWash,
  type LiveTelemetry,
} from "../three/proverseYawEngine";

export type LabTab = "spanload" | "polar" | "yaw" | "foss" | "inverse";

interface LabDataDrawerProps {
  open: boolean;
  activeTab: LabTab;
  onChangeTab: (tab: LabTab) => void;
  onClose: () => void;
  onExportObj: () => void;
  telemetry: LiveTelemetry;
  fossSmooth: number;
  onChangeFossSmooth: (v: number) => void;
  invActive: boolean;
  invTaper: number;
  invSweep: number;
  invCL: number;
  onChangeInv: (patch: { invActive?: boolean; invTaper?: number; invSweep?: number; invCL?: number }) => void;
  onResetInv: () => void;
}

export const LabDataDrawer: React.FC<LabDataDrawerProps> = ({
  open,
  activeTab,
  onChangeTab,
  onClose,
  onExportObj,
  telemetry,
  fossSmooth,
  onChangeFossSmooth,
  invTaper,
  invSweep,
  invCL,
  onChangeInv,
  onResetInv,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    const tw = Math.round(rect.width * dpr);
    const th = Math.round(rect.height * dpr);
    if (canvas.width !== tw || canvas.height !== th) {
      canvas.width = tw;
      canvas.height = th;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const W = rect.width;
    const H = rect.height;
    ctx.clearRect(0, 0, W, H);

    const pad = { l: 46, r: 18, t: 22, b: 28 };
    const pw = W - pad.l - pad.r;
    const ph = H - pad.t - pad.b;

    const drawAxes = (
      xLbl: string,
      yLbl: string,
      xMin: number,
      xMax: number,
      yMin: number,
      yMax: number,
      title: string
    ) => {
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad.l, pad.t);
      ctx.lineTo(pad.l, pad.t + ph);
      ctx.lineTo(pad.l + pw, pad.t + ph);
      ctx.stroke();

      ctx.fillStyle = "#8492a6";
      ctx.font = '10px "IBM Plex Mono", ui-monospace, monospace';
      ctx.textAlign = "left";
      ctx.fillText(title, pad.l, 13);
      ctx.textAlign = "center";
      ctx.fillText(xLbl, pad.l + pw / 2, H - 5);
      ctx.save();
      ctx.translate(12, pad.t + ph / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText(yLbl, 0, 0);
      ctx.restore();

      for (let k = 0; k <= 4; k++) {
        const gx = pad.l + (k / 4) * pw;
        const gy = pad.t + (k / 4) * ph;
        ctx.strokeStyle = "rgba(255,255,255,0.05)";
        ctx.beginPath();
        ctx.moveTo(gx, pad.t);
        ctx.lineTo(gx, pad.t + ph);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(pad.l, gy);
        ctx.lineTo(pad.l + pw, gy);
        ctx.stroke();
        ctx.fillStyle = "#64748b";
        ctx.textAlign = "center";
        ctx.fillText((xMin + (k / 4) * (xMax - xMin)).toFixed(1), gx, pad.t + ph + 12);
        ctx.textAlign = "right";
        ctx.fillText((yMax - (k / 4) * (yMax - yMin)).toFixed(2), pad.l - 6, gy + 3);
      }
      return {
        tx: (v: number) => pad.l + ((v - xMin) / (xMax - xMin)) * pw,
        ty: (v: number) => pad.t + ph - ((v - yMin) / (yMax - yMin)) * ph,
      };
    };

    if (activeTab === "spanload") {
      const map = drawAxes(
        "Half-Span η",
        "Γ / Γ₀ & Wash",
        0,
        1,
        -1.5,
        1.5,
        "Spanload Γ(η) & Net Wash (Figs 2, 3, A1)"
      );
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(pad.l, map.ty(0));
      ctx.lineTo(pad.l + pw, map.ty(0));
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = "rgba(148,163,184,0.45)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const e = i / 80;
        const y = Math.sqrt(1 - e * e);
        if (i === 0) ctx.moveTo(map.tx(e), map.ty(y));
        else ctx.lineTo(map.tx(e), map.ty(y));
      }
      ctx.stroke();

      ctx.strokeStyle = "#f0b942";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const e = i / 80;
        const g = gammaDistribution(e, telemetry.mu, 0, telemetry.trim);
        if (i === 0) ctx.moveTo(map.tx(e), map.ty(g));
        else ctx.lineTo(map.tx(e), map.ty(g));
      }
      ctx.stroke();

      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const e = i / 80;
        const w = -inducedWash(e, telemetry.mu) * 0.72;
        if (i === 0) ctx.moveTo(map.tx(e), map.ty(w));
        else ctx.lineTo(map.tx(e), map.ty(w));
      }
      ctx.stroke();

      const ducp = computeDUCP(telemetry.mu);
      if (ducp) {
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(map.tx(ducp), map.ty(0), 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.textAlign = "left";
        ctx.fillText(`DUCP ${(ducp * 100).toFixed(1)}%`, map.tx(ducp) + 6, map.ty(0) - 6);
      }
    } else if (activeTab === "polar") {
      const map = drawAxes(
        "Angle of Attack α (deg)",
        "C_L & L/D (÷20)",
        -6,
        24,
        0,
        1.2,
        "LaRC 12-ft Wind Tunnel Polar (Fig 26: Runs 1, 7, 12)"
      );
      const alphas = [-6, -4, -2, 0, 2, 4, 6, 8, 10, 12, 16, 20, 24];
      const cl1 = [0.16, 0.35, 0.54, 0.72, 0.87, 0.99, 1.05, 1.02, 0.94, 0.85, 0.79, 0.81, 0.82];
      const cl7 = [0.09, 0.28, 0.47, 0.65, 0.81, 0.93, 0.98, 1.0, 0.93, 0.84, 0.76, 0.78, 0.79];
      const ld1 = [8.5, 15.5, 17.8, 19.3, 18.8, 17.9, 15.1, 11.4, 5.2, 3.4, 2.2, 1.8, 1.5];
      const plot = (xs: number[], ys: number[], col: string, dash: number[] = []) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.setLineDash(dash);
        ctx.beginPath();
        xs.forEach((x, i) => {
          if (i === 0) ctx.moveTo(map.tx(x), map.ty(ys[i]));
          else ctx.lineTo(map.tx(x), map.ty(ys[i]));
        });
        ctx.stroke();
        ctx.setLineDash([]);
      };
      plot(alphas, cl1, "#38bdf8");
      plot(alphas, cl7, "#f43f5e", [4, 3]);
      plot(alphas, ld1.map((v) => v / 20), "#f0b942");

      ctx.fillStyle = "#34d399";
      ctx.beginPath();
      ctx.arc(map.tx(telemetry.alpha), map.ty(Math.max(0, telemetry.CL)), 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (activeTab === "yaw") {
      const map = drawAxes(
        "Lift Coefficient C_L",
        "C_nδa (×10⁻⁴)",
        0.25,
        0.6,
        -2,
        5,
        "Prandtl-D2 Proverse Yaw C_nδa vs C_L (Fig 10)"
      );
      ctx.strokeStyle = "rgba(255,255,255,0.25)";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(pad.l, map.ty(0));
      ctx.lineTo(pad.l + pw, map.ty(0));
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(map.tx(0.32), map.ty(1.55));
      ctx.lineTo(map.tx(0.54), map.ty(2.72));
      ctx.stroke();

      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(map.tx(0.32), map.ty(1.18));
      ctx.lineTo(map.tx(0.54), map.ty(2.9));
      ctx.stroke();

      ctx.strokeStyle = "#f43f5e";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(map.tx(0.32), map.ty(1.22));
      ctx.lineTo(map.tx(0.54), map.ty(2.4));
      ctx.stroke();

      [
        [0.32, 1.6],
        [0.355, 0.85],
        [0.37, 1.72],
        [0.388, 2.35],
        [0.402, 4.2],
        [0.425, 1.95],
        [0.445, 2.15],
        [0.463, 3.45],
        [0.488, 2.75],
        [0.54, 2.72],
      ].forEach(([x, y]) => {
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(map.tx(x), map.ty(y), 3, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = telemetry.cn >= 0 ? "#34d399" : "#f43f5e";
      ctx.beginPath();
      ctx.arc(
        map.tx(Math.max(0.26, Math.min(0.59, telemetry.CL))),
        map.ty(Math.max(-1.9, Math.min(4.8, telemetry.cn))),
        5.5,
        0,
        Math.PI * 2
      );
      ctx.fill();
    } else if (activeTab === "foss") {
      const map = drawAxes(
        "Half-Span η",
        "Normalized Spanload",
        0,
        1,
        0,
        1.35,
        `Prandtl-D3c FOSS Spanload (Smooth=${fossSmooth}) & EPM Flight Data`
      );
      ctx.strokeStyle = "#f0b942";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const e = i / 60;
        const p33 = Math.pow(1 - e * e, 1.5);
        if (i === 0) ctx.moveTo(map.tx(e), map.ty(p33));
        else ctx.lineTo(map.tx(e), map.ty(p33));
      }
      ctx.stroke();

      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      const noiseAmp = 0.42 / Math.max(1, fossSmooth * 0.45);
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const e = i / 60;
        const p33 = Math.pow(1 - e * e, 1.5);
        const val = Math.max(
          0,
          p33 +
            Math.sin(e * 17.5) * noiseAmp * (1 - e * 0.6) +
            Math.cos(e * 31) * noiseAmp * 0.35
        );
        if (i === 0) ctx.moveTo(map.tx(e), map.ty(val));
        else ctx.lineTo(map.tx(e), map.ty(val));
      }
      ctx.stroke();

      [
        [0.1, 1.11],
        [0.3, 0.98],
        [0.5, 0.73],
        [0.7, 0.35],
        [0.95, 0.02],
      ].forEach(([e, v]) => {
        ctx.fillStyle = "#34d399";
        ctx.beginPath();
        ctx.arc(map.tx(e), map.ty(v), 4, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (activeTab === "inverse") {
      const map = drawAxes(
        "Half-Span η",
        "Twist θ(η) (deg)",
        0,
        1,
        -12,
        8,
        "Prandtl-D Inverse Lifting-Line Wing Twist"
      );
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(pad.l, map.ty(0));
      ctx.lineTo(pad.l + pw, map.ty(0));
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = "#f0b942";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const e = i / 60;
        const tw = computePrandtlTwistDeg(
          e,
          telemetry.mu,
          telemetry.modelKey,
          telemetry.invActive,
          telemetry.invTaper,
          telemetry.invAR,
          telemetry.invCL
        );
        if (i === 0) ctx.moveTo(map.tx(e), map.ty(tw));
        else ctx.lineTo(map.tx(e), map.ty(tw));
      }
      ctx.stroke();
    }
  }, [open, activeTab, telemetry, fossSmooth]);

  const tabs: Array<{ id: LabTab; label: string }> = [
    { id: "spanload", label: "1. Spanload & Hump" },
    { id: "polar", label: "2. LaRC Polar (Fig 26)" },
    { id: "yaw", label: "3. Proverse Yaw (Fig 10)" },
    { id: "foss", label: "4. FOSS & EPM / MAC" },
    { id: "inverse", label: "5. Inverse Twist Designer" },
  ];

  return (
    <div
      className={`fixed left-2.5 right-2.5 bottom-2.5 z-25 h-[300px] rounded-xl p-panel-gold flex flex-col overflow-hidden transition-all duration-200 ${
        open
          ? "translate-y-0 opacity-100 pointer-events-auto"
          : "translate-y-[340px] opacity-0 pointer-events-none"
      }`}
    >
      {/* Header Tabs */}
      <div className="flex items-center gap-1.5 px-2.5 py-1.5 border-b border-white/10 bg-white/[0.02] overflow-x-auto shrink-0">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onChangeTab(t.id)}
            className={`p-btn px-2 py-1 text-[10px] shrink-0 ${
              activeTab === t.id ? "p-btn-active-gold" : ""
            }`}
          >
            {t.label}
          </button>
        ))}
        <div className="flex-1" />
        <button type="button" className="p-btn shrink-0" onClick={onExportObj}>
          EXPORT .OBJ
        </button>
        <button type="button" className="p-btn shrink-0" onClick={onClose}>
          ✕
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 min-h-0 flex gap-3 p-2.5 overflow-hidden">
        <div className="flex-1 min-w-0 h-full relative">
          <canvas ref={canvasRef} className="w-full h-full block" />
        </div>

        <div className="w-[248px] shrink-0 border-l border-white/10 pl-3 flex flex-col gap-2 overflow-y-auto prandtl-scroll">
          {activeTab === "spanload" && (
            <>
              <div className="text-[9px] font-bold tracking-[0.1em] uppercase text-[#8492a6]">
                Soaring Birds (Fig A1)
              </div>
              <table className="w-full border-collapse font-mono text-[9.5px] tabular-nums">
                <thead>
                  <tr className="text-[#8492a6] border-b border-white/10">
                    <th className="py-1 text-left font-medium">Archetype</th>
                    <th className="py-1 text-right font-medium">μ</th>
                    <th className="py-1 text-right font-medium">DUCP</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-white/10">
                    <td className="py-1 text-[#8492a6]">1921 Elliptical</td>
                    <td className="py-1 text-right">0.00</td>
                    <td className="py-1 text-right">Tip</td>
                  </tr>
                  <tr className="border-b border-white/10">
                    <td className="py-1 text-[#8492a6]">Intermediate</td>
                    <td className="py-1 text-right">0.50</td>
                    <td className="py-1 text-right">0.92</td>
                  </tr>
                  <tr className="border-b border-white/10">
                    <td className="py-1 text-[#8492a6]">Condor</td>
                    <td className="py-1 text-right">0.75</td>
                    <td className="py-1 text-right">0.81</td>
                  </tr>
                  <tr className="border-b border-white/10 text-[#f0b942] font-bold">
                    <td className="py-1">Albatross (Bell)</td>
                    <td className="py-1 text-right">1.00</td>
                    <td className="py-1 text-right">0.71</td>
                  </tr>
                </tbody>
              </table>
            </>
          )}

          {activeTab === "polar" && (
            <>
              <div className="text-[9px] font-bold tracking-[0.1em] uppercase text-[#8492a6]">
                LaRC 12-ft Runs (Fig 26)
              </div>
              <table className="w-full border-collapse font-mono text-[9.5px] tabular-nums">
                <thead>
                  <tr className="text-[#8492a6] border-b border-white/10">
                    <th className="py-1 text-left font-medium">Run</th>
                    <th className="py-1 text-right font-medium">Flap R/L</th>
                    <th className="py-1 text-right font-medium">Peak L/D</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-white/10 text-[#f0b942] font-bold">
                    <td className="py-1">Run 1</td>
                    <td className="py-1 text-right">0 / 0</td>
                    <td className="py-1 text-right">19.3</td>
                  </tr>
                  <tr className="border-b border-white/10">
                    <td className="py-1 text-[#8492a6]">Run 7</td>
                    <td className="py-1 text-right">-10 / -10</td>
                    <td className="py-1 text-right">17.4</td>
                  </tr>
                  <tr className="border-b border-white/10">
                    <td className="py-1 text-[#8492a6]">Run 12</td>
                    <td className="py-1 text-right">-10 / +10</td>
                    <td className="py-1 text-right">Roll</td>
                  </tr>
                </tbody>
              </table>
            </>
          )}

          {activeTab === "yaw" && (
            <>
              <div className="text-[9px] font-bold tracking-[0.1em] uppercase text-[#8492a6]">
                Fig 10 Validation
              </div>
              <div className="text-[10.5px] text-[#8492a6] leading-relaxed">
                <strong className="text-[#34d399]">+C_nδa</strong> = Proverse Yaw
                (Bell μ=1).
                <br />
                <strong className="text-[#f43f5e]">-C_nδa</strong> = Adverse Yaw
                (Ellip μ=0).
                <br />
                <br />
                Run <strong className="text-white">AUTO ROLL</strong> and flip
                between <strong className="text-[#f0b942]">1921 ELLIPTICAL</strong>{" "}
                and <strong className="text-[#f0b942]">1933 BELL</strong>.
              </div>
            </>
          )}

          {activeTab === "foss" && (
            <>
              <div className="text-[9px] font-bold tracking-[0.1em] uppercase text-[#8492a6]">
                FOSS &amp; Table A1 MAC
              </div>
              <label className="flex flex-col gap-1">
                <div className="flex justify-between text-[10.5px]">
                  <span>Smoothing</span>
                  <span className="font-mono text-[#f0b942] tabular-nums">
                    {fossSmooth}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={12}
                  step={1}
                  value={fossSmooth}
                  onChange={(e) => onChangeFossSmooth(Number(e.target.value))}
                  className="prandtl-slider"
                />
              </label>
              <table className="w-full border-collapse font-mono text-[9.5px] tabular-nums">
                <thead>
                  <tr className="text-[#8492a6] border-b border-white/10">
                    <th className="py-1 text-left font-medium">MAC Method</th>
                    <th className="py-1 text-right font-medium">MAC</th>
                    <th className="py-1 text-right font-medium">% Span</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-white/10">
                    <td className="py-1 text-[#8492a6]">Geometry</td>
                    <td className="py-1 text-right">22.35</td>
                    <td className="py-1 text-right">35.7%</td>
                  </tr>
                  <tr className="border-b border-white/10">
                    <td className="py-1 text-[#8492a6]">Lift Dist.</td>
                    <td className="py-1 text-right">21.50</td>
                    <td className="py-1 text-right">40.0%</td>
                  </tr>
                  <tr className="border-b border-white/10">
                    <td className="py-1 text-[#8492a6]">Geom × Lift</td>
                    <td className="py-1 text-right">26.90</td>
                    <td className="py-1 text-right">16.0%</td>
                  </tr>
                  <tr className="border-b border-white/10 text-[#f0b942] font-bold">
                    <td className="py-1">Experimental</td>
                    <td className="py-1 text-right">23.28</td>
                    <td className="py-1 text-right">32.0%</td>
                  </tr>
                </tbody>
              </table>
            </>
          )}

          {activeTab === "inverse" && (
            <>
              <div className="text-[9px] font-bold tracking-[0.1em] uppercase text-[#8492a6]">
                Inverse Inputs (Live 3D)
              </div>
              <label className="flex flex-col gap-1">
                <div className="flex justify-between text-[10.5px]">
                  <span>Taper</span>
                  <span className="font-mono text-[#f0b942] tabular-nums">
                    {invTaper.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0.15}
                  max={0.8}
                  step={0.01}
                  value={invTaper}
                  onChange={(e) =>
                    onChangeInv({
                      invActive: true,
                      invTaper: Number(e.target.value),
                    })
                  }
                  className="prandtl-slider"
                />
              </label>
              <label className="flex flex-col gap-1">
                <div className="flex justify-between text-[10.5px]">
                  <span>Sweep</span>
                  <span className="font-mono text-[#f0b942] tabular-nums">
                    {invSweep}°
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={38}
                  step={1}
                  value={invSweep}
                  onChange={(e) =>
                    onChangeInv({
                      invActive: true,
                      invSweep: Number(e.target.value),
                    })
                  }
                  className="prandtl-slider"
                />
              </label>
              <label className="flex flex-col gap-1">
                <div className="flex justify-between text-[10.5px]">
                  <span>Design C_L</span>
                  <span className="font-mono text-[#f0b942] tabular-nums">
                    {invCL.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0.25}
                  max={1.0}
                  step={0.05}
                  value={invCL}
                  onChange={(e) =>
                    onChangeInv({
                      invActive: true,
                      invCL: Number(e.target.value),
                    })
                  }
                  className="prandtl-slider"
                />
              </label>
              <button type="button" className="p-btn mt-1" onClick={onResetInv}>
                Reset Model Defaults
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
