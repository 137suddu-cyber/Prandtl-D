import {
  PRANDTL_MODELS,
  computePrandtlTwistDeg,
  gammaDistribution,
  inducedWash,
  type LiveTelemetry,
} from "../three/proverseYawEngine";

export function drawAirfoilInspector2D(
  canvas: HTMLCanvasElement | null,
  tel: LiveTelemetry
) {
  if (!canvas) return;
  if (PRANDTL_MODELS[tel.modelKey].isFan) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const W = canvas.clientWidth;
  const H = canvas.clientHeight;
  if (W < 10 || H < 10) return;

  const targetW = Math.round(W * dpr);
  const targetH = Math.round(H * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);

  const wash = inducedWash(0.82, tel.mu);
  const inflowAng = -wash * 0.34 * Math.max(0.38, tel.CL / 0.6);

  const drawArrow = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    col: string,
    lw = 2.2,
    headLen = 10,
    glowBlur = 0,
    alpha = 1.0
  ) => {
    const ang = Math.atan2(y2 - y1, x2 - x1);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineCap = "round";
    if (glowBlur > 0.2) {
      // Lightweight double-stroke halo (avoids expensive software Gaussian shadowBlur)
      ctx.globalAlpha = alpha * 0.28;
      ctx.strokeStyle = col;
      ctx.lineWidth = lw + glowBlur * 0.55;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.globalAlpha = alpha;
    }
    ctx.strokeStyle = col;
    ctx.fillStyle = col;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(
      x2 - headLen * Math.cos(ang - 0.42),
      y2 - headLen * Math.sin(ang - 0.42)
    );
    ctx.lineTo(
      x2 - headLen * Math.cos(ang + 0.42),
      y2 - headLen * Math.sin(ang + 0.42)
    );
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  const drawSection = (
    cx: number,
    cy: number,
    label: string,
    teDownDeg: number,
    liftScale: number,
    sideSign: number
  ) => {
    ctx.strokeStyle =
      inflowAng > 0
        ? "rgba(240,185,66,0.48)"
        : "rgba(56,189,248,0.48)";
    ctx.lineWidth = 1.3;
    const phase = (tel.simTime * 48 * tel.speed) % 18;
    for (let k = -2; k <= 2; k++) {
      const yOff = k * 15;
      ctx.setLineDash([7, 11]);
      ctx.lineDashOffset = -phase;
      ctx.beginPath();
      ctx.moveTo(cx - 86, cy + yOff + Math.sin(inflowAng) * 66);
      ctx.quadraticCurveTo(
        cx - 10,
        cy + yOff,
        cx + 82,
        cy + yOff - Math.sin(inflowAng) * 32
      );
      ctx.stroke();
    }
    ctx.setLineDash([]);

    const chord = 64;
    const acX = cx + 8;
    const acY = cy + 6;
    const twistDeg = computePrandtlTwistDeg(
      0.82,
      tel.mu,
      tel.modelKey,
      tel.invActive,
      tel.invTaper,
      tel.invAR,
      tel.invCL
    );

    ctx.save();
    ctx.translate(acX, acY);
    ctx.rotate((-twistDeg * Math.PI) / 180 * 0.45);
    ctx.fillStyle = "#cbd5e1";
    ctx.beginPath();
    ctx.moveTo(-chord * 0.34, 0);
    ctx.quadraticCurveTo(-chord * 0.08, -9.5, chord * 0.38, -3);
    ctx.lineTo(chord * 0.38, 3);
    ctx.quadraticCurveTo(-chord * 0.08, 7, -chord * 0.34, 0);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    ctx.translate(chord * 0.38, 0);
    ctx.rotate(((teDownDeg * Math.PI) / 180) * 1.45);
    ctx.fillStyle = "#f0b942";
    ctx.beginPath();
    ctx.moveTo(0, -3);
    ctx.lineTo(chord * 0.28, 0);
    ctx.lineTo(0, 3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.restore();

    const Llen = 48 * liftScale;
    const lx = acX - Math.sin(inflowAng) * Llen;
    const ly = acY - Math.cos(inflowAng) * Llen;

    ctx.save();
    ctx.strokeStyle = "rgba(226,232,240,0.32)";
    ctx.lineWidth = 1.1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(acX, acY);
    ctx.lineTo(acX, ly);
    ctx.moveTo(acX, ly);
    ctx.lineTo(lx, ly);
    ctx.stroke();
    ctx.restore();

    const lAlpha = Math.min(1, Math.max(0, (Math.abs(Llen) - 1.5) / 6.0));
    if (lAlpha > 0.02) {
      drawArrow(acX, acY, lx, ly, "#e2e8f0", 2.4, 8, 0, lAlpha);
      ctx.save();
      ctx.globalAlpha = lAlpha;
      ctx.fillStyle = "#e2e8f0";
      ctx.font = 'bold 9.5px "IBM Plex Mono", ui-monospace, monospace';
      ctx.textAlign = "left";
      ctx.fillText("L", lx + (inflowAng >= 0 ? -12 : 5), ly + 3);
      ctx.restore();
    }

    const rawFx = lx - acX;
    const thrustMag = Math.min(82, Math.abs(rawFx) * 4.4);
    const arrowAlpha = Math.min(1, Math.max(0, (thrustMag - 1.2) / 7.5));

    if (arrowAlpha > 0.02) {
      const isThrust = rawFx < 0;
      const rollNorm = Math.min(1, Math.abs(tel.rollElevon) / 5.0);
      const highBias = Math.max(
        0,
        Math.min(1, (-sideSign * tel.rollElevon) / 6.0)
      );

      const col = isThrust
        ? highBias > 0.05
          ? `rgb(${Math.round(45 + 7 * highBias)}, ${Math.round(212 - highBias)}, ${Math.round(191 - 38 * highBias)})`
          : "#2dd4bf"
        : "#f43f5e";
      const lw = 2.8 + 1.8 * highBias;
      const hLen = 8.5 + 3.8 * highBias;
      const glow = 12.0 * highBias;
      const endX = acX + (isThrust ? -thrustMag : thrustMag);

      drawArrow(acX, acY, endX, acY, col, lw, hLen, glow, arrowAlpha);

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(acX, acY, 3.0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.globalAlpha = Math.min(1, arrowAlpha * 1.15);
      ctx.fillStyle = col;
      ctx.font = 'bold 9.2px "IBM Plex Mono", ui-monospace, monospace';
      ctx.textAlign = "center";
      const lblX = cx + (isThrust ? -10 : 14);
      let forceTxt: string;
      if (rollNorm < 0.15) {
        forceTxt = isThrust ? "INDUCED THRUST (-Di)" : "INDUCED DRAG (+Di)";
      } else if (highBias > 0.15) {
        forceTxt = isThrust ? "+Δ THRUST (PROVERSE)" : "+Δ DRAG (ADVERSE)";
      } else {
        forceTxt = isThrust ? "-Δ THRUST" : "LOCAL DRAG";
      }
      ctx.fillText(forceTxt, lblX, acY + 24);
      ctx.restore();
    } else {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(acX, acY, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#94a3b8";
    ctx.font = 'bold 9.5px "IBM Plex Mono", ui-monospace, monospace';
    ctx.textAlign = "center";
    ctx.fillText(label, cx, 14);
  };

  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.beginPath();
  ctx.moveTo(W * 0.5, 8);
  ctx.lineTo(W * 0.5, H - 24);
  ctx.stroke();

  const gBase = Math.max(0.08, gammaDistribution(0.82, tel.mu, 0, tel.trim));
  const lBoost = Math.max(
    -0.5,
    Math.min(2.1, gammaDistribution(-0.82, tel.mu, tel.rollElevon, tel.trim) / gBase)
  );
  const rBoost = Math.max(
    -0.5,
    Math.min(2.1, gammaDistribution(0.82, tel.mu, tel.rollElevon, tel.trim) / gBase)
  );

  drawSection(
    W * 0.25,
    H * 0.56,
    "LEFT WING (η=-0.82)",
    tel.trim + tel.rollElevon,
    lBoost,
    -1
  );
  drawSection(
    W * 0.75,
    H * 0.56,
    "RIGHT WING (η=+0.82)",
    tel.trim - tel.rollElevon,
    rBoost,
    1
  );

  const isPro = tel.cn >= 0;
  const isRolling = Math.abs(tel.rollElevon) >= 0.4;
  ctx.fillStyle = !isRolling
    ? inflowAng > 0
      ? "#2dd4bf"
      : "#8492a6"
    : isPro
      ? "#34d399"
      : "#f43f5e";
  ctx.font = 'bold 9.8px "IBM Plex Mono", ui-monospace, monospace';
  ctx.textAlign = "center";
  let msg =
    inflowAng > 0
      ? "LEVEL: SYMMETRIC OUTBOARD THRUST (-Di) · NET YAW = 0"
      : "LEVEL: SYMMETRIC DOWNWASH DRAG (+Di) · NET YAW = 0";
  if (isRolling) {
    const turnDir = tel.rollElevon > 0 ? "RIGHT" : "LEFT";
    const noseDir =
      tel.rollElevon > 0 ? (isPro ? "RIGHT" : "LEFT") : isPro ? "LEFT" : "RIGHT";
    msg = `ROLL ${turnDir} → NOSE YAWS ${noseDir} (${isPro ? "PROVERSE YAW" : "ADVERSE YAW"})`;
  }
  ctx.fillText(msg, W * 0.5, H - 8);
}
