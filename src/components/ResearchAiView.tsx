import React, { useEffect, useRef, useState } from "react";
import {
  Brain,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Loader2,
  Search,
  Send,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { computeSpanloadSummary } from "../data/prandtlData";

export interface TunnelAiSimState {
  modelName?: string;
  airspeedFtS?: number;
  aoaDeg?: number;
  mu: number;
  designCL: number;
  taperRatio: number;
  aspectRatio: number;
  sweepDeg: number;
  elevonRollDeg: number;
}

interface ResearchStep {
  index: number;
  type: string;
  label: string;
  detail: string;
}

interface CitationSource {
  title: string;
  url: string;
}

interface ResearchAiViewProps {
  simState: TunnelAiSimState;
  fossNoise: number;
  fossSmoothing: number;
  trimDeDeg: number;
}

type AiSubMode = "thinking" | "deep-research";

const THINKING_PROMPTS = [
  "Derive why holding integrated wing-root bending moment constant yields +22.5% span and ~11.9% induced drag reduction at μ = 1.0, and analyze my current live simulation parameters.",
  "Why does double numerical differentiation of real Prandtl-D3c FOSS strain blow up without filtering, and what optimal spatial filter cutoff balances spanload fidelity vs noise?",
  "Evaluate the Table A1 Mean Aerodynamic Chord (MAC) discrepancy (26.9 in @ 16% vs experimental 23.28 in @ 32%) and propose a corrected weighted aerodynamic centroid formulation.",
  "Design a conceptual supersonic swept wing with a subsonic leading edge that maintains a Prandtl 1933 bell spanload and proverse yaw per page 32 of the report.",
];

const RESEARCH_PROMPTS = [
  "Compare NASA's Prandtl-D 1933 bell spanload flight validation (NASA/TM-20210014683) with modern commercial winglet and folding wingtip induced-drag reduction studies from 2016–2026.",
  "Survey follow-on experimental research on Prandtl-M Mars glider aerodynamics, dynamic soaring UAS without vertical tails, and bell-twist low-noise propellers/rotors.",
  "Investigate Fiber Optic Sensing System (FOSS) Bragg grating real-time shape sensing and inverse load reconstruction in aerospace flight testing since 2018.",
];

export const ResearchAiView: React.FC<ResearchAiViewProps> = ({
  simState,
  fossNoise,
  fossSmoothing,
  trimDeDeg,
}) => {
  const [subMode, setSubMode] = useState<AiSubMode>("thinking");

  // High-Thinking Solver state (gemini-4-carbon, ThinkingLevel.HIGH)
  const [thinkQuery, setThinkQuery] = useState(THINKING_PROMPTS[0]);
  const [thinkLoading, setThinkLoading] = useState(false);
  const [thinkError, setThinkError] = useState<string | null>(null);
  const [thinkAnswer, setThinkAnswer] = useState<string | null>(null);
  const [thinkThoughts, setThinkThoughts] = useState<string | null>(null);
  const [showThoughts, setShowThoughts] = useState(false);

  // Autonomous Deep Research state (deep-research-preview-04-2026)
  const [researchTopic, setResearchTopic] = useState(RESEARCH_PROMPTS[0]);
  const [researchRunning, setResearchRunning] = useState(false);
  const [researchStatus, setResearchStatus] = useState<string | null>(null);
  const [researchError, setResearchError] = useState<string | null>(null);
  const [researchSteps, setResearchSteps] = useState<ResearchStep[]>([]);
  const [researchReport, setResearchReport] = useState<string>("");
  const [researchSources, setResearchSources] = useState<CitationSource[]>([]);
  const pollTimerRef = useRef<number | null>(null);

  const summary = computeSpanloadSummary(
    simState.mu,
    simState.designCL,
    simState.aspectRatio
  );

  useEffect(() => {
    return () => {
      if (pollTimerRef.current !== null) {
        window.clearTimeout(pollTimerRef.current);
      }
    };
  }, []);

  const runHighThinking = async () => {
    if (!thinkQuery.trim()) return;
    setThinkLoading(true);
    setThinkError(null);
    setThinkAnswer(null);
    setThinkThoughts(null);

    try {
      const response = await fetch("/api/think", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: thinkQuery.trim(),
          telemetryContext: {
            mu: simState.mu,
            archetype: summary.archetypeLabel,
            ducpSemiSpanFraction: summary.ducp,
            spanGainPct: Number(summary.spanGainPct.toFixed(2)),
            inducedDragDeltaPct: Number(summary.inducedDragDeltaPct.toFixed(2)),
            spanEfficiency: Number(summary.spanEfficiency.toFixed(3)),
            predictedCnDa_x1e4: Number(summary.proverseYawIndex.toFixed(2)),
            designCL: simState.designCL,
            taperRatio: simState.taperRatio,
            aspectRatio: simState.aspectRatio,
            sweepDeg: simState.sweepDeg,
            elevonRollDeg: simState.elevonRollDeg,
            fossNoiseAmplitude: fossNoise,
            fossSmoothingWindowGratings: fossSmoothing,
            elevonTrimDE_deg: trimDeDeg,
          },
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || `High-thinking solver failed (${response.status}).`);
      }
      setThinkAnswer(data.answer || "");
      setThinkThoughts(data.thoughts || null);
    } catch (err) {
      setThinkError(err instanceof Error ? err.message : "Failed to run high-thinking analysis.");
    } finally {
      setThinkLoading(false);
    }
  };

  const pollResearch = async (interactionId: string) => {
    try {
      const response = await fetch(`/api/research/${encodeURIComponent(interactionId)}`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || `Research status check failed (${response.status}).`);
      }

      setResearchStatus(data.status || "in_progress");
      setResearchSteps(Array.isArray(data.steps) ? data.steps : []);
      if (data.fullOutput) {
        setResearchReport(data.fullOutput);
      }
      if (Array.isArray(data.sources)) {
        setResearchSources(data.sources);
      }

      if (data.status === "completed") {
        setResearchRunning(false);
        return;
      }
      if (data.status === "failed" || data.status === "cancelled") {
        setResearchRunning(false);
        setResearchError(
          typeof data.error === "string"
            ? data.error
            : `Deep Research ended with status: ${data.status}`
        );
        return;
      }

      pollTimerRef.current = window.setTimeout(() => {
        pollResearch(interactionId);
      }, 5000);
    } catch (err) {
      setResearchRunning(false);
      setResearchError(err instanceof Error ? err.message : "Polling error during Deep Research.");
    }
  };

  const startDeepResearch = async () => {
    if (!researchTopic.trim()) return;
    if (pollTimerRef.current !== null) {
      window.clearTimeout(pollTimerRef.current);
    }
    setResearchRunning(true);
    setResearchError(null);
    setResearchStatus("starting");
    setResearchSteps([]);
    setResearchReport("");
    setResearchSources([]);

    try {
      const response = await fetch("/api/research/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: researchTopic.trim() }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || `Failed to launch Deep Research (${response.status}).`);
      }

      setResearchStatus(data.status || "in_progress");
      pollTimerRef.current = window.setTimeout(() => {
        pollResearch(data.interactionId);
      }, 3000);
    } catch (err) {
      setResearchRunning(false);
      setResearchStatus(null);
      setResearchError(err instanceof Error ? err.message : "Unable to start Deep Research.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Mode Switch Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Aerodynamic Reasoning & Deep Web Research
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Run extended mathematical derivations on live simulation state or autonomous cited literature research
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-md">
          <button
            type="button"
            onClick={() => setSubMode("thinking")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subMode === "thinking"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Brain className="w-3.5 h-3.5" />
            High-Thinking Solver
          </button>
          <button
            type="button"
            onClick={() => setSubMode("deep-research")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subMode === "deep-research"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            Deep Research
          </button>
        </div>
      </div>

      {/* SUB-MODE 1: HIGH-THINKING AERODYNAMICS SOLVER */}
      {subMode === "thinking" && (
        <div className="grid grid-cols-1 lg:grid-cols-[350px_1fr] gap-6 items-start">
          <aside className="bg-white border border-slate-200 rounded-md p-5 space-y-5">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                High-Thinking Aerodynamics Solver
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Gemini 4 Carbon · High Thinking · Grounded in live Spanload Lab telemetry
              </p>
            </div>

            {/* Live Telemetry Context Attached */}
            <div className="bg-slate-50 border border-slate-200 rounded-sm p-3 space-y-1.5 font-mono text-[11px] tabular-nums text-slate-700">
              <div className="text-slate-500 font-sans font-medium text-xs mb-1">
                Attached Simulation State
              </div>
              <div className="flex justify-between">
                <span>μ = {simState.mu.toFixed(2)}</span>
                <span>DUCP = {summary.ducp ? `${(summary.ducp * 100).toFixed(1)}%` : "None"}</span>
              </div>
              <div className="flex justify-between">
                <span>CL = {simState.designCL.toFixed(2)}</span>
                <span>AR = {simState.aspectRatio.toFixed(1)} · Λ = {simState.sweepDeg}°</span>
              </div>
              <div className="flex justify-between">
                <span>FOSS win = {fossSmoothing}</span>
                <span>Trim DE = {trimDeDeg.toFixed(1)}°</span>
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="think-query" className="block text-xs font-medium text-slate-700">
                Complex Aerodynamic or Structural Query
              </label>
              <textarea
                id="think-query"
                rows={4}
                value={thinkQuery}
                onChange={(e) => setThinkQuery(e.target.value)}
                placeholder="Ask for a derivation, structural trade-off analysis, or stability proof..."
                className="w-full px-3 py-2 text-xs text-slate-900 bg-white border border-slate-300 rounded-sm focus:outline-none focus:border-blue-700"
              />
            </div>

            <div className="space-y-1">
              <div className="text-[11px] text-slate-500">Engineering analysis presets:</div>
              {THINKING_PROMPTS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setThinkQuery(p)}
                  className="w-full text-left text-[11px] text-slate-600 hover:text-blue-700 py-1.5 border-b border-slate-100 last:border-b-0 cursor-pointer"
                >
                  {p}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={thinkLoading}
              onClick={runHighThinking}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-sm transition-colors cursor-pointer"
            >
              {thinkLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Reasoning at High Depth...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Run High-Thinking Solver
                </>
              )}
            </button>
          </aside>

          <div className="bg-white border border-slate-200 rounded-md min-h-[500px] p-6">
            {thinkError && (
              <div className="p-4 bg-rose-50 border border-rose-200 rounded-sm text-xs text-rose-800 leading-relaxed">
                <strong className="font-semibold">Unable to complete High-Thinking request:</strong>{" "}
                {thinkError}
              </div>
            )}

            {thinkLoading && (
              <div className="py-16 flex flex-col items-center justify-center text-center gap-3 text-slate-500">
                <Loader2 className="w-6 h-6 animate-spin text-blue-700" />
                <div className="text-sm font-medium text-slate-800">
                  Executing extended aerodynamic reasoning...
                </div>
                <p className="text-xs max-w-md">
                  Evaluating lifting-line boundary conditions, flight validation datasets, and your live parameters.
                </p>
              </div>
            )}

            {!thinkLoading && !thinkError && !thinkAnswer && (
              <div className="py-16 text-center max-w-md mx-auto space-y-3">
                <Brain className="w-8 h-8 text-slate-300 mx-auto" />
                <h4 className="text-sm font-semibold text-slate-800">
                  Extended Mathematical & Flight-Test Reasoning
                </h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Adjust any parameter in the Spanload Lab or Flight Data benches, then ask a rigorous derivation or stability question.
                </p>
              </div>
            )}

            {!thinkLoading && thinkAnswer && (
              <div className="space-y-5">
                {thinkThoughts && (
                  <div className="border border-slate-200 rounded-sm bg-slate-50">
                    <button
                      type="button"
                      onClick={() => setShowThoughts((v) => !v)}
                      className="w-full flex items-center justify-between px-3.5 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 cursor-pointer"
                    >
                      <span>Reasoning Trace</span>
                      {showThoughts ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </button>
                    {showThoughts && (
                      <div className="px-3.5 pb-3 pt-1 text-xs font-mono text-slate-600 whitespace-pre-wrap border-t border-slate-200">
                        {thinkThoughts}
                      </div>
                    )}
                  </div>
                )}

                <div className="prose prose-sm prose-slate max-w-none text-slate-800 leading-relaxed">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{thinkAnswer}</ReactMarkdown>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-MODE 2: AUTONOMOUS DEEP RESEARCH */}
      {subMode === "deep-research" && (
        <div className="grid grid-cols-1 lg:grid-cols-[350px_1fr] gap-6 items-start">
          <aside className="bg-white border border-slate-200 rounded-md p-5 space-y-5">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Autonomous Deep Research
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Multi-step literature synthesis with live search progress and cited findings
              </p>
            </div>

            <div className="space-y-2">
              <label htmlFor="research-topic" className="block text-xs font-medium text-slate-700">
                Research Brief
              </label>
              <textarea
                id="research-topic"
                rows={4}
                value={researchTopic}
                onChange={(e) => setResearchTopic(e.target.value)}
                placeholder="Describe the aerospace literature comparison or trend synthesis to investigate..."
                className="w-full px-3 py-2 text-xs text-slate-900 bg-white border border-slate-300 rounded-sm focus:outline-none focus:border-blue-700"
              />
            </div>

            <div className="space-y-1">
              <div className="text-[11px] text-slate-500">Suggested literature investigations:</div>
              {RESEARCH_PROMPTS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setResearchTopic(p)}
                  className="w-full text-left text-[11px] text-slate-600 hover:text-blue-700 py-1.5 border-b border-slate-100 last:border-b-0 cursor-pointer"
                >
                  {p}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={researchRunning}
              onClick={startDeepResearch}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-sm transition-colors cursor-pointer"
            >
              {researchRunning ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Researching ({researchStatus || "in_progress"})...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  Run Deep Research
                </>
              )}
            </button>
          </aside>

          <div className="space-y-4 min-w-0">
            {researchError && (
              <div className="p-4 bg-rose-50 border border-rose-200 rounded-md text-xs text-rose-800 leading-relaxed">
                <strong className="font-semibold">Deep Research error:</strong> {researchError}
              </div>
            )}

            {/* Live Proof-of-Work Progress Timeline */}
            {(researchRunning || researchSteps.length > 0) && (
              <div className="bg-white border border-slate-200 rounded-md p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900">
                    Live Research Progress
                  </span>
                  <span className="font-mono text-slate-500">
                    {researchStatus === "completed"
                      ? "● Completed"
                      : researchRunning
                      ? "● Active"
                      : researchStatus || "Idle"}
                  </span>
                </div>

                {researchSteps.length === 0 && researchRunning && (
                  <div className="flex items-center gap-2 text-xs text-slate-500 py-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-700" />
                    <span>Planning search queries and gathering technical sources...</span>
                  </div>
                )}

                {researchSteps.length > 0 && (
                  <ol className="space-y-2 max-h-56 overflow-y-auto pr-1 text-xs">
                    {researchSteps.map((step) => (
                      <li
                        key={`${step.index}-${step.type}`}
                        className="pb-2 border-b border-slate-100 last:border-b-0"
                      >
                        <span className="font-mono font-semibold text-blue-700 mr-2">
                          {step.label}
                        </span>
                        <span className="text-slate-700">{step.detail}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            )}

            {/* Synthesized Report Output */}
            <div className="bg-white border border-slate-200 rounded-md p-6 min-h-[380px]">
              {!researchRunning && !researchReport && !researchError && (
                <div className="py-16 text-center max-w-md mx-auto space-y-3">
                  <Search className="w-8 h-8 text-slate-300 mx-auto" />
                  <h4 className="text-sm font-semibold text-slate-800">
                    Autonomous Literature Synthesis
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Launch a multi-step investigation to benchmark the Prandtl 1933 bell spanload against recent aerodynamic flight tests, blade acoustic studies, and morphing wing publications.
                  </p>
                </div>
              )}

              {researchReport && (
                <div className="prose prose-sm prose-slate max-w-none text-slate-800 leading-relaxed">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{researchReport}</ReactMarkdown>
                </div>
              )}

              {researchSources.length > 0 && (
                <div className="mt-6 pt-5 border-t border-slate-200 space-y-2">
                  <h4 className="text-xs font-semibold text-slate-900">
                    Cited Sources ({researchSources.length})
                  </h4>
                  <ul className="space-y-1.5 text-xs">
                    {researchSources.map((src) => (
                      <li key={src.url}>
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-blue-700 hover:underline"
                        >
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                          <span>{src.title}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
