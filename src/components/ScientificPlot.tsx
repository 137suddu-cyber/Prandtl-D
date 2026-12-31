import React, { useMemo, useRef, useState } from "react";

export interface PlotPoint {
  x: number;
  y: number;
  err?: number;
}

export interface PlotSeries {
  id: string;
  label: string;
  color: string;
  data: PlotPoint[];
  type?: "line" | "scatter";
  dashed?: boolean;
  strokeWidth?: number;
  fillArea?: boolean;
}

export interface ReferenceLine {
  axis: "x" | "y";
  value: number;
  label?: string;
  color?: string;
}

interface ScientificPlotProps {
  title: string;
  subtitle?: string;
  xLabel: string;
  yLabel: string;
  xDomain: [number, number];
  yDomain: [number, number];
  invertY?: boolean;
  series: PlotSeries[];
  referenceLines?: ReferenceLine[];
  height?: number;
  xFormat?: (v: number) => string;
  yFormat?: (v: number) => string;
  theme?: "dark" | "light";
}

export const ScientificPlot: React.FC<ScientificPlotProps> = ({
  title,
  subtitle,
  xLabel,
  yLabel,
  xDomain,
  yDomain,
  invertY = false,
  series,
  referenceLines = [],
  height = 225,
  xFormat = (v) => v.toFixed(2),
  yFormat = (v) => v.toFixed(2),
  theme = "dark",
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hoverX, setHoverX] = useState<number | null>(null);

  const isDark = theme === "dark";
  const width = 580;
  const pad = { top: 16, right: 16, bottom: 38, left: 50 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const [xMin, xMax] = xDomain;
  const [yMin, yMax] = yDomain;

  const sx = (x: number) => pad.left + ((x - xMin) / (xMax - xMin || 1)) * plotW;
  const sy = (y: number) => {
    const t = (y - yMin) / (yMax - yMin || 1);
    return invertY ? pad.top + t * plotH : pad.top + (1 - t) * plotH;
  };

  const xTicks = useMemo(() => {
    const count = 5;
    return Array.from({ length: count + 1 }, (_, i) => xMin + ((xMax - xMin) * i) / count);
  }, [xMin, xMax]);

  const yTicks = useMemo(() => {
    const count = 4;
    return Array.from({ length: count + 1 }, (_, i) => yMin + ((yMax - yMin) * i) / count);
  }, [yMin, yMax]);

  const hoveredReadout = useMemo(() => {
    if (hoverX === null) return null;
    const items: Array<{ label: string; color: string; y: number; x: number }> = [];
    for (const s of series) {
      if (s.data.length === 0) continue;
      let nearest = s.data[0];
      let bestDist = Math.abs(nearest.x - hoverX);
      for (const pt of s.data) {
        const d = Math.abs(pt.x - hoverX);
        if (d < bestDist) {
          bestDist = d;
          nearest = pt;
        }
      }
      items.push({ label: s.label, color: s.color, x: nearest.x, y: nearest.y });
    }
    return items;
  }, [hoverX, series]);

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    if (relX < pad.left || relX > width - pad.right) {
      setHoverX(null);
      return;
    }
    const domainX = xMin + ((relX - pad.left) / plotW) * (xMax - xMin);
    setHoverX(domainX);
  };

  return (
    <div
      className={
        isDark
          ? "bg-slate-900/90 border border-slate-800 rounded p-3"
          : "bg-white border border-slate-200 rounded p-4"
      }
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
        <div>
          <h3 className={`text-xs font-semibold ${isDark ? "text-slate-100" : "text-slate-900"}`}>
            {title}
          </h3>
          {subtitle && (
            <p className={`text-[11px] ${isDark ? "text-slate-400" : "text-slate-500"}`}>
              {subtitle}
            </p>
          )}
        </div>
        <div
          className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] ${
            isDark ? "text-slate-300" : "text-slate-600"
          }`}
        >
          {series.map((s) => (
            <span key={s.id} className="inline-flex items-center gap-1.5 whitespace-nowrap">
              {s.type === "scatter" ? (
                <span
                  className="inline-block w-2 h-2 rounded-full"
                  style={{ backgroundColor: s.color }}
                />
              ) : (
                <span
                  className="inline-block w-3.5 h-0.5"
                  style={{
                    backgroundColor: s.dashed ? "transparent" : s.color,
                    borderTop: s.dashed ? `2px dashed ${s.color}` : undefined,
                  }}
                />
              )}
              <span>{s.label}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="relative">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto cursor-crosshair select-none overflow-visible"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverX(null)}
        >
          <rect
            x={pad.left}
            y={pad.top}
            width={plotW}
            height={plotH}
            fill={isDark ? "#0b111d" : "#f8fafc"}
            stroke={isDark ? "#1e293b" : "#e2e8f0"}
            strokeWidth={1}
          />

          {xTicks.map((t, i) => (
            <g key={`xg-${i}`}>
              <line
                x1={sx(t)}
                y1={pad.top}
                x2={sx(t)}
                y2={pad.top + plotH}
                stroke={isDark ? "#1e293b" : "#e2e8f0"}
                strokeDasharray="3 3"
                strokeWidth={1}
              />
              <text
                x={sx(t)}
                y={pad.top + plotH + 14}
                textAnchor="middle"
                className={`${isDark ? "fill-slate-400" : "fill-slate-500"} font-mono text-[10px]`}
              >
                {xFormat(t)}
              </text>
            </g>
          ))}

          {yTicks.map((t, i) => (
            <g key={`yg-${i}`}>
              <line
                x1={pad.left}
                y1={sy(t)}
                x2={pad.left + plotW}
                y2={sy(t)}
                stroke={isDark ? "#1e293b" : "#e2e8f0"}
                strokeDasharray="3 3"
                strokeWidth={1}
              />
              <text
                x={pad.left - 7}
                y={sy(t) + 3.5}
                textAnchor="end"
                className={`${isDark ? "fill-slate-400" : "fill-slate-500"} font-mono text-[10px]`}
              >
                {yFormat(t)}
              </text>
            </g>
          ))}

          {referenceLines.map((ref, idx) => {
            const color = ref.color || "#64748b";
            if (ref.axis === "x") {
              const px = sx(ref.value);
              return (
                <g key={`ref-${idx}`}>
                  <line
                    x1={px}
                    y1={pad.top}
                    x2={px}
                    y2={pad.top + plotH}
                    stroke={color}
                    strokeWidth={1.2}
                    strokeDasharray="4 3"
                  />
                  {ref.label && (
                    <text
                      x={Math.min(width - pad.right - 4, px + 4)}
                      y={pad.top + 11}
                      textAnchor={px > width - 135 ? "end" : "start"}
                      className="font-mono text-[10px] font-medium"
                      fill={color}
                    >
                      {ref.label}
                    </text>
                  )}
                </g>
              );
            }
            const py = sy(ref.value);
            return (
              <g key={`ref-${idx}`}>
                <line
                  x1={pad.left}
                  y1={py}
                  x2={pad.left + plotW}
                  y2={py}
                  stroke={color}
                  strokeWidth={1.2}
                  strokeDasharray="4 3"
                />
                {ref.label && (
                  <text
                    x={pad.left + plotW - 4}
                    y={py - 4}
                    textAnchor="end"
                    className="font-mono text-[10px] font-medium"
                    fill={color}
                  >
                    {ref.label}
                  </text>
                )}
              </g>
            );
          })}

          {series.map((s) => {
            if (s.type === "scatter") {
              return (
                <g key={s.id}>
                  {s.data.map((pt, i) => {
                    const cx = sx(pt.x);
                    const cy = sy(pt.y);
                    const errTop = pt.err ? sy(pt.y + pt.err) : cy;
                    const errBot = pt.err ? sy(pt.y - pt.err) : cy;
                    return (
                      <g key={`${s.id}-${i}`}>
                        {pt.err !== undefined && (
                          <>
                            <line
                              x1={cx}
                              y1={errTop}
                              x2={cx}
                              y2={errBot}
                              stroke={s.color}
                              strokeWidth={1}
                              opacity={0.7}
                            />
                            <line
                              x1={cx - 3}
                              y1={errTop}
                              x2={cx + 3}
                              y2={errTop}
                              stroke={s.color}
                              strokeWidth={1}
                              opacity={0.7}
                            />
                            <line
                              x1={cx - 3}
                              y1={errBot}
                              x2={cx + 3}
                              y2={errBot}
                              stroke={s.color}
                              strokeWidth={1}
                              opacity={0.7}
                            />
                          </>
                        )}
                        <circle
                          cx={cx}
                          cy={cy}
                          r={3}
                          fill={s.color}
                          stroke={isDark ? "#0b111d" : "#ffffff"}
                          strokeWidth={0.9}
                        />
                      </g>
                    );
                  })}
                </g>
              );
            }

            if (s.data.length === 0) return null;
            const pathD = s.data
              .map((pt, i) => `${i === 0 ? "M" : "L"}${sx(pt.x).toFixed(2)},${sy(pt.y).toFixed(2)}`)
              .join(" ");

            const baselineY = sy(Math.max(yMin, Math.min(yMax, 0)));
            const areaD = s.fillArea
              ? `${pathD} L${sx(s.data[s.data.length - 1].x).toFixed(2)},${baselineY.toFixed(2)} L${sx(s.data[0].x).toFixed(2)},${baselineY.toFixed(2)} Z`
              : null;

            return (
              <g key={s.id}>
                {areaD && <path d={areaD} fill={s.color} fillOpacity={0.12} />}
                <path
                  d={pathD}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={s.strokeWidth ?? 2}
                  strokeDasharray={s.dashed ? "5 4" : undefined}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              </g>
            );
          })}

          {hoverX !== null && (
            <g pointerEvents="none">
              <line
                x1={sx(hoverX)}
                y1={pad.top}
                x2={sx(hoverX)}
                y2={pad.top + plotH}
                stroke={isDark ? "#94a3b8" : "#0f172a"}
                strokeWidth={1}
                strokeDasharray="2 2"
                opacity={0.65}
              />
              {hoveredReadout?.map((item, idx) => (
                <circle
                  key={`dot-${idx}`}
                  cx={sx(item.x)}
                  cy={sy(item.y)}
                  r={3.5}
                  fill={item.color}
                  stroke={isDark ? "#0b111d" : "#ffffff"}
                  strokeWidth={1.5}
                />
              ))}
            </g>
          )}

          <text
            x={pad.left + plotW / 2}
            y={height - 6}
            textAnchor="middle"
            className={`${isDark ? "fill-slate-400" : "fill-slate-600"} text-[10px] font-medium`}
          >
            {xLabel}
          </text>
          <text
            transform={`rotate(-90 13 ${pad.top + plotH / 2})`}
            x={13}
            y={pad.top + plotH / 2}
            textAnchor="middle"
            className={`${isDark ? "fill-slate-400" : "fill-slate-600"} text-[10px] font-medium`}
          >
            {yLabel}
          </text>
        </svg>

        {hoverX !== null && hoveredReadout && hoveredReadout.length > 0 && (
          <div
            className={`mt-1.5 pt-1.5 border-t flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] tabular-nums ${
              isDark
                ? "border-slate-800 text-slate-300"
                : "border-slate-100 text-slate-700"
            }`}
          >
            <span className="text-slate-400">
              x = <strong className={isDark ? "text-slate-100" : "text-slate-900"}>{xFormat(hoverX)}</strong>
            </span>
            {hoveredReadout.map((item, idx) => (
              <span key={idx} className="inline-flex items-center gap-1">
                <span
                  className="inline-block w-2 h-2 rounded-xs"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-slate-400">{item.label}:</span>
                <strong className={isDark ? "text-slate-100" : "text-slate-900"}>
                  {yFormat(item.y)}
                </strong>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
